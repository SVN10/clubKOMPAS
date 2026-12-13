// Afspraken van de club (CK-211c), modellaag. Elke versie is een eigen document in clubs/{clubId}/afspraken met soort
// (vaste lijst), titel, status (concept | vastgesteld | vervallen), vastgesteldOp, vastgesteldDoor, herzienOp, eigenaar
// { soort: 'rol' | 'commissie', id } (nooit een persoon), documentId (optioneel, een document in de Bibliotheek),
// vervangt (de vorige versie of leeg) en openbaar. Geen omschrijving.
// Een herziene afspraak is een nieuwe versie; zodra die is vastgesteld, vervalt de vorige (in één batch).
// Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'

export const MAX_TITEL = 80

// Vaste lijst (besluit Paul, 13-12-2026). De eerste vijf heten gelijk aan de soorten in de Bibliotheek (CK-211b);
// "Afspraak" bestaat alleen hier. Bij een afspraak kies je elk document, van welke soort ook.
export const AFSPRAAK_SOORTEN = [
  ['statuten', 'Statuten'],
  ['huishoudelijk-reglement', 'Huishoudelijk reglement'],
  ['beleidsstuk', 'Beleidsstuk'],
  ['gedragscode', 'Gedragscode'],
  ['protocol', 'Protocol'],
  ['afspraak', 'Afspraak'],
]
// Meervoud voor de kop van een groep op het tabblad
const SOORT_MEERVOUD = {
  statuten: 'Statuten', 'huishoudelijk-reglement': 'Huishoudelijk reglement', beleidsstuk: 'Beleidsstukken',
  gedragscode: 'Gedragscodes', protocol: 'Protocollen', afspraak: 'Overige afspraken',
}
export const AFSPRAAK_SOORT_LABEL = Object.fromEntries(AFSPRAAK_SOORTEN)
export const afspraakSoortLabel = s => AFSPRAAK_SOORT_LABEL[s] || ''
export const afspraakSoortMeervoud = s => SOORT_MEERVOUD[s] || ''
export const AFSPRAAK_STATUS_LABEL = { concept: 'Concept', vastgesteld: 'Vastgesteld', vervallen: 'Vervallen' }

const DOOR = ['alv', 'bestuur', 'commissie']
const VELDEN = ['soort', 'titel', 'status', 'vastgesteldOp', 'vastgesteldDoor', 'herzienOp', 'eigenaar', 'documentId', 'vervangt', 'openbaar']

// Zoals geenStuurtekens in firestore.rules; één regel, geen dubbele spaties
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerTitel = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()

const schoneTitel = v => typeof v === 'string' && v.length >= 1 && v.length <= MAX_TITEL && v === v.trim() && !STUUR.test(v)
const ID = /^[A-Za-z0-9_-]{0,100}$/
const korteId = v => typeof v === 'string' && ID.test(v)
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}
const geldigeEigenaar = e => !!e && typeof e === 'object' && !Array.isArray(e) && Object.keys(e).sort().join() === 'id,soort'
  && ['rol', 'commissie'].includes(e.soort) && typeof e.id === 'string' && e.id.length > 0 && ID.test(e.id)

// Spiegel van geldigeAfspraak in firestore.rules (zonder exists op eigenaar en document)
export function geldigeAfspraak(d) {
  if (!d || typeof d !== 'object' || !precies(d, VELDEN)) return false
  if (!Object.hasOwn(AFSPRAAK_SOORT_LABEL, d.soort) || !schoneTitel(d.titel)) return false
  if (typeof d.vastgesteldOp !== 'string' || !geldigeDatum(d.vastgesteldOp)) return false
  if (typeof d.herzienOp !== 'string' || !geldigeDatum(d.herzienOp)) return false
  if (!['', ...DOOR].includes(d.vastgesteldDoor) || !geldigeEigenaar(d.eigenaar)) return false
  if (!korteId(d.documentId) || !korteId(d.vervangt) || typeof d.openbaar !== 'boolean') return false
  if (d.status === 'concept') return d.openbaar === false
  if (!['vastgesteld', 'vervallen'].includes(d.status)) return false
  return d.vastgesteldOp !== '' && d.vastgesteldDoor !== '' && (d.herzienOp === '' || d.herzienOp > d.vastgesteldOp)
    && (d.status === 'vastgesteld' || d.openbaar === false)
}

