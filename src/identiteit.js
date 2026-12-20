// Missie en waarden van de club (CK-211a), modellaag. Elke versie is een eigen document in clubs/{clubId}/identiteit
// met een vaste set velden per soort: 'missie' heeft tekst, 'waarde' (CK-250) is één versie van één waarde: naam, uitleg,
// waardeId (welke waarde) en volgorde. 'waarden' is de oude vorm: alle waarden samen als lijst {naam, uitleg}; die blijft
// bewaard en geldt alleen nog zolang er geen losse waarde is vastgesteld. Een concept is vrij te wijzigen.
// 'ambitie' (CK-260) is één versie van één ambitie met al haar doelen en tactieken (onderdelen). Na vaststellen
// mogen alleen de teksten, volgorde en openbaar veranderen. Een beheerder mag elke versie verwijderen, ook een
// vastgestelde (CK-249). Welke versie geldt, bepaalt alleen de app. Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc, deleteField, query, where, writeBatch } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'

export const MAX_TEKST = 500
export const MAX_WAARDEN = 10
export const MAX_VOLGORDE = 99
export const MAX_NAAM = 40
export const MAX_UITLEG = 200
export const MAX_REDEN = 120
export const MAX_AMBITIE_TITEL = 80
export const MAX_AMBITIE_BESCHRIJVING = 300
export const MAX_RESULTAAT = 300
export const MAX_DOMEINEN = 20
export const MAX_ONDERDELEN = 40   // doelen en tactieken samen, per ambitie

export const VASTGESTELD_DOOR = [['alv', 'ALV'], ['bestuur', 'Bestuur'], ['commissie', 'Commissie']]
export const DOOR_LABEL = Object.fromEntries(VASTGESTELD_DOOR)
const DOOR_ZIN = { alv: 'de ALV', bestuur: 'het bestuur', commissie: 'een commissie' }

const BASIS = ['soort', 'status', 'geldigVanaf', 'vastgesteldDoor', 'besluitdatum', 'reden', 'openbaar']
const VELDEN = { missie: [...BASIS, 'tekst'], waarden: [...BASIS, 'waarden'], waarde: [...BASIS, 'waardeId', 'volgorde', 'naam', 'uitleg'],
  ambitie: [...BASIS, 'ambitieId', 'titel', 'beschrijving'] }
// Mag erbij staan (CK-257, CK-258): gearchiveerd, en het nummer dat een versie bij het vaststellen krijgt
const BLOK = ['volgorde', 'vanaf', 'tot', 'domeinen', 'onderdelen']   // bij een ambitie sinds CK-260: alle vijf of geen
const MAG_ERBIJ = { waarde: ['gearchiveerd', 'nummer'], missie: ['nummer'], ambitie: [...BLOK, 'gearchiveerd', 'nummer'] }
// Waarmee de versies van één waarde of één ambitie (CK-254) bij elkaar horen
const SLEUTEL = { waarde: 'waardeId', ambitie: 'ambitieId' }

// Stuur-, opmaak- en scheidingstekens (zoals geenStuurtekens in firestore.rules) worden een spatie; één regel, geen dubbele spaties
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerTekst = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()

const schoneTekst = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max && v === v.trim() && !STUUR.test(v)
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => k !== 'id' && !MAG_ERBIJ[d.soort]?.includes(k))
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}

const ID = /^[A-Za-z0-9_-]{1,100}$/
const geldigeDomeinen = l => Array.isArray(l) && l.length <= MAX_DOMEINEN && l.every(x => typeof x === 'string' && ID.test(x)) && new Set(l).size === l.length
const geldigePeriode = d => typeof d.vanaf === 'string' && typeof d.tot === 'string' && geldigeDatum(d.vanaf) && geldigeDatum(d.tot)
  && (d.vanaf === '' || d.tot === '' || d.tot >= d.vanaf)

