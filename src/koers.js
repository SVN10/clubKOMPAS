// Visie, strategie en tactiek op KOERS2030 (CK-222a), modellaag. Besluiten Paul, 14-12-2026.
// Drie lagen in één collectie clubs/{clubId}/koers/{id}: ambitie (de visie: waar staan we in 2030) → strategisch doel
// (hoort bij één ambitie) → tactiek (hoort bij één doel). Elk onderdeel heeft dezelfde velden, zodat een generator
// (CK-222c) ze in één volgorde kan uitlezen: laag, bovenId, volgorde, titel, beschrijving, resultaat (meetbaar resultaat,
// alleen tekst; leeg bij een ambitie), eigenaar { soort: 'rol' | 'commissie', id } (nooit een persoon), domeinen (ids),
// status (concept | vastgesteld | vervallen) en periode (vanaf, tot). Geen namen in teksten (AVG, alleen in de app).
// De visie (de set ambities) wordt in één keer vastgesteld: clubs/{clubId}/visie/{nummer} bewaart wanneer, door wie
// (ALV of Bestuur) en een kopie van de ambities (titel en beschrijving). Zo'n versie ligt vast. Strategische doelen en
// tactieken hebben alleen een status, zonder historie. Koppeling aan projecten volgt in CK-222b.
// Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc, writeBatch, query, where } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'

export const MAX_TITEL = 80
export const MAX_BESCHRIJVING = 300
export const MAX_RESULTAAT = 300
export const MAX_DOMEINEN = 20
export const MAX_AMBITIES = 10
export const MAX_VOLGORDE = 999

export const LAGEN = [['ambitie', 'Ambitie'], ['doel', 'Strategisch doel'], ['tactiek', 'Tactiek']]
export const LAAG_LABEL = Object.fromEntries(LAGEN)
export const LAAG_MEERVOUD = { ambitie: 'Ambities', doel: 'Strategische doelen', tactiek: 'Tactieken' }
// De laag erboven: een doel hoort bij een ambitie, een tactiek bij een doel
export const BOVEN = { doel: 'ambitie', tactiek: 'doel' }
export const KOERS_STATUS = [['concept', 'Concept'], ['vastgesteld', 'Vastgesteld'], ['vervallen', 'Vervallen']]
export const KOERS_STATUS_LABEL = Object.fromEntries(KOERS_STATUS)
// De visie stelt de ALV of het bestuur vast
export const VISIE_DOOR = [['alv', 'ALV'], ['bestuur', 'Bestuur']]
const DOOR_ZIN = { alv: 'de ALV', bestuur: 'het bestuur' }

const VELDEN = ['laag', 'bovenId', 'volgorde', 'titel', 'beschrijving', 'resultaat', 'eigenaar', 'domeinen', 'status', 'vanaf', 'tot']
const VISIE_VELDEN = ['nummer', 'vastgesteldOp', 'vastgesteldDoor', 'ambities']
const ID = /^[A-Za-z0-9_-]{1,100}$/

// Zoals geenStuurtekens in firestore.rules: stuur-, opmaak- en scheidingstekens worden een spatie; één regel
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerKoersTekst = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()

const schoon = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max && v === v.trim() && !STUUR.test(v)
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}
const geldigeEigenaar = e => !!e && typeof e === 'object' && !Array.isArray(e) && Object.keys(e).sort().join() === 'id,soort'
  && ['rol', 'commissie'].includes(e.soort) && typeof e.id === 'string' && ID.test(e.id)
const geldigeDomeinen = l => Array.isArray(l) && l.length <= MAX_DOMEINEN && l.every(x => typeof x === 'string' && ID.test(x))
  && new Set(l).size === l.length

