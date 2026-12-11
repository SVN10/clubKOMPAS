// Rollen van de club (CK-183) en de rollen per commissie (CK-182), modellaag.
// commissierollen: de lijst met alle rollen van de club; bestuursfunctie: true = ook te kiezen als eindverantwoordelijke of
// eerste aanspreekpunt (bestuursfunctieId bij domeinen, commissies, projecten en samenwerkingen). rolkoppelingen: welke rol een commissie heeft, met eigen adres en volgorde.
// Pure functies met db en clubId als parameter, zonder DOM: gedeeld door de app en de regeltests.

import {
  collection, doc, getDoc, getDocsFromServer, addDoc, updateDoc, deleteDoc, deleteField, query, where, getCountFromServer, writeBatch,
} from 'firebase/firestore'
import { SOORT_ONDERDEEL, geldigeOnderdeelnaam, geldigEmail, emailFout, laadOnderdelen, onderdeelVelden, hoogsteVolgorde, sorteerOnderdelen, naamBezet } from './onderdelen.js'

const ROL_VELDEN = ['naam', 'volgorde']
const KOPPELING_VELDEN = ['commissieId', 'commissierolId', 'email', 'volgorde']

const kortId = v => typeof v === 'string' && v.length > 0 && v.length <= 100
const geldigeVolgorde = v => Number.isInteger(v) && v >= 1 && v <= 100000
const precies = (d, velden) => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === velden.length && velden.every(k => eigen.includes(k))
}

// Spiegel van geldigeCommissierol in firestore.rules
export function geldigeCommissierol(d) {
  if (!d || typeof d !== 'object') return false
  const { bestuursfunctie = false, ...rest } = d
  return precies(rest, ROL_VELDEN) && geldigeOnderdeelnaam(d.naam) && geldigeVolgorde(d.volgorde) && typeof bestuursfunctie === 'boolean'
}

// Spiegel van geldigeRolkoppeling in firestore.rules (zonder existsAfter op de commissie)
export function geldigeRolkoppeling(d) {
  return !!d && typeof d === 'object' && precies(d, KOPPELING_VELDEN)
    && kortId(d.commissieId) && kortId(d.commissierolId) && geldigEmail(d.email) && geldigeVolgorde(d.volgorde)
}

export function sorteerKoppelingen(lijst) {
  const v = k => (typeof k.volgorde === 'number' ? k.volgorde : Infinity)
  return lijst.sort((a, b) => (v(a) === v(b) ? 0 : v(a) - v(b)) || String(a.id).localeCompare(String(b.id)))
}

export function koppelingenPerCommissie(lijst) {
  const per = new Map()
  for (const k of lijst) {
    if (!per.has(k.commissieId)) per.set(k.commissieId, [])
    per.get(k.commissieId).push(k)
  }
  for (const l of per.values()) sorteerKoppelingen(l)
  return per
}

// Map van commissierolId naar het aantal bestaande commissies met die rol. Een koppeling zonder commissie (wees) telt niet.
export function telCommissiesPerRol(koppelingen, commissies) {
  const bestaat = new Set(commissies.map(c => c.id))
  const per = new Map()
  for (const k of koppelingen) {
    if (!bestaat.has(k.commissieId)) continue
    if (!per.has(k.commissierolId)) per.set(k.commissierolId, new Set())
    per.get(k.commissierolId).add(k.commissieId)
  }
  return new Map([...per].map(([id, commissieIds]) => [id, commissieIds.size]))
}

// Waar elke rol gebruikt wordt: Map van rol-id naar { domeinen, commissies, projecten, samenwerkingen, rolBij }.
// De eerste vier tellen bestuursfunctieId; rolBij telt de commissies die de rol in hun blok Rollen hebben;
// themas telt de thema's van bestaande samenwerkingen met de rol als eerste aanspreekpunt (CK-190).
export const FUNCTIE_BRONNEN = ['domeinen', ...Object.keys(SOORT_ONDERDEEL)]
const ONGEBRUIKT = Object.freeze({ ...Object.fromEntries(FUNCTIE_BRONNEN.map(k => [k, 0])), rolBij: 0, themas: 0 })
export const gebruikVan = (gebruik, id) => gebruik.get(id) || ONGEBRUIKT
export const alsBestuursfunctie = g => FUNCTIE_BRONNEN.reduce((n, k) => n + g[k], 0)