// ── Doelen en tactieken in een versie van een ambitie (CK-260) ──
// bovenId leeg = strategisch doel, anders het id van het doel waar de tactiek bij hoort. De volgorde is die van de lijst.
const ONDERDEEL = ['id', 'bovenId', 'titel', 'beschrijving', 'resultaat', 'domeinen', 'vanaf', 'tot']
export const onderdeelVelden = (o = {}) => ({
  id: String(o.id || ''), bovenId: String(o.bovenId || ''), titel: normaliseerTekst(o.titel), beschrijving: normaliseerTekst(o.beschrijving),
  resultaat: normaliseerTekst(o.resultaat), domeinen: [...new Set((o.domeinen || []).map(String))], vanaf: o.vanaf || '', tot: o.tot || '',
})
// De regels controleren alleen het aantal (zij kennen geen lussen); de inhoud controleert de app
export function geldigeOnderdelen(l) {
  return Array.isArray(l) && l.length <= MAX_ONDERDELEN && new Set(l.map(o => o?.id)).size === l.length
    && l.every(o => o && typeof o === 'object' && Object.keys(o).sort().join() === [...ONDERDEEL].sort().join()
      && typeof o.id === 'string' && ID.test(o.id) && (o.bovenId === '' || l.some(b => b.id === o.bovenId && b.bovenId === ''))
      && schoneTekst(o.titel, 1, MAX_AMBITIE_TITEL) && schoneTekst(o.beschrijving, 0, MAX_AMBITIE_BESCHRIJVING) && schoneTekst(o.resultaat, 0, MAX_RESULTAAT)
      && geldigeDomeinen(o.domeinen) && geldigePeriode(o))
}

export function geldigeWaarde(w) {
  return !!w && typeof w === 'object' && !Array.isArray(w) && precies(w, ['naam', 'uitleg'])
    && schoneTekst(w.naam, 1, MAX_NAAM) && schoneTekst(w.uitleg, 1, MAX_UITLEG)
}

const geldigeVolgorde = n => Number.isInteger(n) && n >= 1 && n <= MAX_VOLGORDE

// Spiegel van geldigeIdentiteit in firestore.rules
export function geldigeIdentiteit(d) {
  if (!d || typeof d !== 'object' || !Object.hasOwn(VELDEN, d.soort) || !precies(d, VELDEN[d.soort])) return false
  const inhoud = d.soort === 'missie'
    ? schoneTekst(d.tekst, 1, MAX_TEKST)
    : d.soort === 'ambitie' ? schoneTekst(d.titel, 1, MAX_AMBITIE_TITEL) && schoneTekst(d.beschrijving, 0, MAX_AMBITIE_BESCHRIJVING)
      && typeof d.ambitieId === 'string' && ID.test(d.ambitieId) && d.vastgesteldDoor !== 'commissie'
      && (!BLOK.some(k => Object.hasOwn(d, k)) || (geldigeVolgorde(d.volgorde) && geldigePeriode(d) && geldigeDomeinen(d.domeinen) && geldigeOnderdelen(d.onderdelen)))
    : d.soort === 'waarde' ? schoneTekst(d.naam, 1, MAX_NAAM) && schoneTekst(d.uitleg, 1, MAX_UITLEG)
      && typeof d.waardeId === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(d.waardeId) && geldigeVolgorde(d.volgorde)
    : Array.isArray(d.waarden) && d.waarden.length >= 1 && d.waarden.length <= MAX_WAARDEN && d.waarden.every(geldigeWaarde)
  if (!inhoud) return false
  if (Object.hasOwn(d, 'gearchiveerd') && !(typeof d.gearchiveerd === 'string' && d.gearchiveerd !== '' && geldigeDatum(d.gearchiveerd))) return false
  if (Object.hasOwn(d, 'nummer') && !(Number.isInteger(d.nummer) && d.nummer >= 1 && d.nummer <= 999)) return false
  if (!['concept', 'vastgesteld'].includes(d.status)) return false
  if (typeof d.geldigVanaf !== 'string' || !geldigeDatum(d.geldigVanaf)) return false
  if (typeof d.besluitdatum !== 'string' || !geldigeDatum(d.besluitdatum)) return false
  if (!['', ...Object.keys(DOOR_LABEL)].includes(d.vastgesteldDoor)) return false
  if (!schoneTekst(d.reden, 0, MAX_REDEN) || typeof d.openbaar !== 'boolean') return false
  if (d.status === 'concept') return d.openbaar === false
  return d.geldigVanaf !== '' && d.besluitdatum !== '' && d.vastgesteldDoor !== '' && d.besluitdatum <= d.geldigVanaf
}