// Spiegel van geldigKoersonderdeel in firestore.rules (zonder exists op eigenaar en bovenliggend onderdeel)
export function geldigKoersonderdeel(d) {
  if (!d || typeof d !== 'object' || !precies(d, VELDEN) || !Object.hasOwn(LAAG_LABEL, d.laag)) return false
  if (d.laag === 'ambitie' ? d.bovenId !== '' : !(typeof d.bovenId === 'string' && ID.test(d.bovenId))) return false
  if (!Number.isInteger(d.volgorde) || d.volgorde < 1 || d.volgorde > MAX_VOLGORDE) return false
  if (!schoon(d.titel, 1, MAX_TITEL) || !schoon(d.beschrijving, 0, MAX_BESCHRIJVING) || !schoon(d.resultaat, 0, MAX_RESULTAAT)) return false
  if (d.laag === 'ambitie' && d.resultaat !== '') return false
  if (!geldigeEigenaar(d.eigenaar) || !geldigeDomeinen(d.domeinen) || !Object.hasOwn(KOERS_STATUS_LABEL, d.status)) return false
  if (typeof d.vanaf !== 'string' || typeof d.tot !== 'string' || !geldigeDatum(d.vanaf) || !geldigeDatum(d.tot)) return false
  return d.vanaf === '' || d.tot === '' || d.tot >= d.vanaf
}

// Het hele document, genormaliseerd. Een ambitie heeft geen bovenliggend onderdeel en geen meetbaar resultaat.
export function koersVelden(v = {}) {
  const laag = Object.hasOwn(LAAG_LABEL, v.laag) ? v.laag : ''
  return {
    laag,
    bovenId: laag === 'ambitie' ? '' : String(v.bovenId || ''),
    volgorde: Number.isInteger(v.volgorde) ? v.volgorde : 0,
    titel: normaliseerKoersTekst(v.titel),
    beschrijving: normaliseerKoersTekst(v.beschrijving),
    resultaat: laag === 'ambitie' ? '' : normaliseerKoersTekst(v.resultaat),
    eigenaar: { soort: v.eigenaar?.soort || '', id: v.eigenaar?.id || '' },
    domeinen: [...new Set((v.domeinen || []).map(String))],
    status: Object.hasOwn(KOERS_STATUS_LABEL, v.status) ? v.status : 'concept',
    vanaf: v.vanaf || '',
    tot: v.tot || '',
  }
}

// Een vastgestelde ambitie met een andere titel of beschrijving wordt weer concept, tot de volgende vaststelling
export const ambitieWeerConcept = (oud, nieuw) => nieuw.laag === 'ambitie' && oud?.status === 'vastgesteld'
  && nieuw.status === 'vastgesteld' && (nieuw.titel !== oud.titel || nieuw.beschrijving !== oud.beschrijving)

const maxFout = (v, max) => (v.length > max ? `Gebruik maximaal ${max} tekens (nu ${v.length}).` : '')

