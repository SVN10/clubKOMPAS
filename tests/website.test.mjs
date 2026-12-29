// Openbare vacaturepagina's (CK-274). Het bijwerken draait tegen de Firestore-emulator met de echte regels, via dezelfde
// webdienst als op Vercel. Draaien: npm run test:website
import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, setDoc, updateDoc, deleteField } from 'firebase/firestore'
import { maakWebsite, HOOGTE_SCRIPT } from '../src/website-html.js'
import { werkWebsiteBij, toonWebsite } from '../src/website-server.js'
import { maakPdf } from '../api/vacature-pdf.js'

const PROJECT = 'demo-clubkompas'
const CLUB = 'site'
const basis = `http://${process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080'}/v1`
const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url')
// De emulator neemt een bewijs zonder handtekening aan; Google zelf niet
const bewijsVan = (uid, extra = {}) => `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, aud: PROJECT, iss: `https://securetoken.google.com/${PROJECT}`, iat: 1, exp: 4102444800, firebase: { sign_in_provider: 'password', identities: {} }, ...extra })}.`

const V = (extra = {}) => ({ titel: 'Teammanager', domeinId: 'd2', commissieId: 'c1', beschrijving: 'Vast aanspreekpunt.', doen: ['Rijschema maken'], voorJou: 'Je regelt graag', tijd: '2 uur', nummer: 7, status: 'open', openSinds: '2026-12-29', website: true, ...extra })
const domeinen = [{ id: 'd1', type: 'pijler', naam: 'Hockey', icoon: 'hcaspeelt', volgorde: 1 }, { id: 'd2', type: 'domein', naam: 'Vrijwilligers', icoon: 'vrijwilligers', volgorde: 2 }]
const commissies = [{ id: 'c1', naam: 'Jeugd', email: 'jeugd@test.nl', bestuursfunctieId: 'GEHEIM-FUNCTIE', volgorde: 1 }]

function maakOpslag(begin = null) {
  let nr = begin === null ? 0 : 1
  const o = {
    inhoud: begin, schrijfacties: 0, voorSchrijven: null,
    lees: async () => o.inhoud,
    kenmerk: async () => (o.inhoud === null ? null : String(nr)),
    async schrijf(tekst, kenmerk) {
      const doe = o.voorSchrijven; o.voorSchrijven = null
      await doe?.()
      if (kenmerk !== await o.kenmerk()) throw { code: 'intussen-gewijzigd' }
      o.zet(tekst); o.schrijfacties++
    },
    zet(tekst) { o.inhoud = tekst; nr++ },
  }
  return o
}
const fout = async p => { try { await p } catch (e) { return e } throw new Error('had moeten mislukken') }

let env
const zet = (pad, d) => env.withSecurityRulesDisabled(c => setDoc(doc(c.firestore(), 'clubs', CLUB, ...pad.split('/')), d))
const wijzig = (pad, d) => env.withSecurityRulesDisabled(c => updateDoc(doc(c.firestore(), 'clubs', CLUB, ...pad.split('/')), d))
const bij = (uid, opslag, extra = {}) => werkWebsiteBij({ bewijs: bewijsVan(uid), projectId: PROJECT, clubId: CLUB, opslag, basis, ...extra })

before(async () => { env = await initializeTestEnvironment({ projectId: PROJECT, firestore: { rules: readFileSync('firestore.rules', 'utf-8') } }) })
after(() => env.cleanup())
beforeEach(async () => {
  await env.clearFirestore()
  await zet('leden/baas', { rol: 'beheerder' })
  await zet('leden/co', { rol: 'coordinator', onderdelen: ['vacatures'], commissies: ['c1'] })
  await zet('leden/ander', { rol: 'coordinator', onderdelen: ['activiteiten'] })
  await zet('leden/lezer', { rol: 'lezer' })
  await zet('leden/weg', { rol: 'geen' })
  await zet('instellingen/profiel', { naam: 'Testclub' })
  for (const { id, ...d } of domeinen) await zet(`structuurelementen/${id}`, d)
  for (const { id, ...d } of commissies) await zet(`commissies/${id}`, d)
  await zet('vacatures/open', V())
  await zet('vacatures/leden', V({ titel: 'ALLEEN-LEDEN', website: false }))
  await zet('vacatures/oud', (({ website, ...v }) => v)(V({ titel: 'ZONDER-VELD' })))
  await zet('vacatures/dicht', V({ titel: 'GESLOTEN', status: 'gesloten', website: true }))   // kan volgens de regels niet; toch nooit tonen
  await zet('vacatures/concept', V({ titel: 'CONCEPT', status: 'concept', website: true }))
  await zet('vacatures/open/versies/1', { ...V(), gemaaktDoor: 'GEHEIME-MAKER' })
})

