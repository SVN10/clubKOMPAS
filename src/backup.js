// Back-up van één club (CK-247): alles lezen en omzetten naar JSON. Gebruikt door de knop bij Instellingen en door
// scripts/backup.mjs. Schrijft nooit in de database.

import { Timestamp, collection, doc, getDocFromServer, getDocsFromServer } from 'firebase/firestore'

// Alles onder clubs/{clubId} in firestore.rules. De test en het script controleren dat deze lijst compleet is.
export const COLLECTIES = [
  'leden', 'instellingen', 'structuurelementen', 'vermogens', 'vermogensnamen', 'projecten', 'mijlpalen', 'samenwerkingen',
  'themas', 'commissies', 'commissierollen', 'rolkoppelingen', 'keuzelijsten', 'identiteit', 'documenten', 'kaders', 'vacatures', 'koers',
  'visie', 'activiteiten', 'uitvoeringen', 'seizoenen', 'bestuursfuncties', 'afspraken',
]
export const SUBCOLLECTIES = { kaders: ['versies'], vacatures: ['versies'] }

// Collecties die wel in de regels staan maar niet in de back-up: een nieuwe collectie mag nooit stil ontbreken
export function ontbrekendeCollecties(regels) {
  const bekend = new Set(['databases', 'clubs', 'gebruikers', ...COLLECTIES, ...Object.values(SUBCOLLECTIES).flat()])
  return [...new Set([...regels.matchAll(/^\s*match \/([A-Za-z0-9_-]+)\/\{/gm)].map(m => m[1]))].filter(n => !bekend.has(n))
}

// Firestore-waarde → JSON. Een tijdstip wordt { __tijd: [seconden, nanoseconden] }; een onbekend type stopt de back-up.
export function naarJson(w) {
  if (w === null || typeof w === 'string' || typeof w === 'boolean' || Number.isFinite(w)) return w
  if (Array.isArray(w)) return w.map(naarJson)
  if (w instanceof Timestamp) return { __tijd: [w.seconds, w.nanoseconds] }
  if (typeof w === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(w))) {
    return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, naarJson(v)]))
  }
  throw new Error(`onbekend soort gegeven (${w?.constructor?.name || typeof w})`)
}

export function uitJson(w) {
  if (Array.isArray(w)) return w.map(uitJson)
  if (w === null || typeof w !== 'object') return w
  if (Array.isArray(w.__tijd)) return new Timestamp(...w.__tijd)
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, uitJson(v)]))
}

// Geeft { documenten: { pad → gegevens }, aantallen: { collectie → aantal } }. Lukt één collectie niet, dan mislukt alles.
export async function leesClub(db, clubId) {
  const lees = async pad => (await getDocsFromServer(collection(db, pad))).docs
  const [club, ...lijsten] = await Promise.all([
    getDocFromServer(doc(db, 'clubs', clubId)),
    ...COLLECTIES.map(async naam => {
      const docs = await lees(`clubs/${clubId}/${naam}`)
      const subs = await Promise.all((SUBCOLLECTIES[naam] || []).map(async sub =>
        [`${naam}/${sub}`, (await Promise.all(docs.map(d => lees(`${d.ref.path}/${sub}`)))).flat()]))
      return [[naam, docs], ...subs]
    }),
  ])
  const delen = lijsten.flat()
  return {
    documenten: Object.fromEntries([...(club.exists() ? [club] : []), ...delen.flatMap(([, docs]) => docs)].map(d => [d.ref.path, naarJson(d.data())])),
    aantallen: Object.fromEntries(delen.map(([naam, docs]) => [naam, docs.length])),
  }
}

// Het hele bestand met een naam. omgeving: 'test' of 'productie'.
export async function maakBackup(db, clubId, { projectId, omgeving, nu = new Date() }) {
  const twee = n => String(n).padStart(2, '0')
  const stempel = `${nu.getFullYear()}-${twee(nu.getMonth() + 1)}-${twee(nu.getDate())}-${twee(nu.getHours())}${twee(nu.getMinutes())}${twee(nu.getSeconds())}`
  const { documenten, aantallen } = await leesClub(db, clubId)
  return {
    naam: `clubkompas-${omgeving}-${stempel}.json`,
    totaal: Object.keys(documenten).length,
    inhoud: { soort: 'clubkompas-back-up', versie: 1, gemaaktOp: nu.toISOString(), projectId, clubId, aantallen, documenten },
  }
}

export const backupTekst = inhoud => `${JSON.stringify(inhoud, null, 2)}\n`
