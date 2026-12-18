// Seizoensbeheer (CK-225), modellaag: per seizoen de datums van momenten, periodes en schoolvakanties, en de
// koppeling van een uitvoering daaraan. Zonder DOM: gedeeld door Instellingen → Seizoenen, het formulier van een
// activiteit, het Seizoensplan en de regeltests.
//
// seizoenen/{jaar} (jaar = startjaar als tekst, "2026" = seizoen 2026–2027):
//   { momenten: { sleutel: 'JJJJ-MM-DD' }, periodes: { sleutel: { begin, eind } } }
//   Een onderdeel zonder datum staat er niet in. Schoolvakanties staan bij periodes.
// Koppeling op een uitvoering: { seizoen, sleutel, vorm, weken }
//   vorm 'volgt': de datum volgt uit het seizoen (een moment, met weken ervoor of erna; of de hele periode)
//   vorm 'dag':   een zelfgekozen dag binnen de periode
// begindatum en einddatum blijven altijd op de uitvoering staan: het Seizoensplan en de sortering lezen alleen die.
// Standaard op een activiteit: hetzelfde zonder seizoen, of sleutel 'geen' (geen vast moment).
import { collection, doc, getDocsFromServer, getDocs, query, where, runTransaction } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'

export const MOMENTEN = [
  ['start-seizoen', 'Start seizoen'], ['eerste-competitiedag', 'Eerste competitiedag'],
  ['laatste-competitiedag', 'Laatste competitiedag'], ['einde-seizoen', 'Einde seizoen'],
]
export const PERIODES = [
  ['voorseizoen', 'Voorseizoen'], ['eerste-competitiehelft', 'Eerste competitiehelft'], ['zaalseizoen', 'Zaalseizoen'],
  ['tweede-competitiehelft', 'Tweede competitiehelft'], ['zomerstop', 'Zomerstop'],
]
export const VAKANTIES = [
  ['herfstvakantie', 'Herfstvakantie'], ['kerstvakantie', 'Kerstvakantie'], ['voorjaarsvakantie', 'Voorjaarsvakantie'],
  ['meivakantie', 'Meivakantie'], ['zomervakantie', 'Zomervakantie'],
]
export const ANKERGROEPEN = [['Momenten', MOMENTEN], ['Periodes', PERIODES], ['Schoolvakanties', VAKANTIES]]
export const GEEN_MOMENT = 'geen'
export const MAX_WEKEN = 12
const NAAM = new Map(ANKERGROEPEN.flatMap(([, lijst]) => lijst))
const MOMENT = new Set(MOMENTEN.map(([k]) => k))
export const AANTAL_ANKERS = NAAM.size
export const ankerNaam = sleutel => NAAM.get(sleutel) || ''
export const isMoment = sleutel => MOMENT.has(sleutel)
const kent = sleutel => NAAM.has(sleutel)

export const seizoenNaam = jaar => `${jaar}–${jaar + 1}`
const seizoenBegin = jaar => `${jaar}-07-01`
const seizoenEind = jaar => `${jaar + 1}-06-30`

// ── Rekenen met datums (UTC, zodat een tijdzone of zomertijd de dag niet verschuift) ──
const dagNr = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86400000
const vanDagNr = n => new Date(n * 86400000).toISOString().slice(0, 10)
export const plusDagen = (datum, n) => vanDagNr(dagNr(datum) + n)
const echteDatum = d => typeof d === 'string' && d !== '' && geldigeDatum(d) && vanDagNr(dagNr(d)) === d

// ── Het seizoen ──
export const leegSeizoen = jaar => ({ jaar, momenten: {}, periodes: {} })

// { begin, eind } van een onderdeel in een seizoen, of null zonder datum. Een moment heeft begin = eind.
export function ankerDatums(seizoen, sleutel) {
  if (!seizoen || !kent(sleutel)) return null
  if (isMoment(sleutel)) {
    const d = seizoen.momenten?.[sleutel]
    return echteDatum(d) ? { begin: d, eind: d } : null
  }
  const p = seizoen.periodes?.[sleutel]
  return p && echteDatum(p.begin) && echteDatum(p.eind) && p.eind >= p.begin ? { begin: p.begin, eind: p.eind } : null
}
export const aantalIngevuld = seizoen => [...NAAM.keys()].filter(k => ankerDatums(seizoen, k)).length

