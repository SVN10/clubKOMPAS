// Visie en strategie op KOERS2030, modellaag. Sinds CK-260 (Paul, 20-12-2026) is een ambitie met haar strategische doelen
// en tactieken één blok dat de ALV in één keer vaststelt. Elke versie van zo'n blok is één document in
// clubs/{clubId}/identiteit (soort 'ambitie', zie identiteit.js), net als bij de waarden. Dit bestand rekent met de doelen en
// tactieken in zo'n versie, en zet de oude vorm om: clubs/{clubId}/koers/{id} (ambitie, doel of tactiek met een eigen status,
// CK-222a) en clubs/{clubId}/visie/{nummer} (de hele visie in één keer). Die twee blijven bewaard; de app schrijft er niet
// meer in, alleen Herstellen kan dat nog zolang er niet is omgezet. Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDocsFromServer, writeBatch, query, where } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'
import {
  MAX_AMBITIE_TITEL, MAX_AMBITIE_BESCHRIJVING, MAX_RESULTAAT, MAX_DOMEINEN, identiteitVelden, onderdeelVelden, laadIdentiteit, perStuk, versieStand,
  nieuwsteVast,
} from './identiteit.js'

export const MAX_TITEL = MAX_AMBITIE_TITEL
export const MAX_BESCHRIJVING = MAX_AMBITIE_BESCHRIJVING
export const MAX_AMBITIES = 10
export const MAX_VOLGORDE = 999

export const LAGEN = [['ambitie', 'Ambitie'], ['doel', 'Strategisch doel'], ['tactiek', 'Tactiek']]
export const LAAG_LABEL = Object.fromEntries(LAGEN)
// De laag erboven: een doel hoort bij een ambitie, een tactiek bij een doel
export const BOVEN = { doel: 'ambitie', tactiek: 'doel' }
export const KOERS_STATUS = [['concept', 'Concept'], ['vastgesteld', 'Vastgesteld'], ['vervallen', 'Vervallen']]
export const KOERS_STATUS_LABEL = Object.fromEntries(KOERS_STATUS)
// De oude visie stelde de ALV of het bestuur vast
const DOOR_ZIN = { alv: 'de ALV', bestuur: 'het bestuur' }

const VELDEN = ['laag', 'bovenId', 'volgorde', 'titel', 'beschrijving', 'resultaat', 'domeinen', 'status', 'vanaf', 'tot']
const VISIE_VELDEN = ['nummer', 'vastgesteldOp', 'vastgesteldDoor', 'ambities']
const ID = /^[A-Za-z0-9_-]{1,100}$/

// Zoals geenStuurtekens in firestore.rules: stuur-, opmaak- en scheidingstekens worden een spatie; één regel
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerKoersTekst = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()

const schoon = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max && v === v.trim() && !STUUR.test(v)
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => k !== 'id' && k !== 'eigenaar')   // eigenaar: nog in oude documenten (CK-259)
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}
const geldigeDomeinen = l => Array.isArray(l) && l.length <= MAX_DOMEINEN && l.every(x => typeof x === 'string' && ID.test(x))
  && new Set(l).size === l.length

// Spiegel van geldigKoersonderdeel in firestore.rules (zonder exists op het bovenliggende onderdeel)
export function geldigKoersonderdeel(d) {
  if (!d || typeof d !== 'object' || !precies(d, VELDEN) || !Object.hasOwn(LAAG_LABEL, d.laag)) return false
  if (d.laag === 'ambitie' ? d.bovenId !== '' : !(typeof d.bovenId === 'string' && ID.test(d.bovenId))) return false
  if (!Number.isInteger(d.volgorde) || d.volgorde < 1 || d.volgorde > MAX_VOLGORDE) return false
  if (!schoon(d.titel, 1, MAX_TITEL) || !schoon(d.beschrijving, 0, MAX_BESCHRIJVING) || !schoon(d.resultaat, 0, MAX_RESULTAAT)) return false
  if (d.laag === 'ambitie' && d.resultaat !== '') return false
  if (!geldigeDomeinen(d.domeinen) || !Object.hasOwn(KOERS_STATUS_LABEL, d.status)) return false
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
    domeinen: [...new Set((v.domeinen || []).map(String))],
    status: Object.hasOwn(KOERS_STATUS_LABEL, v.status) ? v.status : 'concept',
    vanaf: v.vanaf || '',
    tot: v.tot || '',
  }
}

