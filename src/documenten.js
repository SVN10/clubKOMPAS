// Bibliotheek: documenten van de club als link (CK-211b), modellaag. Elk document staat in clubs/{clubId}/documenten met
// titel, soort (vaste lijst), domeinId (één domein), link (leeg of https naar SharePoint/OneDrive van de club) en openbaar.
// Geen omschrijving en geen persoonsgegevens; uploaden kan (nog) niet. Pure functies met db en clubId als parameter, zonder DOM.

import { collection, doc, getDoc, getDocsFromServer, setDoc, deleteDoc } from 'firebase/firestore'

export const MAX_TITEL = 80
export const MAX_LINK = 1000

// Vaste lijst (besluit Paul, 13-12-2026). De eerste vijf zijn ook soorten afspraken (CK-211c). Geen notulen: daar staan namen in.
export const DOCUMENT_SOORTEN = [
  ['statuten', 'Statuten'],
  ['huishoudelijk-reglement', 'Huishoudelijk reglement'],
  ['beleidsstuk', 'Beleidsstuk'],
  ['gedragscode', 'Gedragscode'],
  ['protocol', 'Protocol'],
  ['jaarverslag', 'Jaarverslag'],
  ['handleiding', 'Handleiding'],
  ['overig', 'Overig'],
]
export const DOCUMENT_SOORT_LABEL = Object.fromEntries(DOCUMENT_SOORTEN)
export const soortLabel = s => DOCUMENT_SOORT_LABEL[s] || ''

const VELDEN = ['titel', 'soort', 'domeinId', 'link', 'openbaar']

// Zoals geenStuurtekens in firestore.rules; één regel, geen dubbele spaties
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u
const STUUR_ALLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerTitel = v => String(v ?? '').replace(STUUR_ALLE, ' ').replace(/\s+/g, ' ').trim()
// Een link heeft nooit spaties: alles wat wit of onzichtbaar is, gaat eruit
export const normaliseerLink = v => String(v ?? '').replace(STUUR_ALLE, '').replace(/\s+/g, '')

// Alleen https naar *.sharepoint.com (ook OneDrive van de club: <naam>-my.sharepoint.com), zonder poort of gebruikersnaam.
// Na de host komt niets of een /. Gelijk aan het patroon in geldigeLink in firestore.rules.
const LINK = /^https:\/\/([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+sharepoint\.com(\/[^\s\p{Cc}\p{Cf}\p{Z}]*)?$/u
export const geldigeLink = v => typeof v === 'string' && v.length <= MAX_LINK && (v === '' || LINK.test(v))

const schoneTitel = v => typeof v === 'string' && v.length >= 1 && v.length <= MAX_TITEL && v === v.trim() && !STUUR.test(v)
const precies = d => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === VELDEN.length && VELDEN.every(k => eigen.includes(k))
}

// Spiegel van geldigDocument in firestore.rules (zonder exists op het domein)
export function geldigDocument(d) {
  return !!d && typeof d === 'object' && precies(d)
    && schoneTitel(d.titel)
    && Object.hasOwn(DOCUMENT_SOORT_LABEL, d.soort)
    && typeof d.domeinId === 'string' && d.domeinId.length > 0 && d.domeinId.length <= 100
    && geldigeLink(d.link)
    && typeof d.openbaar === 'boolean'
}

// Het hele document, genormaliseerd
export const documentVelden = (v = {}) => ({
  titel: normaliseerTitel(v.titel), soort: v.soort || '', domeinId: v.domeinId || '',
  link: normaliseerLink(v.link), openbaar: v.openbaar === true,
})

// Fouten in de volgorde van het formulier: { titel?, soort?, domeinId?, link? }. v genormaliseerd; domeinIds = bestaande domeinen.
export function documentFouten(v, domeinIds) {
  const f = {}
  if (!v.titel) f.titel = 'Vul een titel in.'
  else if (v.titel.length > MAX_TITEL) f.titel = `Gebruik maximaal ${MAX_TITEL} tekens (nu ${v.titel.length}).`
  if (!Object.hasOwn(DOCUMENT_SOORT_LABEL, v.soort)) f.soort = 'Kies een soort.'
  if (!v.domeinId) f.domeinId = 'Kies een domein.'
  else if (domeinIds && !domeinIds.has(v.domeinId)) f.domeinId = 'Dit domein bestaat niet meer. Kies een ander domein.'
  if (v.link.length > MAX_LINK) f.link = `Deze link is te lang (max. ${MAX_LINK} tekens).`
  else if (v.link && !v.link.startsWith('https://')) f.link = 'Begin de link met https://, of laat het veld leeg.'
  else if (!geldigeLink(v.link)) f.link = 'Alleen links naar SharePoint of OneDrive van de club (eindigend op .sharepoint.com).'
  return f
}

const opTitel = (a, b) => String(a.titel).localeCompare(String(b.titel), 'nl') || String(a.id).localeCompare(String(b.id))

// Per domein (in de gegeven volgorde van de domeinen) de documenten op titel; domeinen zonder documenten vallen weg.
// Documenten bij een domein dat niet meer bestaat komen onderaan in een groep zonder domein ({ domein: null }).
export function documentenPerDomein(lijst, domeinen) {
  const per = new Map(domeinen.map(d => [d.id, []]))
  const los = []
  for (const x of lijst) (per.get(x.domeinId) || los).push(x)
  const groepen = domeinen.filter(d => per.get(d.id).length).map(d => ({ domein: d, documenten: per.get(d.id).sort(opTitel) }))
  if (los.length) groepen.push({ domein: null, documenten: los.sort(opTitel) })
  return groepen
}

// Zoeken op een stukje van de titel (hoofdletters en accenten tellen niet)
const plat = v => String(v ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const zoekDocumenten = (lijst, zoek) => {
  const z = plat(normaliseerTitel(zoek))
  return z ? lijst.filter(x => plat(x.titel).includes(z)) : lijst
}

const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'documenten')

export async function laadDocumenten(db, clubId) {
  return (await getDocsFromServer(kolom(db, clubId))).docs.map(d => ({ id: d.id, ...d.data() }))
}

// id = null: nieuw document. Geeft het id. Bestaat het document niet meer: { code: 'not-found' }.
export async function bewaarDocument(db, clubId, { id = null, velden }) {
  const data = documentVelden(velden)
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

export async function verwijderDocument(db, clubId, id) {
  const ref = doc(kolom(db, clubId), id)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  await deleteDoc(ref)
}