test('alleen open vacatures met vinkje, en alleen de openbare velden', async () => {
  const opslag = maakOpslag()
  assert.deepEqual(await bij('baas', opslag), { gewijzigd: true })
  assert.deepEqual(Object.keys(JSON.parse(opslag.inhoud).vacatures), ['open'])
  for (const x of ['ALLEEN-LEDEN', 'ZONDER-VELD', 'GESLOTEN', 'CONCEPT', 'GEHEIM', 'gemaakt', 'nummer', 'd2', 'c1']) assert.ok(!opslag.inhoud.includes(x), x)
  const { html } = await toonWebsite({ id: 'open', opslag })
  for (const x of ['Teammanager', 'Domein Vrijwilligers · Jeugd · Open sinds 29 december 2026', 'Rijschema maken', 'Je regelt graag', '2 uur', 'mailto:jeugd@test.nl?subject=Vacature%20Teammanager', 'Testclub']) assert.ok(html.includes(x), x)
})

test('wie mag bijwerken: beheerder en coördinator met Vacatures; de opslag blijft bij een ander onaangeraakt', async () => {
  assert.deepEqual(await bij('co', maakOpslag()), { gewijzigd: true })
  const dicht = { lees: () => assert.fail('gelezen'), kenmerk: () => assert.fail('gelezen'), schrijf: () => assert.fail('geschreven') }
  for (const uid of ['ander', 'lezer', 'weg', 'vreemd']) assert.equal((await fout(bij(uid, dicht))).status, 403, uid)
  for (const bewijs of [undefined, '', 'onzin', 'a.b.c', `x.${b64({ sub: '../leden/baas' })}.`, 'x'.repeat(9000)]) assert.equal((await fout(bij('', dicht, { bewijs }))).status, 401, String(bewijs).slice(0, 20))
  assert.equal((await fout(bij('baas', dicht, { clubId: 'andereclub' }))).status, 403)
  for (const x of [{ clubId: '' }, { projectId: '' }, { clubId: 'a/b' }]) assert.equal((await fout(bij('baas', dicht, x))).status, 503)
})

test('een bewijs dat Google weigert, geeft geen toegang en wijzigt niets', async () => {
  const echt = globalThis.fetch
  try {
    globalThis.fetch = async () => new Response('{}', { status: 401 })
    const opslag = maakOpslag('oud')
    assert.equal((await fout(bij('baas', opslag))).status, 401)
    assert.equal(opslag.inhoud, 'oud')
  } finally { globalThis.fetch = echt }
})

test('niets veranderd: niet schrijven; sluiten haalt de pagina echt weg', async () => {
  const opslag = maakOpslag()
  await bij('baas', opslag)
  assert.deepEqual(await bij('baas', opslag), { gewijzigd: false })
  assert.equal(opslag.schrijfacties, 1)
  await wijzig('vacatures/open', { status: 'gesloten', website: deleteField() })
  await bij('baas', opslag)
  const na = await toonWebsite({ id: 'open', opslag })
  assert.equal(na.status, 404)
  assert.ok(!opslag.inhoud.includes('Teammanager'))
  assert.ok((await toonWebsite({ id: null, opslag })).html.includes('Er zijn nu geen open vacatures.'))
})

