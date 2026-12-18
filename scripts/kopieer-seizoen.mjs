// Kopieert de datums van één seizoen (Instellingen → Beheerpagina's → Seizoenen) van TEST naar PRODUCTIE (Paul, 18-12-2026).
// Leest in test, schrijft alleen in productie en alleen dat ene seizoen. Een datum die in productie staat maar in test
// leeg is, blijft staan. Opslaan gaat met dezelfde controles als in de app (bewaarSeizoen), dus komende uitvoeringen
// die een peildag of periode volgen, schuiven mee.
// Gebruik: node scripts/kopieer-seizoen.mjs [2026] [--droog]

import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, getDoc, doc } from 'firebase/firestore'
import { DROOG, argumenten, controleerVoorbeeld, leesEnv, firebaseConfigUit, kopregel, productiebevestiging, vraag, inloggen, zoekClubId, geweigerd, gelukt, stop } from './lib/omgeving.mjs'
import { ANKERGROEPEN, laadSeizoenen, bewaarSeizoen, seizoenFouten, overlapFout, seizoenNaam } from '../src/seizoenen.js'

const jaar = Number(argumenten()[0] || 2026)
if (!Number.isInteger(jaar) || jaar < 2020 || jaar > 2099) stop('geef het startjaar van het seizoen, bijvoorbeeld 2026 voor 2026–2027.')
controleerVoorbeeld()

// Inloggen in één omgeving en de seizoenen lezen
async function open(omgeving) {
  const config = firebaseConfigUit(leesEnv(omgeving))
  const projectId = config.projectId
  kopregel(omgeving === 'test' ? 'LEZEN UIT' : 'SCHRIJVEN NAAR', omgeving, projectId, { droog: DROOG && omgeving === 'productie' })
  if (omgeving === 'productie' && !DROOG) await productiebevestiging(projectId)
  const app = initializeApp(config, omgeving)
  const auth = getAuth(app)
  const db = getFirestore(app)
  const email = (await vraag(`E-mailadres (${omgeving}): `)).trim()
  const wachtwoord = await vraag(`Wachtwoord (${omgeving}): `, true)
  const user = await inloggen(auth, signInWithEmailAndPassword, email, wachtwoord, projectId)
  const clubId = await zoekClubId(db, { getDoc, doc }, user, { projectId, omgeving })
  try {
    return { db, clubId, projectId, uid: user.uid, seizoenen: await laadSeizoenen(db, clubId) }
  } catch (e) {
    geweigerd(e, { projectId, clubId, uid: user.uid, actie: 'het lezen' })
  }
}

const naam = seizoenNaam(jaar)
const test = await open('test')
const bron = test.seizoenen.find(s => s.jaar === jaar)
if (!bron || !Object.keys(bron.periodes).length) stop(`seizoen ${naam} heeft in test geen datums.`)

const prod = await open('productie')
const oud = prod.seizoenen.find(s => s.jaar === jaar) || null
const velden = { periodes: { ...oud?.periodes, ...bron.periodes } }

const tekst = p => (p ? `${p.begin} t/m ${p.eind}` : 'leeg')
let wijzigingen = 0
console.log(`\nSeizoen ${naam} in productie${oud ? '' : ' (nieuw)'}:`)
for (const [, ankers] of ANKERGROEPEN) for (const [k, label] of ankers) {
  const was = tekst(oud?.periodes[k])
  const wordt = tekst(velden.periodes[k])
  if (was !== wordt) wijzigingen++
  console.log(`  ${was === wordt ? ' ' : '~'} ${label.padEnd(20)} ${was === wordt ? wordt : `${was} → ${wordt}`}`)
}

const fouten = seizoenFouten(jaar, velden)
const overlap = overlapFout(prod.seizoenen, jaar, velden)
if (Object.keys(overlap).length) fouten.seizoen = { ...overlap, ...fouten.seizoen }
if (Object.keys(fouten).length) stop('deze datums kloppen niet.', Object.entries(fouten).flatMap(([k, f]) => Object.values(f).map(t => `${k}: ${t}`)))

if (!wijzigingen && oud) { gelukt(`seizoen ${naam} is in productie al gelijk aan test.`, ['Er is niets geschreven.']); process.exit(0) }
if (DROOG) { gelukt(`droogtest: ${wijzigingen} van de regels hierboven zouden veranderen in ${prod.projectId}.`, ['Er is niets geschreven.']); process.exit(0) }

const antwoord = await vraag(`\nSeizoen ${naam} zo opslaan in productie? Typ "ja": `)
if (antwoord.trim().toLowerCase() !== 'ja') { console.log('Afgebroken, niets geschreven.'); process.exit(0) }

const nu = new Date()
const vandaag = `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, '0')}-${String(nu.getDate()).padStart(2, '0')}`
let uit
try {
  uit = await bewaarSeizoen(prod.db, prod.clubId, jaar, { oud, velden, vandaag })
} catch (e) {
  if (e?.code === 'uitvoeringen-buiten-seizoen') stop('met deze datums vallen uitvoeringen buiten het seizoen.', e.uitvoeringen.map(u => `${u.begindatum}${u.einddatum ? ` t/m ${u.einddatum}` : ''}`))
  if (['seizoen-bestaat', 'seizoen-intussen-gewijzigd'].includes(e?.code)) stop('het seizoen is intussen in de app gewijzigd.', ['Draai het script opnieuw.'])
  geweigerd(e, { projectId: prod.projectId, clubId: prod.clubId, uid: prod.uid })
}
gelukt(`seizoen ${naam} staat in ${prod.projectId}.`, [`${uit.verschoven} uitvoering(en) meegeschoven.`, 'Controleer het in de app: Instellingen → Beheerpagina\'s → Seizoenen.'])
process.exit(0)
