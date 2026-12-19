// Visie, strategie en tactiek op KOERS2030 (CK-222a), modellaag. Besluiten Paul, 14-12-2026.
// Drie lagen in één collectie clubs/{clubId}/koers/{id}: ambitie (de visie: waar staan we in 2030) → strategisch doel
// (hoort bij één ambitie) → tactiek (hoort bij één doel). Elk onderdeel heeft dezelfde velden, zodat een generator
// (CK-222c) ze in één volgorde kan uitlezen: laag, bovenId, volgorde, titel, beschrijving, resultaat (meetbaar resultaat,
// alleen tekst; leeg bij een ambitie), eigenaar { soort: 'rol' | 'commissie', id } (nooit een persoon), domeinen (ids),
// status (concept | vastgesteld | vervallen) en periode (vanaf, tot). Geen namen in teksten (AVG, alleen in de app).
// Elke ambitie wordt apart vastgesteld (CK-254, Paul, 20-12-2026): de tekst (titel en beschrijving) staat in versies in
// clubs/{clubId}/identiteit (soort 'ambitie'), met concept, besluit en eerdere versies, zoals de waarden. Het onderdeel
// zelf houdt de rest en een kopie van de tekst. De oude set staat nog in clubs/{clubId}/visie/{nummer}: alleen lezen.
// Strategische doelen en tactieken hebben alleen een status, zonder historie. Koppeling aan projecten volgt in CK-222b.
// Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc, writeBatch, query, where } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'
import { MAX_AMBITIE_TITEL, MAX_AMBITIE_BESCHRIJVING, identiteitVelden, laadIdentiteit, bewaarIdentiteit, perStuk, besluitTekst } from './identiteit.js'

export const MAX_TITEL = MAX_AMBITIE_TITEL
export const MAX_BESCHRIJVING = MAX_AMBITIE_BESCHRIJVING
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
    f.status = `De visie heeft al ${MAX_AMBITIES} ambities. Verwijder er eerst een.`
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

// Een onderdeel kan weg als er niets onder hangt, ook als het is vastgesteld (CK-255; Paul, 20-12-2026)
export const kanWeg = (x, onderdelen) => !kinderenVan(onderdelen, x.id).length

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

// ── Ambities per stuk (CK-254) ──
// De ambities met hun versies: stuk = { versies, geldend, komend, eerdere, concept } of null (nog niet omgezet), versie =
// wat er nu te zien is, en titel en beschrijving daarvan. beheer: ook wat nog ingaat of concept is; anders valt een ambitie
// die nog niet geldt weg (met alles eronder, via koersBoom).
export function metVersies(onderdelen, versies, vandaag, { beheer = false } = {}) {
  const per = new Map(perStuk(versies, 'ambitie', vandaag).map(s => [s.ambitieId, s]))
  return onderdelen.map(x => {
    if (x.laag !== 'ambitie') return x
    const stuk = per.get(x.id) || null
    if (!stuk) return { ...x, stuk, versie: null }
    const versie = stuk.geldend || (beheer ? stuk.komend[0] || stuk.concept : null)
    return versie && { ...x, stuk, versie, titel: versie.titel, beschrijving: versie.beschrijving }
  }).filter(Boolean)
}

// Het besluit dat alle ambities delen, of null
export function gedeeldBesluit(ambities) {
  const b = ambities.map(a => a.versie?.status === 'vastgesteld' && a.stuk.geldend === a.versie ? besluitTekst(a.versie) : '')
  return b.length && b[0] && b.every(t => t === b[0]) ? ambities[0].versie : null
}

// Is dit de enige vastgestelde versie? Gaat die weg, dan blijft hoogstens een concept over
export const laatsteVaste = (stuk, x) => x.status === 'vastgesteld' && stuk.versies.filter(v => v.status === 'vastgesteld').length === 1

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

// Een doel of tactiek zonder onderdelen eronder (vers geteld; de regels kunnen niet tellen). Een ambitie gaat via
// verwijderAmbitieversie. Fouten: { code: 'not-found' }, { code: 'heeft-onderdelen' }.
export async function verwijderOnderdeel(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  const onder = await getDocsFromServer(query(kolom(db, clubId), where('bovenId', '==', id)))
  if (!onder.empty) throw { code: 'heeft-onderdelen' }
  await deleteDoc(ref)
}