// Spiegel van de update-regel: een concept mag alles (behalve de soort), een vastgestelde versie alleen tekst of
// naam/uitleg (bij een oude set: aantal gelijk), volgorde en openbaar (besluit Paul, 13-12-2026). Bij welke waarde een
// versie hoort, wijzigt nooit (CK-250). Het besluit mag nog wijzigen zolang de versie niet is ingegaan (CK-252)
export function toegestaneWijziging(oud, nieuw, vandaag) {
  if (!geldigeIdentiteit(nieuw) || nieuw.soort !== oud.soort || nieuw.waardeId !== oud.waardeId || nieuw.ambitieId !== oud.ambitieId) return false
  if (oud.status === 'concept') return true
  return nieuw.status === 'vastgesteld'
    && (oud.geldigVanaf > vandaag || ['geldigVanaf', 'vastgesteldDoor', 'besluitdatum', 'reden', 'nummer'].every(k => nieuw[k] === oud[k]))
    && (nieuw.soort !== 'waarden' || nieuw.waarden.length === oud.waarden.length)
    && (!oud.onderdelen || nieuw.onderdelen?.length === oud.onderdelen.length)
}

// Het hele document; ontbrekende velden worden leeg, een concept is nooit openbaar
export function identiteitVelden(soort, v = {}) {
  const status = v.status === 'vastgesteld' ? 'vastgesteld' : 'concept'
  const basis = {
    soort, status,
    geldigVanaf: v.geldigVanaf || '', vastgesteldDoor: v.vastgesteldDoor || '', besluitdatum: v.besluitdatum || '',
    reden: normaliseerTekst(v.reden), openbaar: status === 'vastgesteld' && v.openbaar === true,
  }
  if (v.nummer && soort !== 'waarden') basis.nummer = v.nummer
  if (v.gearchiveerd && SLEUTEL[soort]) basis.gearchiveerd = v.gearchiveerd
  if (soort === 'missie') return { ...basis, tekst: normaliseerTekst(v.tekst) }
  if (soort === 'waarde') return { ...basis, waardeId: v.waardeId || '', volgorde: v.volgorde || 1, naam: normaliseerTekst(v.naam), uitleg: normaliseerTekst(v.uitleg) }
  if (soort === 'ambitie') return { ...basis, ambitieId: v.ambitieId || '', titel: normaliseerTekst(v.titel), beschrijving: normaliseerTekst(v.beschrijving),
    ...(v.onderdelen ? { volgorde: v.volgorde || 1, vanaf: v.vanaf || '', tot: v.tot || '', domeinen: [...new Set((v.domeinen || []).map(String))], onderdelen: v.onderdelen.map(onderdeelVelden) } : {}) }
  return { ...basis, waarden: (v.waarden || []).map(w => ({ naam: normaliseerTekst(w.naam), uitleg: normaliseerTekst(w.uitleg) })) }
}

const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']

// "12 juni 2026"; alleen splitsen, nooit new Date() (tijdzone)
export function datumVoluit(datum) {
  if (!datum || !geldigeDatum(datum)) return ''
  const [jaar, maand, dag] = datum.split('-')
  return `${Number(dag)} ${MAANDEN[Number(maand) - 1]} ${jaar}`
}

export const doorZin = v => DOOR_ZIN[v] || ''
export const doorLabel = v => DOOR_LABEL[v] || ''
// "Vastgesteld door de ALV op 12 juni 2026"
export const besluitTekst = x => `Vastgesteld door ${doorZin(x.vastgesteldDoor)} op ${datumVoluit(x.besluitdatum)}`

// Alle versies die bij dezelfde missie, set, waarde of ambitie horen
export const familie = (lijst, x) => lijst.filter(v => v.soort === x.soort && (!SLEUTEL[x.soort] || v[SLEUTEL[x.soort]] === x[SLEUTEL[x.soort]]))

// Voor een waarde eerst familie(): deze functies vergelijken alle versies van de soort
const vastgesteld = (lijst, soort) => lijst.filter(x => x.soort === soort && x.status === 'vastgesteld' && geldigeDatum(x.geldigVanaf) && x.geldigVanaf)
// Nieuwste eerst: hoogste geldigVanaf, dan laatste besluitdatum, dan het nummer (bij waarden en de missie, CK-257), dan id
const nieuwsteEerst = (a, b) => b.geldigVanaf.localeCompare(a.geldigVanaf)
  || String(b.besluitdatum).localeCompare(String(a.besluitdatum)) || (b.nummer || 0) - (a.nummer || 0) || String(b.id).localeCompare(String(a.id))