export function bepaalRolGebruik({ koppelingen, themas = [], ...bronnen }) {
  const per = new Map()
  const van = id => {
    if (!per.has(id)) per.set(id, { ...ONGEBRUIKT })
    return per.get(id)
  }
  for (const bron of FUNCTIE_BRONNEN) for (const x of bronnen[bron]) if (x.bestuursfunctieId) van(x.bestuursfunctieId)[bron]++
  for (const [id, n] of telCommissiesPerRol(koppelingen, bronnen.commissies)) van(id).rolBij = n
  const samenwerkingen = new Set(bronnen.samenwerkingen.map(x => x.id))
  for (const t of themas) if (t.rolId && samenwerkingen.has(t.samenwerkingId)) van(t.rolId).themas++
  return per
}

export const ROL_WEG = 'Deze rol staat niet meer in de lijst. Kies een andere rol, of haal deze regel weg.'
export const ROL_DUBBEL = 'Deze rol staat al op regel'
const ROL_LEEG = 'Kies een rol, of haal deze regel weg.'

// Fouten per regel, in de volgorde van het formulier: [{ rol?, mail? }].
// regels: [{ commissierolId, email, rolWeg, oudEmail }] (rolWeg = de commissierol van deze regel bestaat niet meer).
// domein: het maildomein van de club; een adres dat gelijk is aan oudEmail (al opgeslagen) wordt daar niet aan getoetst (CK-184).
export function rolRegelFouten(regels, commissierollen, domein = '') {
  const bekend = new Set(commissierollen.map(r => r.id))
  const eerste = new Map()
  return regels.map((r, i) => {
    const fout = {}
    if (!r.commissierolId) fout.rol = r.rolWeg ? ROL_WEG : ROL_LEEG
    else if (!bekend.has(r.commissierolId)) fout.rol = ROL_WEG
    else if (eerste.has(r.commissierolId)) fout.rol = `${ROL_DUBBEL} ${eerste.get(r.commissierolId)}.`
    else eerste.set(r.commissierolId, i + 1)
    const mail = emailFout(r.email, r.email === r.oudEmail ? '' : domein)
    if (mail) fout.mail = mail
    return fout
  })
}

// Verschil tussen de stand bij het openen (oud, op volgorde) en de regels bij opslaan
// ([{ sleutel, id (koppeling of ''), commissierolId, email }]).
// volgordeAnders: de koppelingen die blijven staan, staan onderling in een andere volgorde.
export function koppelingWijzigingen(oud, regels) {
  const perId = new Map(oud.map(k => [k.id, k]))
  const gezien = new Set()
  const nieuw = []
  const gewijzigd = []
  for (const { sleutel, id, commissierolId, email } of regels) {
    const o = id ? perId.get(id) : null
    if (!o || gezien.has(id)) { nieuw.push({ sleutel, commissierolId, email }); continue }
    gezien.add(id)
    if (o.commissierolId !== commissierolId || (o.email ?? '') !== email) gewijzigd.push({ id, sleutel, commissierolId, email })
  }
  const blijft = [...perId.keys()].filter(id => gezien.has(id))
  return {
    nieuw, gewijzigd,
    weg: [...perId.keys()].filter(id => !gezien.has(id)),
    volgordeAnders: [...gezien].some((id, i) => id !== blijft[i]),
  }
}

export const heeftKoppelingWijzigingen = w => !!(w.nieuw.length || w.gewijzigd.length || w.weg.length || w.volgordeAnders)

