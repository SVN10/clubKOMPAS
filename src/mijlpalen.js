// Mijlpalen bij projecten (CK-191), modellaag. Een mijlpaal bestaat alleen binnen één project: soort (tussenresultaat
// of eindresultaat), datum (verplicht) en een korte beschrijving (max. 120 tekens, zonder namen). Altijd op datum,
// zonder eigen volgorde. Maximaal één eindresultaat per project: alleen de app controleert dat. Alleen in Beheer.
// Pure functies met db en clubId als parameter, zonder DOM: gedeeld door de app en de regeltests.

import { collection, doc, getDoc, getDocsFromServer, deleteDoc, deleteField, query, where, getCountFromServer, writeBatch } from 'firebase/firestore'
import { laadOnderdelen, onderdeelVelden, hoogsteVolgorde, geldigeDatum } from './onderdelen.js'
import { datumTekst } from './activiteiten.js'

const MIJLPAAL_VELDEN = ['projectId', 'soort', 'datum', 'beschrijving']
export const MAX_MIJLPALEN_MEE = 499
export const MAX_BESCHRIJVING = 120
export const MIJLPAAL_SOORTEN = [['tussenresultaat', 'Tussenresultaat'], ['eindresultaat', 'Eindresultaat']]
export const MIJLPAAL_SOORT_LABEL = Object.fromEntries(MIJLPAAL_SOORTEN)

// Stuur-, opmaak- en scheidingstekens (zoals geenStuurtekens in firestore.rules) worden een spatie; één regel, geen dubbele spaties
const STUUR = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu
export const normaliseerBeschrijving = v => String(v ?? '').replace(STUUR, ' ').replace(/\s+/g, ' ').trim()

const precies = d => {
  const eigen = Object.keys(d).filter(k => k !== 'id')
  return eigen.length === MIJLPAAL_VELDEN.length && MIJLPAAL_VELDEN.every(k => eigen.includes(k))
}

// Spiegel van geldigeMijlpaal in firestore.rules (zonder existsAfter op het project)
export function geldigeMijlpaal(d) {
  return !!d && typeof d === 'object' && precies(d)
    && typeof d.projectId === 'string' && d.projectId.length > 0 && d.projectId.length <= 100
    && Object.hasOwn(MIJLPAAL_SOORT_LABEL, d.soort)
    && typeof d.datum === 'string' && d.datum !== '' && geldigeDatum(d.datum)
    && typeof d.beschrijving === 'string' && d.beschrijving.length >= 1 && d.beschrijving.length <= MAX_BESCHRIJVING
    && normaliseerBeschrijving(d.beschrijving) === d.beschrijving
}

export const mijlpalenTekst = n => (n === 1 ? '1 mijlpaal' : `${n} mijlpalen`)
export const mijlpaalSoortLabel = s => (Object.hasOwn(MIJLPAAL_SOORT_LABEL, s) ? MIJLPAAL_SOORT_LABEL[s] : '')

// Op datum; op dezelfde dag een tussenresultaat vóór het eindresultaat
export function sorteerMijlpalen(lijst) {
  const d = m => (typeof m.datum === 'string' ? m.datum : '')
  const s = m => (m.soort === 'eindresultaat' ? 1 : 0)
  return lijst.sort((a, b) => d(a).localeCompare(d(b)) || s(a) - s(b) || String(a.id).localeCompare(String(b.id)))
}

export function mijlpalenPerProject(lijst) {
  const per = new Map()
  for (const m of lijst) {
    if (!per.has(m.projectId)) per.set(m.projectId, [])
    per.get(m.projectId).push(m)
  }
  for (const l of per.values()) sorteerMijlpalen(l)
  return per
}

// De eerste mijlpaal vandaag of later (vandaag = JJJJ-MM-DD); null als er geen meer komt
export function eerstvolgendeMijlpaal(lijst = [], vandaag) {
  return sorteerMijlpalen(lijst.filter(m => typeof m.datum === 'string' && geldigeDatum(m.datum) && m.datum !== '' && m.datum >= vandaag))[0] || null
}

// "12 mrt 2027 · Eindresultaat"
export const mijlpaalTekst = m => [datumTekst(m.datum), mijlpaalSoortLabel(m.soort)].filter(Boolean).join(' · ')

export const EINDRESULTAAT_TE_VROEG = 'Het Eindresultaat kan niet eerder zijn dan een Tussenresultaat. Kijk naar regel'
export const EINDRESULTAAT_DUBBEL = 'Een project heeft maar één Eindresultaat. Dat staat al op regel'

