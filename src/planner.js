// Seizoensplanner (CK-197): rekenwerk zonder Firestore, zodat het los te testen is.
// Een seizoen loopt van 1 juli tot en met 30 juni (Paul, 11-12-2026). Datums zijn tekst JJJJ-MM-DD.
import { geldigeDatum } from './onderdelen.js'

const MAAND_KORT = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const MAAND_LANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december']

const dag = d => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86400000
const bruikbaar = u => typeof u?.begindatum === 'string' && geldigeDatum(u.begindatum)
const einde = u => (u.einddatum && geldigeDatum(u.einddatum) && u.einddatum > u.begindatum ? u.einddatum : u.begindatum)

// Startjaar van het seizoen waarin een datum valt: juli 2026 t/m juni 2027 = 2026
export function seizoenVan(datum) {
  const jaar = +datum.slice(0, 4)
  return +datum.slice(5, 7) >= 7 ? jaar : jaar - 1
}

export function seizoen(jaar) {
  const begin = `${String(jaar).padStart(4, '0')}-07-01`
  const eind = `${String(jaar + 1).padStart(4, '0')}-06-30`
  return { jaar, begin, eind, naam: `${jaar}–${jaar + 1}`, dagen: dag(eind) - dag(begin) + 1 }
}

// De twaalf maanden van juli tot en met juni, met hun plek op de balk (begin en breedte als deel van 1)
export function seizoenMaanden(s) {
  return Array.from({ length: 12 }, (_, i) => {
    const m = (6 + i) % 12
    const jaar = s.jaar + (i >= 6 ? 1 : 0)
    const begin = `${jaar}-${String(m + 1).padStart(2, '0')}-01`
    const dagen = new Date(Date.UTC(jaar, m + 1, 0)).getUTCDate()
    return { kort: MAAND_KORT[m], lang: `${MAAND_LANG[m]} ${jaar}`, sleutel: begin.slice(0, 7), links: (dag(begin) - dag(s.begin)) / s.dagen, breedte: dagen / s.dagen }
  })
}

// Valt (een deel van) de uitvoering in het seizoen?
export function inSeizoen(u, s) {
  return bruikbaar(u) && u.begindatum <= s.eind && einde(u) >= s.begin
}

// Plek van een uitvoering op de balk van het seizoen. Wat buiten het seizoen valt, wordt afgekapt.
export function plek(u, s) {
  const van = u.begindatum < s.begin ? s.begin : u.begindatum
  const tot = einde(u) > s.eind ? s.eind : einde(u)
  return {
    links: (dag(van) - dag(s.begin)) / s.dagen,
    breedte: (dag(tot) - dag(van) + 1) / s.dagen,
    eenDag: einde(u) === u.begindatum,
    afgekapt: u.begindatum < s.begin || einde(u) > s.eind,
  }
}

// Plek van vandaag (deel van 1), of null als vandaag buiten het seizoen valt
export function plekVandaag(vandaag, s) {
  if (vandaag < s.begin || vandaag > s.eind) return null
  return (dag(vandaag) - dag(s.begin) + 0.5) / s.dagen
}

// Maand (JJJJ-MM) waaronder een uitvoering in de lijst staat: de beginmaand, of juli als hij eerder begon
export function lijstMaand(u, s) {
  return (u.begindatum < s.begin ? s.begin : u.begindatum).slice(0, 7)
}

// Groepeer per domein. Een activiteit hoort bij de domeinen van haar vermogens (soms meer dan één);
// zonder bruikbaar vermogen komt ze onder "Zonder domein". Alleen activiteiten met een uitvoering in het seizoen.
// Wezen (een uitvoering zonder activiteit) vallen vanzelf weg.
export function plannerGroepen({ activiteiten, uitvoeringen, vermogens, domeinen }, s) {
  const domeinVanVermogen = new Map(vermogens.map(v => [v.id, v.domeinId]))
  const perActiviteit = new Map()
  for (const u of uitvoeringen) {
    if (!inSeizoen(u, s)) continue
    if (!perActiviteit.has(u.activiteitId)) perActiviteit.set(u.activiteitId, [])
    perActiviteit.get(u.activiteitId).push(u)
  }
  const bekend = new Set(domeinen.map(d => d.id))
  const groepen = new Map(domeinen.map(d => [d.id, { domein: d, regels: [] }]))
  const zonder = { domein: null, regels: [] }
  for (const a of activiteiten) {
    const lijst = perActiviteit.get(a.id)
    if (!lijst) continue
    lijst.sort((x, y) => x.begindatum.localeCompare(y.begindatum))
    const regel = { activiteit: a, uitvoeringen: lijst, eerste: lijst[0].begindatum }
    const ids = new Set((a.vermogenIds || []).map(v => domeinVanVermogen.get(v)).filter(id => bekend.has(id)))
    if (!ids.size) zonder.regels.push(regel)
    ids.forEach(id => groepen.get(id).regels.push(regel))
  }
  const volgorde = (x, y) => x.eerste.localeCompare(y.eerste) || x.activiteit.naam.localeCompare(y.activiteit.naam, 'nl')
  const uit = [...groepen.values(), zonder].filter(g => g.regels.length)
  uit.forEach(g => g.regels.sort(volgorde))
  return uit
}