// Eindstand tegen de vers gelezen koppelingen van deze commissie en de vers gelezen commissierollen.
// rolWeg, intussenWeg, dubbel: sleutels van regels met een probleem. rolIds: de verdwenen commissierollen.
// rijen: wat blijft, in de eindvolgorde: [{ id of '', commissierolId, email, volgorde, schrijf: 'nieuw' | 'alles' | 'volgorde' | '' }].
// Koppelingen die een ander toevoegde komen onderaan; een regel die een ander weghaalde en die hier niet is gewijzigd, vervalt.
export function bepaalKoppelingEindstand(vers, commissierollen, regels, wijzigingen) {
  const versPerId = new Map(vers.map(k => [k.id, k]))
  const bekend = new Set(commissierollen.map(r => r.id))
  const nieuw = new Map(wijzigingen.nieuw.map(r => [r.sleutel, r]))
  const gewijzigd = new Map(wijzigingen.gewijzigd.map(r => [r.sleutel, r]))
  const weg = new Set(wijzigingen.weg)

  const intussenWeg = wijzigingen.gewijzigd.filter(g => !versPerId.has(g.id)).map(g => g.sleutel)
  const rijen = []
  for (const r of regels) {
    const eigen = nieuw.get(r.sleutel) || gewijzigd.get(r.sleutel)
    const bron = eigen || versPerId.get(r.id)
    if (bron) rijen.push({ id: nieuw.has(r.sleutel) ? '' : r.id, sleutel: r.sleutel, eigen: !!eigen, commissierolId: bron.commissierolId, email: bron.email ?? '' })
  }
  const inFormulier = new Set(rijen.map(r => r.id))
  for (const k of sorteerKoppelingen([...vers])) {
    if (!inFormulier.has(k.id) && !weg.has(k.id)) rijen.push({ id: k.id, sleutel: '', eigen: false, commissierolId: k.commissierolId, email: k.email ?? '' })
  }

  const verdwenen = rijen.filter(r => r.sleutel && !bekend.has(r.commissierolId))
  const vanAnderen = new Set(rijen.filter(r => !r.eigen).map(r => r.commissierolId))
  return {
    rolWeg: verdwenen.map(r => r.sleutel),
    rolIds: [...new Set(verdwenen.map(r => r.commissierolId))],
    intussenWeg,
    dubbel: rijen.filter(r => r.eigen && vanAnderen.has(r.commissierolId)).map(r => r.sleutel),
    weg: wijzigingen.weg.filter(id => versPerId.has(id)),
    rijen: rijen.map(({ id, eigen, commissierolId, email }, i) => ({
      id, commissierolId, email, volgorde: i + 1,
      schrijf: !id ? 'nieuw' : eigen ? 'alles' : versPerId.get(id).volgorde !== i + 1 ? 'volgorde' : '',
    })),
  }
}

// "1 rol toegevoegd, 1 gewijzigd, 1 verwijderd"; alleen een andere volgorde heeft een eigen tekst; '' als er niets is
export function koppelingWijzigingTekst({ toegevoegd = 0, gewijzigd = 0, verwijderd = 0, volgordeAnders = false }) {
  const tekst = [[toegevoegd, 'toegevoegd'], [gewijzigd, 'gewijzigd'], [verwijderd, 'verwijderd']]
    .filter(([n]) => n > 0)
    .map(([n, woord], i) => `${i === 0 ? (n === 1 ? '1 rol' : `${n} rollen`) : n} ${woord}`)
    .join(', ')
  return tekst || (volgordeAnders ? 'volgorde van de rollen gewijzigd' : '')
}

const rolKolom = (db, clubId) => collection(db, 'clubs', clubId, 'commissierollen')
const rolRef = (db, clubId, id) => doc(db, 'clubs', clubId, 'commissierollen', id)
const koppelingKolom = (db, clubId) => collection(db, 'clubs', clubId, 'rolkoppelingen')
const koppelingRef = (db, clubId, id) => doc(db, 'clubs', clubId, 'rolkoppelingen', id)
const vanCommissie = (db, clubId, commissieId) => query(koppelingKolom(db, clubId), where('commissieId', '==', commissieId))
// Altijd van de server: zonder verbinding geeft getDocs een lege lijst, en dan lijkt een rol ongebruikt
const metId = async bron => (await getDocsFromServer(bron)).docs.map(d => ({ id: d.id, ...d.data() }))

export async function laadCommissierollen(db, clubId) {
  return sorteerOnderdelen(await metId(rolKolom(db, clubId)))
}

export async function voegCommissierolToe(db, clubId, { naam, bestuursfunctie = false }) {
  const volgorde = hoogsteVolgorde(await laadCommissierollen(db, clubId)) + 1
  return (await addDoc(rolKolom(db, clubId), { naam, volgorde, bestuursfunctie })).id
}

