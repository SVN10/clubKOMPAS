// Alles wat bij een domein hoort, staat overal per domein in een groep, in de volgorde van het Verenigingsmodel
// (CK-275; Paul, 29-12-2026).

import { collection, getCountFromServer, query, where } from 'firebase/firestore'

// Per domein, in de volgorde van de domeinen: { domein, items }. Binnen een groep blijft de volgorde van de lijst. Lege domeinen
// vallen weg; wat geen (bestaand) domein heeft, staat onderaan als { domein: null }.
export function perDomein(lijst, domeinen, domeinVan = x => x.domeinId) {
  const per = new Map(domeinen.map(d => [d.id, []]))
  const los = []
  for (const x of lijst) (per.get(domeinVan(x)) || los).push(x)
  return [...domeinen.map(domein => ({ domein, items: per.get(domein.id) })), { domein: null, items: los }].filter(g => g.items.length)
}

export const heeftDomein = (x, domeinen) => domeinen.some(d => d.id === x.domeinId)

// Het verplichte veld Domein in een venster. domeinIds = bestaande domeinen (Set), of leeg als dat niet te controleren is
export function domeinFout(domeinId, domeinIds) {
  if (!domeinId) return 'Kies een domein.'
  return domeinIds && !domeinIds.has(domeinId) ? 'Dit domein bestaat niet meer. Kies een ander domein.' : ''
}

// Spiegel van domeinMag in firestore.rules (zonder exists): ontbreken mag, want oudere kaders en projecten hebben geen domein
export const geldigDomeinveld = d => !('domeinId' in d) || (typeof d.domeinId === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(d.domeinId))

// Vers tellen vóór het verwijderen van een domein: { kaders, projecten, documenten }. Vacatures telt telVacaturesVan.
export async function telBijDomein(db, clubId, domeinId) {
  const soorten = ['kaders', 'projecten', 'documenten']
  const aantallen = await Promise.all(soorten.map(async soort =>
    (await getCountFromServer(query(collection(db, 'clubs', clubId, soort), where('domeinId', '==', domeinId)))).data().count))
  return Object.fromEntries(soorten.map((soort, i) => [soort, aantallen[i]]))
}
