// Thema's bij samenwerkingen (CK-190), modellaag. Een thema bestaat alleen binnen één samenwerking: naam, eerste
// aanspreekpunt (rolId uit commissierollen, leeg mag) en volgorde. Alleen zichtbaar in Beheer.
// Pure functies met db en clubId als parameter, zonder DOM: gedeeld door de app en de regeltests.

import { collection, doc, getDoc, getDocsFromServer, deleteDoc, deleteField, query, where, getCountFromServer, writeBatch } from 'firebase/firestore'
import { geldigeOnderdeelnaam, onderdeelnaamFout, normaliseerNaam, naamSleutel, laadOnderdelen, onderdeelVelden, hoogsteVolgorde } from './onderdelen.js'
import { laadCommissierollen } from './commissierollen.js'

const THEMA_VELDEN = ['samenwerkingId', 'naam', 'rolId', 'volgorde']
export const MAX_THEMAS_MEE = 499

const precies = d => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === THEMA_VELDEN.length && THEMA_VELDEN.every(k => eigen.includes(k))
}

// Spiegel van geldigThema in firestore.rules (zonder existsAfter op de samenwerking)
export function geldigThema(d) {
  return !!d && typeof d === 'object' && precies(d)
    && typeof d.samenwerkingId === 'string' && d.samenwerkingId.length > 0 && d.samenwerkingId.length <= 100
    && geldigeOnderdeelnaam(d.naam)
    && typeof d.rolId === 'string' && d.rolId.length <= 100
    && Number.isInteger(d.volgorde) && d.volgorde >= 1 && d.volgorde <= 100000
}

export const themasTekst = n => (n === 1 ? '1 thema' : `${n} thema's`)

export function sorteerThemas(lijst) {
  const v = t => (typeof t.volgorde === 'number' ? t.volgorde : Infinity)
  return lijst.sort((a, b) => (v(a) === v(b) ? 0 : v(a) - v(b)) || String(a.id).localeCompare(String(b.id)))
}

export function themasPerSamenwerking(lijst) {
  const per = new Map()
  for (const t of lijst) {
    if (!per.has(t.samenwerkingId)) per.set(t.samenwerkingId, [])
    per.get(t.samenwerkingId).push(t)
  }
  for (const l of per.values()) sorteerThemas(l)
  return per
}

export const THEMA_DUBBEL = 'Dit thema staat al op regel'
export const THEMA_ROL_WEG = 'Deze rol staat niet meer in de lijst. Kies een andere rol, of laat het eerste aanspreekpunt leeg.'
const sleutelVan = naam => naamSleutel(normaliseerNaam(naam))

// Fouten per regel, in de volgorde van het formulier: [{ naam?, rol? }]. regels: [{ naam, rolId }].
// Een naam mag binnen de samenwerking maar één keer voorkomen (hoofdletters en spaties tellen niet).
export function themaRegelFouten(regels, rollen) {
  const bekend = new Set(rollen.map(r => r.id))
  const eerste = new Map()
  return regels.map((r, i) => {
    const fout = {}
    const naamFout = onderdeelnaamFout(r.naam)
    if (naamFout) fout.naam = naamFout
    else {
      const s = sleutelVan(r.naam)
      if (eerste.has(s)) fout.naam = `${THEMA_DUBBEL} ${eerste.get(s)}.`
      else eerste.set(s, i + 1)
    }
    if (r.rolId && !bekend.has(r.rolId)) fout.rol = THEMA_ROL_WEG
    return fout
  })
}

// Verschil tussen de stand bij het openen (oud, op volgorde) en de regels bij opslaan ([{ sleutel, id (thema of ''), naam, rolId }]).
export function themaWijzigingen(oud, regels) {
  const perId = new Map(oud.map(t => [t.id, t]))
  const gezien = new Set()
  const nieuw = []
  const gewijzigd = []
  for (const { sleutel, id, naam, rolId } of regels) {
    const o = id ? perId.get(id) : null
    if (!o || gezien.has(id)) { nieuw.push({ sleutel, naam, rolId }); continue }
    gezien.add(id)
    if (o.naam !== naam || (o.rolId ?? '') !== rolId) gewijzigd.push({ id, sleutel, naam, rolId })
  }
  const blijft = [...perId.keys()].filter(id => gezien.has(id))
  return {
    nieuw, gewijzigd,
    weg: [...perId.keys()].filter(id => !gezien.has(id)),
    volgordeAnders: [...gezien].some((id, i) => id !== blijft[i]),
  }
}

export const heeftThemaWijzigingen = w => !!(w.nieuw.length || w.gewijzigd.length || w.weg.length || w.volgordeAnders)

