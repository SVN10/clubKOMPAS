// Test van herstellen uit een back-up (CK-248) met de Firestore-emulator en de echte regels. Draaien: npm run test:backup

import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { deleteDoc, doc, setDoc, setLogLevel } from 'firebase/firestore'
import { leesClub, maakBackup, backupTekst } from '../src/backup.js'
import { maakPlan, metNodig, herstel, leesBackup, planGelijk } from '../src/herstel.js'

const vandaag = '2026-12-19'
const C = 'clubs/c1'
const koers = (laag, bovenId, titel, status = 'concept') => ({ laag, bovenId, volgorde: 1, titel, beschrijving: '', resultaat: '', domeinen: ['d1'], status, vanaf: '', tot: '' })
const versie = (nummer, status) => ({ nummer, status, vastgesteldOp: status === 'concept' ? '' : `2026-0${nummer}-01`, vastgesteldDoor: status === 'concept' ? '' : 'alv', herzienOp: '', link: '' })
const vac = { titel: 'Teammanager', domeinId: 'd1', commissieId: 'c1', beschrijving: 'Aanspreekpunt.', doen: ['Regelen'], voorJou: 'Handig', tijd: '2 uur' }
const vacVersie = (nummer, status, extra = {}) => ({ ...vac, ...extra, nummer, status, gemaaktDoor: 'maker@example.nl', gemaaktOp: '2026-11-01', gepubliceerdOp: status === 'concept' ? '' : `2026-11-0${nummer}` })
const basis = {
  [C]: { naam: 'Testclub' },
  [`${C}/leden/baas`]: { rol: 'beheerder' },
  [`${C}/leden/lezer`]: { rol: 'lezer' },
  [`${C}/instellingen/profiel`]: { naam: 'Testclub', afkorting: 'TC' },
  [`${C}/keuzelijsten/activiteitsoorten`]: { sleutels: ['toernooi', 'feest'], namen: { toernooi: 'Toernooi', feest: 'Feest' } },
  [`${C}/commissierollen/r1`]: { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true },
  [`${C}/commissierollen/r2`]: { naam: 'Lid', volgorde: 2 },
  [`${C}/structuurelementen/d1`]: { type: 'pijler', naam: 'Hockey', bestuursfunctieId: 'r1', volgorde: 1 },
  [`${C}/vermogens/v1`]: { naam: 'Één team', domeinId: 'd1', volgorde: 1 },
  [`${C}/vermogensnamen/één team`]: { vermogenId: 'v1' },
  [`${C}/commissies/c1`]: { naam: 'Feestcommissie', bestuursfunctieId: 'r1', email: 'feest@example.nl', volgorde: 1 },
  [`${C}/rolkoppelingen/k1`]: { commissieId: 'c1', commissierolId: 'r2', email: '', volgorde: 1 },
  [`${C}/samenwerkingen/s1`]: { naam: 'Gemeente', bestuursfunctieId: 'r1', volgorde: 1 },
  [`${C}/themas/t1`]: { samenwerkingId: 's1', naam: 'Velden', rolId: 'r2', volgorde: 1 },
  [`${C}/projecten/p1`]: { naam: 'Scorebord', bestuursfunctieId: 'r1', status: 'lopend', begindatum: '2026-09-01', einddatum: '', volgorde: 1 },
  [`${C}/mijlpalen/m1`]: { projectId: 'p1', soort: 'tussenresultaat', datum: '2026-10-01', beschrijving: 'Offerte' },
  [`${C}/mijlpalen/m2`]: { projectId: 'p1', soort: 'eindresultaat', datum: '2027-03-01', beschrijving: 'Hangt' },
  [`${C}/seizoenen/2026`]: { periodes: { seizoen: { begin: '2026-07-01', eind: '2027-06-30' }, zaalseizoen: { begin: '2026-12-01', eind: '2027-02-28' }, naseizoen: { begin: '2027-07-01', eind: '2027-07-31' } } },
  [`${C}/activiteiten/a1`]: { naam: 'Winterfeest', soort: 'feest', vermogenIds: ['v1'], commissieId: 'c1' },
  [`${C}/uitvoeringen/u1`]: { activiteitId: 'a1', begindatum: '2026-09-12', einddatum: '', titel: 'Voorronde' },
  [`${C}/uitvoeringen/u2`]: { activiteitId: 'a1', begindatum: '2027-02-28', einddatum: '', koppeling: { seizoen: 2026, sleutel: 'zaalseizoen', vorm: 'eind', weken: 0 } },
  [`${C}/koers/o1`]: koers('ambitie', '', 'Groeien'),
  [`${C}/koers/o2`]: koers('doel', 'o1', 'Meer leden', 'vastgesteld'),
  [`${C}/koers/o3`]: koers('tactiek', 'o2', 'Clinics'),
  [`${C}/identiteit/i1`]: { soort: 'missie', tekst: 'Samen', status: 'concept', geldigVanaf: '', vastgesteldDoor: '', besluitdatum: '', reden: '', openbaar: false },
  [`${C}/documenten/b1`]: { titel: 'Clubplan', soort: 'beleidsstuk', domeinId: 'd1', link: '', openbaar: false },
  [`${C}/kaders/q1`]: { titel: 'Statuten', soort: 'statuten', openbaar: false },
  [`${C}/kaders/q1/versies/1`]: versie(1, 'vastgesteld'),
  [`${C}/kaders/q1/versies/2`]: versie(2, 'concept'),
  [`${C}/kaders/q2`]: { titel: 'Protocol', soort: 'protocol', openbaar: false },
  [`${C}/kaders/q2/versies/1`]: versie(1, 'concept'),
  // Zelfde id als een kader: de versies mogen niet door elkaar lopen (CK-273)
  [`${C}/vacatures/q1`]: { ...vac, nummer: 2, status: 'open', openSinds: '2026-11-02' },
  [`${C}/vacatures/q1/versies/1`]: vacVersie(1, 'vervallen', { titel: 'Leider' }),
  [`${C}/vacatures/q1/versies/2`]: vacVersie(2, 'gepubliceerd'),
  [`${C}/vacatures/q1/versies/3`]: vacVersie(3, 'concept', { titel: 'Teamleider', doen: [] }),
  [`${C}/vacatures/w2`]: { ...vac, doen: [], nummer: 1, status: 'concept' },
  [`${C}/vacatures/w2/versies/1`]: vacVersie(1, 'concept', { doen: [] }),
}
let omg, db, backup
const vrij = fn => omg.withSecurityRulesDisabled(c => fn(c.firestore()))
const zet = (pad, d) => vrij(f => setDoc(doc(f, `${C}/${pad}`), d))
const weg = (...paden) => vrij(async f => { for (const p of paden) await deleteDoc(doc(f, `${C}/${p}`)) })
const stand = async () => (await leesClub(db, 'c1')).documenten
const plan = async () => maakPlan(backup, await stand(), { clubId: 'c1', vandaag })
const zoek = (p, s) => p.find(e => e.sleutel === s)
async function terug(sleutels, d = db) {
  const p = await plan()
  return herstel(d, 'c1', { stand: backup, keuze: metNodig(p, sleutels), vandaag, herlees: stand })
}
const goed = u => assert.deepEqual(u.mislukt.map(m => [m.eenheid.sleutel, m.reden]), [])