// ── Ambities opslaan (CK-254) ──
const versieKolom = (db, clubId) => collection(db, 'clubs', clubId, 'identiteit')

// Een nieuwe ambitie: het onderdeel en het concept van de tekst, in één keer. Geeft { id, versieId }.
export async function maakAmbitie(db, clubId, velden) {
  const ref = doc(kolom(db, clubId))
  const data = { ...koersVelden({ ...velden, laag: 'ambitie' }), status: 'concept' }
  const versieId = await bewaarIdentiteit(db, clubId, {
    velden: { soort: 'ambitie', ambitieId: ref.id, titel: data.titel, beschrijving: data.beschrijving },
    mee: batch => batch.set(ref, data) })
  return { id: ref.id, versieId }
}

// Een versie van een ambitie schrijven, vaststellen of verbeteren (zie bewaarIdentiteit). Het onderdeel krijgt dezelfde tekst
// zodra die is vastgesteld, of zolang het zelf nog concept is: een concept naast een vastgestelde tekst blijft verborgen.
export async function bewaarAmbitieversie(db, clubId, { id = null, oud = null, velden }) {
  const ref = doc(kolom(db, clubId), velden.ambitieId)
  const s = await getDoc(ref)
  if (!s.exists()) throw { code: 'not-found' }
  return bewaarIdentiteit(db, clubId, { id, oud, velden: { ...velden, soort: 'ambitie' }, mee: (batch, data) => {
    const vast = data.status === 'vastgesteld'
    if (!vast && s.data().status !== 'concept') return
    batch.update(ref, { titel: data.titel, beschrijving: data.beschrijving, ...(vast && s.data().status === 'concept' ? { status: 'vastgesteld' } : {}) })
  } })
}

// Een versie verwijderen. Is het de enige versie, dan gaat de ambitie zelf mee (niet als er iets onder hangt). Blijft alleen
// een concept over, dan is de ambitie weer concept. Fouten: { code: 'not-found' }, { code: 'heeft-onderdelen' }.
export async function verwijderAmbitieversie(db, clubId, x) {
  const eigen = (await laadIdentiteit(db, clubId)).filter(v => v.soort === 'ambitie' && v.ambitieId === x.ambitieId)
  const nu = eigen.find(v => v.id === x.id)
  if (!nu) throw { code: 'not-found' }
  const ref = doc(kolom(db, clubId), x.ambitieId)
  const batch = writeBatch(db)
  batch.delete(doc(versieKolom(db, clubId), x.id))
  if (eigen.length === 1) {
    if (!(await getDocsFromServer(query(kolom(db, clubId), where('bovenId', '==', x.ambitieId)))).empty) throw { code: 'heeft-onderdelen' }
    batch.delete(ref)
  } else if (laatsteVaste({ versies: eigen }, nu)) {
    const { titel, beschrijving } = eigen.find(v => v.status === 'concept')
    const s = await getDoc(ref)
    if (!s.exists()) throw { code: 'not-found' }
    batch.update(ref, { titel, beschrijving, ...(s.data().status === 'vastgesteld' ? { status: 'concept' } : {}) })
  }
  await batch.commit()
}

// Zet de oude set om in losse ambities, in één keer. De oude visies blijven bewaard. Vaste ids: twee keer tegelijk omzetten
// geeft geen dubbele versies. { code: 'al-omgezet' } als er niets meer om te zetten is.
export async function zetVisieOm(db, clubId) {
  const uit = visieNaarStuks(...await Promise.all([laadKoers(db, clubId), laadVisie(db, clubId), laadIdentiteit(db, clubId)]))
  if (!uit.versies.length) throw { code: 'al-omgezet' }
  const batch = writeBatch(db)
  for (const { id, ...velden } of uit.versies) batch.set(doc(versieKolom(db, clubId), id), velden)
  for (const { id, ...velden } of uit.onderdelen) batch.set(doc(kolom(db, clubId), id), velden)
  await batch.commit()
}
