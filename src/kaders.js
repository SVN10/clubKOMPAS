// Kaders van de club (CK-219), modellaag. Twee lagen (besluit Paul, 14-12-2026):
// 1. identificatie, één keer per stuk: clubs/{clubId}/kaders/{kaderId} met titel, soort (vaste lijst), eigenaar
//    { soort: 'rol' | 'commissie', id } (nooit een persoon) en openbaar;
// 2. versies van het echte stuk: clubs/{clubId}/kaders/{kaderId}/versies/{nummer} met nummer (1, 2, 3 ...; het id is
//    hetzelfde getal), status (concept | vastgesteld | vervallen), vastgesteldOp, vastgesteldDoor, herzienOp en link
//    (leeg of https naar SharePoint/OneDrive van de club, bij voorkeur een vaste PDF van die versie).
// Een nieuwe versie volgt altijd op de vorige; zodra die is vastgesteld, vervalt de vorige (in één schrijfactie).
// Geen omschrijving, geen persoonsgegevens, geen bestanden. Later toont ook de Bibliotheek deze kaders.
// Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc, writeBatch, runTransaction, query, where } from 'firebase/firestore'
import { geldigeDatum } from './onderdelen.js'
import { geldigeLink, normaliseerLink, MAX_LINK } from './documenten.js'

export const MAX_TITEL = 80
export const MAX_VERSIE = 999

// Vaste lijst (besluit Paul, 14-12-2026). De eerste vijf heten gelijk aan de soorten in de Bibliotheek (CK-211b).
export const KADER_SOORTEN = [
  ['statuten', 'Statuten'],
  ['huishoudelijk-reglement', 'Huishoudelijk reglement'],
  ['beleidsstuk', 'Beleidsstuk'],
  ['gedragscode', 'Gedragscode'],
  ['protocol', 'Protocol'],
  ['overig', 'Overig'],
]
// Meervoud voor de kop van een groep op het tabblad
const SOORT_MEERVOUD = {
  statuten: 'Statuten', 'huishoudelijk-reglement': 'Huishoudelijk reglement', beleidsstuk: 'Beleidsstukken',
  gedragscode: 'Gedragscodes', protocol: 'Protocollen', overig: 'Overige documenten',
}
export const KADER_SOORT_LABEL = Object.fromEntries(KADER_SOORTEN)
export const kaderSoortLabel = s => KADER_SOORT_LABEL[s] || ''
export const kaderSoortMeervoud = s => SOORT_MEERVOUD[s] || ''
export const VERSIE_STATUS_LABEL = { concept: 'Concept', vastgesteld: 'Vastgesteld', vervallen: 'Vervallen' }

const DOOR = ['alv', 'bestuur', 'commissie']
const KADER_VELDEN = ['titel', 'soort', 'eigenaar', 'openbaar']
const VERSIE_VELDEN = ['nummer', 'status', 'vastgesteldOp', 'vastgesteldDoor', 'herzienOp', 'link']

// Zoals geenStuurtekens in firestore.rules; één regel, geen dubbele spaties
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerTitel = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()

const schoneTitel = v => typeof v === 'string' && v.length >= 1 && v.length <= MAX_TITEL && v === v.trim() && !STUUR.test(v)
const ID = /^[A-Za-z0-9_-]{1,100}$/
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => !['id', 'versies'].includes(k))
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}
const geldigeEigenaar = e => !!e && typeof e === 'object' && !Array.isArray(e) && Object.keys(e).sort().join() === 'id,soort'
  && ['rol', 'commissie'].includes(e.soort) && typeof e.id === 'string' && ID.test(e.id)

// Spiegel van geldigKader in firestore.rules (zonder exists op de eigenaar)
export function geldigKader(d) {
  return !!d && typeof d === 'object' && precies(d, KADER_VELDEN) && schoneTitel(d.titel)
    && Object.hasOwn(KADER_SOORT_LABEL, d.soort) && geldigeEigenaar(d.eigenaar) && typeof d.openbaar === 'boolean'
}

