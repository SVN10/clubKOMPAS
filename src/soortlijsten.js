// Soortlijsten (CK-221): de soorten activiteit en de soorten document zijn keuzelijsten van de club (Instellingen →
// Keuzelijsten). Per lijst één document clubs/{clubId}/keuzelijsten/{lijstId} met sleutels (de volgorde) en namen
// (sleutel → naam). Zolang dat document er niet is, geldt de standaardlijst hieronder: de vroegere vaste lijst, met
// dezelfde sleutels. Zo blijven bestaande activiteiten en documenten geldig zonder omzetscript (besluit Paul, 14-12-2026).
// Hernoemen houdt de sleutel; een nieuwe soort krijgt een sleutel uit de naam. Een soort in gebruik kan niet weg.
// De app houdt per lijst de laatst geladen versie bij (huidig), zodat labels en controles overal dezelfde lijst gebruiken.

import { doc, getDocFromServer, collection, query, where, getCountFromServer, runTransaction } from 'firebase/firestore'
import { geldigeOnderdeelnaam } from './onderdelen.js'

export const STANDAARD_ACTIVITEITSOORTEN = [
  ['toernooi', 'Toernooi'],
  ['clinic', 'Clinic of training'],
  ['evenement', 'Evenement'],
  ['bijeenkomst', 'Bijeenkomst'],
  ['opleiding', 'Opleiding'],
  ['actie', 'Actie'],
  ['overig', 'Overig'],
]

// Geen notulen: daar staan namen in (besluit Paul, 13-12-2026)
export const STANDAARD_DOCUMENTSOORTEN = [
  ['statuten', 'Statuten'],
  ['huishoudelijk-reglement', 'Huishoudelijk reglement'],
  ['beleidsstuk', 'Beleidsstuk'],
  ['gedragscode', 'Gedragscode'],
  ['protocol', 'Protocol'],
  ['jaarverslag', 'Jaarverslag'],
  ['handleiding', 'Handleiding'],
  ['overig', 'Overig'],
]

// lijstId → standaardlijst en de collectie waarin de soort gebruikt wordt (veld soort)
export const SOORTLIJSTEN = {
  activiteitsoorten: { standaard: STANDAARD_ACTIVITEITSOORTEN, collectie: 'activiteiten' },
  documentsoorten: { standaard: STANDAARD_DOCUMENTSOORTEN, collectie: 'documenten' },
}

export const MAX_SOORTEN = 50
const SLEUTEL = /^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$/

// ── De lijst die de app nu gebruikt ──
const huidig = Object.fromEntries(Object.entries(SOORTLIJSTEN).map(([id, l]) => [id, l.standaard]))
export const soorten = lijstId => huidig[lijstId]
export const zetSoorten = (lijstId, opties) => { huidig[lijstId] = opties }
export const kentSoort = (lijstId, sleutel) => typeof sleutel === 'string' && huidig[lijstId].some(([k]) => k === sleutel)
export const soortNaam = (lijstId, sleutel) => huidig[lijstId].find(([k]) => k === sleutel)?.[1] || ''

// Spiegel van geldigeSoortlijst in firestore.rules
export function geldigeSoortlijst(d) {
  if (!d || typeof d !== 'object') return false
  const eigen = Object.keys(d)
  if (eigen.length !== 2 || !eigen.includes('sleutels') || !eigen.includes('namen')) return false
  const { sleutels, namen } = d
  return Array.isArray(sleutels) && sleutels.length >= 1 && sleutels.length <= MAX_SOORTEN
    && new Set(sleutels).size === sleutels.length
    && sleutels.every(k => typeof k === 'string' && SLEUTEL.test(k))
    && !!namen && typeof namen === 'object' && !Array.isArray(namen)
    && Object.keys(namen).length === sleutels.length && sleutels.every(k => Object.hasOwn(namen, k))
    && sleutels.every(k => geldigeOnderdeelnaam(namen[k]))
}