// Eerst lezen: op een verdwenen document geven de regels permission-denied, niet not-found
async function controleerRolBestaat(ref) {
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
}

// was: de rol bij het openen. Alleen wat daarvan afwijkt wordt geschreven, zodat een wijziging van een ander blijft staan.
// Uitvinken telt vers: zolang de rol ergens als bestuursfunctie gekozen is, wordt er niets opgeslagen.
export async function bewerkCommissierol(db, clubId, id, { was, naam, bestuursfunctie }) {
  const ref = rolRef(db, clubId, id)
  await controleerRolBestaat(ref)
  const data = {}
  if (naam !== was.naam) data.naam = naam
  if (bestuursfunctie !== (was.bestuursfunctie === true)) data.bestuursfunctie = bestuursfunctie
  if (data.bestuursfunctie === false) {
    const gebruik = gebruikVan(await telRolGebruik(db, clubId), id)
    if (alsBestuursfunctie(gebruik)) throw { code: 'bestuursfunctie-in-gebruik', gebruik }
  }
  if (Object.keys(data).length) await updateDoc(ref, data)
}

// Vers van de server; mislukt één lijst, dan mislukt de telling
export async function telRolGebruik(db, clubId) {
  const lees = naam => metId(collection(db, 'clubs', clubId, naam))
  const [koppelingen, themas, ...lijsten] = await Promise.all([
    laadRolkoppelingen(db, clubId), lees('themas'), ...FUNCTIE_BRONNEN.map(bron => lees(bron === 'domeinen' ? 'structuurelementen' : bron)),
  ])
  return bepaalRolGebruik({ koppelingen, themas, ...Object.fromEntries(FUNCTIE_BRONNEN.map((bron, i) => [bron, lijsten[i]])) })
}

// Telt vlak voor het verwijderen: een ander kan de rol kiezen zolang de bevestigingsvraag openstaat
export async function verwijderCommissierol(db, clubId, id) {
  const ref = rolRef(db, clubId, id)
  await controleerRolBestaat(ref)
  const gebruik = gebruikVan(await telRolGebruik(db, clubId), id)
  if (alsBestuursfunctie(gebruik) || gebruik.rolBij || gebruik.themas) throw { code: 'commissierol-in-gebruik', gebruik }
  await deleteDoc(ref)
}

