// Seizoensbeheer (CK-225), modellaag: per seizoen de datums van periodes en schoolvakanties, en de koppeling van een
// uitvoering daaraan. Zonder DOM: gedeeld door Instellingen → Seizoenen, het formulier van een activiteit, het
// Seizoensplan en de regeltests.
//
// seizoenen/{jaar} (jaar = startjaar als tekst, "2026" = seizoen 2026–2027): { periodes: { sleutel: { begin, eind } } }
//   Een periode zonder datums staat er niet in; zonder eigen datums is het naseizoen de maand na het seizoen. Schoolvakanties staan er ook bij.
// Het begin en het eind van de periodes zijn de peildagen van het seizoen; overgangen hebben een eigen naam (Paul, 18-12-2026).
// Koppeling op een uitvoering: { seizoen, sleutel, vorm, weken }
//   vorm 'begin' of 'eind': een peildag, met 0 tot 12 weken ervoor (negatief) of erna
//   vorm 'volgt': de hele periode
//   vorm 'dag':   een zelfgekozen dag binnen de periode
// begindatum en einddatum blijven altijd op de uitvoering staan: het Seizoensplan en de sortering lezen alleen die.
import { collection, doc, getDocsFromServer, runTransaction, deleteDoc } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'

// De sleutels liggen vast in de gegevens; de namen mogen veranderen (de competitiehelften heten sinds 18-12-2026 zo)
// Volgorde zoals het seizoen loopt: de zomerstop valt in juli, dus vóór het voorseizoen (Paul, 18-12-2026)
export const PERIODES = [
  ['seizoen', 'Seizoen'], ['zomerstop', 'Zomerstop'], ['voorseizoen', 'Voorseizoen'], ['eerste-competitiehelft', 'Najaarscompetitie'],
  ['zaalseizoen', 'Zaalseizoen'], ['tweede-competitiehelft', 'Lentecompetitie'], ['naseizoen', 'Naseizoen'],
]
export const VAKANTIES = [
  ['herfstvakantie', 'Herfstvakantie'], ['kerstvakantie', 'Kerstvakantie'], ['voorjaarsvakantie', 'Voorjaarsvakantie'],
  ['meivakantie', 'Meivakantie'], ['zomervakantie', 'Zomervakantie'],
]
export const ANKERGROEPEN = [['Periodes', PERIODES], ['Schoolvakanties', VAKANTIES]]
export const MAX_WEKEN = 12
const NAAM = new Map(ANKERGROEPEN.flatMap(([, lijst]) => lijst))
export const AANTAL_ANKERS = NAAM.size
export const ankerNaam = sleutel => NAAM.get(sleutel) || ''
export const isPeildag = vorm => vorm === 'begin' || vorm === 'eind'
// Eigen namen voor de overgangen in het seizoen (Paul, 18-12-2026); de rest heet "Begin zomerstop", "Einde zaalseizoen"
const PEILDAGNAAM = {
  'seizoen:begin': 'Seizoensstart', 'seizoen:eind': 'Seizoenseinde', 'voorseizoen:begin': 'Trainingsstart',
  'eerste-competitiehelft:begin': 'Competitiestart', 'zaalseizoen:begin': 'Zaalstart', 'tweede-competitiehelft:begin': 'Veldstart',
}
export const peildagNaam = (sleutel, vorm) => PEILDAGNAAM[`${sleutel}:${vorm}`] || (kent(sleutel) ? `${vorm === 'begin' ? 'Begin' : 'Einde'} ${ankerNaam(sleutel).toLowerCase()}` : '')
const kent = sleutel => NAAM.has(sleutel)

// Waar je seizoenen beheert, zoals het in teksten staat
export const PAD_SEIZOENEN = 'Instellingen → Beheerpagina\'s → Seizoenen'
export const seizoenNaam = jaar => `${jaar}–${jaar + 1}`
const seizoenBegin = jaar => `${jaar}-07-01`
const seizoenEind = jaar => `${jaar + 1}-06-30`
const MAX_NASEIZOEN = 92   // dagen na het einde van het seizoen