before(async () => {
  setLogLevel('silent')
  omg = await initializeTestEnvironment({ projectId: 'demo-clubkompas', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf-8') } })
  db = omg.authenticatedContext('baas').firestore()
})
beforeEach(async () => {
  await omg.clearFirestore()
  await vrij(async f => { for (const [p, d] of Object.entries(basis)) await setDoc(doc(f, p), d) })
  backup = await stand()
})
after(() => omg?.cleanup())

test('zonder wijzigingen is er niets te herstellen', async () => { assert.deepEqual(await plan(), []) })

test('alles wat in de app weg kan, komt met de echte regels precies terug', async () => {
  const blijft = ['leden/', 'instellingen/', 'keuzelijsten/', 'kaders/q1']
  await weg(...Object.keys(basis).map(p => p.slice(C.length + 1)).filter(p => p && !blijft.some(b => p.startsWith(b))), 'kaders/q1/versies/2')
  const p = await plan()
  assert.deepEqual(p.filter(e => e.reden || e.wijzigingen.some(w => w.reden)).map(e => [e.sleutel, e.reden, e.wijzigingen.map(w => w.reden)]), [])
  goed(await terug(p.map(e => e.sleutel)))
  assert.deepEqual(await stand(), backup)
  assert.deepEqual(await plan(), [])
})

test('CK-259: de oude eigenaar komt niet terug en is geen verschil', async () => {
  backup = { ...backup, [`${C}/kaders/q1`]: { ...basis[`${C}/kaders/q1`], eigenaar: { soort: 'rol', id: 'r1' } }, [`${C}/kaders/q2`]: { ...basis[`${C}/kaders/q2`], eigenaar: { soort: 'rol', id: 'bestaatniet' } } }
  assert.deepEqual(await plan(), [])
  await weg('kaders/q2')
  await weg(...Object.keys(basis).map(p => p.slice(C.length + 1)).filter(p => p.startsWith('kaders/q2/')))
  goed(await terug(['kaders/q2']))
  assert.deepEqual((await stand())[`${C}/kaders/q2`], basis[`${C}/kaders/q2`])
})

test('CK-275: het domein van een kader en project komt goed terug', async () => {
  const p1 = basis[`${C}/projecten/p1`], q2 = basis[`${C}/kaders/q2`]
  // Oude back-up zonder domein: het huidige domein blijft
  await zet('projecten/p1', { ...p1, naam: 'Anders', domeinId: 'd1' })
  goed(await terug(['projecten/p1']))
  assert.deepEqual((await stand())[`${C}/projecten/p1`], { ...p1, domeinId: 'd1' })
  // Domein en stuk allebei weg: het domein gaat mee terug
  await zet('kaders/q2', { ...q2, domeinId: 'd1' })
  backup = await stand()
  await weg('structuurelementen/d1', 'kaders/q2/versies/1', 'kaders/q2')
  assert.ok(metNodig(await plan(), ['kaders/q2']).some(e => e.sleutel === 'structuurelementen/d1'))
  goed(await terug(['kaders/q2']))
  assert.equal((await stand())[`${C}/kaders/q2`].domeinId, 'd1')
})

test('één keuze neemt mee wat nodig is, en verder niets', async () => {
  await weg('commissies/c1', 'rolkoppelingen/k1', 'activiteiten/a1', 'uitvoeringen/u1', 'uitvoeringen/u2', 'projecten/p1', 'mijlpalen/m1', 'commissierollen/r2')
  const p = await plan()
  assert.deepEqual(metNodig(p, ['activiteiten/a1']).map(e => e.sleutel), ['commissierollen/r2', 'commissies/c1', 'activiteiten/a1'])
  goed(await terug(['activiteiten/a1']))
  assert.deepEqual((await plan()).map(e => e.sleutel), ['projecten/p1'])
})

test('gewijzigde gegevens terug; wat nieuwer is en de volgorde blijven', async () => {
  await zet('projecten/p1', { ...basis[`${C}/projecten/p1`], naam: 'Nieuw bord', volgorde: 5 })
  await weg('mijlpalen/m1')
  await zet('mijlpalen/m9', { projectId: 'p1', soort: 'tussenresultaat', datum: '2026-12-01', beschrijving: 'Nieuw' })
  await zet('vermogens/v1', { naam: 'Teams', domeinId: 'd1', volgorde: 1 })
  await weg('vermogensnamen/één team'); await zet('vermogensnamen/teams', { vermogenId: 'v1' })
  await zet('instellingen/profiel', { naam: 'Anders', afkorting: 'TC', maildomein: 'example.nl' })
  await zet('keuzelijsten/activiteitsoorten', { sleutels: ['toernooi', 'quiz', 'feest'], namen: { toernooi: 'Toernooi', quiz: 'Quiz', feest: 'Bal' } })
  const p = await plan()
  assert.deepEqual(zoek(p, 'projecten/p1').wijzigingen[0].verschillen, [{ veld: 'Naam', nu: 'Nieuw bord', wordt: 'Scorebord' }])
  goed(await terug(p.map(e => e.sleutel)))
  const nu = await stand()
  assert.deepEqual(nu[`${C}/projecten/p1`], { ...basis[`${C}/projecten/p1`], volgorde: 5 })
  assert.ok(nu[`${C}/mijlpalen/m9`] && nu[`${C}/mijlpalen/m1`])
  assert.deepEqual([nu[`${C}/vermogensnamen/één team`], nu[`${C}/vermogensnamen/teams`]], [{ vermogenId: 'v1' }, undefined])
  assert.deepEqual(nu[`${C}/instellingen/profiel`], { naam: 'Testclub', afkorting: 'TC', maildomein: 'example.nl' })
  assert.deepEqual(nu[`${C}/keuzelijsten/activiteitsoorten`].namen, { toernooi: 'Toernooi', feest: 'Feest', quiz: 'Quiz' })
  assert.deepEqual(await plan(), [])
})

test('wat niet kan, krijgt een reden en wordt overgeslagen', async () => {
  await weg('projecten/p1', 'mijlpalen/m1', 'mijlpalen/m2', 'commissies/c1', 'uitvoeringen/u1', 'mijlpalen/m2', 'identiteit/i1')
  await zet('projecten/p2', { ...basis[`${C}/projecten/p1`], naam: 'scorebord' })
  await zet('uitvoeringen/u8', { activiteitId: 'a1', begindatum: '2026-09-12', einddatum: '' })
  await zet('identiteit/i2', basis[`${C}/identiteit/i1`])
  const p = await plan()
  assert.match(zoek(p, 'projecten/p1').reden, /andere? onderdeel met de naam/)
  assert.match(zoek(p, 'activiteiten/a1').reden, /al een uitvoering/)
  assert.match(zoek(p, 'identiteit/i1').reden, /ander concept/)
  assert.deepEqual(metNodig(p, ['projecten/p1']), [])
})

test('mag een rol of domein niet terug naar wat nu niet past', async () => {
  backup = { ...backup, [`${C}/commissierollen/r1`]: { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: false }, [`${C}/structuurelementen/d1`]: { ...basis[`${C}/structuurelementen/d1`], type: 'overkoepelend' } }
  const p = await plan()
  assert.match(zoek(p, 'commissierollen/r1').reden, /bestuursfunctie/)
  assert.match(zoek(p, 'structuurelementen/d1').reden, /vermogens/)
})

test('een seizoen met andere datums: uitvoeringen schuiven mee, ook wat daarna terugkomt', async () => {
  const nieuw = structuredClone(basis[`${C}/seizoenen/2026`]); nieuw.periodes.zaalseizoen.eind = '2027-03-14'
  await zet('seizoenen/2026', nieuw)
  await weg('uitvoeringen/u2')
  let p = await plan()
  // Alleen de uitvoering: die volgt het seizoen van nu
  assert.equal(zoek(p, 'activiteiten/a1').wijzigingen[0].doel.begindatum, '2027-03-14')
  // Samen met het seizoen: de datum uit de back-up
  goed(await terug(['seizoenen/2026', 'activiteiten/a1']))
  assert.deepEqual(await stand(), backup)
})

test('een vastgestelde ambitie met een andere tekst wordt concept, behalve als hij zo in de visie staat', async () => {
  const oud = koers('ambitie', '', 'Groeien', 'vastgesteld')
  backup = { ...backup, [`${C}/koers/o1`]: oud }
  await zet('koers/o1', { ...oud, titel: 'Krimpen' })
  assert.equal(zoek(await plan(), 'koers/o1').wijzigingen[0].doel.status, 'concept')
  await zet('visie/1', { nummer: 1, vastgesteldOp: '2026-01-01', vastgesteldDoor: 'alv', ambities: [{ titel: 'Groeien', beschrijving: '' }] })
  assert.equal(zoek(await plan(), 'koers/o1').wijzigingen[0].doel.status, 'vastgesteld')
  goed(await terug(['koers/o1']))
})

test('CK-254: met versies komt de tekst van een ambitie uit de versie, en een verwijderde ambitie komt samen met zijn concept terug', async () => {
  const oud = koers('ambitie', '', 'Groeien', 'concept')
  const v = { soort: 'ambitie', ambitieId: 'o1', titel: 'Groeien', beschrijving: '', status: 'concept', geldigVanaf: '', vastgesteldDoor: '', besluitdatum: '', reden: '', openbaar: false }
  backup = { ...backup, [`${C}/koers/o1`]: oud, [`${C}/identiteit/av`]: v }
  // Na de back-up anders vastgesteld: alleen de andere gegevens gaan terug
  await zet('identiteit/av', { ...v, titel: 'Bloeien', status: 'vastgesteld', geldigVanaf: '2026-12-01', besluitdatum: '2026-12-01', vastgesteldDoor: 'alv' })
  await zet('koers/o1', { ...oud, titel: 'Bloeien', status: 'vastgesteld', vanaf: '2027-01-01' })
  const w = zoek(await plan(), 'koers/o1').wijzigingen[0]
  assert.deepEqual([w.doel.titel, w.doel.status, w.doel.vanaf], ['Bloeien', 'vastgesteld', ''])
  goed(await terug(['koers/o1']))
  // Helemaal weg: de versie heeft de ambitie nodig
  await deleteDoc(doc(db, `${C}/identiteit/av`)); await weg('koers/o1')
  const p = await plan()
  assert.deepEqual(zoek(p, 'identiteit/av').nodig, ['koers/o1'])
  assert.equal(zoek(p, 'identiteit/av').soort, 'Ambitie')
  goed(await terug(['koers/o1', 'identiteit/av']))
})

test('CK-260: na het omzetten telt koers niet meer mee, en een verwijderd blok komt terug met zijn doelen', async () => {
  const deel = { id: 'd', bovenId: '', titel: 'Werven', beschrijving: '', resultaat: '' }
  const blok = { soort: 'ambitie', ambitieId: 'o1', titel: 'Groeien', beschrijving: '', status: 'concept', geldigVanaf: '', vastgesteldDoor: '', besluitdatum: '', reden: '', openbaar: false,
    volgorde: 1, onderdelen: [deel] }
  const oud = Object.fromEntries(Object.entries(blok).filter(([k]) => !['volgorde', 'onderdelen'].includes(k)))
  backup = { ...backup, [`${C}/identiteit/av`]: blok, [`${C}/identiteit/oud`]: { ...oud, ambitieId: 'o9' } }
  await zet('identiteit/av', { ...blok, vanaf: '', tot: '', domeinen: [] })   // alleen de velden van vóór CK-261: geen verschil
  assert.equal(zoek(await plan(), 'identiteit/av'), undefined)
  await zet('identiteit/av', { ...blok, onderdelen: [{ ...deel, titel: 'Binden' }] })
  await zet('koers/o1', koers('ambitie', '', 'Iets anders'))
  let p = await plan()
  assert.equal(zoek(p, 'koers/o1'), undefined)
  assert.deepEqual(zoek(p, 'identiteit/av').wijzigingen[0].verschillen, [{ veld: 'Doelen en tactieken' }])
  await deleteDoc(doc(db, `${C}/identiteit/av`)); await zet('identiteit/ander', { ...blok, ambitieId: 'o2' })
  p = await plan()
  assert.deepEqual([zoek(p, 'identiteit/av').reden, zoek(p, 'identiteit/av').nodig], ['', []])
  goed(await terug(['identiteit/av', 'identiteit/oud']))
  const nu = await stand()
  assert.deepEqual([nu[`${C}/identiteit/av`], nu[`${C}/identiteit/oud`].onderdelen], [blok, []])
})

test('CK-255: een verwijderde vastgestelde ambitie komt vastgesteld terug, met zijn tekst', async () => {
  const tekst = { soort: 'ambitie', ambitieId: 'o1', titel: 'Groeien', beschrijving: '', status: 'vastgesteld', geldigVanaf: '2026-12-01', vastgesteldDoor: 'alv', besluitdatum: '2026-12-01', reden: '', openbaar: false }
  await zet('koers/o1', koers('ambitie', '', 'Groeien', 'vastgesteld')); await zet('identiteit/av', tekst)
  backup = await stand()
  // Helemaal weg: de ambitie neemt zijn tekst mee terug
  await deleteDoc(doc(db, `${C}/identiteit/av`)); await weg('koers/o1')
  goed(await terug(['koers/o1']))
  assert.deepEqual(await stand(), backup)
  // Alleen de vastgestelde tekst weg, een concept bleef over
  await deleteDoc(doc(db, `${C}/identiteit/av`))
  await zet('koers/o1', koers('ambitie', '', 'Plan', 'concept'))
  goed(await terug(['identiteit/av']))
  assert.deepEqual(await stand(), backup)
})

test('intussen vastgesteld of vervallen is geen verlies', async () => {
  await zet('identiteit/i1', { ...basis[`${C}/identiteit/i1`], status: 'vastgesteld', geldigVanaf: '2026-12-01', besluitdatum: '2026-12-01', vastgesteldDoor: 'alv' })
  await zet('kaders/q1/versies/1', { ...versie(1, 'vervallen') }); await zet('kaders/q1/versies/2', versie(2, 'vastgesteld'))
  assert.deepEqual(await plan(), [])
})

test('een verwijderde vastgestelde missie komt terug (CK-249)', async () => {
  await zet('identiteit/i1', { ...basis[`${C}/identiteit/i1`], status: 'vastgesteld', geldigVanaf: '2026-12-01', besluitdatum: '2026-12-01', vastgesteldDoor: 'alv' })
  backup = await stand()
  await deleteDoc(doc(db, `${C}/identiteit/i1`))
  goed(await terug(['identiteit/i1']))
  assert.deepEqual(await stand(), backup)
})

test('een verwijderde waarde komt terug; een concept van een andere waarde zit niet in de weg (CK-250)', async () => {
  const w = { ...basis[`${C}/identiteit/i1`], soort: 'waarde', waardeId: 'w1', volgorde: 1, naam: 'Samen', uitleg: 'Met elkaar.' }
  delete w.tekst
  await zet('identiteit/w1', w)
  backup = await stand()
  await deleteDoc(doc(db, `${C}/identiteit/w1`))
  await zet('identiteit/w2', { ...w, waardeId: 'w2', naam: 'Open' })
  const e = zoek(await plan(), 'identiteit/w1')
  assert.deepEqual([e.soort, e.titel, e.reden], ['Waarde', 'Samen: Concept', ''])
  goed(await terug(['identiteit/w1']))
  await deleteDoc(doc(db, `${C}/identiteit/w2`))
  assert.deepEqual(await stand(), backup)
})

test('intussen gewijzigd: niets overschreven', async () => {
  await weg('mijlpalen/m1')
  const p = await plan()
  const keuze = metNodig(p, ['projecten/p1'])
  await zet('mijlpalen/m1', { ...basis[`${C}/mijlpalen/m1`], beschrijving: 'Van een ander' })
  assert.equal(planGelijk(keuze, metNodig(await plan(), ['projecten/p1'])), false)
  const u = await herstel(db, 'c1', { stand: backup, keuze, vandaag, herlees: stand })
  assert.match(u.mislukt[0].reden, /Iemand anders/)
  assert.equal((await stand())[`${C}/mijlpalen/m1`].beschrijving, 'Van een ander')
})

test('een lezer kan niets herstellen', async () => {
  await weg('projecten/p1')
  const u = await terug(['projecten/p1'], omg.authenticatedContext('lezer').firestore())
  assert.equal(u.gelukt.length, 0)
  assert.equal((await stand())[`${C}/projecten/p1`], undefined)
})

test('alleen een back-up van deze club en omgeving', async () => {
  const { inhoud } = await maakBackup(db, 'c1', { projectId: 'p', omgeving: 'test' })
  const bij = { projectId: 'p', clubId: 'c1' }
  const code = c => e => e?.code === c
  assert.deepEqual(leesBackup(backupTekst(inhoud), bij).documenten, inhoud.documenten)
  assert.throws(() => leesBackup('geen json', bij), code('geen-backup'))
  assert.throws(() => leesBackup('{}', bij), code('geen-backup'))
  assert.throws(() => leesBackup(backupTekst(inhoud), { ...bij, projectId: 'x' }), code('andere-omgeving'))
  assert.throws(() => leesBackup(backupTekst(inhoud), { ...bij, clubId: 'x' }), code('andere-club'))
  assert.throws(() => leesBackup(backupTekst({ ...inhoud, versie: 2 }), bij), code('nieuwere-versie'))
  assert.throws(() => leesBackup(backupTekst({ ...inhoud, documenten: { 'clubs/ander/projecten/x': {} } }), bij), code('geen-backup'))
})

test('vacatures (CK-273): teksten en een verdwenen concept terug, sluiten en publiceren blijft staan', async () => {
  const anders = { tijd: '3 uur' }
  await zet('vacatures/q1', { ...vac, ...anders, nummer: 2, status: 'gesloten' }); await zet('vacatures/q1/versies/2', vacVersie(2, 'gepubliceerd', anders))
  await weg('vacatures/q1/versies/3')
  await zet('vacatures/w2', { ...vac, nummer: 1, status: 'open' }); await zet('vacatures/w2/versies/1', { ...vacVersie(1, 'gepubliceerd') })
  const p = await plan()
  assert.deepEqual(p.map(e => e.sleutel), ['vacatures/q1'])
  assert.deepEqual(p[0].wijzigingen[0].verschillen, [{ veld: 'Hoeveel tijd', nu: '3 uur', wordt: '2 uur' }])
  goed(await terug(['vacatures/q1']))
  const nu = await stand()
  assert.deepEqual(nu[`${C}/vacatures/q1`], { ...basis[`${C}/vacatures/q1`], status: 'gesloten', openSinds: '' })
  for (const n of [1, 2, 3]) assert.deepEqual(nu[`${C}/vacatures/q1/versies/${n}`], basis[`${C}/vacatures/q1/versies/${n}`])
  assert.deepEqual(await plan(), [])
})

test('betaalde functie (CK-287): een concept krijgt het vinkje terug', async () => {
  const oud = { ...basis, [`${C}/vacatures/w2`]: { ...basis[`${C}/vacatures/w2`], betaald: true }, [`${C}/vacatures/w2/versies/1`]: { ...basis[`${C}/vacatures/w2/versies/1`], betaald: true } }
  const e = maakPlan(oud, await stand(), { clubId: 'c1', vandaag }).find(x => x.sleutel === 'vacatures/w2')
  assert.deepEqual(e.wijzigingen[0].verschillen, [{ veld: 'Betaalde functie', nu: 'leeg', wordt: 'ja' }])
  assert.deepEqual(e.wijzigingen.map(w => w.doel.betaald), [true, true])
})

test('clubwebsite (CK-274): een back-up zet nooit iets op de website; wat er nu staat, blijft', async () => {
  const oud = { ...basis, [`${C}/vacatures/q1`]: { ...basis[`${C}/vacatures/q1`], website: true } }
  const doel = async () => maakPlan(oud, await stand(), { clubId: 'c1', vandaag }).find(e => e.sleutel === 'vacatures/q1')?.wijzigingen.find(w => w.pad === `${C}/vacatures/q1`).doel
  assert.equal(await doel(), undefined)
  await zet('vacatures/q1', { ...vac, tijd: '3 uur', nummer: 2, status: 'open', openSinds: '2026-11-02' }); await zet('vacatures/q1/versies/2', vacVersie(2, 'gepubliceerd', { tijd: '3 uur' }))
  assert.ok(!('website' in await doel()))
  await zet('vacatures/q1', { ...vac, tijd: '3 uur', nummer: 2, status: 'open', openSinds: '2026-11-02', website: true })
  assert.equal((await doel()).website, true)
  await weg('vacatures/q1', 'vacatures/q1/versies/1', 'vacatures/q1/versies/2', 'vacatures/q1/versies/3')
  assert.ok(!('website' in await doel()))
})

test('een vacature neemt haar commissie mee', async () => {
  await weg('commissies/c1', 'rolkoppelingen/k1', 'vacatures/w2', 'vacatures/w2/versies/1')
  assert.ok(metNodig(await plan(), ['vacatures/w2']).some(e => e.sleutel === 'commissies/c1'))
  goed(await terug(['vacatures/w2']))
  assert.deepEqual((await stand())[`${C}/vacatures/w2/versies/1`], basis[`${C}/vacatures/w2/versies/1`])
})
