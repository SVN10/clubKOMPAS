// Omzetten van bestuursfuncties (CK-028) naar de lijst met rollen (CK-183).
// planRollen is puur; voerRollenUit schrijft. Gedeeld door het script en de regeltests (emulator).
// Elke rol krijgt het id van de bestuursfunctie, zodat alle verwijzingen met bestuursfunctieId blijven kloppen.

import { collection, doc, getDocsFromServer, writeBatch } from 'firebase/firestore'
import { geldigeOnderdeelnaam, normaliseerNaam, naamSleutel, sorteerOnderdelen } from '../../src/onderdelen.js'

const sleutelVan = naam => (typeof naam === 'string' ? naamSleutel(normaliseerNaam(naam)) : '')

// fouten: er mag niets geschreven worden.
// nieuw: [{ id, data }] rollen die nog ontbreken. volgorde: [{ id, volgorde }] van bestaande rollen die opschuiven.
// samenvoegen: [{ vanId, naarId, naam, koppelingen: [{ id, commissieId }], wezen: [koppeling-id] }], de dubbele rol vanId verdwijnt.
export function planRollen({ functies, rollen, koppelingen, commissies }) {
  const fouten = []
  const oud = sorteerOnderdelen([...functies])
  const perId = new Map(rollen.map(r => [r.id, r]))
  const commissieIds = new Set(commissies.map(c => c.id))

  const gezien = new Set()
  for (const f of oud) {
    const naam = normaliseerNaam(f.naam)
    if (!geldigeOnderdeelnaam(naam)) fouten.push(`De naam ${JSON.stringify(f.naam ?? null)} (bestuursfunctie ${f.id}) voldoet niet aan de regels voor rollen. Pas hem eerst aan in Beheer → Bestuursfuncties.`)
    else if (gezien.has(sleutelVan(naam))) fouten.push(`De bestuursfunctie "${naam}" staat er twee keer in. Verwijder of hernoem er eerst één in Beheer → Bestuursfuncties.`)
    gezien.add(sleutelVan(naam))
  }

  // Alleen bij een rol die er nog niet is of nog niet af is: een latere naam of volgorde van de club blijft staan
  const samenvoegen = []
  for (const f of oud) {
    const doel = perId.get(f.id) || f
    for (const dubbel of rollen.filter(r => r.id !== f.id && sleutelVan(r.naam) === sleutelVan(doel.naam))) {
      const vanDubbel = koppelingen.filter(k => k.commissierolId === dubbel.id)
      for (const k of vanDubbel) {
        if (commissieIds.has(k.commissieId) && koppelingen.some(x => x.commissieId === k.commissieId && x.commissierolId === f.id)) {
          const commissie = commissies.find(c => c.id === k.commissieId)
          fouten.push(`Commissie "${commissie.naam}" heeft de rol "${dubbel.naam}" twee keer. Haal er eerst één weg in Beheer → Commissies.`)
        }
      }
      samenvoegen.push({
        vanId: dubbel.id, naarId: f.id, naam: doel.naam,
        koppelingen: vanDubbel.filter(k => commissieIds.has(k.commissieId)).map(({ id, commissieId }) => ({ id, commissieId })),
        wezen: vanDubbel.filter(k => !commissieIds.has(k.commissieId)).map(k => k.id),
      })
    }
  }

  const ontbreekt = oud.filter(f => !perId.has(f.id))
  const nieuw = []
  const volgorde = []
  if (ontbreekt.length) {
    const functieIds = new Set(oud.map(f => f.id))
    const eind = [...oud, ...sorteerOnderdelen(rollen.filter(r => !functieIds.has(r.id)))]
    eind.forEach((x, i) => {
      const bestaand = perId.get(x.id)
      if (!bestaand) nieuw.push({ id: x.id, data: { naam: normaliseerNaam(x.naam), volgorde: i + 1, bestuursfunctie: true } })
      else if (bestaand.volgorde !== i + 1) volgorde.push({ id: x.id, volgorde: i + 1 })
    })
  }
  return { fouten, nieuw, volgorde, samenvoegen }
}

// Schrijft in een volgorde waarbij elke tussenstand klopt: eerst alle rollen in één batch, dan per commissie de
// koppelingen, en een dubbele rol verdwijnt pas als niets er meer naar verwijst. Stopt het halverwege: opnieuw draaien.
// Geeft { gebleven }: namen van dubbele rollen die een ander tijdens het omzetten nog koos.
export async function voerRollenUit(db, clubId, { nieuw, volgorde, samenvoegen }) {
  const ref = (naam, id) => doc(db, 'clubs', clubId, naam, id)
  if (nieuw.length || volgorde.length) {
    const batch = writeBatch(db)
    for (const { id, data } of nieuw) batch.set(ref('commissierollen', id), data)
    for (const { id, volgorde: v } of volgorde) batch.update(ref('commissierollen', id), { volgorde: v })
    await batch.commit()
  }
  // Per commissie één batch: de regels lezen per commissie een document, en mogen er 20 lezen per batch
  const perCommissie = new Map()
  for (const { naarId, koppelingen } of samenvoegen) {
    for (const k of koppelingen) {
      if (!perCommissie.has(k.commissieId)) perCommissie.set(k.commissieId, [])
      perCommissie.get(k.commissieId).push({ id: k.id, commissierolId: naarId })
    }
  }
  for (const lijst of perCommissie.values()) {
    const batch = writeBatch(db)
    for (const { id, commissierolId } of lijst) batch.update(ref('rolkoppelingen', id), { commissierolId })
    await batch.commit()
  }
  const gebleven = []
  if (samenvoegen.length) {
    const wezen = new Set(samenvoegen.flatMap(s => s.wezen))
    const vers = (await getDocsFromServer(collection(db, 'clubs', clubId, 'rolkoppelingen'))).docs.map(d => ({ id: d.id, ...d.data() }))
    const batch = writeBatch(db)
    for (const { vanId, naam, wezen: w } of samenvoegen) {
      for (const id of w) batch.delete(ref('rolkoppelingen', id))
      if (vers.some(k => k.commissierolId === vanId && !wezen.has(k.id))) gebleven.push(naam)
      else batch.delete(ref('commissierollen', vanId))
    }
    await batch.commit()
  }
  return { gebleven }
}