// ── Rekenen met datums (UTC, zodat een tijdzone of zomertijd de dag niet verschuift) ──
const dagNr = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86400000
const vanDagNr = n => new Date(n * 86400000).toISOString().slice(0, 10)
export const plusDagen = (datum, n) => vanDagNr(dagNr(datum) + n)
const echteDatum = d => typeof d === 'string' && d !== '' && geldigeDatum(d) && vanDagNr(dagNr(d)) === d

// ── Het seizoen ──
// Een seizoen loopt van 1 juli tot en met 30 juni, net als het boekjaar. Daarna komt het naseizoen: de juli erna, met
// nog een toernooi of evenement van het aflopende seizoen. Die maand is ook de start van het nieuwe seizoen; alleen in
// het naseizoen overlappen twee seizoenen elkaar (Paul, 18-12-2026).
function ingevuldeDatums(seizoen, sleutel) {
  const p = seizoen?.periodes?.[sleutel]
  return p && echteDatum(p.begin) && echteDatum(p.eind) && p.eind >= p.begin ? { begin: p.begin, eind: p.eind } : null
}
// Het naseizoen zonder eigen datums: vanaf de dag na het seizoen tot het einde van die maand
function gewoonNaseizoen(eindSeizoen) {
  const begin = plusDagen(eindSeizoen, 1)
  return { begin, eind: new Date(Date.UTC(+begin.slice(0, 4), +begin.slice(5, 7), 0)).toISOString().slice(0, 10) }
}
// { begin, eind } van een periode in een seizoen, of null zonder datums. Het naseizoen heeft altijd datums.
export function ankerDatums(seizoen, sleutel) {
  if (!seizoen || !kent(sleutel)) return null
  const eigen = ingevuldeDatums(seizoen, sleutel)
  if (eigen || sleutel !== 'naseizoen') return eigen
  return gewoonNaseizoen((ingevuldeDatums(seizoen, 'seizoen') || { eind: seizoenEind(seizoen.jaar) }).eind)
}
export const leegSeizoen = jaar => {
  const seizoen = { begin: seizoenBegin(jaar), eind: seizoenEind(jaar) }
  return { jaar, periodes: { seizoen, naseizoen: gewoonNaseizoen(seizoen.eind) } }
}
// De peildagen van een seizoen op datum: [[sleutel, vorm]]. Alleen van de periodes; een schoolvakantie kies je als periode.
// Sluiten periodes op elkaar aan (of beginnen of eindigen ze tegelijk), dan is die overgang één peildag: die van het
// seizoen zelf, anders het begin van de nieuwe periode (Paul, 18-12-2026). Het naseizoen begint op Seizoenseinde en
// heeft zelf geen peildag: je kiest het als periode.
export function peildagen(seizoen) {
  const per = new Map()
  for (const vorm of ['begin', 'eind']) for (const [k] of PERIODES) {
    const d = k === 'naseizoen' ? null : ankerDatums(seizoen, k)
    if (!d) continue
    const overgang = vorm === 'begin' ? d.begin : plusDagen(d.eind, 1)
    if (!per.has(overgang) || (k === 'seizoen' && per.get(overgang)[0] !== 'seizoen')) per.set(overgang, [k, vorm])
  }
  return [...per].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, p]) => p)
}
// De peildagen op het begin en het einde van één periode: [[naam, datum]]. Sluit een andere periode aan, dan is het einde
// de start daarvan: bij Voorseizoen Trainingsstart en Competitiestart (Paul, 18-12-2026). Een schoolvakantie heeft er geen.
export function peildagenVan(seizoen, sleutel) {
  const d = ankerDatums(seizoen, sleutel)
  if (!d || !PERIODES.some(([k]) => k === sleutel)) return []
  const overgang = (k, vorm) => { const p = ankerDatums(seizoen, k); return vorm === 'begin' ? p.begin : plusDagen(p.eind, 1) }
  const eigen = [d.begin, plusDagen(d.eind, 1)]
  return peildagen(seizoen).filter(([k, vorm]) => eigen.includes(overgang(k, vorm)))
    .map(([k, vorm]) => [peildagNaam(k, vorm), ankerDatums(seizoen, k)[vorm]])
}
// Het startjaar van het seizoen waarin een datum valt, volgens de eigen datums van de seizoenen; anders juli t/m juni
export function seizoenOp(seizoenen, datum) {
  const gewoon = +datum.slice(0, 4) - (+datum.slice(5, 7) >= 7 ? 0 : 1)
  const past = (seizoenen || []).filter(z => { const d = ankerDatums(z, 'seizoen'); return d && d.begin <= datum && datum <= d.eind }).map(z => z.jaar)
  return past.includes(gewoon) || !past.length ? gewoon : past[0]
}
export const aantalIngevuld = seizoen => [...NAAM.keys()].filter(k => ingevuldeDatums(seizoen, k)).length