// Eindstand tegen de vers gelezen thema's van deze samenwerking en de vers gelezen rollen.
// rolWeg, intussenWeg, dubbel: sleutels van regels met een probleem. rolIds: de verdwenen rollen.
// Thema's die een ander toevoegde komen onderaan; een regel die een ander weghaalde en die hier niet is gewijzigd, vervalt.
export function bepaalThemaEindstand(vers, rollen, regels, wijzigingen) {
  const versPerId = new Map(vers.map(t => [t.id, t]))
  const bekend = new Set(rollen.map(r => r.id))
  const nieuw = new Map(wijzigingen.nieuw.map(r => [r.sleutel, r]))
  const gewijzigd = new Map(wijzigingen.gewijzigd.map(r => [r.sleutel, r]))
  const weg = new Set(wijzigingen.weg)

  const intussenWeg = wijzigingen.gewijzigd.filter(g => !versPerId.has(g.id)).map(g => g.sleutel)
  const rijen = []
  for (const r of regels) {
    const eigen = nieuw.get(r.sleutel) || gewijzigd.get(r.sleutel)
    const bron = eigen || versPerId.get(r.id)
    if (bron) rijen.push({ id: nieuw.has(r.sleutel) ? '' : r.id, sleutel: r.sleutel, eigen: !!eigen, naam: bron.naam, rolId: bron.rolId ?? '' })
  }
  const inFormulier = new Set(rijen.map(r => r.id))
  for (const t of sorteerThemas([...vers])) {
    if (!inFormulier.has(t.id) && !weg.has(t.id)) rijen.push({ id: t.id, sleutel: '', eigen: false, naam: t.naam, rolId: t.rolId ?? '' })
  }

  const vanAnderen = new Set(rijen.filter(r => !r.eigen).map(r => sleutelVan(r.naam)))
  const verdwenen = rijen.filter(r => r.eigen && r.rolId && !bekend.has(r.rolId))
  return {
    rolWeg: verdwenen.map(r => r.sleutel),
    rolIds: [...new Set(verdwenen.map(r => r.rolId))],
    intussenWeg,
    dubbel: rijen.filter(r => r.eigen && vanAnderen.has(sleutelVan(r.naam))).map(r => r.sleutel),
    weg: wijzigingen.weg.filter(id => versPerId.has(id)),
    rijen: rijen.map(({ id, eigen, naam, rolId }, i) => ({
      id, naam, rolId, volgorde: i + 1,
      schrijf: !id ? 'nieuw' : eigen ? 'alles' : versPerId.get(id).volgorde !== i + 1 ? 'volgorde' : '',
    })),
  }
}

// "1 thema toegevoegd, 1 gewijzigd, 1 verwijderd"; alleen een andere volgorde heeft een eigen tekst; '' als er niets is
export function themaWijzigingTekst({ toegevoegd = 0, gewijzigd = 0, verwijderd = 0, volgordeAnders = false }) {
  const tekst = [[toegevoegd, 'toegevoegd'], [gewijzigd, 'gewijzigd'], [verwijderd, 'verwijderd']]
    .filter(([n]) => n > 0)
    .map(([n, woord], i) => `${i === 0 ? themasTekst(n) : n} ${woord}`)
    .join(', ')
  return tekst || (volgordeAnders ? "volgorde van de thema's gewijzigd" : '')
}

const themaKolom = (db, clubId) => collection(db, 'clubs', clubId, 'themas')
const themaRef = (db, clubId, id) => doc(db, 'clubs', clubId, 'themas', id)
const vanSamenwerking = (db, clubId, samenwerkingId) => query(themaKolom(db, clubId), where('samenwerkingId', '==', samenwerkingId))
const metId = async bron => (await getDocsFromServer(bron)).docs.map(d => ({ id: d.id, ...d.data() }))

export async function laadThemas(db, clubId) {
  return metId(themaKolom(db, clubId))
}

export async function laadThemasVanSamenwerking(db, clubId, samenwerkingId) {
  return sorteerThemas(await metId(vanSamenwerking(db, clubId, samenwerkingId)))
}

export async function telThemasVanSamenwerking(db, clubId, samenwerkingId) {
  return (await getCountFromServer(vanSamenwerking(db, clubId, samenwerkingId))).data().count
}

const CONFLICTEN = ['samenwerking-weg', 'thema-rol-intussen-weg', 'thema-intussen-weg', 'dubbel-thema-vers']