// ── Boom ──
const opVolgorde = (a, b) => (a.volgorde ?? 0) - (b.volgorde ?? 0)
  || String(a.titel).localeCompare(String(b.titel), 'nl') || String(a.id).localeCompare(String(b.id))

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

// ── Visie ──
export const visieDoorZin = v => DOOR_ZIN[v] || ''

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

// De oude set als losse ambities, voor elke ambitie zonder versies. Herkend aan de titel. Elke andere tekst in een oude visie
// wordt een versie; is de tekst later opnieuw vastgesteld, dan geldt het laatste besluit. Een tekst die nooit is vastgesteld
// wordt het concept. Geeft { versies: [{ id, ...velden }], onderdelen: [{ id, ...velden }] } (alleen wat wijzigt).
export function visieNaarStuks(onderdelen, visies, versies) {
  const sleutel = t => normaliseerKoersTekst(t).toLocaleLowerCase('nl')
  const heeft = new Set(versies.filter(v => v.soort === 'ambitie').map(v => v.ambitieId))
  const uit = { versies: [], onderdelen: [] }
  for (const x of onderdelen.filter(o => o.laag === 'ambitie' && !heeft.has(o.id))) {
    const eigen = []
    for (const v of [...visies].sort((a, b) => a.nummer - b.nummer)) {
      const a = (v.ambities || []).find(b => sleutel(b.titel) === sleutel(x.titel))
      if (!a) continue
      const vorige = eigen.at(-1)
      if (vorige && ((vorige.titel === a.titel && vorige.beschrijving === a.beschrijving) || vorige.geldigVanaf === v.vastgesteldOp)) eigen.pop()
      eigen.push({ id: `${x.id}-${v.nummer}`, ...identiteitVelden('ambitie', { ...a, ambitieId: x.id, status: 'vastgesteld',
        geldigVanaf: v.vastgesteldOp, besluitdatum: v.vastgesteldOp, vastgesteldDoor: v.vastgesteldDoor }) })
    }
    const laatste = eigen.at(-1)
    if (!laatste || laatste.titel !== x.titel || laatste.beschrijving !== x.beschrijving) {
      eigen.push({ id: `${x.id}-concept`, ...identiteitVelden('ambitie', { ...x, ambitieId: x.id, status: 'concept', geldigVanaf: '', besluitdatum: '', vastgesteldDoor: '', reden: '' }) })
    }
    uit.versies.push(...eigen)
    const doel = { ...koersVelden(x), ...(laatste ? { titel: laatste.titel, beschrijving: laatste.beschrijving } : {}),
      status: x.status === 'vervallen' ? 'vervallen' : laatste ? 'vastgesteld' : 'concept' }
    if (JSON.stringify(doel) !== JSON.stringify(koersVelden(x))) uit.onderdelen.push({ id: x.id, ...doel })
  }
  return uit
}

// ── Doelen en tactieken in een blok (CK-260) ──
// Plat, in de volgorde van het scherm: elk doel met daaronder zijn tactieken, met laag en nummer ("1.2", "1.2.1")
export function onderdelenPlat(onderdelen = [], nr = '') {
  const van = id => onderdelen.filter(o => o.bovenId === id)
  return van('').flatMap((d, i) => [{ ...d, laag: 'doel', nr: `${nr}.${i + 1}` },
    ...van(d.id).map((t, j) => ({ ...t, laag: 'tactiek', nr: `${nr}.${i + 1}.${j + 1}` }))])
}
// Een onderdeel vervangen, of achteraan toevoegen
export const metOnderdeel = (onderdelen, o) => (onderdelen.some(x => x.id === o.id) ? onderdelen.map(x => (x.id === o.id ? o : x)) : [...onderdelen, o])
// Een doel neemt zijn tactieken mee
export const zonderOnderdeel = (onderdelen, id) => onderdelen.filter(o => o.id !== id && o.bovenId !== id)
// Wisselen met de buur onder hetzelfde doel; stap -1 of 1. Geeft dezelfde lijst als er geen buur is
export function schuifOnderdeel(onderdelen, id, stap) {
  const x = onderdelen.find(o => o.id === id)
  const broers = onderdelen.filter(o => o.bovenId === x?.bovenId)
  const buur = broers[broers.indexOf(x) + stap]
  return x && buur ? onderdelen.map(o => (o === x ? buur : o === buur ? x : o)) : onderdelen
}