// Alleen ingevulde onderdelen, in vaste volgorde
export function seizoenVelden({ periodes = {} }) {
  const uit = { periodes: {} }
  for (const [k] of [...PERIODES, ...VAKANTIES]) {
    const p = periodes[k]
    if (p && (p.begin || p.eind)) uit.periodes[k] = { begin: p.begin || '', eind: p.eind || '' }
  }
  return uit
}

// Fouten per onderdeel: { sleutel: { begin?, eind? } }. Leeg laten mag altijd.
export function seizoenFouten(jaar, { periodes = {} }) {
  const fout = {}
  const zet = (k, veld, tekst) => { (fout[k] ||= {})[veld] ||= tekst }
  // Het seizoen mag eigen datums hebben (Paul, 18-12-2026); de andere periodes mogen daar ook in vallen
  const eigen = ankerDatums({ periodes }, 'seizoen')
  const van = eigen && eigen.begin < seizoenBegin(jaar) ? eigen.begin : seizoenBegin(jaar)
  const tot = eigen && eigen.eind > seizoenEind(jaar) ? eigen.eind : seizoenEind(jaar)
  for (const [k] of [...PERIODES, ...VAKANTIES]) {
    const { begin = '', eind = '' } = periodes[k] || {}
    if (!begin && !eind) continue
    if (!begin) zet(k, 'begin', 'Vul ook een begindatum in.')
    else if (!echteDatum(begin)) zet(k, 'begin', 'Vul een hele datum in, of maak het veld leeg.')
    if (!eind) zet(k, 'eind', 'Vul ook een einddatum in.')
    else if (!echteDatum(eind)) zet(k, 'eind', 'Vul een hele datum in, of maak het veld leeg.')
    if (fout[k]) continue
    if (eind < begin) zet(k, 'eind', 'De einddatum ligt vóór de begindatum.')
    else if (k === 'seizoen') {
      // Ruim genoeg voor een andere maandverdeling, maar een typfout in het jaartal valt op
      if (begin < `${jaar}-01-01` || begin > `${jaar}-12-31`) zet(k, 'begin', `Het seizoen ${seizoenNaam(jaar)} begint in ${jaar}.`)
      if (eind < `${jaar + 1}-01-01` || eind > `${jaar + 1}-12-31`) zet(k, 'eind', `Het seizoen ${seizoenNaam(jaar)} eindigt in ${jaar + 1}.`)
    } else if (k === 'naseizoen') {
      const einde = (eigen || { eind: seizoenEind(jaar) }).eind
      if (begin <= einde) zet(k, 'begin', 'Het naseizoen begint na het einde van het seizoen.')
      else if (eind > plusDagen(einde, MAX_NASEIZOEN)) zet(k, 'eind', 'Het naseizoen eindigt uiterlijk drie maanden na het seizoen.')
    } else if (eind < van || begin > tot) zet(k, 'begin', `Deze periode valt buiten het seizoen ${seizoenNaam(jaar)}.`)
  }
  return fout
}