// Document → [[sleutel, naam]] in de volgorde van de lijst; geen of een ongeldig document: de standaardlijst
export function optiesVan(lijstId, data) {
  return geldigeSoortlijst(data) ? data.sleutels.map(k => [k, data.namen[k]]) : SOORTLIJSTEN[lijstId].standaard
}

export const soortlijstVelden = opties => ({
  sleutels: opties.map(([k]) => k),
  namen: Object.fromEntries(opties.map(([k, n]) => [k, n])),
})

// Sleutel uit een naam: kleine letters, zonder accenten, alleen a-z, 0-9 en streepjes. Bezet: -2, -3, ...
export function nieuweSleutel(naam, bezet) {
  const basis = String(naam ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 34).replace(/-+$/, '') || 'soort'
  let k = basis
  for (let i = 2; bezet.has(k); i++) k = `${basis}-${i}`
  return k
}

const lijstRef = (db, clubId, lijstId) => doc(db, 'clubs', clubId, 'keuzelijsten', lijstId)

// Laadt de lijst van de club van de server en zet hem als huidige lijst. Geeft [[sleutel, naam]].
export async function laadSoortlijst(db, clubId, lijstId) {
  const s = await getDocFromServer(lijstRef(db, clubId, lijstId))
  const opties = optiesVan(lijstId, s.exists() ? s.data() : null)
  zetSoorten(lijstId, opties)
  return opties
}

// Hoe vaak elke sleutel gebruikt wordt: Map sleutel → aantal. Vers van de server; mislukt één telling, dan mislukt alles.
export async function telSoortGebruik(db, clubId, lijstId, sleutels) {
  const kolom = collection(db, 'clubs', clubId, SOORTLIJSTEN[lijstId].collectie)
  const aantallen = await Promise.all(sleutels.map(async k => (await getCountFromServer(query(kolom, where('soort', '==', k)))).data().count))
  return new Map(sleutels.map((k, i) => [k, aantallen[i]]))
}

const gelijk = (a, b) => a.length === b.length && a.every(([k, n], i) => b[i][0] === k && b[i][1] === n)

// Alles in één keer. oud: de opties bij het openen van het venster. regels: [{ sleutel, naam }] in de volgorde van het
// venster; sleutel '' = nieuw. Vers geteld vlak voor het opslaan: een weggehaalde soort in gebruik geeft
// { code: 'soort-weg-in-gebruik', sleutels }. Is de lijst intussen door iemand anders gewijzigd: { code: 'lijst-intussen-gewijzigd' }.
// Geeft { toegevoegd, gewijzigd, verwijderd, opties }.
export async function bewaarSoortlijst(db, clubId, lijstId, { oud, regels }) {
  const weg = oud.filter(([k]) => !regels.some(r => r.sleutel === k)).map(([k]) => k)
  if (weg.length) {
    const gebruik = await telSoortGebruik(db, clubId, lijstId, weg)
    const inGebruik = weg.filter(k => gebruik.get(k) > 0)
    if (inGebruik.length) throw { code: 'soort-weg-in-gebruik', sleutels: inGebruik }
  }
  const bezet = new Set(regels.map(r => r.sleutel).filter(Boolean))
  const opties = regels.map(r => {
    if (r.sleutel) return [r.sleutel, r.naam]
    const k = nieuweSleutel(r.naam, bezet)
    bezet.add(k)
    return [k, r.naam]
  })
  const data = soortlijstVelden(opties)
  const ref = lijstRef(db, clubId, lijstId)
  await runTransaction(db, async t => {
    const s = await t.get(ref)
    if (!gelijk(optiesVan(lijstId, s.exists() ? s.data() : null), oud)) throw { code: 'lijst-intussen-gewijzigd' }
    t.set(ref, data)
  })
  zetSoorten(lijstId, opties)
  const naamOud = new Map(oud)
  return {
    toegevoegd: regels.filter(r => !r.sleutel).length,
    gewijzigd: regels.filter(r => r.sleutel && naamOud.has(r.sleutel) && naamOud.get(r.sleutel) !== r.naam).length,
    verwijderd: weg.length,
    opties,
  }
}