test('een leesfout laat de oude pagina staan, ook halverwege een lijst', async () => {
  const echt = globalThis.fetch
  const opslag = maakOpslag('oud')
  try {
    for (const stuk of [() => new Response('', { status: 500 }), () => Response.json([{ error: { code: 13 } }])]) {
      globalThis.fetch = (url, o) => (o.body?.includes('"commissies"') ? Promise.resolve(stuk()) : echt(url, o))
      assert.equal((await fout(bij('baas', opslag))).status, 502)
      assert.equal(opslag.inhoud, 'oud')
    }
  } finally { globalThis.fetch = echt }
})

test('twee tegelijk: opnieuw lezen, de laatste stand wint', async () => {
  const opslag = maakOpslag('oud')
  opslag.voorSchrijven = async () => { opslag.zet('van een ander'); await wijzig('vacatures/open', { titel: 'Teamleider' }) }
  assert.deepEqual(await bij('baas', opslag), { gewijzigd: true })
  assert.ok(opslag.inhoud.includes('Teamleider') && !opslag.inhoud.includes('Teammanager'))
  const druk = { ...maakOpslag('oud'), schrijf: async () => { throw { code: 'intussen-gewijzigd' } } }
  assert.equal((await fout(bij('baas', druk))).status, 409)
})

test('onbekend, gesloten en concept geven precies hetzelfde antwoord', async () => {
  const opslag = maakOpslag()
  await bij('baas', opslag)
  const [eerste, ...rest] = await Promise.all(['concept', 'dicht', 'leden', 'bestaat-niet', '__proto__', 'constructor', '../x', ''].map(id => toonWebsite({ id, opslag })))
  assert.equal(eerste.status, 404)
  for (const x of rest) assert.deepEqual(x, eerste)
  assert.equal((await fout(toonWebsite({ id: null, opslag: maakOpslag() }))).status, 503)
})

test('betaalde functie (CK-287): vermelding en vaste tekst, alleen als het zo is', async () => {
  const opslag = maakOpslag()
  const teksten = ['Betaalde functie', 'Wat krijg je ervoor?', 'verdien je iets bij', 'Bij een betaalde functie']
  await bij('baas', opslag)
  for (const x of teksten) assert.ok(!opslag.inhoud.includes(x), x)
  await wijzig('vacatures/open', { betaald: true })
  await bij('baas', opslag)
  const [een, lijst] = [(await toonWebsite({ id: 'open', opslag })).html, (await toonWebsite({ id: null, opslag })).html]
  assert.ok(een.includes('Jeugd · Betaalde functie · Open sinds') && een.includes(teksten[1]) && een.includes(teksten[2]))
  assert.ok(lijst.includes('Jeugd · Betaalde functie · Open sinds') && lijst.includes(teksten[3]))
  assert.equal((await maakPdf({ id: 'open', opslag })).status, 200)
})