// Spiegel van geldigeKaderversie in firestore.rules
export function geldigeKaderversie(d) {
  if (!d || typeof d !== 'object' || !precies(d, VERSIE_VELDEN)) return false
  if (!Number.isInteger(d.nummer) || d.nummer < 1 || d.nummer > MAX_VERSIE) return false
  if (!Object.hasOwn(VERSIE_STATUS_LABEL, d.status)) return false
  if (typeof d.vastgesteldOp !== 'string' || !geldigeDatum(d.vastgesteldOp)) return false
  if (typeof d.herzienOp !== 'string' || !geldigeDatum(d.herzienOp)) return false
  if (!['', ...DOOR].includes(d.vastgesteldDoor) || !geldigeLink(d.link)) return false
  return d.status === 'concept'
    || (d.vastgesteldOp !== '' && d.vastgesteldDoor !== '' && (d.herzienOp === '' || d.herzienOp > d.vastgesteldOp))
}

// Spiegel van toegestaneVersiewijziging in firestore.rules
export function toegestaneVersiewijziging(oud, nieuw) {
  if (!geldigeKaderversie(nieuw) || nieuw.nummer !== oud.nummer) return false
  const alleen = velden => VERSIE_VELDEN.filter(k => !velden.includes(k)).every(k => nieuw[k] === oud[k])
  if (oud.status === 'concept') return ['concept', 'vastgesteld'].includes(nieuw.status)
  if (oud.status !== 'vastgesteld') return false
  if (nieuw.status === 'vastgesteld') return alleen(['herzienOp', 'link'])
  return nieuw.status === 'vervallen' && alleen(['status'])
}

// De hele documenten, genormaliseerd
export const kaderVelden = (v = {}) => ({
  titel: normaliseerTitel(v.titel), soort: v.soort || '',
  eigenaar: { soort: v.eigenaar?.soort || '', id: v.eigenaar?.id || '' }, openbaar: v.openbaar === true,
})
export function versieVelden(v = {}) {
  return {
    nummer: Number.isInteger(v.nummer) ? v.nummer : 0,
    status: ['vastgesteld', 'vervallen'].includes(v.status) ? v.status : 'concept',
    vastgesteldOp: v.vastgesteldOp || '', vastgesteldDoor: v.vastgesteldDoor || '', herzienOp: v.herzienOp || '',
    link: normaliseerLink(v.link),
  }
}

// "rol:abc" <-> { soort: 'rol', id: 'abc' } voor één keuzelijst met rollen en commissies
export const eigenaarSleutel = e => (e?.soort && e?.id ? `${e.soort}:${e.id}` : '')
export function eigenaarUitSleutel(s) {
  const i = String(s ?? '').indexOf(':')
  return i > 0 ? { soort: s.slice(0, i), id: s.slice(i + 1) } : { soort: '', id: '' }
}

// Fouten in de volgorde van het formulier. bestaand: { rollen: Set, commissies: Set } met de ids die er zijn.
export function kaderFouten(v, bestaand = null) {
  const f = {}
  if (!v.titel) f.titel = 'Vul een titel in.'
  else if (v.titel.length > MAX_TITEL) f.titel = `Gebruik maximaal ${MAX_TITEL} tekens (nu ${v.titel.length}).`
  if (!Object.hasOwn(KADER_SOORT_LABEL, v.soort)) f.soort = 'Kies een soort.'
  if (!v.eigenaar?.soort || !v.eigenaar?.id) f.eigenaar = 'Kies een rol of commissie.'
  else if (bestaand && !(v.eigenaar.soort === 'rol' ? bestaand.rollen : bestaand.commissies).has(v.eigenaar.id)) {
    f.eigenaar = `Deze ${v.eigenaar.soort === 'rol' ? 'rol' : 'commissie'} bestaat niet meer. Kies een andere.`
  }
  return f
}

export function linkFout(link) {
  if (link.length > MAX_LINK) return `Deze link is te lang (max. ${MAX_LINK} tekens).`
  if (link && !link.startsWith('https://')) return 'Begin de link met https://, of laat het veld leeg.'
  if (!geldigeLink(link)) return 'Alleen links naar SharePoint of OneDrive van de club (eindigend op .sharepoint.com).'
  return ''
}