// Fouten in de volgorde van het formulier. v: koersVelden plus vanafHalf/totHalf (onvolledige datum) en volgordeTekst
// (wat er in het veld staat). ctx: { onderdelen, id (eigen id of null), bestaand: { rollen: Set, commissies: Set, domeinen: Set } }
export function koersFouten(v, { onderdelen = [], id = null, bestaand = null } = {}) {
  const f = {}
  if (!Object.hasOwn(LAAG_LABEL, v.laag)) f.laag = 'Kies een laag.'
  if (BOVEN[v.laag]) {
    const boven = onderdelen.find(x => x.id === v.bovenId)
    if (!v.bovenId) f.bovenId = `Kies ${v.laag === 'doel' ? 'een ambitie' : 'een strategisch doel'}.`
    else if (!boven || boven.laag !== BOVEN[v.laag] || boven.id === id) f.bovenId = 'Dit onderdeel bestaat niet meer. Kies een ander.'
  }
  if (!v.titel) f.titel = 'Vul een titel in.'
  else if (maxFout(v.titel, MAX_TITEL)) f.titel = maxFout(v.titel, MAX_TITEL)
  if (maxFout(v.beschrijving, MAX_BESCHRIJVING)) f.beschrijving = maxFout(v.beschrijving, MAX_BESCHRIJVING)
  if (maxFout(v.resultaat, MAX_RESULTAAT)) f.resultaat = maxFout(v.resultaat, MAX_RESULTAAT)
  if (!v.eigenaar?.soort || !v.eigenaar?.id) f.eigenaar = 'Kies een rol of commissie.'
  else if (bestaand && !(v.eigenaar.soort === 'rol' ? bestaand.rollen : bestaand.commissies).has(v.eigenaar.id)) {
    f.eigenaar = `Deze ${v.eigenaar.soort === 'rol' ? 'rol' : 'commissie'} bestaat niet meer. Kies een andere.`
  }
  if (v.domeinen.length > MAX_DOMEINEN) f.domeinen = `Kies hoogstens ${MAX_DOMEINEN} domeinen.`
  else if (bestaand?.domeinen && v.domeinen.some(d => !bestaand.domeinen.has(d))) f.domeinen = 'Een gekozen domein bestaat niet meer. Kijk de keuze na.'
  if (v.laag === 'ambitie' && v.status !== 'vervallen'
    && onderdelen.filter(x => x.laag === 'ambitie' && x.status !== 'vervallen' && x.id !== id).length >= MAX_AMBITIES) {
    f.status = `De visie heeft al ${MAX_AMBITIES} ambities. Laat er eerst een vervallen.`
  }
  if (!Number.isInteger(v.volgorde) || v.volgorde < 1 || v.volgorde > MAX_VOLGORDE) f.volgorde = `Vul een getal in van 1 tot en met ${MAX_VOLGORDE}.`
  if (v.vanafHalf || !geldigeDatum(v.vanaf)) f.vanaf = 'Vul een hele datum in.'
  if (v.totHalf || !geldigeDatum(v.tot)) f.tot = 'Vul een hele datum in.'
  if (!f.vanaf && !f.tot && v.vanaf && v.tot && v.tot < v.vanaf) f.tot = 'Mag niet vóór Vanaf liggen.'
  return f
}

// ── Boom ──
const opVolgorde = (a, b) => (a.volgorde ?? 0) - (b.volgorde ?? 0)
  || String(a.titel).localeCompare(String(b.titel), 'nl') || String(a.id).localeCompare(String(b.id))
export const kinderenVan = (onderdelen, id) => onderdelen.filter(x => x.bovenId === id && x.laag !== 'ambitie')

// De boom: ambities → doelen → tactieken, elk met nr ("1", "1.2", "1.2.3"; alleen niet-vervallen onderdelen tellen mee).
// zonderVervallen: een vervallen onderdeel en alles eronder valt weg (het tabblad). Geeft { ambities, los }: los zijn
// onderdelen waarvan het bovenliggende onderdeel ontbreekt of van een verkeerde laag is (alleen het beheer toont ze).
export function koersBoom(onderdelen, { zonderVervallen = false } = {}) {
  const geldig = onderdelen.filter(x => Object.hasOwn(LAAG_LABEL, x.laag))
  const gezien = new Set()
  function tak(ouder, laag, prefix) {
    let n = 0
    return geldig
      .filter(x => x.laag === laag && (laag === 'ambitie' ? true : x.bovenId === ouder))
      .sort(opVolgorde)
      .filter(x => !(zonderVervallen && x.status === 'vervallen'))
      .map(x => {
        gezien.add(x.id)
        // Onder een vervallen onderdeel geen nummers (prefix null)
        const nr = prefix === null || x.status === 'vervallen' ? '' : `${prefix}${++n}`
        const onder = laag === 'ambitie' ? 'doel' : laag === 'doel' ? 'tactiek' : null
        return { ...x, nr, kinderen: onder ? tak(x.id, onder, nr ? `${nr}.` : null) : [] }
      })
  }
  const ambities = tak('', 'ambitie', '')
  const los = zonderVervallen ? [] : geldig.filter(x => !gezien.has(x.id)).sort(opVolgorde).map(x => ({ ...x, nr: '', kinderen: [] }))
  return { ambities, los }
}