// Spiegel van de update-regel (besluit Paul, 13-12-2026)
export function toegestaneAfspraakwijziging(oud, nieuw) {
  if (!geldigeAfspraak(nieuw)) return false
  if (oud.status === 'concept') return ['concept', 'vastgesteld'].includes(nieuw.status) && nieuw.vervangt === oud.vervangt
  if (oud.status !== 'vastgesteld') return false
  if (nieuw.status === 'vastgesteld') return ['soort', 'vastgesteldOp', 'vastgesteldDoor', 'vervangt'].every(k => nieuw[k] === oud[k])
  return nieuw.status === 'vervallen'
    && VELDEN.filter(k => !['status', 'openbaar'].includes(k)).every(k => JSON.stringify(nieuw[k]) === JSON.stringify(oud[k]))
}

// Het hele document, genormaliseerd; een concept of vervallen versie is nooit openbaar
export function afspraakVelden(v = {}) {
  const status = ['vastgesteld', 'vervallen'].includes(v.status) ? v.status : 'concept'
  return {
    soort: v.soort || '', titel: normaliseerTitel(v.titel), status,
    vastgesteldOp: v.vastgesteldOp || '', vastgesteldDoor: v.vastgesteldDoor || '', herzienOp: v.herzienOp || '',
    eigenaar: { soort: v.eigenaar?.soort || '', id: v.eigenaar?.id || '' },
    documentId: v.documentId || '', vervangt: v.vervangt || '', openbaar: status === 'vastgesteld' && v.openbaar === true,
  }
}

// "rol:abc" <-> { soort: 'rol', id: 'abc' } voor één keuzelijst met rollen en commissies
export const eigenaarSleutel = e => (e?.soort && e?.id ? `${e.soort}:${e.id}` : '')
export function eigenaarUitSleutel(s) {
  const i = String(s ?? '').indexOf(':')
  return i > 0 ? { soort: s.slice(0, i), id: s.slice(i + 1) } : { soort: '', id: '' }
}

// Fouten in de volgorde van het formulier. v genormaliseerd (afspraakVelden) plus vastgesteldHalf/herzienHalf
// (onvolledige datum in het veld). bestaand: { rollen: Set, commissies: Set, documenten: Set } met de ids die er zijn.
export function afspraakFouten(v, bestaand = null) {
  const f = {}
  if (!v.titel) f.titel = 'Vul een titel in.'
  else if (v.titel.length > MAX_TITEL) f.titel = `Gebruik maximaal ${MAX_TITEL} tekens (nu ${v.titel.length}).`
  if (!Object.hasOwn(AFSPRAAK_SOORT_LABEL, v.soort)) f.soort = 'Kies een soort.'
  if (!v.eigenaar?.soort || !v.eigenaar?.id) f.eigenaar = 'Kies een rol of commissie.'
  else if (bestaand && !(v.eigenaar.soort === 'rol' ? bestaand.rollen : bestaand.commissies).has(v.eigenaar.id)) {
    f.eigenaar = `Deze ${v.eigenaar.soort === 'rol' ? 'rol' : 'commissie'} bestaat niet meer. Kies een andere.`
  }
  if (v.documentId && bestaand && !bestaand.documenten.has(v.documentId)) f.documentId = 'Dit document staat niet meer in de Bibliotheek. Kies een ander.'
  if (v.vastgesteldHalf || !geldigeDatum(v.vastgesteldOp)) f.vastgesteldOp = 'Vul een hele datum in.'
  if (v.herzienHalf || !geldigeDatum(v.herzienOp)) f.herzienOp = 'Vul een hele datum in.'
  if (v.status !== 'concept') {
    if (!f.vastgesteldOp && !v.vastgesteldOp) f.vastgesteldOp = 'Kies een datum.'
    if (!DOOR.includes(v.vastgesteldDoor)) f.vastgesteldDoor = 'Maak een keuze.'
    if (!f.vastgesteldOp && !f.herzienOp && v.herzienOp && v.herzienOp <= v.vastgesteldOp) f.herzienOp = 'Moet na Vastgesteld op liggen.'
  }
  return f
}

