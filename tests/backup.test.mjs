// Test van de back-up (CK-247) met de Firestore-emulator. Draaien: npm run test:backup

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, statSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { initializeTestEnvironment, assertFails } from '@firebase/rules-unit-testing'
import { Timestamp, doc, setDoc, setLogLevel } from 'firebase/firestore'
import { COLLECTIES, SUBCOLLECTIES, leesClub, maakBackup, naarJson, ontbrekendeCollecties, uitJson } from '../src/backup.js'
import { ligtIn, schrijfBackup } from '../scripts/lib/backup.mjs'

const regels = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf-8')
const tijd = new Timestamp(1797700000, 123456000)   // Firestore bewaart tot op de microseconde
let omg, map
const gegevens = {
  'clubs/c1': { naam: 'Testclub' },
  'clubs/c1/leden/baas': { rol: 'beheerder', email: 'test@example.nl', toegevoegdOp: tijd },
  'clubs/c1/leden/lezer': { rol: 'lezer' },
  'clubs/c1/kaders/k1/versies/1': { nummer: 1, status: 'vervallen' },
  'clubs/c1/kaders/k1/versies/2': { nummer: 2, status: 'concept' },
  'clubs/c1/vacatures/x/versies/1': { nummer: 1, status: 'concept' },
}
for (const c of COLLECTIES.filter(c => c !== 'leden')) gegevens[`clubs/c1/${c}/${c === 'kaders' ? 'k1' : 'x'}`] = { status: 'concept', lijst: ['é', { a: null, b: true, n: 1.5 }] }

const vul = data => omg.withSecurityRulesDisabled(async c => { for (const [p, d] of Object.entries(data)) await setDoc(doc(c.firestore(), p), d) })

before(async () => {
  setLogLevel('silent')
  map = mkdtempSync(join(tmpdir(), 'ck-backup-'))
  omg = await initializeTestEnvironment({ projectId: 'demo-clubkompas', firestore: { rules: regels } })
  await omg.clearFirestore()
  await vul({ ...gegevens, 'clubs/c2': { naam: 'Andere club' }, 'clubs/c2/projecten/x': { naam: 'Niet van ons' } })
})
after(async () => { await omg?.cleanup(); rmSync(map, { recursive: true, force: true }) })

test('elke collectie uit de regels zit in de back-up', () => {
  assert.deepEqual(ontbrekendeCollecties(regels), [])
  assert.deepEqual(ontbrekendeCollecties(`${regels}\n      match /nieuw/{id} {`), ['nieuw'])
  for (const c of [...COLLECTIES, ...Object.values(SUBCOLLECTIES).flat()]) assert.ok(regels.includes(`match /${c}/{`), c)
})

test('een beheerder leest alles, en teruggezet is het precies gelijk', async () => {
  const { documenten, aantallen } = await leesClub(omg.authenticatedContext('baas').firestore(), 'c1')
  assert.deepEqual(Object.keys(documenten).sort(), Object.keys(gegevens).sort())
  assert.equal(aantallen.leden, 2)
  assert.equal(aantallen['kaders/versies'], 2)
  assert.equal(aantallen['vacatures/versies'], 1)

  const { pad } = schrijfBackup(map, 'a.json', { documenten })
  assert.equal(statSync(pad).mode & 0o777, 0o600)
  const terug = JSON.parse(readFileSync(pad, 'utf-8')).documenten
  await omg.clearFirestore()
  await vul(Object.fromEntries(Object.entries(terug).map(([p, d]) => [p, uitJson(d)])))
  const nogmaals = await leesClub(omg.authenticatedContext('baas').firestore(), 'c1')
  assert.deepEqual(nogmaals.documenten, Object.fromEntries(Object.entries(gegevens).map(([p, d]) => [p, naarJson(d)])))
  assert.throws(() => schrijfBackup(map, 'a.json', {}), /bestaat al/)
})

test('bestandsnaam met omgeving, datum en tijd', async () => {
  const { naam, totaal, inhoud } = await maakBackup(omg.authenticatedContext('baas').firestore(), 'c1', { projectId: 'p', omgeving: 'test', nu: new Date(2026, 0, 2, 3, 4, 5) })
  assert.equal(naam, 'clubkompas-test-2026-01-02-030405.json')
  assert.equal(totaal, Object.keys(gegevens).length)
  assert.equal(inhoud.clubId, 'c1')
})

test('wie niet alles mag lezen, krijgt geen halve back-up', async () => {
  await assertFails(leesClub(omg.authenticatedContext('lezer').firestore(), 'c1'))
})

test('een onbekend soort gegeven stopt de back-up', () => {
  assert.throws(() => naarJson({ a: new Date() }), /onbekend soort/)
  assert.throws(() => naarJson(NaN), /onbekend soort/)
})

test('de projectmap wordt herkend, ook via een snelkoppeling', () => {
  const repo = join(map, 'repo')
  const link = join(map, 'link')
  schrijfBackup(repo, 'b.json', {})
  symlinkSync(repo, link)
  for (const p of [repo, join(repo, 'x', 'y'), join(link, 'nieuw')]) assert.equal(ligtIn(p, repo), true, p)
  for (const p of [map, join(map, 'repo-2'), join(map, '..')]) assert.equal(ligtIn(p, repo), false, p)
})