export function geldendeVersie(lijst, soort, vandaag) {
  return vastgesteld(lijst, soort).filter(x => x.geldigVanaf <= vandaag).sort(nieuwsteEerst)[0] || null
}

export function eerdereVersies(lijst, soort, vandaag) {
  const geldend = geldendeVersie(lijst, soort, vandaag)
  return vastgesteld(lijst, soort).filter(x => x.geldigVanaf <= vandaag && x !== geldend).sort(nieuwsteEerst)
}

// De eerstvolgende vastgestelde versie die nog moet ingaan; null als die er niet is
export function komendeVersie(lijst, soort, vandaag) {
  return vastgesteld(lijst, soort).filter(x => x.geldigVanaf > vandaag).sort((a, b) => -nieuwsteEerst(a, b))[0] || null
}

// 'concept' | 'geldend' | 'vervangen' | 'komend'
export function versieStand(x, lijst, vandaag) {
  if (x.status !== 'vastgesteld') return 'concept'
  if (x.geldigVanaf > vandaag) return 'komend'
  return geldendeVersie(familie(lijst, x), x.soort, vandaag) === x ? 'geldend' : 'vervangen'
}

// Versie 1, 2, 3 van een waarde (CK-256) of de missie (CK-258): geteld op datum; het opgeslagen nummer telt alleen bij
// versies van dezelfde dag (CK-257). Een concept krijgt het volgende nummer. De app
// laat alleen de nieuwste vastgestelde versie verwijderen, dus een nummer verschuift niet.
export function versieNummer(x, lijst) {
  const vast = vastgesteld(familie(lijst, x), x.soort).sort(nieuwsteEerst).reverse()
  const i = vast.findIndex(v => v.id === x.id)
  return (i < 0 ? vast.length : i) + 1
}

// De nieuwste vastgestelde versie van dezelfde waarde, ook als die nog moet ingaan; null als die er niet is
export const nieuwsteVast = (lijst, x, behalve = null) =>
  vastgesteld(familie(lijst, x), x.soort).filter(v => v.id !== behalve).sort(nieuwsteEerst)[0] || null

// Waarom deze datum van de ALV niet kan, of '' (CK-256): niet in de toekomst en niet vóór de vorige versie. Dezelfde dag mag
// (Paul, 20-12-2026): het nummer bepaalt dan welke de laatste is.
export function alvDatumFout(datum, x, lijst, vandaag) {
  if (datum > vandaag) return 'De datum mag niet in de toekomst liggen.'
  const vorige = nieuwsteVast(lijst, x, x.id)
  if (!vorige || datum >= vorige.geldigVanaf) return ''
  const versie = `Versie ${versieNummer(vorige, lijst.filter(v => v.id !== x.id))}`
  const vanaf = datumVoluit(vorige.geldigVanaf)
  return vorige.geldigVanaf > vandaag ? `${versie} gaat pas in op ${vanaf}. Wijzig eerst het besluit van die versie, of verwijder haar.`
    : `${versie} geldt vanaf ${vanaf}. Kies die datum of later.`
}

export const conceptVan = (lijst, soort, behalve = null) => lijst.find(x => x.soort === soort && x.status !== 'vastgesteld' && x.id !== behalve) || null