// Twee seizoenen overlappen elkaar niet, behalve in het naseizoen (Paul, 18-12-2026). Geeft { begin?, eind? }.
export function overlapFout(seizoenen, jaar, velden) {
  const nieuw = grenzen([{ jaar, ...velden }], jaar)
  const fout = {}
  for (const z of seizoenen) {
    if (z.jaar === jaar) continue
    const g = grenzen(seizoenen, z.jaar)
    if (nieuw.eind < g.begin || nieuw.begin > g.eind) continue
    if (z.jaar < jaar) fout.begin = `Het seizoen ${seizoenNaam(z.jaar)} is dan nog niet voorbij. Laat dit seizoen later beginnen.`
    else fout.eind = `Het seizoen ${seizoenNaam(z.jaar)} is dan al begonnen. Laat dit seizoen eerder eindigen.`
  }
  return fout
}
// De dagen tussen dit seizoen en het vorige of volgende die bij geen seizoen horen: [{ begin, eind }]
export function seizoenGaten(seizoenen, jaar) {
  const heeft = j => seizoenen.some(z => z.jaar === j)
  return [jaar - 1, jaar].filter(j => heeft(j) && heeft(j + 1))
    .map(j => ({ begin: plusDagen(grenzen(seizoenen, j).eind, 1), eind: plusDagen(grenzen(seizoenen, j + 1).begin, -1) }))
    .filter(g => g.begin <= g.eind)
}

// ── Koppeling van een uitvoering ──
const geldigeVorm = k => kent(k.sleutel) && Number.isInteger(k.weken)
  && (isPeildag(k.vorm) ? Math.abs(k.weken) <= MAX_WEKEN : (k.vorm === 'volgt' || k.vorm === 'dag') && k.weken === 0)
const sleutelsZijn = (d, lijst) => !!d && typeof d === 'object' && !Array.isArray(d)
  && Object.keys(d).length === lijst.length && lijst.every(k => k in d)

// Spiegel van geldigeKoppeling in firestore.rules
export const geldigeKoppeling = k => sleutelsZijn(k, ['seizoen', 'sleutel', 'vorm', 'weken'])
  && Number.isInteger(k.seizoen) && k.seizoen >= 2000 && k.seizoen <= 2100 && geldigeVorm(k)

export const koppelingGelijk = (a, b) => (!a && !b) || (!!a && !!b
  && ['seizoen', 'sleutel', 'vorm', 'weken'].every(v => a[v] === b[v]))

// De twee keuzes in het formulier. Deel: 'begin' of 'eind' (peildag) of 'periode'. Hoe: bij een peildag het aantal weken,
// bij een periode de hele periode of een eigen dag
export const deelVan = k => (isPeildag(k?.vorm) ? k.vorm : 'periode')
export const hoeWaarde = k => (isPeildag(k?.vorm) ? String(k.weken) : k?.vorm === 'dag' ? 'dag' : 'heel')
export const vanHoe = (sleutel, deel, hoe) => (isPeildag(deel)
  ? { sleutel, vorm: deel, weken: Number.isInteger(Number(hoe)) ? Number(hoe) : 0 }
  : { sleutel, vorm: hoe === 'dag' ? 'dag' : 'volgt', weken: 0 })
const wekenTekst = n => `${Math.abs(n)} ${Math.abs(n) === 1 ? 'week' : 'weken'} ${n < 0 ? 'ervoor' : 'erna'}`
export function hoeOpties(deel) {
  if (!isPeildag(deel)) return [['heel', 'De hele periode'], ['dag', 'Een dag erin']]
  return Array.from({ length: MAX_WEKEN * 2 + 1 }, (_, i) => i - MAX_WEKEN).map(n => [String(n), n ? wekenTekst(n) : 'Op de dag zelf'])
}

