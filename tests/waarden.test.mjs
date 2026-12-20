// Versienummers en de datum van de ALV bij waarden (CK-256). Zonder emulator: npm run test:waarden
import test from 'node:test'
import assert from 'node:assert/strict'
import { versieNummer, nieuwsteVast, waardeDatumFout, waardenNu, waardenPerStuk, waardenArchief, zelfdeNaam, identiteitVelden, geldigeIdentiteit } from '../src/identiteit.js'

const v = (id, datum, meer = {}) => ({ id, ...identiteitVelden('waarde', { waardeId: 'w', naam: 'Samen', uitleg: 'x', volgorde: 1,
  ...(datum ? { status: 'vastgesteld', geldigVanaf: datum, besluitdatum: datum, vastgesteldDoor: 'alv' } : {}), ...meer }) })
const [c, v2, v1] = [v('c'), v('b', '2026-06-12'), v('a', '2023-11-14')]
const ander = v('z', '2020-01-01', { waardeId: 'q', naam: 'Respect', volgorde: 2 })
const lijst = [c, v2, v1, ander]

test('nummers op datum, per waarde; een concept krijgt het volgende nummer', () => {
  assert.deepEqual([v1, v2, c, ander].map(x => versieNummer(x, lijst)), [1, 2, 3, 1])
  assert.equal(versieNummer(v('n', '', { waardeId: 'nieuw' }), lijst), 1)
})

test('alleen de nieuwste vastgestelde versie kan weg', () => {
  assert.equal(nieuwsteVast(lijst, v1).id, 'b')
  assert.equal(nieuwsteVast([c], c), null)
})

test('datum van de ALV: niet in de toekomst en na de vorige versie', () => {
  const fout = d => waardeDatumFout(d, c, lijst, '2026-12-20')
  assert.match(fout('2026-12-21'), /toekomst/)
  assert.match(fout('2026-06-12'), /na 12 juni 2026, de datum van versie 2/)
  assert.equal(fout('2026-06-13'), '')
  assert.equal(fout('2026-12-20'), '')
  assert.ok(geldigeIdentiteit(v('d', '2026-12-20')))
})

test('leden zien per waarde de geldende versie; oude sets staan apart', () => {
  const set = { id: 's', ...identiteitVelden('waarden', { status: 'vastgesteld', geldigVanaf: '2019-01-01', besluitdatum: '2019-01-01', vastgesteldDoor: 'alv', waarden: [{ naam: 'Oud', uitleg: 'y' }] }) }
  const n = waardenNu([...lijst, set], '2026-12-20')
  assert.deepEqual(n.stuks.map(w => [w.geldend.id, w.eerdere.length]), [['b', 1], ['z', 0]])
  assert.equal(n.set, null)
  assert.equal(waardenNu([set], '2026-12-20').set.id, 's')
})

test('een gearchiveerde waarde is weg voor leden en staat in het archief', () => {
  const weg = lijst.map(x => (x.waardeId === 'w' ? { ...x, gearchiveerd: '2026-12-20' } : x))
  assert.deepEqual(waardenNu(weg, '2026-12-20').waarden.map(x => x.naam), ['Respect'])
  assert.deepEqual(waardenPerStuk(weg, '2026-12-20').map(w => w.waardeId), ['q'])
  assert.deepEqual(waardenArchief(weg, '2026-12-20').map(w => [w.waardeId, w.versies.length, w.gearchiveerd]), [['w', 3, '2026-12-20']])
  assert.equal(zelfdeNaam(waardenPerStuk(weg, '2026-12-20'), 'Samen', ''), false)
  assert.ok(weg.every(geldigeIdentiteit))
  assert.equal(identiteitVelden('waarde', weg[0]).gearchiveerd, '2026-12-20')
  for (const gearchiveerd of ['', 'x', 3]) assert.equal(geldigeIdentiteit({ ...v1, gearchiveerd }), false)
})
