// Versienummers en de datum van de ALV bij waarden (CK-256). Zonder emulator: npm run test:waarden
import test from 'node:test'
import assert from 'node:assert/strict'
import { geldendeVersie, versieNummer, nieuwsteVast, alvDatumFout, waardenNu, waardenPerStuk, waardenArchief, zelfdeNaam, identiteitVelden, geldigeIdentiteit } from '../src/identiteit.js'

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

test('datum van de ALV: niet in de toekomst en niet vóór de vorige versie', () => {
  const fout = d => alvDatumFout(d, c, lijst, '2026-12-20')
  assert.match(fout('2026-12-21'), /toekomst/)
  assert.match(fout('2026-06-11'), /Versie 2 geldt vanaf 12 juni 2026/)
  assert.equal(fout('2026-06-12'), '')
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

test('vorige versie ging later in dan het besluit: op die dag kan een nieuwe versie, en die geldt dan', () => {
  const oud = v('a', '2026-12-19', { geldigVanaf: '2026-12-20' })
  const fout = (d, o, nu = '2026-12-20') => alvDatumFout(d, c, [c, o], nu)
  assert.equal(fout('2026-12-20', oud), '')
  const nieuw = v('c', '2026-12-20')
  for (const l of [[oud, nieuw], [nieuw, { ...oud, id: 'z' }]]) {
    assert.equal(waardenNu(l, '2026-12-20').stuks[0].geldend, nieuw)
    assert.equal(versieNummer(nieuw, l), 2)
  }
  assert.match(fout('2026-12-19', oud), /Versie 1 geldt vanaf 20 december 2026/)
  assert.match(fout('2026-12-20', v('a', '2026-12-19', { geldigVanaf: '2027-01-01' })), /gaat pas in op 1 januari 2027/)
})

test('twee versies op dezelfde dag: de laatst vastgestelde geldt, wat het id ook is', () => {
  const dag = '2026-12-20'
  const l = [v('z', dag), v('m', dag, { nummer: 2 }), v('a', dag, { nummer: 3 })]
  assert.ok(l.every(geldigeIdentiteit))
  for (const lijst of [l, [...l].reverse()]) {
    assert.equal(waardenNu(lijst, dag).stuks[0].geldend.id, 'a')
    assert.deepEqual(l.map(x => versieNummer(x, lijst)), [1, 2, 3])
    assert.equal(nieuwsteVast(lijst, l[0]).id, 'a')
  }
  for (const nummer of [0, 1.5, '2', 1000]) assert.equal(geldigeIdentiteit({ ...l[0], nummer }), false)
})

test('missie (CK-258): zelfde nummers, datums en dezelfde dag', () => {
  const m = (id, datum, nummer) => ({ id, ...identiteitVelden('missie', { tekst: 'x', nummer, ...(datum ? { status: 'vastgesteld', geldigVanaf: datum, besluitdatum: datum, vastgesteldDoor: 'alv' } : {}) }) })
  const l = [m('z', '2026-12-19'), m('y', '2026-12-20'), m('a', '2026-12-20', 3), m('c')]
  assert.ok(l.every(geldigeIdentiteit))
  assert.deepEqual(l.map(x => versieNummer(x, [...l, ander])), [1, 2, 3, 4])
  assert.equal(geldendeVersie(l, 'missie', '2026-12-20').id, 'a')
  assert.equal(alvDatumFout('2026-12-20', l[3], l, '2026-12-20'), '')
  assert.match(alvDatumFout('2026-12-19', l[3], l, '2026-12-20'), /Versie 3 geldt vanaf 20 december/)
  assert.equal(geldigeIdentiteit({ ...l[2], gearchiveerd: '2026-12-20' }), false)
})
