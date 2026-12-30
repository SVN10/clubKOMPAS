// Controlelogica van scripts/controleer-vermogens.mjs (CK-020).
// Zonder Firestore-aanroepen, zodat de regeltests (emulator) dezelfde logica kunnen toetsen.

import { KAN_VERMOGENS, geldigeVermogensnaam, naamSleutel, normaliseerVermogensnaam, bruikbaarId } from '../../src/vermogens.js'

function geldigVermogen(v) {
  const sleutels = Object.keys(v).filter(k => k !== 'id')
  return sleutels.length === 3 && ['naam', 'domeinId', 'volgorde'].every(k => sleutels.includes(k))
    && typeof v.naam === 'string' && geldigeVermogensnaam(v.naam) && normaliseerVermogensnaam(v.naam) === v.naam
    && typeof v.domeinId === 'string' && v.domeinId.length > 0 && v.domeinId.length <= 100
    && Number.isInteger(v.volgorde) && v.volgorde >= 1
}

// Controle (CK-020): geeft afwijkingen (tekst) en wat de regels laten herstellen (naamdocumenten).
export function controleerVermogens({ domeinen, vermogens, namen }) {
  const afwijkingen = []
  const herstel = []
  const domeinOpId = new Map(domeinen.map(d => [d.id, d]))
  const vermogenOpId = new Map(vermogens.map(v => [v.id, v]))
  const naamOpSleutel = new Map(namen.map(n => [n.id, n]))
  const label = v => `vermogens/${v.id} ("${typeof v.naam === 'string' ? v.naam : '?'}")`

  // 6: een overkoepelend domein heeft geen vermogens (de teller aantalVermogens is vervallen in CK-185)
  for (const d of domeinen) {
    const echt = vermogens.filter(v => v.domeinId === d.id).length
    if (d.type === 'overkoepelend' && echt > 0) {
      afwijkingen.push(`structuurelementen/${d.id} (${d.naam}) is overkoepelend maar heeft ${echt} vermogen(s). Maak het tijdelijk weer een pijler of ondersteunend domein en verplaats ze in het formulier (Beheer → Domeinen).`)
    }
  }

  // 4: twee vermogens met dezelfde sleutel
  const perSleutel = new Map()
  for (const v of vermogens) {
    if (typeof v.naam !== 'string') continue
    const s = naamSleutel(v.naam)
    perSleutel.set(s, [...(perSleutel.get(s) || []), v])
  }
  for (const [s, lijst] of perSleutel) {
    if (lijst.length > 1) afwijkingen.push(`${lijst.length} vermogens met de naam "${s}": ${lijst.map(label).join(', ')}. Hernoem of verwijder er één in het formulier van het domein (Beheer → Domeinen).`)
  }

  // 5: ongeldige velden, ontbrekend of overkoepelend domein
  for (const v of vermogens) {
    if (!geldigVermogen(v)) afwijkingen.push(`${label(v)} heeft ongeldige velden (alleen naam, domeinId en volgorde ≥ 1 zijn toegestaan). Herstel of verwijder het in de Firebase-console.`)
    const d = domeinOpId.get(v.domeinId)
    if (!d) afwijkingen.push(`${label(v)} hoort bij een domein dat niet bestaat (${JSON.stringify(v.domeinId)}). Zet in de Firebase-console een bestaand domeinId, of verwijder het met zijn naamdocument.`)
    else if (!KAN_VERMOGENS.has(d.type)) afwijkingen.push(`${label(v)} hoort bij ${d.naam}, een ${d.type || 'onbekend'} domein. Maak het domein tijdelijk weer een pijler of ondersteunend domein en verplaats het vermogen in het formulier (Beheer → Domeinen).`)
  }

  // 3: naamdocumenten zonder (passend) vermogen → verwijderen
  const weg = new Set()
  for (const n of namen) {
    const v = vermogenOpId.get(n.vermogenId)
    if (!v || typeof v.naam !== 'string' || naamSleutel(v.naam) !== n.id) {
      weg.add(n.id)
      herstel.push({ soort: 'naam-weg', sleutel: n.id, tekst: `vermogensnamen/${n.id} hoort niet (meer) bij een vermogen met die naam: verwijderen.` })
    }
  }

  // 2: vermogens zonder naamdocument, of met een naamdocument dat naar een ander vermogen wijst
  for (const v of vermogens) {
    if (typeof v.naam !== 'string') continue
    const s = naamSleutel(v.naam)
    const n = naamOpSleutel.get(s)
    if (n && n.vermogenId === v.id) continue
    const uniek = perSleutel.get(s)?.length === 1
    if (n && !weg.has(s)) {
      afwijkingen.push(`${label(v)}: vermogensnamen/${s} wijst naar vermogens/${n.vermogenId}. Hernoem of verwijder een van beide in het formulier van het domein (Beheer → Domeinen).`)
    } else if (uniek && geldigeVermogensnaam(v.naam) && bruikbaarId(s)) {
      herstel.push({ soort: 'naam-maken', sleutel: s, vermogenId: v.id, tekst: `vermogensnamen/${s} ontbreekt voor ${label(v)}: aanmaken.` })
    } else if (!uniek) {
      // al gemeld bij 4
    } else {
      afwijkingen.push(`${label(v)} heeft geen naamdocument en de naam voldoet niet aan de naamregels. Hernoem het in de Firebase-console.`)
    }
  }

  return { afwijkingen, herstel }
}