// Fouten in de volgorde van het formulier. v: { soort, status, tekst of naam en uitleg, geldigVanaf, besluitdatum,
// vastgesteldDoor, reden, vanafHalf, besluitHalf } (genormaliseerd). Geeft { tekst?, naam?, uitleg?, geldigVanaf?,
// besluitdatum?, vastgesteldDoor?, reden? }.
export function identiteitFouten(v) {
  const f = {}
  const controleer = (k, max, leeg) => {
    if (!v[k]) f[k] = leeg
    else if (v[k].length > max) f[k] = `Gebruik maximaal ${max} tekens (nu ${v[k].length}).`
  }
  if (v.soort === 'missie') controleer('tekst', MAX_TEKST, 'Vul de tekst in.')
  else if (v.soort === 'ambitie') controleer('titel', MAX_AMBITIE_TITEL, 'Vul een titel in.')
  else {
    controleer('naam', MAX_NAAM, 'Vul een naam in.')
    controleer('uitleg', MAX_UITLEG, 'Vul een uitleg in.')
  }
  if (v.vanafHalf || !geldigeDatum(v.geldigVanaf)) f.geldigVanaf = 'Vul een hele datum in.'
  if (v.besluitHalf || !geldigeDatum(v.besluitdatum)) f.besluitdatum = 'Vul een hele datum in.'
  if (v.status === 'vastgesteld') {
    if (!f.geldigVanaf && !v.geldigVanaf) f.geldigVanaf = 'Kies een datum.'
    if (!f.besluitdatum && !v.besluitdatum) f.besluitdatum = 'Kies een datum.'
    if (!v.vastgesteldDoor) f.vastgesteldDoor = 'Maak een keuze.'
    if (!f.geldigVanaf && !f.besluitdatum && v.besluitdatum > v.geldigVanaf) f.besluitdatum = 'Mag niet na Geldig vanaf liggen.'
  }
  if (v.reden.length > MAX_REDEN) f.reden = `Gebruik maximaal ${MAX_REDEN} tekens (nu ${v.reden.length}).`
  return f
}

// Fouten bij de velden van een ambitie (soort 'ambitie'), doel of tactiek ('doel' of 'tactiek'), in de volgorde van het
// formulier. v: genormaliseerd, plus vanafHalf en totHalf (onvolledige datum). doelen: de ids waar een tactiek bij kan horen.
export function onderdeelFouten(v, soort, doelen = []) {
  const f = {}
  const max = (k, n) => { if ((v[k] || '').length > n) f[k] = `Gebruik maximaal ${n} tekens (nu ${v[k].length}).` }
  if (soort === 'tactiek' && !doelen.includes(v.bovenId)) f.bovenId = 'Kies een strategisch doel.'
  if (!v.titel) f.titel = 'Vul een titel in.'
  max('titel', MAX_AMBITIE_TITEL); max('beschrijving', MAX_AMBITIE_BESCHRIJVING); max('resultaat', MAX_RESULTAAT)
  if (v.vanafHalf || !geldigeDatum(v.vanaf)) f.vanaf = 'Vul een hele datum in.'
  if (v.totHalf || !geldigeDatum(v.tot)) f.tot = 'Vul een hele datum in.'
  if (!f.vanaf && !f.tot && v.vanaf && v.tot && v.tot < v.vanaf) f.tot = 'Mag niet vóór Vanaf liggen.'
  if (v.domeinen.length > MAX_DOMEINEN) f.domeinen = `Kies hoogstens ${MAX_DOMEINEN} domeinen.`
  return f
}

// Zonder de volgorde: schuiven in de lijst is geen andere tekst
const vergelijk = x => JSON.stringify({ ...identiteitVelden(x.soort, x), volgorde: 0 })
const zelfdeIdentiteit = (a, b) => vergelijk(a) === vergelijk(b)

// ── Waarden per stuk (CK-250) ──
const naamSleutel = t => normaliseerTekst(t).toLocaleLowerCase('nl')

// Per waarde of ambitie: { waardeId of ambitieId, versies, geldend, komend: [], eerdere: [], concept }
export function perStuk(lijst, soort, vandaag) {
  const k = SLEUTEL[soort]
  return [...new Set(lijst.filter(x => x.soort === soort).map(x => x[k]))].map(id => {
    const versies = familie(lijst, { soort, [k]: id })
    return {
      [k]: id, versies,
      geldend: geldendeVersie(versies, soort, vandaag),
      komend: versies.filter(x => versieStand(x, lijst, vandaag) === 'komend').sort((a, b) => a.geldigVanaf.localeCompare(b.geldigVanaf)),
      eerdere: eerdereVersies(versies, soort, vandaag),
      concept: conceptVan(versies, soort),
    }
  })
}

// Eén regel per waarde, in volgorde. Een waarde is gearchiveerd (CK-257) als een van haar versies die datum heeft; die
// staan alleen in waardenArchief, het laatst gearchiveerd eerst.
// Ambities werken net zo (CK-260); die hebben in waardeId hun ambitieId, zodat dezelfde schermen werken.
export const waardenPerStuk = (lijst, vandaag, soort = 'waarde') => alleStuks(lijst, vandaag, soort).filter(w => !w.gearchiveerd)
export const waardenArchief = (lijst, vandaag, soort = 'waarde') => alleStuks(lijst, vandaag, soort).filter(w => w.gearchiveerd)
  .sort((a, b) => b.gearchiveerd.localeCompare(a.gearchiveerd))