// ── Keuzelijst Rollen in één venster (CK-193): alle rollen in één batch, alles of niets ──
// oud: de rollen bij het openen van het venster. regels: [{ sleutel, id ('' = nieuw), naam, bestuursfunctie }] in de
// volgorde van het venster. Een rol die een ander intussen toevoegde, blijft staan en komt achteraan.
// Vers geteld vlak voor het opslaan: een rol in gebruik kan niet weg, en het vinkje bestuursfunctie kan niet uit zolang
// de rol ergens als bestuursfunctie gekozen is. Alleen wat afwijkt van oud wordt geschreven (naam, vinkje), plus de volgorde.
// Fouten: { code, sleutels } voor regels, { code, ids } voor weggehaalde rollen. Geeft { toegevoegd, gewijzigd, verwijderd }.
export const MAX_ROLLEN_MEE = 450
export async function bewaarRollen(db, clubId, { oud, regels }) {
  const [vers, gebruik] = await Promise.all([laadCommissierollen(db, clubId), telRolGebruik(db, clubId)])
  const versVan = new Map(vers.map(x => [x.id, x]))
  const was = new Map(oud.map(x => [x.id, x]))
  const inGebruik = id => { const g = gebruikVan(gebruik, id); return !!(alsBestuursfunctie(g) || g.rolBij || g.themas) }

  const intussenWeg = regels.filter(r => r.id && !versVan.has(r.id)).map(r => r.sleutel)
  if (intussenWeg.length) throw { code: 'rol-intussen-weg', sleutels: intussenWeg }
  const weg = oud.filter(x => !regels.some(r => r.id === x.id) && versVan.has(x.id)).map(x => x.id)
  const wegInGebruik = weg.filter(inGebruik)
  if (wegInGebruik.length) throw { code: 'rol-weg-in-gebruik', ids: wegInGebruik, gebruik }
  const functieUit = regels.filter(r => r.id && !r.bestuursfunctie && was.get(r.id)?.bestuursfunctie === true
    && alsBestuursfunctie(gebruikVan(gebruik, r.id))).map(r => r.sleutel)
  if (functieUit.length) throw { code: 'rol-functie-in-gebruik', sleutels: functieUit, gebruik }
  // Rollen die een ander intussen toevoegde: blijven staan, achteraan
  const anderen = vers.filter(x => !was.has(x.id))
  const dubbel = regels.filter((r, i) => naamBezet([...regels.slice(0, i).map((q, j) => ({ ...q, id: `r${j}` })), ...anderen], r.naam)).map(r => r.sleutel)
  if (dubbel.length) throw { code: 'rol-dubbel-vers', sleutels: dubbel }

  const batch = writeBatch(db)
  let aantal = 0
  let toegevoegd = 0
  let gewijzigd = 0
  const eind = [...regels, ...anderen.map(x => ({ id: x.id, naam: x.naam, bestuursfunctie: x.bestuursfunctie === true, eigen: false }))]
  eind.forEach((r, i) => {
    const volgorde = i + 1
    if (!r.id) {
      batch.set(doc(rolKolom(db, clubId)), { naam: r.naam, volgorde, bestuursfunctie: !!r.bestuursfunctie })
      aantal++; toegevoegd++
      return
    }
    const data = {}
    const w = was.get(r.id)
    if (r.eigen !== false && w) {
      if (r.naam !== w.naam) data.naam = r.naam
      if (!!r.bestuursfunctie !== (w.bestuursfunctie === true)) data.bestuursfunctie = !!r.bestuursfunctie
      if (Object.keys(data).length) gewijzigd++
    }
    if (versVan.get(r.id).volgorde !== volgorde) data.volgorde = volgorde
    if (Object.keys(data).length) { batch.update(rolRef(db, clubId, r.id), data); aantal++ }
  })
  for (const id of weg) { batch.delete(rolRef(db, clubId, id)); aantal++ }
  if (aantal > MAX_ROLLEN_MEE) throw { code: 'te-veel-rollen' }
  if (aantal) await batch.commit()
  return { toegevoegd, gewijzigd, verwijderd: weg.length }
}

export async function laadRolkoppelingen(db, clubId) {
  return metId(koppelingKolom(db, clubId))
}

export async function laadRollenVanCommissie(db, clubId, commissieId) {
  return sorteerKoppelingen(await metId(vanCommissie(db, clubId, commissieId)))
}

export async function telRollenVanCommissie(db, clubId, commissieId) {
  return (await getCountFromServer(vanCommissie(db, clubId, commissieId))).data().count
}

const CONFLICTEN = ['commissie-weg', 'commissierol-intussen-weg', 'rolkoppeling-intussen-weg', 'dubbele-rol-vers']