// "2 weken voor veldstart" · "Einde zaalseizoen" · "Zaalseizoen" · "Een dag in: Meivakantie"
export function koppelingTekst(k) {
  if (!geldigeKoppeling(k)) return ''
  if (isPeildag(k.vorm)) {
    const dag = peildagNaam(k.sleutel, k.vorm)
    const n = Math.abs(k.weken)
    return n ? `${n} ${n === 1 ? 'week' : 'weken'} ${k.weken < 0 ? 'voor' : 'na'} ${dag.toLowerCase()}` : dag
  }
  return k.vorm === 'dag' ? `Een dag in: ${ankerNaam(k.sleutel)}` : ankerNaam(k.sleutel)
}

// De datums die uit de koppeling volgen, of null (geen datum in het seizoen, of een eigen dag).
// Bij een peildag blijft de duur van de uitvoering gelijk (een toernooi van twee dagen blijft twee dagen).
export function datumsUitKoppeling(k, seizoen, { begindatum = '', einddatum = '' } = {}) {
  if (!k || k.vorm === 'dag') return null
  const d = ankerDatums(seizoen, k.sleutel)
  if (!d) return null
  if (!isPeildag(k.vorm)) return { begindatum: d.begin, einddatum: d.eind > d.begin ? d.eind : '' }
  const begin = plusDagen(d[k.vorm], k.weken * 7)
  const duur = echteDatum(begindatum) && echteDatum(einddatum) && einddatum > begindatum ? dagNr(einddatum) - dagNr(begindatum) : 0
  return { begindatum: begin, einddatum: duur ? plusDagen(begin, duur) : '' }
}

// Een eigen dag valt binnen de periode (begin en eventueel eind)
export function binnenPeriode(k, seizoen, { begindatum, einddatum = '' }) {
  const d = ankerDatums(seizoen, k.sleutel)
  return !!d && begindatum >= d.begin && (einddatum || begindatum) <= d.eind
}