// Plat, in boomvolgorde, met diepte (0, 1, 2); voor de beheertabel
export function koersPlat(boom) {
  const uit = []
  const loop = (l, diepte) => l.forEach(x => { uit.push({ ...x, diepte }); loop(x.kinderen, diepte + 1) })
  loop(boom.ambities, 0)
  boom.los.forEach(x => uit.push({ ...x, diepte: 0, los: true }))
  return uit
}

// Tellingen voor de kerncijfers (zonder vervallen)
export function koersTelling(onderdelen) {
  const actief = onderdelen.filter(x => x.status !== 'vervallen')
  const tel = laag => actief.filter(x => x.laag === laag).length
  return { ambitie: tel('ambitie'), doel: tel('doel'), tactiek: tel('tactiek'), concept: actief.filter(x => x.status === 'concept').length }
}

// Volgende volgorde onder dezelfde ouder (voor een nieuw onderdeel)
export function volgendeVolgorde(onderdelen, laag, bovenId) {
  const broers = onderdelen.filter(x => x.laag === laag && (laag === 'ambitie' || x.bovenId === bovenId))
  return Math.min(MAX_VOLGORDE, broers.reduce((m, x) => Math.max(m, Number.isInteger(x.volgorde) ? x.volgorde : 0), 0) + 1)
}

// Alle onderdelen onder dit onderdeel (doelen en hun tactieken)
export const alleOnder = (onderdelen, id) => kinderenVan(onderdelen, id).flatMap(x => [x, ...alleOnder(onderdelen, x.id)])

// Een onderdeel kan weg als het een concept is en er niets onder hangt
export const kanWeg = (x, onderdelen) => x.status === 'concept' && !kinderenVan(onderdelen, x.id).length

// ── Visie ──
export const visieDoorZin = v => DOOR_ZIN[v] || ''
export const visieDoorLabel = v => Object.fromEntries(VISIE_DOOR)[v] || ''

// Spiegel van geldigeVisieversie in firestore.rules
const geldigBeeld = a => !!a && typeof a === 'object' && !Array.isArray(a) && precies(a, ['titel', 'beschrijving'])
  && schoon(a.titel, 1, MAX_TITEL) && schoon(a.beschrijving, 0, MAX_BESCHRIJVING)
export function geldigeVisieversie(d) {
  return !!d && typeof d === 'object' && precies(d, VISIE_VELDEN)
    && Number.isInteger(d.nummer) && d.nummer >= 1 && d.nummer <= MAX_VOLGORDE
    && typeof d.vastgesteldOp === 'string' && d.vastgesteldOp !== '' && geldigeDatum(d.vastgesteldOp)
    && Object.hasOwn(DOOR_ZIN, d.vastgesteldDoor)
    && Array.isArray(d.ambities) && d.ambities.length >= 1 && d.ambities.length <= MAX_AMBITIES && d.ambities.every(geldigBeeld)
}

// Wat er bij vaststellen in de versie komt: alle niet-vervallen ambities in volgorde, alleen titel en beschrijving
export const visieBeeld = onderdelen => koersBoom(onderdelen, { zonderVervallen: true }).ambities
  .map(a => ({ titel: a.titel, beschrijving: a.beschrijving }))

// Wijkt de visie nu af van de laatst vastgestelde versie?
export const visieGewijzigd = (onderdelen, laatste) => !laatste
  || JSON.stringify(visieBeeld(onderdelen)) !== JSON.stringify(laatste.ambities)

export const laatsteVisie = versies => versies[0] || null