// Alleen ingevulde onderdelen, in vaste volgorde
export function seizoenVelden({ momenten = {}, periodes = {} }) {
  const uit = { momenten: {}, periodes: {} }
  for (const [k] of MOMENTEN) if (momenten[k]) uit.momenten[k] = momenten[k]
  for (const [k] of [...PERIODES, ...VAKANTIES]) {
    const p = periodes[k]
    if (p && (p.begin || p.eind)) uit.periodes[k] = { begin: p.begin || '', eind: p.eind || '' }
  }
  return uit
}

// Fouten per onderdeel: { sleutel: { begin?, eind? } }. Leeg laten mag altijd.
export function seizoenFouten(jaar, { momenten = {}, periodes = {} }) {
  const fout = {}
  const zet = (k, veld, tekst) => { (fout[k] ||= {})[veld] ||= tekst }
  const van = seizoenBegin(jaar)
  const tot = seizoenEind(jaar)
  for (const [k] of MOMENTEN) {
    const d = momenten[k]
    if (!d) continue
    if (!echteDatum(d)) zet(k, 'begin', 'Vul een hele datum in, of maak het veld leeg.')
    else if (d < van || d > tot) zet(k, 'begin', `Kies een datum in het seizoen ${seizoenNaam(jaar)} (1 juli tot en met 30 juni).`)
  }
  for (const [k] of [...PERIODES, ...VAKANTIES]) {
    const { begin = '', eind = '' } = periodes[k] || {}
    if (!begin && !eind) continue
    if (!begin) zet(k, 'begin', 'Vul ook een begindatum in.')
    else if (!echteDatum(begin)) zet(k, 'begin', 'Vul een hele datum in, of maak het veld leeg.')
    if (!eind) zet(k, 'eind', 'Vul ook een einddatum in.')
    else if (!echteDatum(eind)) zet(k, 'eind', 'Vul een hele datum in, of maak het veld leeg.')
    if (fout[k]) continue
    if (eind < begin) zet(k, 'eind', 'De einddatum ligt vóór de begindatum.')
    else if (eind < van || begin > tot) zet(k, 'begin', `Deze periode valt buiten het seizoen ${seizoenNaam(jaar)}.`)
  }
  const volgorde = (a, b, tekst) => { if (momenten[a] && momenten[b] && !fout[a] && !fout[b] && momenten[b] < momenten[a]) zet(b, 'begin', tekst) }
  volgorde('eerste-competitiedag', 'laatste-competitiedag', 'De laatste competitiedag ligt vóór de eerste.')
  volgorde('start-seizoen', 'einde-seizoen', 'Het einde van het seizoen ligt vóór de start.')
  return fout
}

// ── Koppeling en standaard ──
const geldigeVorm = k => (isMoment(k.sleutel)
  ? k.vorm === 'volgt' && Number.isInteger(k.weken) && Math.abs(k.weken) <= MAX_WEKEN
  : kent(k.sleutel) && (k.vorm === 'volgt' || k.vorm === 'dag') && k.weken === 0)
const sleutelsZijn = (d, lijst) => !!d && typeof d === 'object' && !Array.isArray(d)
  && Object.keys(d).length === lijst.length && lijst.every(k => k in d)

// Spiegels van geldigeKoppeling en geldigeStandaard in firestore.rules
export const geldigeKoppeling = k => sleutelsZijn(k, ['seizoen', 'sleutel', 'vorm', 'weken'])
  && Number.isInteger(k.seizoen) && k.seizoen >= 2000 && k.seizoen <= 2100 && geldigeVorm(k)
export const geldigeStandaard = k => sleutelsZijn(k, ['sleutel', 'vorm', 'weken'])
  && (geldigeVorm(k) || (k.sleutel === GEEN_MOMENT && k.vorm === 'dag' && k.weken === 0))