// Herzien op is voorbij (of vandaag): de afspraak moet opnieuw bekeken worden
export const herzienVoorbij = (x, vandaag) => x.status === 'vastgesteld' && !!x.herzienOp && x.herzienOp <= vandaag

const opTitel = (a, b) => String(a.titel).localeCompare(String(b.titel), 'nl') || String(a.id).localeCompare(String(b.id))
const SOORT_PLEK = Object.fromEntries(AFSPRAAK_SOORTEN.map(([k], i) => [k, i]))
const plekVan = s => SOORT_PLEK[s] ?? AFSPRAAK_SOORTEN.length

// Het tabblad Afspraken: alleen vastgestelde afspraken, per soort (vaste volgorde), dan op titel
export function geldendePerSoort(lijst) {
  return AFSPRAAK_SOORTEN
    .map(([soort]) => ({ soort, afspraken: lijst.filter(x => x.status === 'vastgesteld' && x.soort === soort).sort(opTitel) }))
    .filter(g => g.afspraken.length)
}

// Beheer: per soort, dan titel, dan concept → vastgesteld → vervallen (nieuwste vaststelling eerst)
const STATUS_PLEK = { concept: 0, vastgesteld: 1, vervallen: 2 }
export function afsprakenVoorBeheer(lijst) {
  return [...lijst].sort((a, b) => plekVan(a.soort) - plekVan(b.soort)
    || String(a.titel).localeCompare(String(b.titel), 'nl')
    || (STATUS_PLEK[a.status] ?? 3) - (STATUS_PLEK[b.status] ?? 3)
    || String(b.vastgesteldOp ?? '').localeCompare(String(a.vastgesteldOp ?? ''))
    || String(a.id).localeCompare(String(b.id)))
}

// Het concept dat een nieuwe versie van deze afspraak is (hoogstens één, alleen de app controleert dat)
export const conceptVoor = (lijst, vervangt, behalve = null) =>
  (vervangt ? lijst.find(x => x.status === 'concept' && x.vervangt === vervangt && x.id !== behalve) || null : null)

// Afspraken die naar dit document verwijzen (Bibliotheek: niet verwijderen zolang het gebruikt wordt)
export const afsprakenMetDocument = (lijst, documentId) => lijst.filter(x => documentId && x.documentId === documentId)

const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'afspraken')

export async function laadAfspraken(db, clubId) {
  return (await getDocsFromServer(kolom(db, clubId))).docs.map(d => ({ id: d.id, ...d.data() }))
}

// id = null: nieuwe afspraak of nieuwe versie (velden.vervangt). Wordt een nieuwe versie vastgesteld, dan vervalt de
// vorige in dezelfde batch (als die nog vastgesteld is). Geeft het id. Fouten: { code: 'not-found' } (deze afspraak is
// weg), { code: 'concept-bestaat' } (er is al een concept van een nieuwe versie).
export async function bewaarAfspraak(db, clubId, { id = null, velden }) {
  const data = afspraakVelden(velden)
  if (data.status === 'concept' && data.vervangt && conceptVoor(await laadAfspraken(db, clubId), data.vervangt, id)) throw { code: 'concept-bestaat' }
  const ref = id ? doc(kolom(db, clubId), id) : doc(kolom(db, clubId))
  if (id && !(await getDoc(ref)).exists()) throw { code: 'not-found' }
  const batch = writeBatch(db)
  batch.set(ref, data)
  if (data.status === 'vastgesteld' && data.vervangt) {
    const oudRef = doc(kolom(db, clubId), data.vervangt)
    const oud = await getDoc(oudRef)
    if (oud.exists() && oud.data().status === 'vastgesteld') batch.set(oudRef, { ...oud.data(), status: 'vervallen', openbaar: false })
  }
  await batch.commit()
  return ref.id
}

// Een vastgestelde afspraak laten vervallen (bijv. een protocol dat niet meer geldt)
export async function laatAfspraakVervallen(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  const s = await getDoc(ref)
  if (!s.exists()) throw { code: 'not-found' }
  if (s.data().status !== 'vastgesteld') throw { code: 'niet-vastgesteld' }
  await setDoc(ref, { ...s.data(), status: 'vervallen', openbaar: false })
}

// Alleen een concept kan weg (de regels weigeren de rest)
export async function verwijderAfspraak(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  await deleteDoc(ref)
}
