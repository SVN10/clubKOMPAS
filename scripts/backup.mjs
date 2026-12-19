// Back-up van alle clubgegevens naar een bestand op je eigen computer (CK-247). Leest alleen; schrijft nooit in de database.
// Het bestand bevat e-mailadressen van gebruikers: niet delen en nooit in deze (openbare) repo zetten.
// Gebruik: npm run backup:productie   (of backup:test; met -- --droog alleen tellen, met -- --map=/pad een andere map)

import { readFileSync } from 'fs'
import { homedir } from 'os'
import { join, resolve } from 'path'
import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, getDoc, doc } from 'firebase/firestore'
import { DROOG, ROOT, kiesOmgeving, controleerVoorbeeld, leesEnv, firebaseConfigUit, kopregel, productiebevestiging, vraag, inloggen, zoekClubId, geweigerd, gelukt, stop } from './lib/omgeving.mjs'
import { ligtIn, schrijfBackup } from './lib/backup.mjs'
import { maakBackup, ontbrekendeCollecties } from '../src/backup.js'

const NIETS = 'bewaard'
const omgeving = kiesOmgeving(process.argv, NIETS)
const mapArg = process.argv.slice(2).find(a => a.startsWith('--map='))?.slice('--map='.length)
if (mapArg === '') stop('--map is leeg.', ['Geef een map op, bijvoorbeeld --map=/Users/naam/back-ups.'], NIETS)
const map = resolve(mapArg ?? join(homedir(), 'clubKOMPAS-back-ups'))
if (ligtIn(map, ROOT)) stop('de map voor de back-up ligt in de projectmap.', ['Die is openbaar via GitHub. Kies een map daarbuiten.'], NIETS)
const ontbreekt = ontbrekendeCollecties(readFileSync(join(ROOT, 'firestore.rules'), 'utf-8'))
if (ontbreekt.length) stop(`de back-up kent deze onderdelen nog niet: ${ontbreekt.join(', ')}.`, ['Voeg ze toe aan COLLECTIES in src/backup.js.'], NIETS)

controleerVoorbeeld(NIETS)
const config = firebaseConfigUit(leesEnv(omgeving))
const { projectId } = config
kopregel('LEZEN UIT', omgeving, projectId, { droog: DROOG })
if (omgeving === 'productie' && !DROOG) {
  await productiebevestiging(projectId, { vooraf: 'Dit script leest de echte clubdata en zet een kopie op deze computer.', niets: NIETS })
}

const app = initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)
const email = (await vraag('E-mailadres: ')).trim()
const wachtwoord = await vraag('Wachtwoord: ', true)
const user = await inloggen(auth, signInWithEmailAndPassword, email, wachtwoord, projectId)
const clubId = await zoekClubId(db, { getDoc, doc }, user, { projectId, omgeving })

let backup
try {
  const lid = await getDoc(doc(db, 'clubs', clubId, 'leden', user.uid))
  if (lid.data()?.rol !== 'beheerder') stop('alleen een beheerder kan een back-up maken.', ['Andere gebruikers mogen niet alles lezen, dus hun back-up zou niet compleet zijn.'], NIETS)
  backup = await maakBackup(db, clubId, { projectId, omgeving })
} catch (e) {
  geweigerd(e, { projectId, clubId, uid: user.uid, actie: 'het lezen' })
}

const { naam: bestand, totaal, inhoud } = backup
for (const [naam, aantal] of Object.entries(inhoud.aantallen)) console.log(`  ${naam.padEnd(20)} ${String(aantal).padStart(5)}`)
if (DROOG) { gelukt(`droogtest: ${totaal} gegevens gelezen.`, ['Er is niets bewaard.']); process.exit(0) }

try {
  const { pad, bytes } = schrijfBackup(map, bestand, inhoud)
  gelukt(`back-up van ${totaal} gegevens uit ${projectId}.`, [pad, `${Math.ceil(bytes / 1024)} kB, alleen leesbaar voor jouw account op deze computer.`, 'Er staan e-mailadressen in: niet delen en niet in de projectmap zetten.'])
} catch (e) {
  stop(`de back-up kon niet worden weggeschreven (${e?.message}).`, [`Map: ${map}`], null)
}
process.exit(0)