// Fouten per regel, in de volgorde van het formulier: [{ datum?, soort?, beschrijving? }].
// regels: [{ soort, datum, beschrijving, datumHalf }]; datumHalf = de datumkiezer heeft een onvolledige datum.
export function mijlpaalRegelFouten(regels) {
  let eind = 0
  const fouten = regels.map((r, i) => {
    const fout = {}
    if (r.datumHalf || !geldigeDatum(r.datum)) fout.datum = 'Vul een hele datum in.'
    else if (!r.datum) fout.datum = 'Kies een datum.'
    if (!Object.hasOwn(MIJLPAAL_SOORT_LABEL, r.soort)) fout.soort = 'Kies Tussenresultaat of Eindresultaat.'
    else if (r.soort === 'eindresultaat') {
      if (eind) fout.soort = `${EINDRESULTAAT_DUBBEL} ${eind}.`
      else eind = i + 1
    }
    if (!r.beschrijving) fout.beschrijving = 'Vul een korte beschrijving in.'
    else if (r.beschrijving.length > MAX_BESCHRIJVING) fout.beschrijving = `Gebruik maximaal ${MAX_BESCHRIJVING} tekens (nu ${r.beschrijving.length}).`
    return fout
  })
  // Het Eindresultaat ligt nooit vóór een Tussenresultaat; op dezelfde dag mag (Paul, 13-12-2026)
  const goed = i => !fouten[i].datum && regels[i].datum
  const e = regels.findIndex((r, i) => r.soort === 'eindresultaat' && goed(i))
  if (e >= 0) {
    let laatste = -1
    regels.forEach((r, i) => {
      if (r.soort === 'tussenresultaat' && goed(i) && r.datum > regels[e].datum && (laatste < 0 || r.datum > regels[laatste].datum)) laatste = i
    })
    if (laatste >= 0) fouten[e].datum = `${EINDRESULTAAT_TE_VROEG} ${laatste + 1}.`
  }
  return fouten
}

const zelfde = (o, r) => o.soort === r.soort && o.datum === r.datum && o.beschrijving === r.beschrijving

// Verschil tussen de stand bij het openen (oud) en de regels bij opslaan ([{ sleutel, id (mijlpaal of ''), soort, datum, beschrijving }])
export function mijlpaalWijzigingen(oud, regels) {
  const perId = new Map(oud.map(m => [m.id, m]))
  const gezien = new Set()
  const nieuw = []
  const gewijzigd = []
  for (const { sleutel, id, soort, datum, beschrijving } of regels) {
    const o = id ? perId.get(id) : null
    if (!o || gezien.has(id)) { nieuw.push({ sleutel, soort, datum, beschrijving }); continue }
    gezien.add(id)
    if (!zelfde(o, { soort, datum, beschrijving })) gewijzigd.push({ id, sleutel, soort, datum, beschrijving })
  }
  return { nieuw, gewijzigd, weg: [...perId.keys()].filter(id => !gezien.has(id)) }
}

export const heeftMijlpaalWijzigingen = w => !!(w.nieuw.length || w.gewijzigd.length || w.weg.length)

// Eindstand tegen de vers gelezen mijlpalen van dit project. intussenWeg, eindDubbel: sleutels van regels met een probleem.
// Een mijlpaal die een ander toevoegde blijft staan; een die een ander weghaalde en die hier niet is gewijzigd, vervalt.
export function bepaalMijlpaalEindstand(vers, wijzigingen) {
  const versPerId = new Map(vers.map(m => [m.id, m]))
  const weg = new Set(wijzigingen.weg)
  const eigenId = new Set(wijzigingen.gewijzigd.map(g => g.id))
  const intussenWeg = wijzigingen.gewijzigd.filter(g => !versPerId.has(g.id)).map(g => g.sleutel)
  const eigen = [...wijzigingen.nieuw, ...wijzigingen.gewijzigd]
  const anderEind = vers.some(m => !weg.has(m.id) && !eigenId.has(m.id) && m.soort === 'eindresultaat')
  const eigenEind = eigen.filter(r => r.soort === 'eindresultaat')
  return {
    intussenWeg,
    eindDubbel: anderEind || eigenEind.length > 1 ? eigenEind.map(r => r.sleutel) : [],
    weg: wijzigingen.weg.filter(id => versPerId.has(id)),
  }
}

// "1 mijlpaal toegevoegd, 1 gewijzigd, 1 verwijderd"; '' als er niets is
export function mijlpaalWijzigingTekst({ toegevoegd = 0, gewijzigd = 0, verwijderd = 0 }) {
  return [[toegevoegd, 'toegevoegd'], [gewijzigd, 'gewijzigd'], [verwijderd, 'verwijderd']]
    .filter(([n]) => n > 0)
    .map(([n, woord], i) => `${i === 0 ? mijlpalenTekst(n) : n} ${woord}`)
    .join(', ')
}

const mijlpaalKolom = (db, clubId) => collection(db, 'clubs', clubId, 'mijlpalen')
const mijlpaalRef = (db, clubId, id) => doc(db, 'clubs', clubId, 'mijlpalen', id)
const vanProject = (db, clubId, projectId) => query(mijlpaalKolom(db, clubId), where('projectId', '==', projectId))
const metId = async bron => (await getDocsFromServer(bron)).docs.map(d => ({ id: d.id, ...d.data() }))

