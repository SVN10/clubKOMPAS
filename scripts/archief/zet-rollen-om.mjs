// Bestuursfuncties omzetten naar de lijst met rollen (CK-183). Draai dit na het publiceren van de regels en
// vóór de nieuwe app. De oude lijst bestuursfuncties blijft staan. Nog een keer draaien kan geen kwaad tot de
// nieuwe app live is; daarna niet meer draaien (een in de app verwijderde rol zou terugkomen).
// Gebruik: npm run rollen:omzetten -- [--droog] [--omgeving=test|productie]

import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, collection, getDocs, getDoc, doc } from 'firebase/firestore'
import { DROOG, startScript, vraag, inloggen, zoekClubId, geweigerd, gelukt, stop, veilig } from '../lib/omgeving.mjs'
import { planRollen, voerRollenUit } from '../lib/rollen-omzetten.mjs'

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`Bestuursfuncties omzetten naar rollen (CK-183)

Gebruik:  npm run rollen:omzetten -- [--droog] [--omgeving=test|productie]

  --droog              alleen tonen wat er gebeurt, niets schrijven
  --omgeving=test      standaard
  --omgeving=productie vraagt eerst de projectnaam (behalve met --droog)

Elke bestuursfunctie wordt een rol met het vinkje bestuursfunctie. Bestaat er al een rol met
dezelfde naam, dan wordt het één rol; e-mailadressen en volgorde bij de commissies blijven gelijk.
Draai dit niet meer als de nieuwe app live is.`)
  process.exit(0)
}

const { projectId, omgeving, firebaseConfig } = await startScript()
const email = await vraag('E-mailadres: ')
const wachtwoord = await vraag('Wachtwoord: ', true)

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

console.log('\nInloggen...')
const user = await inloggen(auth, signInWithEmailAndPassword, email, wachtwoord, projectId)
console.log('Ingelogd.\n')

const clubId = await zoekClubId(db, { getDoc, doc }, user, { projectId, omgeving })

async function maakPlan() {
  const lees = async naam => (await getDocs(collection(db, 'clubs', clubId, naam))).docs.map(d => ({ id: d.id, ...d.data() }))
  try {
    const [functies, rollen, koppelingen, commissies] = await Promise.all(['bestuursfuncties', 'commissierollen', 'rolkoppelingen', 'commissies'].map(lees))
    return { functies, rollen, plan: planRollen({ functies, rollen, koppelingen, commissies }) }
  } catch (e) {
    geweigerd(e, { projectId, clubId, uid: user.uid, actie: 'het lezen' })
  }
}

const { functies, rollen, plan } = await maakPlan()
console.log(`${functies.length} bestuursfuncties en ${rollen.length} rollen gevonden.`)
if (plan.fouten.length) stop('omzetten kan nog niet.', plan.fouten.map(f => `- ${f}`))

if (!plan.nieuw.length && !plan.samenvoegen.length) {
  gelukt('Niets te doen: alle bestuursfuncties staan al in de lijst met rollen.')
  process.exit(0)
}
if (plan.nieuw.length) {
  console.log(`\nNieuwe rollen met het vinkje bestuursfunctie (${plan.nieuw.length}):`)
  for (const { data } of plan.nieuw) console.log(veilig(`  ${data.volgorde}. ${data.naam}`))
}
if (plan.samenvoegen.length) {
  console.log(`\nDubbele rollen die samengaan met de bestuursfunctie (${plan.samenvoegen.length}):`)
  for (const s of plan.samenvoegen) console.log(veilig(`  ${s.naam}: ${s.koppelingen.length} commissie(s) gaan mee`))
}
if (plan.volgorde.length) console.log(`\n${plan.volgorde.length} andere rol(len) schuiven op, in dezelfde volgorde.`)

if (DROOG) {
  console.log('\nDroogtest klaar. Er is niets geschreven.')
  process.exit(0)
}
const antwoord = await vraag(`\nDit uitvoeren in ${projectId}? Typ "ja": `)
if (antwoord.trim().toLowerCase() !== 'ja') { console.log('Afgebroken, er is niets geschreven.'); process.exit(1) }

let uitkomst
try {
  uitkomst = await voerRollenUit(db, clubId, plan)
} catch (e) {
  geweigerd(e, { projectId, clubId, uid: user.uid, gedeeltelijk: true })
}
if (uitkomst.gebleven.length) {
  stop(`iemand koos tijdens het omzetten nog een dubbele rol: ${uitkomst.gebleven.join(', ')}.`, ['Draai het script nog een keer.'], null, 'LET OP')
}
gelukt(`Bestuursfuncties omgezet in ${projectId}.`, ['Draai het script nog eens: dan hoort er "Niets te doen" te staan.', 'Daarna kan de nieuwe app live.'])
process.exit(0)