// De samenwerking en alle wijzigingen aan haar thema's in één batch: alles of niets.
// id = null: nieuwe samenwerking. oud = null: de thema's waren niet geladen, alleen de samenwerking opslaan.
// was: de samenwerking bij het openen (verplicht bij een id). Alleen velden die daarvan afwijken worden geschreven.
// Geeft { id, naam, toegevoegd, gewijzigd, verwijderd, volgordeAnders }.
export async function bewaarSamenwerking(db, clubId, { id = null, was, velden, oud = [], regels = [] }) {
  const ref = id ? doc(db, 'clubs', clubId, 'samenwerkingen', id) : doc(collection(db, 'clubs', clubId, 'samenwerkingen'))
  const metThemas = oud !== null
  const wijzigingen = themaWijzigingen((id && oud) || [], metThemas ? regels : [])

  async function controleer() {
    const bestaand = id ? await getDoc(ref) : null
    if (bestaand && !bestaand.exists()) throw { code: 'samenwerking-weg' }
    if (!metThemas || (!regels.length && !heeftThemaWijzigingen(wijzigingen))) return { bestaand: bestaand?.data(), weg: [], rijen: [] }
    const [vers, rollen] = await Promise.all([id ? laadThemasVanSamenwerking(db, clubId, id) : [], laadCommissierollen(db, clubId)])
    const e = bepaalThemaEindstand(vers, rollen, regels, wijzigingen)
    if (e.rolWeg.length) throw { code: 'thema-rol-intussen-weg', sleutels: e.rolWeg, rolIds: e.rolIds }
    if (e.intussenWeg.length) throw { code: 'thema-intussen-weg', sleutels: e.intussenWeg }
    if (e.dubbel.length) throw { code: 'dubbel-thema-vers', sleutels: e.dubbel }
    return { bestaand: bestaand?.data(), weg: e.weg, rijen: heeftThemaWijzigingen(wijzigingen) ? e.rijen : [] }
  }

  const { bestaand, weg, rijen } = await controleer()
  if (rijen.filter(r => r.schrijf).length + weg.length > MAX_THEMAS_MEE) throw { code: 'te-veel-themas' }
  const batch = writeBatch(db)
  let { naam } = velden
  if (!id) {
    const volgorde = hoogsteVolgorde(await laadOnderdelen(db, clubId, 'samenwerkingen')) + 1
    batch.set(ref, onderdeelVelden('samenwerkingen', { ...velden, volgorde }))
  } else {
    const data = Object.fromEntries(Object.entries(onderdeelVelden('samenwerkingen', velden)).filter(([k, v]) => v !== (was[k] ?? '')))
    naam = data.naam ?? bestaand.naam
    if ('omschrijving' in bestaand) data.omschrijving = deleteField()
    if (Object.keys(data).length) batch.update(ref, data)
  }
  for (const { id: themaId, schrijf, naam: themaNaam, rolId, volgorde } of rijen) {
    const data = { samenwerkingId: ref.id, naam: themaNaam, rolId, volgorde }
    if (schrijf === 'nieuw') batch.set(doc(themaKolom(db, clubId)), data)
    else if (schrijf === 'alles') batch.update(themaRef(db, clubId, themaId), data)
    else if (schrijf === 'volgorde') batch.update(themaRef(db, clubId, themaId), { volgorde })
  }
  for (const themaId of weg) batch.delete(themaRef(db, clubId, themaId))

  try {
    await batch.commit()
  } catch (e) {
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

// Verwijdert thema's die een ander toevoegde tijdens het verwijderen van de samenwerking. Mislukken geeft false.
export async function ruimThemasNa(db, clubId, samenwerkingId) {
  try {
    const rest = await laadThemasVanSamenwerking(db, clubId, samenwerkingId)
    await Promise.all(rest.map(t => deleteDoc(themaRef(db, clubId, t.id))))
    return true
  } catch (e) {
    console.error("Nacontrole van de thema's mislukt:", e?.code)
    return false
  }
}

// Verwijdert de samenwerking met al haar thema's in één batch; geeft { aantal, nacontrole }.
export async function verwijderSamenwerking(db, clubId, id) {
  const ref = doc(db, 'clubs', clubId, 'samenwerkingen', id)
  if (!(await getDoc(ref)).exists()) throw { code: 'samenwerking-weg' }
  const themas = await laadThemasVanSamenwerking(db, clubId, id)
  if (themas.length > MAX_THEMAS_MEE) throw { code: 'te-veel-themas' }
  const batch = writeBatch(db)
  for (const t of themas) batch.delete(themaRef(db, clubId, t.id))
  batch.delete(ref)
  await batch.commit()
  return { aantal: themas.length, nacontrole: ruimThemasNa(db, clubId, id) }
}