export async function laadMijlpalen(db, clubId) {
  return metId(mijlpaalKolom(db, clubId))
}

export async function laadMijlpalenVanProject(db, clubId, projectId) {
  return sorteerMijlpalen(await metId(vanProject(db, clubId, projectId)))
}

export async function telMijlpalenVanProject(db, clubId, projectId) {
  return (await getCountFromServer(vanProject(db, clubId, projectId))).data().count
}

const CONFLICTEN = ['project-weg', 'mijlpaal-intussen-weg', 'eindresultaat-vers']

// Het project en alle wijzigingen aan zijn mijlpalen in één batch: alles of niets.
// id = null: nieuw project. oud = null: de mijlpalen waren niet geladen, alleen het project opslaan.
// was: het project bij het openen (verplicht bij een id). Alleen velden die daarvan afwijken worden geschreven.
// Geeft { id, naam, toegevoegd, gewijzigd, verwijderd }.
export async function bewaarProject(db, clubId, { id = null, was, velden, oud = [], regels = [] }) {
  const ref = id ? doc(db, 'clubs', clubId, 'projecten', id) : doc(collection(db, 'clubs', clubId, 'projecten'))
  const metMijlpalen = oud !== null
  const wijzigingen = mijlpaalWijzigingen((id && oud) || [], metMijlpalen ? regels : [])
  const iets = heeftMijlpaalWijzigingen(wijzigingen)

  async function controleer() {
    const bestaand = id ? await getDoc(ref) : null
    if (bestaand && !bestaand.exists()) throw { code: 'project-weg' }
    if (!iets) return { bestaand: bestaand?.data(), weg: [] }
    const e = bepaalMijlpaalEindstand(id ? await laadMijlpalenVanProject(db, clubId, id) : [], wijzigingen)
    if (e.intussenWeg.length) throw { code: 'mijlpaal-intussen-weg', sleutels: e.intussenWeg }
    if (e.eindDubbel.length) throw { code: 'eindresultaat-vers', sleutels: e.eindDubbel }
    return { bestaand: bestaand?.data(), weg: e.weg }
  }

  const { bestaand, weg } = await controleer()
  if (wijzigingen.nieuw.length + wijzigingen.gewijzigd.length + weg.length > MAX_MIJLPALEN_MEE) throw { code: 'te-veel-mijlpalen' }
  const batch = writeBatch(db)
  let { naam } = velden
  if (!id) {
    const volgorde = hoogsteVolgorde(await laadOnderdelen(db, clubId, 'projecten')) + 1
    batch.set(ref, onderdeelVelden('projecten', { ...velden, volgorde }))
  } else {
    const data = Object.fromEntries(Object.entries(onderdeelVelden('projecten', velden)).filter(([k, v]) => v !== (was[k] ?? '')))
    naam = data.naam ?? bestaand.naam
    if ('omschrijving' in bestaand) data.omschrijving = deleteField()
    if (Object.keys(data).length) batch.update(ref, data)
  }
  const velden4 = ({ soort, datum, beschrijving }) => ({ projectId: ref.id, soort, datum, beschrijving })
  for (const m of wijzigingen.nieuw) batch.set(doc(mijlpaalKolom(db, clubId)), velden4(m))
  for (const m of wijzigingen.gewijzigd) batch.update(mijlpaalRef(db, clubId, m.id), velden4(m))
  for (const mijlpaalId of weg) batch.delete(mijlpaalRef(db, clubId, mijlpaalId))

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
  return { id: ref.id, naam, toegevoegd: wijzigingen.nieuw.length, gewijzigd: wijzigingen.gewijzigd.length, verwijderd: weg.length }
}

// Verwijdert mijlpalen die een ander toevoegde tijdens het verwijderen van het project. Mislukken geeft false.
export async function ruimMijlpalenNa(db, clubId, projectId) {
  try {
    const rest = await laadMijlpalenVanProject(db, clubId, projectId)
    await Promise.all(rest.map(m => deleteDoc(mijlpaalRef(db, clubId, m.id))))
    return true
  } catch (e) {
    console.error('Nacontrole van de mijlpalen mislukt:', e?.code)
    return false
  }
}

// Verwijdert het project met al zijn mijlpalen in één batch; geeft { aantal, nacontrole }.
export async function verwijderProject(db, clubId, id) {
  const ref = doc(db, 'clubs', clubId, 'projecten', id)
  if (!(await getDoc(ref)).exists()) throw { code: 'project-weg' }
  const mijlpalen = await laadMijlpalenVanProject(db, clubId, id)
  if (mijlpalen.length > MAX_MIJLPALEN_MEE) throw { code: 'te-veel-mijlpalen' }
  const batch = writeBatch(db)
  for (const m of mijlpalen) batch.delete(mijlpaalRef(db, clubId, m.id))
  batch.delete(ref)
  await batch.commit()
  return { aantal: mijlpalen.length, nacontrole: ruimMijlpalenNa(db, clubId, id) }
}