// De commissie en alle wijzigingen aan haar rollen in één batch: alles of niets.
// id = null: nieuwe commissie. oud = null: de rollen waren niet geladen, alleen de commissie opslaan.
// was: de commissie bij het openen (verplicht bij een id). Alleen velden die daarvan afwijken worden geschreven,
// zodat een naam of adres dat een ander intussen wijzigde blijft staan.
// Geeft { id, naam, toegevoegd, gewijzigd, verwijderd, volgordeAnders } met de naam na opslaan en de echte aantallen.
export async function bewaarCommissie(db, clubId, { id = null, was, velden, oud = [], regels = [] }) {
  const ref = id ? doc(db, 'clubs', clubId, 'commissies', id) : doc(collection(db, 'clubs', clubId, 'commissies'))
  const metRollen = oud !== null
  const wijzigingen = koppelingWijzigingen((id && oud) || [], metRollen ? regels : [])

  async function controleer() {
    const bestaand = id ? await getDoc(ref) : null
    if (bestaand && !bestaand.exists()) throw { code: 'commissie-weg' }
    if (!metRollen || (!regels.length && !heeftKoppelingWijzigingen(wijzigingen))) return { bestaand: bestaand?.data(), weg: [], rijen: [] }
    const [vers, commissierollen] = await Promise.all([id ? laadRollenVanCommissie(db, clubId, id) : [], laadCommissierollen(db, clubId)])
    const e = bepaalKoppelingEindstand(vers, commissierollen, regels, wijzigingen)
    if (e.rolWeg.length) throw { code: 'commissierol-intussen-weg', sleutels: e.rolWeg, rolIds: e.rolIds }
    if (e.intussenWeg.length) throw { code: 'rolkoppeling-intussen-weg', sleutels: e.intussenWeg }
    if (e.dubbel.length) throw { code: 'dubbele-rol-vers', sleutels: e.dubbel }
    // Niets aan de rollen gewijzigd: ook de volgorde van een ander niet overschrijven
    return { bestaand: bestaand?.data(), weg: e.weg, rijen: heeftKoppelingWijzigingen(wijzigingen) ? e.rijen : [] }
  }

  const { bestaand, weg, rijen } = await controleer()
  const batch = writeBatch(db)
  let { naam } = velden
  if (!id) {
    const volgorde = hoogsteVolgorde(await laadOnderdelen(db, clubId, 'commissies')) + 1
    batch.set(ref, onderdeelVelden('commissies', { ...velden, volgorde }))
  } else {
    const data = Object.fromEntries(Object.entries(onderdeelVelden('commissies', velden)).filter(([k, v]) => v !== (was[k] ?? '')))
    naam = data.naam ?? bestaand.naam
    if ('omschrijving' in bestaand) data.omschrijving = deleteField()   // een oude omschrijving gaat bij opslaan weg (CK-179)
    if (Object.keys(data).length) batch.update(ref, data)
  }
  for (const { id: koppelingId, schrijf, commissierolId, email, volgorde } of rijen) {
    const data = { commissieId: ref.id, commissierolId, email, volgorde }
    if (schrijf === 'nieuw') batch.set(doc(koppelingKolom(db, clubId)), data)
    else if (schrijf === 'alles') batch.update(koppelingRef(db, clubId, koppelingId), data)
    else if (schrijf === 'volgorde') batch.update(koppelingRef(db, clubId, koppelingId), { volgorde })
  }
  for (const koppelingId of weg) batch.delete(koppelingRef(db, clubId, koppelingId))

  try {
    await batch.commit()
  } catch (e) {
    // Iets verdween tussen het lezen en de commit: opnieuw controleren geeft de juiste code
    if (e?.code === 'not-found' || e?.code === 'permission-denied') {
      let opnieuw = null
      try { await controleer() } catch (c) { opnieuw = c }
      if (CONFLICTEN.includes(opnieuw?.code)) throw opnieuw
    }
    throw e
  }
  return {
    id: ref.id, naam, toegevoegd: wijzigingen.nieuw.length, gewijzigd: wijzigingen.gewijzigd.length, verwijderd: weg.length,
    volgordeAnders: wijzigingen.volgordeAnders,
  }
}

// Verwijdert koppelingen die een ander toevoegde tijdens het verwijderen van de commissie. Alleen aanroepen als de
// commissie weg is: daarna weigert existsAfter nieuwe. Mislukken is geen fout van het verwijderen: geeft dan false.
export async function ruimRollenNa(db, clubId, commissieId) {
  try {
    const rest = await laadRollenVanCommissie(db, clubId, commissieId)
    await Promise.all(rest.map(k => deleteDoc(koppelingRef(db, clubId, k.id))))
    return true
  } catch (e) {
    console.error('Nacontrole van de rollen mislukt:', e?.code)
    return false
  }
}

// Verwijdert de commissie met al haar rolkoppelingen in één batch; geeft { aantal, nacontrole }.
// nacontrole is een belofte waar de app niet op wacht: zo telt die niet mee voor de tijdslimiet van het opslaan.
export async function verwijderCommissie(db, clubId, id) {
  const ref = doc(db, 'clubs', clubId, 'commissies', id)
  if (!(await getDoc(ref)).exists()) throw { code: 'commissie-weg' }
  const koppelingen = await laadRollenVanCommissie(db, clubId, id)
  const batch = writeBatch(db)
  for (const k of koppelingen) batch.delete(koppelingRef(db, clubId, k.id))
  batch.delete(ref)
  await batch.commit()
  return { aantal: koppelingen.length, nacontrole: ruimRollenNa(db, clubId, id) }
}