function alleStuks(lijst, vandaag, soort) {
  return perStuk(lijst, soort, vandaag).map(w => ({ ...w, waardeId: w[SLEUTEL[soort]], volgorde: Math.min(...w.versies.map(x => x.volgorde || MAX_VOLGORDE)), gearchiveerd: w.versies.find(x => x.gearchiveerd)?.gearchiveerd || '' })).sort((a, b) => a.volgorde - b.volgorde || a.waardeId.localeCompare(b.waardeId))
}

// Wat leden zien. De oude set geldt zolang er geen enkele losse waarde is vastgesteld.
// { set: de oude set of null, waarden: [versie of {naam, uitleg}], stuks: de losse waarden die gelden, komend: eerstvolgende
// datum of '', eerdere: [oude set] }
export function waardenNu(lijst, vandaag) {
  const sets = lijst.filter(x => x.soort === 'waarden')
  const set = geldendeVersie(sets, 'waarden', vandaag)
  const eerdereSets = eerdereVersies(sets, 'waarden', vandaag)
  if (!lijst.some(x => x.soort === 'waarde' && x.status === 'vastgesteld')) {
    return { set, waarden: set?.waarden || [], stuks: [], komend: komendeVersie(sets, 'waarden', vandaag)?.geldigVanaf || '', eerdere: eerdereSets }
  }
  const stuks = waardenPerStuk(lijst, vandaag)
  const gelden = stuks.filter(w => w.geldend)
  return {
    set: null, waarden: gelden.map(w => w.geldend), stuks: gelden,
    komend: stuks.flatMap(w => w.komend.map(x => x.geldigVanaf)).sort()[0] || '', eerdere: eerdereSets,
  }
}

// Een andere waarde die nu geldt, nog ingaat of in concept staat met dezelfde naam
export const zelfdeNaam = (stuks, naam, waardeId) => stuks.some(w => w.waardeId !== waardeId
  && [w.geldend, w.concept, ...w.komend].some(x => x && naamSleutel(x.naam ?? x.titel) === naamSleutel(naam)))

// De oude set als losse waarden, met hetzelfde besluit. Een set die nog ingaat of een concept wordt per waarde een nieuwe
// versie, alleen waar de tekst anders is. Herkend aan de naam. Geeft { nieuw: [{ id, ...velden }], weg: [naam] }; weg = staat
// nu in de set, maar niet meer in een latere set: dat kan niet mee, de beheerder verwijdert zo'n waarde zelf.
export function setNaarStuks(lijst, vandaag) {
  const sets = lijst.filter(x => x.soort === 'waarden')
  const bronnen = [geldendeVersie(sets, 'waarden', vandaag),
    ...sets.filter(x => versieStand(x, sets, vandaag) === 'komend').sort((a, b) => a.geldigVanaf.localeCompare(b.geldigVanaf)),
    conceptVan(sets, 'waarden')].filter(Boolean)
  const nieuw = []
  const laatste = new Map()   // naam → de laatst gemaakte versie
  for (const set of bronnen) {
    set.waarden.forEach((w, i) => {
      const oud = laatste.get(naamSleutel(w.naam))
      if (oud && normaliseerTekst(oud.uitleg) === normaliseerTekst(w.uitleg)) return
      const id = `${set.id}-${i + 1}`
      const x = { id, ...identiteitVelden('waarde', { ...set, naam: w.naam, uitleg: w.uitleg, waardeId: oud?.waardeId || id, volgorde: oud?.volgorde || laatste.size + 1 }) }
      nieuw.push(x)
      laatste.set(naamSleutel(w.naam), x)
    })
  }
  const over = new Set((bronnen.at(-1)?.waarden || []).map(w => naamSleutel(w.naam)))
  return { nieuw, weg: (bronnen[0]?.waarden || []).filter(w => !over.has(naamSleutel(w.naam))).map(w => w.naam) }
}