// ── Een uitvoering valt binnen één seizoen (Paul, 18-12-2026); een project mag wel over seizoenen heen ──
// { begin, eind, uiterst } van een seizoen: de eigen datums, anders juli tot en met juni; uiterst is het einde van het naseizoen
function grenzen(seizoenen, jaar) {
  const z = seizoenen.find(x => x.jaar === jaar) || { jaar, periodes: {} }
  const { begin, eind } = ankerDatums(z, 'seizoen') || { begin: seizoenBegin(jaar), eind: seizoenEind(jaar) }
  const na = ankerDatums(z, 'naseizoen').eind
  return { begin, eind, uiterst: na > eind ? na : eind }
}
// Het hele tijdvak van een seizoen met het naseizoen erbij: { begin, eind }. Daarop staat het Seizoensplan.
export function seizoenTijdvak(seizoenen, jaar) {
  const g = grenzen(seizoenen || [], jaar)
  return { begin: g.begin, eind: g.uiterst }
}
// Onder welk seizoen een opgeslagen uitvoering in het Seizoensplan staat, precies één: dat van de koppeling, anders dat
// van de begindatum. Valt hij daar helemaal buiten (oude gegevens), dan het seizoen waar hij wel in beeld is.
export function seizoenInPlan(seizoenen, u) {
  const opDatum = seizoenOp(seizoenen, u.begindatum)
  const inBeeld = jaar => { const t = seizoenTijdvak(seizoenen, jaar); return u.begindatum <= t.eind && (u.einddatum || u.begindatum) >= t.begin }
  return [u.koppeling?.seizoen, opDatum, opDatum - 1, opDatum + 1].find(j => Number.isInteger(j) && inBeeld(j)) ?? opDatum
}
// Tussen welke datums een begindatum gekozen mag worden: de ingevoerde seizoenen; zonder seizoenen is alles open (null)
export function seizoenenBereik(seizoenen) {
  if (!seizoenen.length) return null
  const g = seizoenen.map(z => grenzen(seizoenen, z.jaar))
  return { begin: g.map(d => d.begin).sort()[0], eind: g.map(d => d.uiterst).sort().at(-1) }
}
// Het seizoen waarin een uitvoering moet vallen: dat van de koppeling, anders dat van de begindatum. Een eigen datum in
// juli hoort bij het nieuwe seizoen; in het naseizoen valt een uitvoering alleen met een koppeling, of als hij vóór het
// einde van het seizoen begon. { jaar, begin, eind (met het naseizoen erbij) }, of null als de begindatum in geen enkel ingevoerd seizoen valt
export function seizoenVanUitvoering(seizoenen, { begindatum = '', koppeling = null }) {
  const tijdvak = j => ({ jaar: j, ...seizoenTijdvak(seizoenen, j) })
  if (koppeling) return tijdvak(koppeling.seizoen)
  if (!echteDatum(begindatum)) return null
  const jaar = seizoenOp(seizoenen, begindatum)
  const kandidaten = seizoenen.length ? [jaar, ...seizoenen.map(z => z.jaar)].filter(j => seizoenen.some(z => z.jaar === j)) : [jaar]
  for (const j of kandidaten) { const g = grenzen(seizoenen, j); if (g.begin <= begindatum && begindatum <= g.eind) return tijdvak(j) }
  return null
}
// De fout bij een uitvoering die niet binnen één seizoen valt: {}, { begin } of { eind }
export function buitenSeizoenFout(seizoenen, u) {
  const s = seizoenVanUitvoering(seizoenen, u)
  if (!s) {
    const na = seizoenen.find(z => { const d = ankerDatums(z, 'naseizoen'); return d.begin <= u.begindatum && u.begindatum <= d.eind })
    return { begin: na
      ? `Deze datum valt in het naseizoen van ${seizoenNaam(na.jaar)}. Kies bij Wanneer Naseizoen en dan Een dag erin, of voeg het volgende seizoen eerst toe bij ${PAD_SEIZOENEN}.`
      : `Deze datum valt buiten de ingevoerde seizoenen. Kies een andere datum, of voeg het seizoen eerst toe bij ${PAD_SEIZOENEN}.` }
  }
  const buiten = `buiten het seizoen ${seizoenNaam(s.jaar)}`
  if (u.begindatum < s.begin || u.begindatum > s.eind) return { begin: `Deze datum valt ${buiten}.` }
  return u.einddatum && u.einddatum > s.eind ? { eind: `De einddatum valt ${buiten}. Een activiteit loopt niet door in een ander seizoen.` } : {}
}
// Het aantal weken voor of na een peildag dat nog binnen het seizoen valt; de dag zelf mag altijd
export function wekenBinnenSeizoen(seizoenen, jaar, sleutel, vorm, weken) {
  const d = ankerDatums(seizoenen.find(z => z.jaar === jaar), sleutel)
  if (!d || !weken) return true
  const g = seizoenTijdvak(seizoenen, jaar), dag = plusDagen(d[vorm], weken * 7)
  return g.begin <= dag && dag <= g.eind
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

// Uitvoeringen die nu binnen dit seizoen vallen maar er met de nieuwe datums buiten komen, na het meeschuiven.
// Wat al eerder buiten het seizoen viel, houdt niets tegen. Geeft de uitvoeringen met hun nieuwe datums.
export function valtBuitenSeizoen(uitvoeringen, seizoenen, seizoen, verschoven = []) {
  const na = [...seizoenen.filter(z => z.jaar !== seizoen.jaar), seizoen]
  const datums = new Map(verschoven.map(({ id, ...d }) => [id, d]))
  const past = (lijst, u) => !Object.keys(buitenSeizoenFout(lijst, u)).length
  return uitvoeringen.filter(u => seizoenVanUitvoering(seizoenen, u)?.jaar === seizoen.jaar && past(seizoenen, u))
    .map(u => ({ ...u, ...datums.get(u.id) })).filter(u => !past(na, u))
}

// ── Firestore ──
const JAAR = /^20[0-9]{2}$/
const ref = (db, clubId, jaar) => doc(db, 'clubs', clubId, 'seizoenen', String(jaar))
const gelijk = (a, b) => JSON.stringify(seizoenVelden(a)) === JSON.stringify(seizoenVelden(b))
const MAX_VERSCHUIVEN = 400

export async function laadSeizoenen(db, clubId) {
  const snap = await getDocsFromServer(collection(db, 'clubs', clubId, 'seizoenen'))
  return snap.docs.filter(d => JAAR.test(d.id)).map(d => ({ jaar: Number(d.id), ...seizoenVelden(d.data()) })).sort((a, b) => a.jaar - b.jaar)
}

// Seizoen opslaan en de gekoppelde uitvoeringen die nog komen mee laten schuiven: alles of niets.
// oud: het seizoen bij het openen van het venster, of null bij een nieuw seizoen. Fouten: 'seizoen-bestaat',
// 'seizoen-intussen-gewijzigd' (ook: intussen verwijderd), 'periode-in-gebruik' (met
// sleutels), 'uitvoeringen-buiten-seizoen' (met uitvoeringen) en 'te-veel-uitvoeringen'. Geeft { verschoven, buiten } als aantallen.
export async function bewaarSeizoen(db, clubId, jaar, { oud, velden, vandaag }) {
  const data = seizoenVelden(velden)
  const seizoen = { jaar, ...data }
  const kolom = collection(db, 'clubs', clubId, 'uitvoeringen')
  const [alle, seizoenen] = await Promise.all([laadAlleUitvoeringen(db, clubId), laadSeizoenen(db, clubId)])
  const gekoppeld = alle.filter(u => u.koppeling?.seizoen === jaar && (u.einddatum || u.begindatum) >= vandaag)
  if (gekoppeld.length > MAX_VERSCHUIVEN) throw { code: 'te-veel-uitvoeringen' }
  return runTransaction(db, async t => {
    const r = ref(db, clubId, jaar)
    const s = await t.get(r)
    if (!oud && s.exists()) throw { code: 'seizoen-bestaat' }
    if (oud && (!s.exists() || !gelijk(s.data(), oud))) throw { code: 'seizoen-intussen-gewijzigd' }
    // Opnieuw lezen in de transactie: intussen verwijderd of losgekoppeld telt niet meer mee
    const vers = (await Promise.all(gekoppeld.map(u => t.get(doc(kolom, u.id))))).filter(d => d.exists()).map(d => ({ id: d.id, ...d.data() }))
    const { verschoven, buiten, zonderDatum } = seizoenGevolgen(vers, seizoen, vandaag)
    if (zonderDatum.length) throw { code: 'periode-in-gebruik', sleutels: zonderDatum }
    const actueel = new Map(vers.map(u => [u.id, u]))
    const ids = new Set(gekoppeld.map(u => u.id))
    const los = valtBuitenSeizoen(alle.filter(u => !ids.has(u.id) || actueel.has(u.id)).map(u => actueel.get(u.id) || u), seizoenen, seizoen, verschoven)
    if (los.length) throw { code: 'uitvoeringen-buiten-seizoen', uitvoeringen: los }
    t.set(r, data)
    for (const { id, ...datums } of verschoven) t.update(doc(kolom, id), datums)
    return { verschoven: verschoven.length, buiten: buiten.length }
  })
}

async function laadAlleUitvoeringen(db, clubId) {
  return (await getDocsFromServer(collection(db, 'clubs', clubId, 'uitvoeringen'))).docs.map(d => ({ id: d.id, ...d.data() }))
}

// Aantal uitvoeringen, ook voorbije, die bij dit seizoen horen: eraan gekoppeld, of met een eigen datum erin
export async function telSeizoenGebruik(db, clubId, jaar) {
  const [alle, seizoenen] = await Promise.all([laadAlleUitvoeringen(db, clubId), laadSeizoenen(db, clubId)])
  return alle.filter(u => seizoenVanUitvoering(seizoenen, u)?.jaar === jaar).length
}

// Seizoen verwijderen; alleen als er geen uitvoering bij hoort ('seizoen-in-gebruik', met het aantal)
export async function verwijderSeizoen(db, clubId, jaar) {
  const aantal = await telSeizoenGebruik(db, clubId, jaar)
  if (aantal) throw { code: 'seizoen-in-gebruik', aantal }
  await deleteDoc(ref(db, clubId, jaar))
}