// ── Omzetten van de oude vorm ──
// Is er nog een oude ambitie, en nog geen enkel blok?
export const omTeZetten = (onderdelen, versies) => onderdelen.some(x => x.laag === 'ambitie') && !versies.some(v => v.soort === 'ambitie' && v.onderdelen)

// De oude ambities, doelen en tactieken als blokken. Een versie die geldt of nog ingaat, krijgt de doelen en tactieken die
// zijn vastgesteld. Staat er nog iets in concept, dan krijgt het concept van de ambitie alles; is dat er niet, dan komt er een.
// Eerdere versies krijgen een lege lijst: wat er toen onder hing, is niet bewaard. Een vervallen ambitie wordt gearchiveerd.
// Geeft { versies: [{ id, ...velden }], mist: [titel] }; mist = vervallen of losse doelen en tactieken, die gaan niet mee.
export function visieNaarBlokken(onderdelen, visies, versies, vandaag) {
  const oud = versies.filter(v => v.soort === 'ambitie')
  const alle = [...oud, ...visieNaarStuks(onderdelen, visies, oud).versies]
  const { ambities } = koersBoom(onderdelen)
  const mee = new Set()
  const tak = (doelen, mag) => doelen.filter(mag).flatMap(d => [d, ...d.kinderen.filter(mag)].map(o => onderdeelVelden({ ...o, bovenId: o.laag === 'doel' ? '' : o.bovenId })))
  const uit = []
  ambities.forEach((a, i) => {
    const eigen = alle.filter(v => v.ambitieId === a.id)
    const vast = tak(a.kinderen, o => o.status === 'vastgesteld')
    const alles = tak(a.kinderen, o => o.status !== 'vervallen')
    alles.forEach(o => mee.add(o.id))
    const basis = { volgorde: i + 1, vanaf: a.vanaf, tot: a.tot, domeinen: a.domeinen, ...(a.status === 'vervallen' ? { gearchiveerd: vandaag } : {}) }
    const maak = (v, lijst, id = v.id) => uit.push({ id, ...identiteitVelden('ambitie', { ...v, ...basis, onderdelen: lijst }) })
    for (const v of eigen) maak(v, v.status !== 'vastgesteld' ? alles : versieStand(v, eigen, vandaag) === 'vervangen' ? [] : vast)
    const bron = nieuwsteVast(eigen, { soort: 'ambitie', ambitieId: a.id })
    if (bron && alles.length > vast.length && !eigen.some(v => v.status !== 'vastgesteld')) {
      const { nummer, ...tekst } = bron
      maak({ ...tekst, status: 'concept', geldigVanaf: '', besluitdatum: '', vastgesteldDoor: '', reden: '', openbaar: false }, alles, `${a.id}-blok`)
    }
  })
  return { versies: uit, mist: onderdelen.filter(o => o.laag !== 'ambitie' && !mee.has(o.id)).map(o => o.titel) }
}

// Alle versies van ambities als blok, ook zolang er nog niet is omgezet: dan zoals ze worden
export const ambitieversies = (onderdelen, visies, versies, vandaag) => (omTeZetten(onderdelen, versies)
  ? visieNaarBlokken(onderdelen, visies, versies, vandaag).versies : versies.filter(v => v.soort === 'ambitie').map(v => ({ ...v, onderdelen: v.onderdelen || [], domeinen: v.domeinen || [] })))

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

// Zet de oude vorm om in blokken (CK-260), in één keer. De oude gegevens blijven bewaard. Vaste ids: twee keer tegelijk
// omzetten geeft geen dubbele versies. { code: 'al-omgezet' } als dat al is gedaan.
export async function zetVisieOm(db, clubId, vandaag) {
  const [onderdelen, visies, versies] = await Promise.all([laadKoers(db, clubId), laadVisie(db, clubId), laadIdentiteit(db, clubId)])
  if (!omTeZetten(onderdelen, versies)) throw { code: 'al-omgezet' }
  const batch = writeBatch(db)
  for (const { id, ...velden } of visieNaarBlokken(onderdelen, visies, versies, vandaag).versies) batch.set(doc(collection(db, 'clubs', clubId, 'identiteit'), id), velden)
  await batch.commit()
}