// v genormaliseerd (versieVelden) plus vastgesteldHalf/herzienHalf (onvolledige datum in het veld).
// vorige = de vastgestelde versie die deze versie vervangt (of null): een nieuwe vaststelling ligt niet daarvoor.
export function versieFouten(v, vorige = null) {
  const f = {}
  if (v.vastgesteldHalf || !geldigeDatum(v.vastgesteldOp)) f.vastgesteldOp = 'Vul een hele datum in.'
  if (v.herzienHalf || !geldigeDatum(v.herzienOp)) f.herzienOp = 'Vul een hele datum in.'
  if (v.status !== 'concept') {
    if (!f.vastgesteldOp && !v.vastgesteldOp) f.vastgesteldOp = 'Kies een datum.'
    else if (!f.vastgesteldOp && vorige?.vastgesteldOp && v.vastgesteldOp < vorige.vastgesteldOp) {
      f.vastgesteldOp = `Ligt vóór de vaststelling van versie ${vorige.nummer}.`
    }
    if (!DOOR.includes(v.vastgesteldDoor)) f.vastgesteldDoor = 'Maak een keuze.'
    if (!f.vastgesteldOp && !f.herzienOp && v.herzienOp && v.herzienOp <= v.vastgesteldOp) f.herzienOp = 'Moet na Vastgesteld op liggen.'
  }
  const l = linkFout(v.link)
  if (l) f.link = l
  return f
}

// Herzien op is voorbij (of vandaag): het stuk moet opnieuw bekeken worden
export const herzienVoorbij = (x, vandaag) => x?.status === 'vastgesteld' && !!x.herzienOp && x.herzienOp <= vandaag

// Versies van een kader (nieuwste eerst, zoals ze in laadKaders staan)
export const geldendeKaderversie = k => (k.versies || []).find(v => v.status === 'vastgesteld') || null
export const conceptKaderversie = k => (k.versies || []).find(v => v.status === 'concept') || null
export const laatsteKaderversie = k => (k.versies || []).reduce((a, v) => (!a || v.nummer > a.nummer ? v : a), null)

const opTitel = (a, b) => String(a.titel).localeCompare(String(b.titel), 'nl') || String(a.id).localeCompare(String(b.id))
const SOORT_PLEK = Object.fromEntries(KADER_SOORTEN.map(([k], i) => [k, i]))
const plekVan = s => SOORT_PLEK[s] ?? KADER_SOORTEN.length

// Het tabblad Kaders: alleen documenten met een vastgestelde versie, per soort (vaste volgorde), dan op titel
export function geldendePerSoort(kaders) {
  return KADER_SOORTEN
    .map(([soort]) => ({ soort, kaders: kaders.filter(k => k.soort === soort && geldendeKaderversie(k)).sort(opTitel) }))
    .filter(g => g.kaders.length)
}

// Beheer: per soort, dan op titel
export const kadersVoorBeheer = kaders => [...kaders].sort((a, b) => plekVan(a.soort) - plekVan(b.soort) || opTitel(a, b))

const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'kaders')
const versieKolom = (db, clubId, kaderId) => collection(db, 'clubs', clubId, 'kaders', kaderId, 'versies')
const versieRef = (db, clubId, kaderId, nummer) => doc(versieKolom(db, clubId, kaderId), String(nummer))
const perNummer = (a, b) => b.nummer - a.nummer

async function laadVersies(db, clubId, kaderId, alleenVast = false) {
  const k = versieKolom(db, clubId, kaderId)
  return (await getDocsFromServer(alleenVast ? query(k, where('status', '==', 'vastgesteld')) : k)).docs.map(d => d.data()).sort(perNummer)
}

// Alle kaders, elk met versies (nieuwste eerst). alleenVast: alleen de vastgestelde versie; anders dan een beheerder mag een
// lid geen concepten en vervallen versies lezen (CK-233)
export async function laadKaders(db, clubId, { alleenVast = false } = {}) {
  const kaders = (await getDocsFromServer(kolom(db, clubId))).docs.map(d => ({ id: d.id, ...d.data() }))
  const versies = await Promise.all(kaders.map(k => laadVersies(db, clubId, k.id, alleenVast)))
  return kaders.map((k, i) => ({ ...k, versies: versies[i] }))
}