test('pdf en delen: alleen voor een vacature op de website, met het openbare adres', async () => {
  const opslag = maakOpslag()
  // een logo van 1 bij 1 pixel; de tweede club heeft een logo dat niet te lezen is
  for (const logo of ['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'data:image/png;base64,AAAA']) {
    await zet('instellingen/profiel', { naam: 'Testclub', logo })
    await bij('baas', opslag, { adres: 'https://voorbeeld.nl' })
    const { status, pdf, naam } = await maakPdf({ id: 'open', opslag })
    assert.deepEqual([status, pdf.subarray(0, 5).toString(), naam], [200, '%PDF-', 'Vacature Teammanager.pdf'])
  }
  // Zelfde gegevens: dezelfde pdf, niet opnieuw gemaakt (CK-288). Andere gegevens: een nieuwe
  const eerste = await maakPdf({ id: 'open', opslag })
  assert.equal((await maakPdf({ id: 'open', opslag })).pdf, eerste.pdf)
  await wijzig('vacatures/open', { titel: 'Teamleider' })
  await bij('baas', opslag, { adres: 'https://voorbeeld.nl' })
  const nieuw = await maakPdf({ id: 'open', opslag })
  assert.ok(nieuw.pdf !== eerste.pdf && nieuw.naam === 'Vacature Teamleider.pdf')
  for (const id of ['leden', 'oud', 'bestaatniet', '__proto__', 'constructor', null]) assert.deepEqual(await maakPdf({ id, opslag }), { status: 404 }, String(id))
  const { html } = await toonWebsite({ id: 'open', opslag })
  assert.ok(html.includes(encodeURIComponent('https://voorbeeld.nl/vacatures/open')) && html.includes('href="/vacatures/open/pdf"'))
  await wijzig('vacatures/open', { status: 'gesloten', website: deleteField() })
  await bij('baas', opslag)
  assert.deepEqual(await maakPdf({ id: 'open', opslag }), { status: 404 })
})

test('kwaadaardige tekst wordt onschadelijk, in elk veld', () => {
  const x = '"><script>alert(1)</script><img src=x onerror=alert(1)>\''
  const w = maakWebsite({ club: x, domeinen: [{ id: 'd2', naam: x, icoon: '../../x" onload="' }], commissies: [{ id: 'c1', naam: x, email: 'a@b.nl"onclick="x' }],
    vacatures: [{ id: '"><script>', ...V({ titel: x, beschrijving: x, doen: [x], voorJou: x, tijd: x, openSinds: x }) }] })
  const paginas = [w.lijst, w.weg, ...Object.values(w.vacatures)]
  for (const p of paginas) assert.equal(p.split(`<script>${HOOGTE_SCRIPT}</script>`).length, 2)
  const alles = paginas.join('').replaceAll(`<script>${HOOGTE_SCRIPT}</script>`, '')
  assert.ok(!/<script|<img src=x|onclick="|onload="|\sstyle=/.test(alles))
  assert.ok(alles.includes('&lt;script&gt;'))
})

test('volgorde van het Verenigingsmodel; een lege club en lijst kan', () => {
  const l = maakWebsite({ domeinen, commissies: [], vacatures: [{ id: 'b', ...V() }, { id: 'a', ...V({ domeinId: 'd1' }) }, { id: 'c', ...V({ domeinId: 'weg' }) }] }).lijst
  assert.deepEqual([...l.matchAll(/<h2>.*?<span>(.*?)<\/span>/g)].map(m => m[1]), ['Hockey', 'Vrijwilligers', 'Overig'])
  assert.ok(!l.includes('mailto:'))
  assert.ok(maakWebsite({ domeinen: [], commissies: [], vacatures: [] }).lijst.includes('geen open vacatures'))
})

test('vercel.json: insluiten alleen de vacatures en alleen op de clubwebsite', () => {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf-8'))
  const beleid = pad => {
    const past = headers.filter(h => new RegExp(`^${h.source}$`).test(pad) && h.headers.some(x => x.key === 'Content-Security-Policy'))
    assert.equal(past.length, 1, pad)   // nooit twee tegenstrijdige regels
    return past[0].headers.find(h => h.key === 'Content-Security-Policy').value
  }
  // Niet in Google, ook niet via het adres van het programma zelf (CK-288)
  for (const pad of ['/vacatures', '/vacatures/abc', '/vacatures/abc/pdf', '/api/vacatures', '/api/vacature-pdf']) {
    assert.ok(headers.some(h => new RegExp(`^${h.source}$`).test(pad) && h.headers.some(x => x.key === 'X-Robots-Tag' && x.value === 'noindex')), pad)
  }
  const ouders = pad => /frame-ancestors (.*)$/.exec(beleid(pad))[1]
  for (const pad of ['/', '/index.html', '/openbaar.css', '/api/website', '/api/vacatures', '/vacaturesx', '/x/vacatures']) assert.equal(ouders(pad), "'none'", pad)
  for (const pad of ['/vacatures', '/vacatures/abc']) assert.equal(ouders(pad), 'https://www.hcalphen.nl')
  for (const pad of ['/vacatures', '/vacatures/abc']) assert.ok(beleid(pad).startsWith("default-src 'none'"))
  const hash = `'sha256-${createHash('sha256').update(HOOGTE_SCRIPT).digest('base64')}'`
  for (const pad of ['/vacatures', '/vacatures/abc']) assert.equal(/script-src ([^;]*);/.exec(beleid(pad))[1], hash)   // alleen dit ene script
})