// "Vastgesteld door de ALV op 12 juni 2026" komt uit main.js (datumVoluit); hier alleen de fouten.
// v: { vastgesteldOp, vastgesteldDoor, half }. vorige: de laatste versie of null.
export function visieFouten(v, vorige, aantalAmbities) {
  const f = {}
  if (v.half || !geldigeDatum(v.vastgesteldOp)) f.vastgesteldOp = 'Vul een hele datum in.'
  else if (!v.vastgesteldOp) f.vastgesteldOp = 'Kies een datum.'
  else if (vorige && v.vastgesteldOp < vorige.vastgesteldOp) f.vastgesteldOp = `Ligt vóór de vaststelling van versie ${vorige.nummer}.`
  if (!Object.hasOwn(DOOR_ZIN, v.vastgesteldDoor)) f.vastgesteldDoor = 'Maak een keuze.'
  if (!aantalAmbities) f.ambities = 'Er is nog geen ambitie om vast te stellen. Voeg eerst een ambitie toe.'
  else if (aantalAmbities > MAX_AMBITIES) f.ambities = `De visie heeft hoogstens ${MAX_AMBITIES} ambities. Laat er een paar vervallen.`
  return f
}

// ── Firestore ──
const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'koers')
const visieKolom = (db, clubId) => collection(db, 'clubs', clubId, 'visie')

// alleenVast: alleen vastgestelde onderdelen; anders dan een beheerder mag een lid geen concepten lezen (CK-233)
export async function laadKoers(db, clubId, { alleenVast = false } = {}) {
  const k = kolom(db, clubId)
  return (await getDocsFromServer(alleenVast ? query(k, where('status', '==', 'vastgesteld')) : k)).docs.map(d => ({ id: d.id, ...d.data() }))
}

// Alle vastgestelde versies, nieuwste eerst
export async function laadVisie(db, clubId) {
  return (await getDocsFromServer(visieKolom(db, clubId))).docs.map(d => d.data()).sort((a, b) => b.nummer - a.nummer)
}

// id = null: nieuw onderdeel. Geeft het id. Is het onderdeel weg: { code: 'not-found' }.
export async function bewaarOnderdeel(db, clubId, { id = null, velden }) {
  const data = koersVelden(velden)
  if (id) {
    const ref = doc(kolom(db, clubId), id)
    if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
    await setDoc(ref, data)
    return id
  }
  const ref = doc(kolom(db, clubId))
  await setDoc(ref, data)
  return ref.id
}

// Alleen een concept zonder onderdelen eronder (vers geteld; de regels kunnen niet tellen).
// Fouten: { code: 'not-found' }, { code: 'niet-concept' }, { code: 'heeft-onderdelen' }.
export async function verwijderOnderdeel(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  const s = await getDoc(ref)
  if (!s.exists()) throw { code: 'not-found' }
  if (s.data().status !== 'concept') throw { code: 'niet-concept' }
  const onder = await getDocsFromServer(query(kolom(db, clubId), where('bovenId', '==', id)))
  if (!onder.empty) throw { code: 'heeft-onderdelen' }
  await deleteDoc(ref)
}

// De visie vaststellen: een nieuwe versie met een kopie van de ambities, en de concept-ambities worden vastgesteld,
// in één batch. De regels weigeren een versie die al bestaat (iemand anders was eerder): { code: 'versie-bestaat' }
// geeft de app zelf als het nummer intussen bezet is. Geeft het nummer.
export async function stelVisieVast(db, clubId, { vastgesteldOp, vastgesteldDoor }) {
  const [onderdelen, versies] = await Promise.all([laadKoers(db, clubId), laadVisie(db, clubId)])
  const ambities = visieBeeld(onderdelen)
  const f = visieFouten({ vastgesteldOp, vastgesteldDoor }, laatsteVisie(versies), ambities.length)
  if (Object.keys(f).length) throw { code: 'ongeldig', fouten: f }
  const n = (laatsteVisie(versies)?.nummer || 0) + 1
  const ref = doc(visieKolom(db, clubId), String(n))
  if ((await getDoc(ref)).exists()) throw { code: 'versie-bestaat' }
  const batch = writeBatch(db)
  batch.set(ref, { nummer: n, vastgesteldOp, vastgesteldDoor, ambities })
  onderdelen.filter(x => x.laag === 'ambitie' && x.status === 'concept')
    .forEach(x => batch.set(doc(kolom(db, clubId), x.id), { ...koersVelden(x), status: 'vastgesteld' }))
  await batch.commit()
  return n
}