// id = null: nieuw document, met versie 1 (velden van de versie) in dezelfde batch. Anders alleen de identificatie.
// Geeft het id. Is het document weg: { code: 'not-found' }.
export async function bewaarKader(db, clubId, { id = null, velden, versie = null }) {
  const data = kaderVelden(velden)
  if (id) {
    const ref = doc(kolom(db, clubId), id)
    if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
    await setDoc(ref, data)
    return id
  }
  const ref = doc(kolom(db, clubId))
  const batch = writeBatch(db)
  batch.set(ref, data)
  if (versie) batch.set(versieRef(db, clubId, ref.id, 1), { ...versieVelden(versie), nummer: 1, status: versie.status === 'vastgesteld' ? 'vastgesteld' : 'concept' })
  await batch.commit()
  return ref.id
}

// nummer = null: een nieuwe versie (het volgende nummer). Anders deze versie bijwerken. Wordt een versie vastgesteld,
// dan vervalt de vorige in dezelfde schrijfactie (als die nog vastgesteld is). Geeft het nummer.
// Fouten: { code: 'not-found' } (document of versie weg), { code: 'concept-bestaat' } (er is al een concept),
// { code: 'versie-bestaat' } (iemand anders voegde intussen een versie toe).
export async function bewaarVersie(db, clubId, kaderId, { nummer = null, velden }) {
  const kaderRef = doc(kolom(db, clubId), kaderId)
  let n = nummer
  if (!n) {
    const versies = await laadVersies(db, clubId, kaderId)
    if (versies.some(v => v.status === 'concept')) throw { code: 'concept-bestaat' }
    n = (versies[0]?.nummer || 0) + 1
  }
  const data = { ...versieVelden(velden), nummer: n }
  await runTransaction(db, async tx => {
    const [kader, nu, vorige] = await Promise.all([tx.get(kaderRef), tx.get(versieRef(db, clubId, kaderId, n)),
      n > 1 ? tx.get(versieRef(db, clubId, kaderId, n - 1)) : null])
    if (!kader.exists()) throw { code: 'not-found' }
    if (nummer && !nu.exists()) throw { code: 'not-found' }
    if (!nummer && nu.exists()) throw { code: 'versie-bestaat' }
    tx.set(versieRef(db, clubId, kaderId, n), data)
    if (data.status === 'vastgesteld' && vorige?.exists() && vorige.data().status === 'vastgesteld') {
      tx.set(vorige.ref, { ...vorige.data(), status: 'vervallen' })
    }
  })
  return n
}

// Een vastgestelde versie laten vervallen (bijv. een protocol dat niet meer geldt)
export async function laatVersieVervallen(db, clubId, kaderId, nummer) {
  const ref = versieRef(db, clubId, kaderId, nummer)
  const s = await getDoc(ref)
  if (!s.exists()) throw { code: 'not-found' }
  if (s.data().status !== 'vastgesteld') throw { code: 'niet-vastgesteld' }
  await setDoc(ref, { ...s.data(), status: 'vervallen' })
}

// Alleen een concept kan weg (de regels weigeren de rest)
export async function verwijderVersie(db, clubId, kaderId, nummer) {
  const ref = versieRef(db, clubId, kaderId, nummer)
  const s = await getDoc(ref)
  if (!s.exists()) throw { code: 'not-found' }
  if (s.data().status !== 'concept') throw { code: 'niet-concept' }
  await deleteDoc(ref)
}

// Kan dit document weg? Alleen zonder versies, of met alleen een concept van versie 1 (geen geschiedenis)
export const kaderKanWeg = k => (k.versies || []).every(v => v.nummer === 1 && v.status === 'concept')

// Het document verwijderen, met het concept van versie 1 als dat er is (in één batch).
// Fouten: { code: 'not-found' }, { code: 'heeft-versies' } (er is een vastgestelde of vervallen versie).
export async function verwijderKader(db, clubId, kaderId) {
  const ref = doc(kolom(db, clubId), kaderId)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  const versies = await laadVersies(db, clubId, kaderId)
  if (!kaderKanWeg({ versies })) throw { code: 'heeft-versies' }
  const batch = writeBatch(db)
  for (const v of versies) batch.delete(versieRef(db, clubId, kaderId, v.nummer))
  batch.delete(ref)
  await batch.commit()
}