// Wat er na het verwijderen van een vastgestelde versie geldt, voor de bevestigvraag (CK-249)
export function naVerwijderen(x, lijst, vandaag) {
  return {
    wijzigt: versieStand(x, lijst, vandaag) === 'geldend',
    versie: geldendeVersie(familie(lijst, x).filter(v => v !== x), x.soort, vandaag),
  }
}

const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'identiteit')

// alleenVast: alleen vastgestelde versies; anders dan een beheerder mag een lid geen concepten lezen (CK-233)
export async function laadIdentiteit(db, clubId, { alleenVast = false } = {}) {
  const k = kolom(db, clubId)
  return (await getDocsFromServer(alleenVast ? query(k, where('status', '==', 'vastgesteld')) : k)).docs.map(d => ({ id: d.id, ...d.data() }))
}

// id = null: nieuwe versie (concept of meteen vastgesteld); er mag per missie of waarde maar één concept zijn (alleen de app).
// Een waarde zonder waardeId (of een ambitie zonder ambitieId) is nieuw: het id van de eerste versie wordt haar id.
// oud: de versie zoals de gebruiker hem zag; is hij intussen veranderd, dan { code: 'intussen-gewijzigd' } (CK-249).
// Geeft het id.
export async function bewaarIdentiteit(db, clubId, { id = null, velden, oud = null }) {
  const data = identiteitVelden(velden.soort, velden)
  if (data.status === 'concept' && conceptVan(familie(await laadIdentiteit(db, clubId), data), data.soort, id)) throw { code: 'concept-bestaat' }
  if (id) {
    const ref = doc(kolom(db, clubId), id)
    const nu = await getDoc(ref)
    if (!nu.exists()) throw { code: 'not-found' }
    if (oud && !zelfdeIdentiteit(oud, nu.data())) throw { code: 'intussen-gewijzigd' }
    await setDoc(ref, { ...data, ...(data.volgorde && nu.data().volgorde ? { volgorde: nu.data().volgorde } : {}) })
    return id
  }
  const ref = doc(kolom(db, clubId))
  const sleutel = SLEUTEL[data.soort]
  if (sleutel && !data[sleutel]) data[sleutel] = ref.id
  await setDoc(ref, data)
  return ref.id
}

export async function verwijderIdentiteit(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  await deleteDoc(ref)
}

// Zet de oude set om in losse waarden (CK-250), in één keer. De sets zelf blijven bewaard. Vaste ids: twee keer tegelijk
// omzetten geeft geen dubbele waarden. { code: 'al-omgezet' } als er al losse waarden zijn.
export async function zetSetOm(db, clubId, vandaag) {
  const lijst = await laadIdentiteit(db, clubId)
  if (lijst.some(x => x.soort === 'waarde')) throw { code: 'al-omgezet' }
  const batch = writeBatch(db)
  for (const { id, ...velden } of setNaarStuks(lijst, vandaag).nieuw) batch.set(doc(kolom(db, clubId), id), velden)
  await batch.commit()
}

// Volgorde van de waarden (of ambities): elke versie krijgt dezelfde plaats
export async function schrijfWaardeVolgorde(db, clubId, stuks) {
  const batch = writeBatch(db)
  stuks.forEach((w, i) => w.versies.forEach(x => { if (x.volgorde !== i + 1) batch.update(doc(kolom(db, clubId), x.id), { volgorde: i + 1 }) }))
  await batch.commit()
}

// Een hele waarde (of ambitie, CK-260) archiveren of terugzetten (CK-257): alle versies in één keer, vers gelezen. datum '' = terugzetten,
// dan komt de waarde achteraan. Er gaat niets verloren.
export async function archiveerWaarde(db, clubId, id, datum, soort = 'waarde') {
  const k = SLEUTEL[soort]
  const lijst = (await laadIdentiteit(db, clubId)).filter(x => x.soort === soort)
  const versies = lijst.filter(x => x[k] === id)
  if (!versies.length) throw { code: 'not-found' }
  const achteraan = Math.min(MAX_VOLGORDE, Math.max(0, ...lijst.filter(x => !x.gearchiveerd && x[k] !== id).map(x => x.volgorde || 0)) + 1)
  const batch = writeBatch(db)
  for (const x of versies) batch.update(doc(kolom(db, clubId), x.id), datum ? { gearchiveerd: datum } : { gearchiveerd: deleteField(), volgorde: achteraan })
  await batch.commit()
}
