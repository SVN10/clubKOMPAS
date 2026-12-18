// Seizoensplanner (CK-197): rekenwerk zonder Firestore, zodat het los te testen is.
// Een seizoen loopt van 1 juli tot en met 30 juni (Paul, 11-12-2026), tenzij het bij Instellingen → Seizoenen andere
// datums heeft (Paul, 18-12-2026). Datums zijn tekst JJJJ-MM-DD.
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

// Het seizoen als tijdlijn van hele maanden. datums: { begin, eind } uit het seizoensbeheer, of null voor juli t/m juni.
// Begint of eindigt het seizoen midden in een maand, dan staat die maand er helemaal op.
export function seizoen(jaar, datums = null) {
  const begin = datums ? `${datums.begin.slice(0, 7)}-01` : `${String(jaar).padStart(4, '0')}-07-01`
  const eind = datums
    ? new Date(Date.UTC(+datums.eind.slice(0, 4), +datums.eind.slice(5, 7), 0)).toISOString().slice(0, 10)
    : `${String(jaar + 1).padStart(4, '0')}-06-30`
  return { jaar, begin, eind, naam: `${jaar}–${jaar + 1}`, dagen: dag(eind) - dag(begin) + 1 }
}

// De maanden van het seizoen, met hun plek op de balk (begin en breedte als deel van 1)
export function seizoenMaanden(s) {
  const nr = d => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1
  const eerste = nr(s.begin)
  return Array.from({ length: nr(s.eind) - eerste + 1 }, (_, i) => {
    const m = (eerste + i) % 12
    const jaar = Math.floor((eerste + i) / 12)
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

// Maand (JJJJ-MM) waaronder een uitvoering in de lijst staat: de beginmaand, of de eerste maand van het seizoen als hij eerder begon
export function lijstMaand(u, s) {
  return (u.begindatum < s.begin ? s.begin : u.begindatum).slice(0, 7)
}

// Naam van een regel: een activiteit of (CK-204) een project
export const regelNaam = r => (r.activiteit || r.project).naam

const geldig = d => typeof d === 'string' && d !== '' && geldigeDatum(d)
const opDatum = (x, y) => x.datum.localeCompare(y.datum) || (x.soort === 'eindresultaat') - (y.soort === 'eindresultaat')

// Projecten in het seizoen (CK-204): alleen lopende projecten (Paul, 13-12-2026). De balk loopt van de begindatum tot
// de einddatum van het project; een lege datum wordt aangevuld met de eerste of laatste mijlpaal. Zonder datums en
// zonder mijlpalen staat een project niet in het plan. Mijlpalen staan als ruit op hun datum.
// periode is null als alleen mijlpalen (en niet de balk) in het seizoen vallen.
export function projectRegels({ projecten = [], mijlpalen = [] }, s) {
  const per = new Map()
  for (const m of mijlpalen) {
    if (!geldig(m.datum)) continue
    if (!per.has(m.projectId)) per.set(m.projectId, [])
    per.get(m.projectId).push(m)
  }
  const uit = []
  for (const p of projecten) {
    if (p.status !== 'lopend') continue
    const alle = (per.get(p.id) || []).sort(opDatum)
    const randen = [geldig(p.begindatum) ? p.begindatum : alle[0]?.datum, geldig(p.einddatum) ? p.einddatum : alle.at(-1)?.datum]
      .filter(Boolean).sort()
    const periode = randen.length ? { begindatum: randen[0], einddatum: randen.at(-1) > randen[0] ? randen.at(-1) : '' } : null
    const inBeeld = periode && inSeizoen(periode, s) ? periode : null
    const binnen = alle.filter(m => m.datum >= s.begin && m.datum <= s.eind)
    if (!inBeeld && !binnen.length) continue
    uit.push({ project: p, periode: inBeeld, mijlpalen: binnen, alleMijlpalen: alle, eerste: inBeeld ? inBeeld.begindatum : binnen[0].datum })
  }
  return uit
}

// Groepeer per domein. Een activiteit hoort bij de domeinen van haar vermogens (soms meer dan één);
// zonder bruikbaar vermogen komt ze onder "Zonder domein". Alleen activiteiten met een uitvoering in het seizoen.
// Wezen (een uitvoering zonder activiteit) vallen vanzelf weg. Lopende projecten (CK-204) staan onder het overkoepelende
// domein Projecten; bestaat dat niet, dan onder "Zonder domein".
export function plannerGroepen({ activiteiten, uitvoeringen, vermogens, domeinen, projecten = [], mijlpalen = [] }, s) {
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
  const projectDomein = domeinen.find(d => d.type === 'overkoepelend' && d.bevat === 'projecten')
  const projectGroep = projectDomein ? groepen.get(projectDomein.id) : zonder
  projectRegels({ projecten, mijlpalen }, s).forEach(r => projectGroep.regels.push(r))
  const volgorde = (x, y) => x.eerste.localeCompare(y.eerste) || regelNaam(x).localeCompare(regelNaam(y), 'nl')
  const uit = [...groepen.values(), zonder].filter(g => g.regels.length)
  uit.forEach(g => g.regels.sort(volgorde))
  return uit
}