export const koppelingGelijk = (a, b) => (!a && !b) || (!!a && !!b
  && ['seizoen', 'sleutel', 'vorm', 'weken'].every(v => a[v] === b[v]))

// De tweede keuze in het formulier: bij een moment het aantal weken, bij een periode de hele periode of een eigen dag
export const hoeWaarde = k => (isMoment(k?.sleutel) ? String(k.weken) : k?.vorm === 'dag' ? 'dag' : 'heel')
export const vanHoe = (sleutel, hoe) => (isMoment(sleutel)
  ? { sleutel, vorm: 'volgt', weken: Number.isInteger(Number(hoe)) ? Number(hoe) : 0 }
  : { sleutel, vorm: sleutel === GEEN_MOMENT || hoe === 'dag' ? 'dag' : 'volgt', weken: 0 })
const wekenTekst = n => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'week' : 'weken'} ${n < 0 ? 'ervoor' : 'erna'}`
export function hoeOpties(sleutel) {
  if (!kent(sleutel)) return []
  if (!isMoment(sleutel)) return [['heel', 'De hele periode'], ['dag', 'Een dag in deze periode']]
  return Array.from({ length: MAX_WEKEN * 2 + 1 }, (_, i) => i - MAX_WEKEN).map(n => [String(n), n ? wekenTekst(n) : 'Op de dag zelf'])
}

// "Eerste competitiedag, 2 weken ervoor" · "Zaalseizoen" · "Een dag in: Meivakantie"
export function koppelingTekst(k) {
  if (!k || !kent(k.sleutel)) return ''
  if (isMoment(k.sleutel)) return k.weken ? `${ankerNaam(k.sleutel)}, ${wekenTekst(k.weken)}` : ankerNaam(k.sleutel)
  return k.vorm === 'dag' ? `Een dag in: ${ankerNaam(k.sleutel)}` : ankerNaam(k.sleutel)
}

// De datums die uit de koppeling volgen, of null (geen datum in het seizoen, of een eigen dag).
// Bij een moment blijft de duur van de uitvoering gelijk (een toernooi van twee dagen blijft twee dagen).
export function datumsUitKoppeling(k, seizoen, { begindatum = '', einddatum = '' } = {}) {
  if (!k || k.vorm !== 'volgt') return null
  const d = ankerDatums(seizoen, k.sleutel)
  if (!d) return null
  if (!isMoment(k.sleutel)) return { begindatum: d.begin, einddatum: d.eind > d.begin ? d.eind : '' }
  const begin = plusDagen(d.begin, k.weken * 7)
  const duur = echteDatum(begindatum) && echteDatum(einddatum) && einddatum > begindatum ? dagNr(einddatum) - dagNr(begindatum) : 0
  return { begindatum: begin, einddatum: duur ? plusDagen(begin, duur) : '' }
}

// Een eigen dag valt binnen de periode (begin en eventueel eind)
export function binnenPeriode(k, seizoen, { begindatum, einddatum = '' }) {
  const d = ankerDatums(seizoen, k.sleutel)
  return !!d && begindatum >= d.begin && (einddatum || begindatum) <= d.eind
}

// Voorstel voor een nieuwe uitvoering uit de standaard van de activiteit: het eerste seizoen waarin het moment nog
// komt (of de periode nog niet voorbij is) en dat nog niet bij een andere regel staat. null = geen voorstel.
export function voorstelUitStandaard(standaard, seizoenen, vandaag, bezet = []) {
  if (!geldigeStandaard(standaard) || standaard.sleutel === GEEN_MOMENT) return null
  for (const s of [...(seizoenen || [])].sort((a, b) => a.jaar - b.jaar)) {
    const d = ankerDatums(s, standaard.sleutel)
    if (!d) continue
    const koppeling = { seizoen: s.jaar, ...standaard }
    if (bezet.some(k => k && k.seizoen === s.jaar && k.sleutel === standaard.sleutel)) continue
    if (standaard.vorm === 'dag') {
      if (d.eind >= vandaag) return { koppeling, begindatum: '', einddatum: '' }
      continue
    }
    const datums = datumsUitKoppeling(koppeling, s)
    if ((datums.einddatum || datums.begindatum) >= vandaag) return { koppeling, ...datums }
  }
  return null
}

// Wat er met de gekoppelde uitvoeringen gebeurt als het seizoen nieuwe datums krijgt. Alleen wat nog niet voorbij is,
// telt mee; wat geweest is, blijft staan zoals het was.
// verschoven: [{ id, begindatum, einddatum }]; buiten: eigen dagen die nu buiten de periode vallen;
// zonderDatum: sleutels die nog gebruikt worden maar in het nieuwe seizoen geen datum meer hebben.
export function seizoenGevolgen(uitvoeringen, seizoen, vandaag) {
  const verschoven = []
  const buiten = []
  const zonderDatum = new Set()
  for (const u of uitvoeringen) {
    const k = u.koppeling
    if (!geldigeKoppeling(k) || k.seizoen !== seizoen.jaar || (u.einddatum || u.begindatum) < vandaag) continue
    if (!ankerDatums(seizoen, k.sleutel)) { zonderDatum.add(k.sleutel); continue }
    if (k.vorm === 'dag') {
      if (!binnenPeriode(k, seizoen, u)) buiten.push(u.id)
      continue
    }
    const d = datumsUitKoppeling(k, seizoen, u)
    if (d.begindatum !== u.begindatum || d.einddatum !== (u.einddatum || '')) verschoven.push({ id: u.id, ...d })
  }
  return { verschoven, buiten, zonderDatum: [...zonderDatum] }
}

// ── Firestore ──
const JAAR = /^20[0-9]{2}$/
const ref = (db, clubId, jaar) => doc(db, 'clubs', clubId, 'seizoenen', String(jaar))
const gelijk = (a, b) => JSON.stringify(seizoenVelden(a)) === JSON.stringify(seizoenVelden(b))
const MAX_VERSCHUIVEN = 400

export async function laadSeizoenen(db, clubId) {
  const snap = await getDocs(collection(db, 'clubs', clubId, 'seizoenen'))
  return snap.docs.filter(d => JAAR.test(d.id)).map(d => ({ jaar: Number(d.id), ...seizoenVelden(d.data()) })).sort((a, b) => a.jaar - b.jaar)
}

// Seizoen opslaan en de gekoppelde uitvoeringen die nog komen mee laten schuiven: alles of niets.
// oud: het seizoen bij het openen van het venster. Fouten: 'seizoen-intussen-gewijzigd', 'moment-in-gebruik' (met
// sleutels) en 'te-veel-uitvoeringen'. Geeft { verschoven, buiten } als aantallen.
export async function bewaarSeizoen(db, clubId, jaar, { oud, velden, vandaag }) {
  const data = seizoenVelden(velden)
  const seizoen = { jaar, ...data }
  const kolom = collection(db, 'clubs', clubId, 'uitvoeringen')
  const gekoppeld = (await getDocsFromServer(query(kolom, where('koppeling.seizoen', '==', jaar)))).docs
    .map(d => ({ id: d.id, ...d.data() })).filter(u => (u.einddatum || u.begindatum) >= vandaag)
  if (gekoppeld.length > MAX_VERSCHUIVEN) throw { code: 'te-veel-uitvoeringen' }
  return runTransaction(db, async t => {
    const r = ref(db, clubId, jaar)
    const s = await t.get(r)
    if (!gelijk(s.exists() ? s.data() : {}, oud)) throw { code: 'seizoen-intussen-gewijzigd' }
    // Opnieuw lezen in de transactie: intussen verwijderd of losgekoppeld telt niet meer mee
    const vers = (await Promise.all(gekoppeld.map(u => t.get(doc(kolom, u.id))))).filter(d => d.exists()).map(d => ({ id: d.id, ...d.data() }))
    const { verschoven, buiten, zonderDatum } = seizoenGevolgen(vers, seizoen, vandaag)
    if (zonderDatum.length) throw { code: 'moment-in-gebruik', sleutels: zonderDatum }
    t.set(r, data)
    for (const { id, ...datums } of verschoven) t.update(doc(kolom, id), datums)
    return { verschoven: verschoven.length, buiten: buiten.length }
  })
}
