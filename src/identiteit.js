// Missie en waarden van de club (CK-211a), modellaag. Elke versie is een eigen document in clubs/{clubId}/identiteit
// met een vaste set velden per soort: missie heeft tekst, waarden heeft een lijst {naam, uitleg}. Een concept is vrij te
// wijzigen; na vaststellen mogen alleen tekst of naam/uitleg (aantal gelijk) en openbaar veranderen. Een beheerder mag
// elke versie verwijderen, ook een vastgestelde (CK-249).
// Welke versie geldt, bepaalt alleen de app. Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc, query, where } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'

export const MAX_TEKST = 500
export const MAX_WAARDEN = 10
export const MAX_NAAM = 40
export const MAX_UITLEG = 200
export const MAX_REDEN = 120

export const IDENTITEIT_SOORTEN = ['missie', 'waarden']
export const VASTGESTELD_DOOR = [['alv', 'ALV'], ['bestuur', 'Bestuur'], ['commissie', 'Commissie']]
export const DOOR_LABEL = Object.fromEntries(VASTGESTELD_DOOR)
const DOOR_ZIN = { alv: 'de ALV', bestuur: 'het bestuur', commissie: 'een commissie' }

const BASIS = ['soort', 'status', 'geldigVanaf', 'vastgesteldDoor', 'besluitdatum', 'reden', 'openbaar']
const VELDEN = { missie: [...BASIS, 'tekst'], waarden: [...BASIS, 'waarden'] }

// Stuur-, opmaak- en scheidingstekens (zoals geenStuurtekens in firestore.rules) worden een spatie; één regel, geen dubbele spaties
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerTekst = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()

const schoneTekst = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max && v === v.trim() && !STUUR.test(v)
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}

export function geldigeWaarde(w) {
  return !!w && typeof w === 'object' && !Array.isArray(w) && precies(w, ['naam', 'uitleg'])
    && schoneTekst(w.naam, 1, MAX_NAAM) && schoneTekst(w.uitleg, 1, MAX_UITLEG)
}

// Spiegel van geldigeIdentiteit in firestore.rules
export function geldigeIdentiteit(d) {
  if (!d || typeof d !== 'object' || !Object.hasOwn(VELDEN, d.soort) || !precies(d, VELDEN[d.soort])) return false
  const inhoud = d.soort === 'missie'
    ? schoneTekst(d.tekst, 1, MAX_TEKST)
    : Array.isArray(d.waarden) && d.waarden.length >= 1 && d.waarden.length <= MAX_WAARDEN && d.waarden.every(geldigeWaarde)
  if (!inhoud) return false
  if (!['concept', 'vastgesteld'].includes(d.status)) return false
  if (typeof d.geldigVanaf !== 'string' || !geldigeDatum(d.geldigVanaf)) return false
  if (typeof d.besluitdatum !== 'string' || !geldigeDatum(d.besluitdatum)) return false
  if (!['', ...Object.keys(DOOR_LABEL)].includes(d.vastgesteldDoor)) return false
  if (!schoneTekst(d.reden, 0, MAX_REDEN) || typeof d.openbaar !== 'boolean') return false
  if (d.status === 'concept') return d.openbaar === false
  return d.geldigVanaf !== '' && d.besluitdatum !== '' && d.vastgesteldDoor !== '' && d.besluitdatum <= d.geldigVanaf
}

// Spiegel van de update-regel: een concept mag alles (behalve de soort), een vastgestelde versie alleen tekst of
// naam/uitleg van de waarden (aantal gelijk) en openbaar (besluit Paul, 13-12-2026)
export function toegestaneWijziging(oud, nieuw) {
  if (!geldigeIdentiteit(nieuw) || nieuw.soort !== oud.soort) return false
  if (oud.status === 'concept') return true
  return nieuw.status === 'vastgesteld'
    && ['geldigVanaf', 'vastgesteldDoor', 'besluitdatum', 'reden'].every(k => nieuw[k] === oud[k])
    && (nieuw.soort === 'missie' || nieuw.waarden.length === oud.waarden.length)
}

// Het hele document; ontbrekende velden worden leeg, een concept is nooit openbaar
export function identiteitVelden(soort, v = {}) {
  const status = v.status === 'vastgesteld' ? 'vastgesteld' : 'concept'
  const basis = {
    soort, status,
    geldigVanaf: v.geldigVanaf || '', vastgesteldDoor: v.vastgesteldDoor || '', besluitdatum: v.besluitdatum || '',
    reden: normaliseerTekst(v.reden), openbaar: status === 'vastgesteld' && v.openbaar === true,
  }
  if (soort === 'missie') return { ...basis, tekst: normaliseerTekst(v.tekst) }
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

const vastgesteld = (lijst, soort) => lijst.filter(x => x.soort === soort && x.status === 'vastgesteld' && geldigeDatum(x.geldigVanaf) && x.geldigVanaf)
// Nieuwste eerst: hoogste geldigVanaf, dan laatste besluitdatum, dan id
const nieuwsteEerst = (a, b) => b.geldigVanaf.localeCompare(a.geldigVanaf)
  || String(b.besluitdatum).localeCompare(String(a.besluitdatum)) || String(b.id).localeCompare(String(a.id))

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
  return geldendeVersie(lijst, x.soort, vandaag) === x ? 'geldend' : 'vervangen'
}

export function versieStandTekst(x, lijst, vandaag) {
  const stand = versieStand(x, lijst, vandaag)
  if (stand === 'komend') return `Gaat in op ${datumVoluit(x.geldigVanaf)}`
  return { concept: 'Concept', geldend: 'Geldend', vervangen: 'Vervangen' }[stand]
}

// Voor Beheer: per soort het concept bovenaan, dan nieuwste geldigVanaf eerst
export function versiesVoorBeheer(lijst, soort) {
  const eigen = lijst.filter(x => x.soort === soort)
  const concepten = eigen.filter(x => x.status !== 'vastgesteld').sort((a, b) => String(a.id).localeCompare(String(b.id)))
  const rest = eigen.filter(x => x.status === 'vastgesteld').sort((a, b) => nieuwsteEerst(
    { ...a, geldigVanaf: String(a.geldigVanaf ?? '') }, { ...b, geldigVanaf: String(b.geldigVanaf ?? '') }))
  return [...concepten, ...rest]
}

export const conceptVan = (lijst, soort, behalve = null) => lijst.find(x => x.soort === soort && x.status !== 'vastgesteld' && x.id !== behalve) || null

// Een andere vastgestelde versie van dezelfde soort met dezelfde ingangsdatum
export const zelfdeIngang = (lijst, soort, geldigVanaf, eigenId = null) =>
  lijst.find(x => x.soort === soort && x.status === 'vastgesteld' && x.geldigVanaf === geldigVanaf && x.id !== eigenId) || null

// Fouten in de volgorde van het formulier. v: { soort, status, tekst, waarden: [{naam, uitleg}], geldigVanaf, besluitdatum,
// vastgesteldDoor, reden, vanafHalf, besluitHalf } (genormaliseerd). Geeft { tekst?, waarden?, regels: [{naam?, uitleg?}],
// geldigVanaf?, besluitdatum?, vastgesteldDoor?, reden? }.
export function identiteitFouten(v) {
  const f = { regels: [] }
  if (v.soort === 'missie') {
    if (!v.tekst) f.tekst = 'Vul de tekst in.'
    else if (v.tekst.length > MAX_TEKST) f.tekst = `Gebruik maximaal ${MAX_TEKST} tekens (nu ${v.tekst.length}).`
  } else {
    if (!v.waarden.length) f.waarden = 'Waarden: voeg minstens één waarde toe.'
    if (v.waarden.length > MAX_WAARDEN) f.waarden = `Waarden: hoogstens ${MAX_WAARDEN} waarden.`
    f.regels = v.waarden.map(w => {
      const r = {}
      if (!w.naam) r.naam = 'Vul een naam in.'
      else if (w.naam.length > MAX_NAAM) r.naam = `Gebruik maximaal ${MAX_NAAM} tekens (nu ${w.naam.length}).`
      if (!w.uitleg) r.uitleg = 'Vul een uitleg in.'
      else if (w.uitleg.length > MAX_UITLEG) r.uitleg = `Gebruik maximaal ${MAX_UITLEG} tekens (nu ${w.uitleg.length}).`
      return r
    })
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

export const heeftIdentiteitFouten = f => Object.keys(f).some(k => k !== 'regels') || f.regels.some(r => Object.keys(r).length)

const zelfdeIdentiteit = (a, b) => JSON.stringify(identiteitVelden(a.soort, a)) === JSON.stringify(identiteitVelden(b.soort, b))

// Wat er na het verwijderen van een vastgestelde versie geldt, voor de bevestigvraag (CK-249)
export function naVerwijderen(x, lijst, vandaag) {
  return {
    wijzigt: versieStand(x, lijst, vandaag) === 'geldend',
    versie: geldendeVersie(lijst.filter(v => v !== x), x.soort, vandaag),
  }
}

const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'identiteit')

// alleenVast: alleen vastgestelde versies; anders dan een beheerder mag een lid geen concepten lezen (CK-233)
export async function laadIdentiteit(db, clubId, { alleenVast = false } = {}) {
  const k = kolom(db, clubId)
  return (await getDocsFromServer(alleenVast ? query(k, where('status', '==', 'vastgesteld')) : k)).docs.map(d => ({ id: d.id, ...d.data() }))
}

// id = null: nieuwe versie (concept of meteen vastgesteld); er mag per soort maar één concept zijn (alleen de app).
// oud: de versie zoals de gebruiker hem zag; is hij intussen veranderd, dan { code: 'intussen-gewijzigd' } (CK-249).
// Geeft het id.
export async function bewaarIdentiteit(db, clubId, { id = null, velden, oud = null }) {
  const data = identiteitVelden(velden.soort, velden)
  if (data.status === 'concept' && conceptVan(await laadIdentiteit(db, clubId), data.soort, id)) throw { code: 'concept-bestaat' }
  if (id) {
    const ref = doc(kolom(db, clubId), id)
    const nu = await getDoc(ref)
    if (!nu.exists()) throw { code: 'not-found' }
    if (oud && !zelfdeIdentiteit(oud, nu.data())) throw { code: 'intussen-gewijzigd' }
    await setDoc(ref, data)
    return id
  }
  const ref = doc(kolom(db, clubId))
  await setDoc(ref, data)
  return ref.id
}

export async function verwijderIdentiteit(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  await deleteDoc(ref)
}
