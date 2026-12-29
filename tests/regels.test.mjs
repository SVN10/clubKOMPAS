// Regeltests CK-020 met de Firestore-emulator (besluit 11). Geen login, geen echt project.
// Draaien: npm run test:regels (start de emulator met project demo-clubkompas en draait dit bestand).

import { test, describe, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import {
  doc, collection, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, writeBatch, setLogLevel, deleteField, query, where,
} from 'firebase/firestore'
import {
  voegVermogenToe, laadVermogens, normaliseerVermogensnaam, vermogensnaamFout, naamSleutel,
  vermogenRegelFouten, vermogenWijzigingen, heeftVermogenWijzigingen, vermogenWijzigingTekst,
  laadVermogensVanDomein, bewaarDomein, bekijkDomeinVoorVerwijderen, verwijderDomein,
} from '../src/vermogens.js'
import { HCA_VERMOGENS, maakImportplan, controleerVermogens } from '../scripts/lib/vermogens-hca.mjs'
import {
  SOORT_ONDERDEEL, PLAAT_SOORTEN, onderdeelnaamFout, periodeTekst, datumFout, geldigOnderdeel, onderdeelVelden, naamBezet,
  laadOnderdelen, voegOnderdeelToe, bewerkOnderdeel, verwijderOnderdeel, normaliseerEmail, geldigEmail, emailFout,
  normaliseerMaildomein, geldigMaildomein, maildomeinFout, naamKort, korteNaamFout,
} from '../src/onderdelen.js'
import {
  ROL_WEG, geldigeCommissierol, geldigeRolkoppeling, sorteerKoppelingen, koppelingenPerCommissie, telCommissiesPerRol, rolRegelFouten,
  koppelingWijzigingen, heeftKoppelingWijzigingen, bepaalKoppelingEindstand, koppelingWijzigingTekst,
  laadCommissierollen, voegCommissierolToe, bewerkCommissierol, verwijderCommissierol, laadRolkoppelingen, laadRollenVanCommissie,
  telRollenVanCommissie, bewaarCommissie, verwijderCommissie, telRolGebruik, ruimRollenNa,
  bepaalRolGebruik, gebruikVan, alsBestuursfunctie, bewaarRollen,
} from '../src/commissierollen.js'
import { HCA_ONDERDELEN, maakOnderdelenPlan } from '../scripts/lib/onderdelen-hca.mjs'
import {
  geldigThema, themasTekst, themaRegelFouten, themaWijzigingen, themaWijzigingTekst, laadThemasVanSamenwerking,
  telThemasVanSamenwerking, bewaarSamenwerking, verwijderSamenwerking,
} from '../src/themas.js'
import {
  geldigeMijlpaal, mijlpalenTekst, normaliseerBeschrijving, mijlpaalRegelFouten, mijlpaalWijzigingen, mijlpaalWijzigingTekst,
  eerstvolgendeMijlpaal, mijlpaalTekst, laadMijlpalenVanProject, telMijlpalenVanProject, bewaarProject, verwijderProject,
} from '../src/mijlpalen.js'
import {
  geldigeIdentiteit, toegestaneWijziging, normaliseerTekst, datumVoluit, besluitTekst, geldendeVersie, eerdereVersies, komendeVersie,
  versieStand, identiteitFouten, waardenNu, waardenPerStuk, waardenArchief, onderdeelFouten, setNaarStuks, zelfdeNaam, zetSetOm, schrijfWaardeVolgorde, archiveerWaarde, laadIdentiteit, bewaarIdentiteit, verwijderIdentiteit, naVerwijderen,
} from '../src/identiteit.js'
import { perDomein, domeinFout, telBijDomein } from '../src/domeingroepen.js'
import {
  DOCUMENT_SOORTEN, geldigDocument, geldigeLink, documentVelden, documentFouten, documentenPerDomein, zoekDocumenten,
  laadDocumenten, bewaarDocument, verwijderDocument,
} from '../src/documenten.js'
import {
  KADER_SOORTEN, geldigKader, geldigeKaderversie, toegestaneVersiewijziging, kaderVelden, versieVelden, kaderFouten, versieFouten,
  herzienVoorbij as kaderHerzienVoorbij, geldendeKaderversie, conceptKaderversie, laatsteKaderversie,
  kadersPerDomein, kaderKanWeg, laadKaders, bewaarKader, bewaarVersie, laatVersieVervallen, verwijderVersie, verwijderKader,
} from '../src/kaders.js'
import {
  ACTIVITEIT_SOORTEN, ACTIVITEIT_SOORT_LABEL, activiteitSoortLabel, activiteitVelden, geldigeActiviteit, activiteitDatumFout,
  datumTekst, sorteerActiviteiten, activiteitBezet, laadActiviteiten, laadActiviteitenVanVermogen, telActiviteitenVanCommissie,
  voegActiviteitToe, bewerkActiviteit, verwijderActiviteit,
  uitvoeringVelden, geldigeUitvoering, uitvoeringDatumFout, vandaagTekst, uitvoeringStand, sorteerUitvoeringen, uitvoeringenPerActiviteit,
  eerstvolgendeUitvoering, uitvoeringBezet, laadUitvoeringen, laadUitvoeringenVanActiviteit, telUitvoeringenVanActiviteit,
  uitvoeringRegelFouten, uitvoeringWijzigingen, controleerUitvoeringEindstand, uitvoeringWijzigingTekst, bewaarActiviteit,
  uitvoeringNaam,
} from '../src/activiteiten.js'
import {
  PERIODES, VAKANTIES, seizoenOp, aantalIngevuld, peildagen, peildagenVan, peildagNaam, leegSeizoen, telSeizoenGebruik, verwijderSeizoen, seizoenFouten, geldigeKoppeling, deelVan, hoeWaarde, vanHoe, hoeOpties, koppelingTekst,
  seizoenenBereik, seizoenVanUitvoering, buitenSeizoenFout, wekenBinnenSeizoen, datumsUitKoppeling, binnenPeriode, ankerDatums, seizoenTijdvak, seizoenInPlan, overlapFout, seizoenGaten, seizoenGevolgen, valtBuitenSeizoen, laadSeizoenen, bewaarSeizoen,
} from '../src/seizoenen.js'
import { seizoen as planSeizoen, seizoenMaanden } from '../src/planner.js'
import {
  SOORTLIJSTEN, STANDAARD_ACTIVITEITSOORTEN, STANDAARD_DOCUMENTSOORTEN, geldigeSoortlijst, optiesVan, soortlijstVelden, nieuweSleutel,
  soorten, zetSoorten, kentSoort, laadSoortlijst, telSoortGebruik, bewaarSoortlijst,
} from '../src/soortlijsten.js'
import {
  LAGEN, geldigKoersonderdeel, koersVelden, koersBoom, geldigeVisieversie, visieNaarBlokken, omTeZetten, ambitieversies,
  onderdelenPlat, metOnderdeel, zonderOnderdeel, schuifOnderdeel, zetVisieOm, laadKoers, laadVisie,
} from '../src/koers.js'
import { planOmzetting, BLOKKEREND } from '../scripts/lib/uitvoeringen-omzetten.mjs'
import { planRollen, voerRollenUit } from '../scripts/lib/rollen-omzetten.mjs'
import { planOpruimen } from '../scripts/lib/omschrijvingen-opruimen.mjs'

const CLUB = 'club1'
// De bronlijst (CK-020-bron-vermogensoverzicht.md) bevat 58 namen (13 + 45), bevestigd tegen het HCA-overzicht v1.4.
// Zie het bouwverslag: het script importeert precies de namen uit de bron.
const BRON_AANTAL = 58
let env
let db
let buiten

const pad = (...delen) => ['clubs', CLUB, ...delen]
const admin = async fn => {
  let uitkomst
  await env.withSecurityRulesDisabled(async ctx => { uitkomst = await fn(ctx.firestore()) })
  return uitkomst
}
const lees = async (...delen) => admin(async a => {
  const s = await getDoc(doc(a, ...pad(...delen)))
  return s.exists() ? s.data() : null
})
const aantal = async naam => admin(async a => (await getDocs(collection(a, ...pad(naam)))).size)
const fout = async belofte => {
  try { await belofte } catch (e) { return e }
  assert.fail('verwacht een fout')
}

// Domeinen zoals in de testclub: zonder tellerveld (= 0)
const DOMEINEN = {
  speelt: { type: 'pijler', naam: '#HCASpeelt', volgorde: 6 },
  leden: { type: 'domein', naam: 'Leden', volgorde: 2 },
  vrijw: { type: 'domein', naam: 'Vrijwilligers', volgorde: 3 },
  fin: { type: 'domein', naam: 'Financiën', volgorde: 9 },
  proj: { type: 'overkoepelend', naam: 'Projecten', volgorde: 14 },
}

before(async () => {
  setLogLevel('silent')
  env = await initializeTestEnvironment({
    projectId: process.env.TEST_PROJECT || 'demo-clubkompas',   // eigen project per deel: dan kunnen delen tegelijk draaien
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8') },
  })
})

after(async () => { await env?.cleanup() })

beforeEach(async () => {
  await env.clearFirestore()
  await admin(async a => {
    await setDoc(doc(a, 'gebruikers', 'jan'), { clubId: CLUB })
    await setDoc(doc(a, 'clubs', CLUB), { naam: 'Testclub' })
    await setDoc(doc(a, ...pad('leden', 'jan')), { rol: 'beheerder' })
    for (const [id, d] of Object.entries(DOMEINEN)) await setDoc(doc(a, ...pad('structuurelementen', id)), d)
    await setDoc(doc(a, ...pad('bestuursfuncties', 'vz')), { naam: 'Voorzitter', volgorde: 1 })
  })
  db = env.authenticatedContext('jan').firestore()
  buiten = env.authenticatedContext('piet').firestore()
})

// Schrijft een vermogen buiten het app-protocol om (zoals via devtools), met instelbare onderdelen
function rauwToevoegen(fs, {
  id = 'v1', naam = 'Teamindeling', domeinId = 'speelt', volgorde = 1, extra = {},
  sleutel = naam.toLowerCase(), metNaam = true, naamVoor = id,
} = {}) {
  const b = writeBatch(fs)
  b.set(doc(fs, ...pad('vermogens', id)), { naam, domeinId, volgorde, ...extra })
  if (metNaam) b.set(doc(fs, ...pad('vermogensnamen', sleutel)), { vermogenId: naamVoor })
  return b.commit()
}

describe('naamregels in de app', () => {
  test('normaliseren: NFC, trim en enkele spaties', () => {
    assert.equal(normaliseerVermogensnaam('  Lief   &  Leed '), 'Lief & Leed')
    assert.equal(normaliseerVermogensnaam('Café'), 'Café')
  })
  test('veldfouten volgens het ontwerp', () => {
    assert.equal(vermogensnaamFout(''), 'Vul een naam in.')
    assert.equal(vermogensnaamFout('A'), 'Een naam heeft minimaal 2 tekens.')
    assert.match(vermogensnaamFout('x'.repeat(104)), /maximaal 100 tekens\. Nu zijn het er 104\./)
    assert.equal(vermogensnaamFout('-Catering'), 'Begin de naam met een letter of cijfer.')
    assert.match(vermogensnaamFout('a/b'), /^Het teken \/ kan niet in een naam\. Gebruik letters/)
    assert.match(vermogensnaamFout('a/b_c#d@e'), /^De tekens \/, _ en # kunnen niet in een naam\./)
    assert.match(vermogensnaamFout('Feest 🎉'), /^Er staat een teken in de naam dat niet kan, bijvoorbeeld een emoji\./)
    assert.match(vermogensnaamFout('İstanbul'), /^Het teken İ kan niet/)
    assert.match(vermogensnaamFout('<b>'), /^De tekens < en > kunnen niet/)
    assert.equal(vermogensnaamFout('xy'), '')
    assert.equal(vermogensnaamFout('x'.repeat(100)), '')
    for (const n of ['Lief & Leed', 'Bar- en keukenbeheer', 'G-hockey', 'Ver(nieuw)bouw', 'Hoofdsponsoring 27+', 'Ærø, Ñandú en ß']) {
      assert.equal(vermogensnaamFout(n), '', n)
    }
  })
  test('alle HCA-namen uit de bron voldoen', () => {
    const namen = HCA_VERMOGENS.flatMap(([, l]) => l)
    assert.equal(namen.length, BRON_AANTAL)
    assert.equal(HCA_VERMOGENS.length, 13)
    for (const n of namen) assert.equal(vermogensnaamFout(n), '', n)
    assert.ok(namen.includes('Parkonderhoud') && namen.includes('Parkbeveiliging'))
    assert.ok(!namen.includes('Onderhoud') && !namen.includes('Beveiliging'))
  })
})

describe('app-protocol: voegVermogenToe (inrichtscript)', () => {
  test('toevoegen: vermogen en naamdocument, geen teller op het domein (CK-185)', async () => {
    const { id, volgorde } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    assert.equal(volgorde, 1)
    assert.deepEqual(await lees('vermogens', id), { naam: 'Teamindeling', domeinId: 'speelt', volgorde: 1 })
    assert.deepEqual(await lees('vermogensnamen', 'teamindeling'), { vermogenId: id })
    assert.deepEqual(await lees('structuurelementen', 'speelt'), DOMEINEN.speelt)
    const tweede = await voegVermogenToe(db, CLUB, { naam: 'Coachaanstelling', domeinId: 'speelt' })
    assert.equal(tweede.volgorde, 2)
  })

  test('namen met accenten (Latin-1) en hoofdletters: regex en lower() in de regels', async () => {
    for (const naam of ['Lijncoördinatie', 'ÉÉN ÇA ÑÜ', 'Ærø Øst', 'ÀÖØöøÿ', 'Straße', 'Lief & Leed', "Bar- en keuken (oud), 2+'s."]) {
      await assertSucceeds(voegVermogenToe(db, CLUB, { naam, domeinId: 'fin' }))
      assert.ok(await lees('vermogensnamen', naamSleutel(naam)), naam)
    }
    const e = await fout(voegVermogenToe(db, CLUB, { naam: 'één ça ñü', domeinId: 'leden' }))
    assert.equal(e.code, 'dubbel-vermogen')
  })

  test('hoofdletter met accent: zelfde sleutel als in de app, hernoemen alleen hoofdletters', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Éénheid', domeinId: 'leden' })
    assert.deepEqual(await lees('vermogensnamen', 'éénheid'), { vermogenId: id })
    await assertSucceeds(updateDoc(doc(db, ...pad('vermogens', id)), { naam: 'ÉÉNHEID' }))
    assert.deepEqual(await lees('vermogensnamen', 'éénheid'), { vermogenId: id })
    await assertFails(rauwToevoegen(db, { id: 'v9', naam: 'ÉénHeid', domeinId: 'fin', sleutel: 'Éénheid' }))
    await assertFails(rauwToevoegen(db, { id: 'v9', naam: 'Öland', domeinId: 'fin', sleutel: 'Öland' }))
    await assertSucceeds(rauwToevoegen(db, { id: 'v9', naam: 'Öland', domeinId: 'fin', sleutel: 'öland' }))
  })

  test('alle HCA-namen worden door de regels geaccepteerd', async () => {
    for (const [, lijst] of HCA_VERMOGENS) {
      for (const naam of lijst) await voegVermogenToe(db, CLUB, { naam, domeinId: 'leden' })
    }
    assert.equal(await aantal('vermogens'), BRON_AANTAL)
    assert.equal(await aantal('vermogensnamen'), BRON_AANTAL)
  })

  test('dubbele naam (andere hoofdletters, extra spaties, ander domein) geweigerd met het domein', async () => {
    await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    const e = await fout(voegVermogenToe(db, CLUB, { naam: normaliseerVermogensnaam('  teamINDELING '), domeinId: 'leden' }))
    assert.equal(e.code, 'dubbel-vermogen')
    assert.equal(e.domeinNaam, '#HCASpeelt')
    assert.equal(e.zelfdeDomein, false)
    const z = await fout(voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' }))
    assert.equal(z.zelfdeDomein, true)
    assert.equal(await aantal('vermogens'), 1)
  })

  test('los naamdocument zonder vermogen geeft naam-bezet', async () => {
    await admin(a => setDoc(doc(a, ...pad('vermogensnamen', 'kascontrole')), { vermogenId: 'weg' }))
    const e = await fout(voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' }))
    assert.equal(e.code, 'naam-bezet')
  })

  test('domein verdwenen of overkoepelend: eigen foutcode, niets geschreven', async () => {
    assert.equal((await fout(voegVermogenToe(db, CLUB, { naam: 'Nieuw', domeinId: 'bestaatniet' }))).code, 'domein-weg')
    assert.equal((await fout(voegVermogenToe(db, CLUB, { naam: 'Nieuw', domeinId: 'proj' }))).code, 'domein-overkoepelend')
    assert.equal(await aantal('vermogens'), 0)
  })

  test('↑/↓: alleen volgorde in één batch, ook voor alle HCA-vermogens tegelijk', async () => {
    for (const [, lijst] of HCA_VERMOGENS) for (const naam of lijst) await voegVermogenToe(db, CLUB, { naam, domeinId: 'leden' })
    const lijst = (await laadVermogens(db, CLUB)).sort((x, y) => x.volgorde - y.volgorde).reverse()
    const b = writeBatch(db)
    lijst.forEach((v, k) => b.update(doc(db, ...pad('vermogens', v.id)), { volgorde: k + 1 }))
    await assertSucceeds(b.commit())
  })

  test('twee tabbladen tegelijk dezelfde naam: één wint', async () => {
    const db2 = env.authenticatedContext('jan').firestore()
    const uitkomst = await Promise.allSettled([
      voegVermogenToe(db, CLUB, { naam: 'Ledenwerving', domeinId: 'leden' }),
      voegVermogenToe(db2, CLUB, { naam: 'Ledenwerving', domeinId: 'vrijw' }),
    ])
    assert.equal(uitkomst.filter(u => u.status === 'fulfilled').length, 1)
    const mis = uitkomst.find(u => u.status === 'rejected').reason
    assert.ok(['dubbel-vermogen', 'aborted', 'permission-denied'].includes(mis.code), mis.code)
    assert.equal(await aantal('vermogens'), 1)
    assert.equal(await aantal('vermogensnamen'), 1)
  })
})

describe('regels weigeren buiten het protocol om', () => {
  test('vermogen zonder naamdocument (addDoc)', async () => {
    await assertFails(addDoc(collection(db, ...pad('vermogens')), { naam: 'Teamindeling', domeinId: 'speelt', volgorde: 1 }))
    await assertFails(rauwToevoegen(db, { metNaam: false }))
  })
  test('naamdocument dat naar een ander vermogen wijst', async () => {
    await assertFails(rauwToevoegen(db, { naamVoor: 'ander' }))
  })
  test('naamdocument met een andere sleutel dan de naam', async () => {
    await assertFails(rauwToevoegen(db, { sleutel: 'iets-anders' }))
  })
  test('bij een overkoepelend of niet-bestaand domein', async () => {
    await assertFails(rauwToevoegen(db, { domeinId: 'proj' }))
    await assertFails(rauwToevoegen(db, { domeinId: 'bestaatniet' }))
  })
  test('extra velden of geen geldige volgorde', async () => {
    await assertFails(rauwToevoegen(db, { extra: { status: 'x' } }))
    await assertFails(rauwToevoegen(db, { volgorde: 1.5 }))
    await assertFails(rauwToevoegen(db, { volgorde: 0 }))
    await assertFails(rauwToevoegen(db, { volgorde: '1' }))
  })
  test('het protocol zelf is geldig (controle op rauwToevoegen), zonder tellerveld op het domein', async () => {
    await assertSucceeds(rauwToevoegen(db))
  })
  test('meerdere vermogens in één batch mogen sinds CK-185', async () => {
    const b = writeBatch(db)
    for (const [k, naam] of ['Eerste', 'Tweede', 'Derde'].entries()) {
      b.set(doc(db, ...pad('vermogens', `a${k}`)), { naam, domeinId: 'speelt', volgorde: k + 1 })
      b.set(doc(db, ...pad('vermogensnamen', naam.toLowerCase())), { vermogenId: `a${k}` })
    }
    await assertSucceeds(b.commit())
  })
  test('ongeldige namen, ook met correct protocol', async () => {
    const namen = ['A', 'x'.repeat(101), 'a_b', 'Feest 🎉', 'İstanbul', '<b>', ' Voorspatie', 'Achterspatie ', 'Dubbel  spatie', '-Catering', 'a:b', 'Tab\tje', 'µ-meting', 'a×b', 'Œuvre']
    for (const [k, naam] of namen.entries()) await assertFails(rauwToevoegen(db, { id: `o${k}`, naam }))
  })
  test('lengtegrenzen 2 en 100 tekens toegestaan', async () => {
    await assertSucceeds(rauwToevoegen(db, { id: 'kort', naam: 'Ab' }))
    await assertSucceeds(rauwToevoegen(db, { id: 'lang', naam: 'L'.repeat(100) }))
  })
  test('tweede vermogen met een bestaande sleutel', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    await assertFails(rauwToevoegen(db, { id: 'v2', naam: 'TeamIndeling', domeinId: 'leden' }))
    await assertFails(rauwToevoegen(db, { id: 'v2', naam: 'TeamIndeling', domeinId: 'leden', metNaam: false }))
    assert.deepEqual(await lees('vermogensnamen', 'teamindeling'), { vermogenId: id })
  })
  test('naamdocument wijzigen of te vroeg verwijderen', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    const ref = doc(db, ...pad('vermogensnamen', 'teamindeling'))
    await assertFails(updateDoc(ref, { vermogenId: 'ander' }))
    await assertFails(setDoc(ref, { vermogenId: id }))
    await assertFails(deleteDoc(ref))
    await assertFails(setDoc(doc(db, ...pad('vermogensnamen', 'kascontrole')), { vermogenId: id }))
  })
  test('hernoemen zonder het oude naamdocument op te ruimen', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    const b = writeBatch(db)
    b.update(doc(db, ...pad('vermogens', id)), { naam: 'Teamsamenstelling' })
    b.set(doc(db, ...pad('vermogensnamen', 'teamsamenstelling')), { vermogenId: id })
    await assertFails(b.commit())
  })
  test('vermogen verwijderen met het naamdocument nog staand: geweigerd; samen weg: toegestaan', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' })
    await assertFails(deleteDoc(doc(db, ...pad('vermogens', id))))
    const b = writeBatch(db)
    b.delete(doc(db, ...pad('vermogens', id)))
    b.delete(doc(db, ...pad('vermogensnamen', 'kascontrole')))
    await assertSucceeds(b.commit())
  })
  test('verplaatsen: naar een pijler of ondersteunend domein wel, naar overkoepelend of niet-bestaand niet', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Ledenwerving', domeinId: 'leden' })
    await assertFails(updateDoc(doc(db, ...pad('vermogens', id)), { domeinId: 'proj' }))
    await assertFails(updateDoc(doc(db, ...pad('vermogens', id)), { domeinId: 'bestaatniet' }))
    await assertSucceeds(updateDoc(doc(db, ...pad('vermogens', id)), { domeinId: 'vrijw', volgorde: 1 }))
  })
  test('niet-lid kan niets lezen of schrijven', async () => {
    await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    await assertFails(getDocs(collection(buiten, ...pad('vermogens'))))
    await assertFails(getDoc(doc(buiten, ...pad('vermogensnamen', 'teamindeling'))))
    await assertFails(voegVermogenToe(buiten, CLUB, { naam: 'Iets', domeinId: 'leden' }))
  })
})

describe('CK-185 domeinen zonder teller', () => {
  test('een domein met vermogens weghalen of overkoepelend maken: de regels staan het toe, de app controleert vers', async () => {
    await voegVermogenToe(db, CLUB, { naam: 'Ledenwerving', domeinId: 'leden' })
    await assertSucceeds(updateDoc(doc(db, ...pad('structuurelementen', 'leden')), { type: 'pijler' }))
    await assertSucceeds(updateDoc(doc(db, ...pad('structuurelementen', 'leden')), { type: 'overkoepelend' }))
    await assertSucceeds(deleteDoc(doc(db, ...pad('structuurelementen', 'leden'))))
  })
  test('oude tellervelden op een bestaand domein: bewerken, bijwerken (oude app) en weghalen mag', async () => {
    await admin(a => updateDoc(doc(a, ...pad('structuurelementen', 'leden')), { aantalVermogens: 3, laatsteVermogenId: 'x' }))
    const ref = doc(db, ...pad('structuurelementen', 'leden'))
    await assertSucceeds(updateDoc(ref, { naam: 'Leden & co' }))
    await assertSucceeds(updateDoc(ref, { aantalVermogens: 4, laatsteVermogenId: 'y' }))
    await assertSucceeds(updateDoc(ref, { aantalVermogens: deleteField(), laatsteVermogenId: deleteField() }))
    const d = await lees('structuurelementen', 'leden')
    assert.ok(!('aantalVermogens' in d) && !('laatsteVermogenId' in d))
  })
  test('oude tellervelden met een ongeldige waarde: geweigerd', async () => {
    const ref = doc(db, ...pad('structuurelementen', 'leden'))
    await assertFails(updateDoc(ref, { aantalVermogens: -1 }))
    await assertFails(updateDoc(ref, { aantalVermogens: 1.5 }))
    await assertFails(updateDoc(ref, { aantalVermogens: '1' }))
    await assertSucceeds(updateDoc(ref, { laatsteVermogenId: 'x'.repeat(100) }))
    await assertFails(updateDoc(ref, { laatsteVermogenId: 'x'.repeat(101) }))
    await assertFails(updateDoc(ref, { laatsteVermogenId: 42 }))
  })
  test('een nieuw domein krijgt geen tellervelden meer', async () => {
    await assertSucceeds(addDoc(collection(db, ...pad('structuurelementen')), { type: 'domein', naam: 'Nieuw', volgorde: 20 }))
    await assertFails(addDoc(collection(db, ...pad('structuurelementen')), { type: 'domein', naam: 'Nieuw2', aantalVermogens: 0 }))
    await assertFails(addDoc(collection(db, ...pad('structuurelementen')), { type: 'domein', naam: 'Nieuw3', laatsteVermogenId: 'x' }))
  })
  test('oude app (v0.22): vermogen toevoegen met teller +1 in dezelfde transactie blijft werken', async () => {
    const b = writeBatch(db)
    b.set(doc(db, ...pad('vermogens', 'o1')), { naam: 'Oud', domeinId: 'leden', volgorde: 1 })
    b.set(doc(db, ...pad('vermogensnamen', 'oud')), { vermogenId: 'o1' })
    b.update(doc(db, ...pad('structuurelementen', 'leden')), { aantalVermogens: 1, laatsteVermogenId: 'o1' })
    await assertSucceeds(b.commit())
  })
  test('bestaande bewerkingen: domein toevoegen, bewerken, ↑/↓ en seed met merge', async () => {
    const ref = await addDoc(collection(db, ...pad('structuurelementen')), { type: 'pijler', naam: 'Test', hashtag: '', bestuursfunctieId: 'vz', icoon: '', volgorde: 16 })
    await assertSucceeds(updateDoc(ref, { type: 'domein', naam: 'Test', hashtag: '', bestuursfunctieId: 'vz', icoon: 'leden' }))
    await assertSucceeds(deleteDoc(ref))
    const b = writeBatch(db)
    Object.keys(DOMEINEN).forEach((id, k) => b.update(doc(db, ...pad('structuurelementen', id)), { volgorde: k + 1 }))
    await assertSucceeds(b.commit())
    const s = writeBatch(db)
    s.set(doc(db, ...pad('structuurelementen', 'leden')), { type: 'domein', naam: 'Leden', icoon: 'leden', volgorde: 2, bestuursfunctieId: 'vz' }, { merge: true })
    await assertSucceeds(s.commit())
  })
  test('bestuursfuncties en clubprofiel', async () => {
    const ref = await assertSucceeds(addDoc(collection(db, ...pad('bestuursfuncties')), { naam: 'Secretaris', volgorde: 2 }))
    await assertSucceeds(updateDoc(ref, { naam: 'Secretaris HCA' }))
    await assertSucceeds(deleteDoc(ref))
    await assertSucceeds(setDoc(doc(db, ...pad('instellingen', 'profiel')), { naam: 'Testclub', afkorting: 'TST' }, { merge: true }))
    await assertSucceeds(getDocs(collection(db, ...pad('structuurelementen'))))
  })
})

// ── CK-185: vermogens in het formulier van het domein ──
const vregel = (sleutel, naam, extra = {}) => ({ sleutel, id: '', naam, domeinId: '', ...extra })
const DOMEIN_VELDEN = d => ({ type: d.type, naam: d.naam, hashtag: d.hashtag || '', bestuursfunctieId: d.bestuursfunctieId || '', icoon: d.icoon || '' })

describe('CK-185 pure functies', () => {
  test('vermogenRegelFouten: naamregels en dubbele namen binnen het formulier', () => {
    const f = vermogenRegelFouten([vregel('a', 'Kas'), vregel('b', ''), vregel('c', 'KAS'), vregel('d', 'a/b')])
    assert.deepEqual(f[0], {})
    assert.equal(f[1].naam, 'Vul een naam in.')
    assert.equal(f[2].naam, 'Deze naam staat al op regel 1.')
    assert.match(f[3].naam, /^Het teken \/ kan niet/)
  })
  test('vermogenWijzigingen: nieuw, hernoemd, verplaatst, weg en volgorde', () => {
    const oud = [{ id: 'v1', naam: 'Een' }, { id: 'v2', naam: 'Twee' }, { id: 'v3', naam: 'Drie' }, { id: 'v4', naam: 'Vier' }]
    const w = vermogenWijzigingen(oud, [
      { sleutel: 'v3', id: 'v3', naam: 'Drie', domeinId: '' },
      { sleutel: 'v1', id: 'v1', naam: 'Eén', domeinId: '' },
      { sleutel: 'v2', id: 'v2', naam: 'Twee', domeinId: 'fin' },
      vregel('n1', 'Vijf'),
    ])
    assert.deepEqual(w.nieuw.map(x => x.naam), ['Vijf'])
    assert.deepEqual(w.gewijzigd.map(x => x.id), ['v1', 'v2'])
    assert.equal(w.verplaatst, 1)
    assert.deepEqual(w.weg, ['v4'])
    assert.equal(w.volgordeAnders, true)
    assert.equal(heeftVermogenWijzigingen(vermogenWijzigingen(oud, oud.map(v => ({ sleutel: v.id, id: v.id, naam: v.naam, domeinId: '' })))), false)
  })
  test('vermogenWijzigingTekst', () => {
    assert.equal(vermogenWijzigingTekst({ toegevoegd: 2, verplaatst: 1, verwijderd: 1 }), '2 vermogens toegevoegd, 1 verplaatst, 1 verwijderd')
    assert.equal(vermogenWijzigingTekst({ gewijzigd: 1 }), '1 vermogen gewijzigd')
    assert.equal(vermogenWijzigingTekst({ volgordeAnders: true }), 'volgorde van de vermogens gewijzigd')
    assert.equal(vermogenWijzigingTekst({}), '')
  })
})

describe('CK-185 bewaarDomein en verwijderDomein', () => {
  const openLeden = async () => {
    const vers = await laadVermogensVanDomein(db, CLUB, 'leden')
    return { was: await lees('structuurelementen', 'leden'), oud: vers, regels: vers.map(v => ({ sleutel: v.id, id: v.id, naam: v.naam, domeinId: '' })) }
  }
  const metDrie = async () => {
    for (const naam of ['Ledenwerving', 'Ledenbeheer', 'Ledenbinding']) await voegVermogenToe(db, CLUB, { naam, domeinId: 'leden' })
    return openLeden()
  }

  test('nieuw domein met drie vermogens in één batch', async () => {
    const velden = { type: 'pijler', naam: 'Jeugd', hashtag: '', bestuursfunctieId: 'vz', icoon: '' }
    const uit = await bewaarDomein(db, CLUB, { velden, regels: [vregel('a', 'Jeugdplan'), vregel('b', 'Trainers'), vregel('c', 'Toernooien')] })
    assert.equal(uit.toegevoegd, 3)
    assert.deepEqual(await lees('structuurelementen', uit.id), { ...velden, volgorde: 15 })
    const lijst = await laadVermogensVanDomein(db, CLUB, uit.id)
    assert.deepEqual(lijst.map(v => [v.naam, v.volgorde]), [['Jeugdplan', 1], ['Trainers', 2], ['Toernooien', 3]])
    assert.deepEqual(await lees('vermogensnamen', 'trainers'), { vermogenId: lijst[1].id })
  })

  test('nieuw overkoepelend domein: de regels van het blok tellen niet mee', async () => {
    const uit = await bewaarDomein(db, CLUB, { velden: { type: 'overkoepelend', naam: 'Blok', hashtag: '', bestuursfunctieId: 'vz', icoon: '' }, regels: [vregel('a', 'Iets')] })
    assert.equal(await aantal('vermogens'), 0)
    assert.equal((await lees('structuurelementen', uit.id)).type, 'overkoepelend')
  })

  test('bewerken: toevoegen, hernoemen, ordenen en weghalen in één keer', async () => {
    const { was, oud, regels } = await metDrie()
    const [werving, beheer, binding] = regels
    const uit = await bewaarDomein(db, CLUB, {
      id: 'leden', was, velden: DOMEIN_VELDEN(was), oud,
      regels: [binding, { ...werving, naam: 'Werving van leden' }, vregel('n', 'Ledenadministratie')],
    })
    assert.deepEqual([uit.toegevoegd, uit.gewijzigd, uit.verwijderd, uit.volgordeAnders], [1, 1, 1, true])
    const lijst = await laadVermogensVanDomein(db, CLUB, 'leden')
    assert.deepEqual(lijst.map(v => [v.naam, v.volgorde]), [['Ledenbinding', 1], ['Werving van leden', 2], ['Ledenadministratie', 3]])
    assert.equal(await lees('vermogens', beheer.id), null)
    assert.equal(await lees('vermogensnamen', 'ledenbeheer'), null)
    assert.equal(await lees('vermogensnamen', 'ledenwerving'), null)
    assert.deepEqual(await lees('vermogensnamen', 'werving van leden'), { vermogenId: werving.id })
  })

  test('verplaatsen: zelfde id, onderaan in het andere domein, de activiteit blijft gekoppeld', async () => {
    await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' })
    const { was, oud, regels } = await metDrie()
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), { ...ACTIVITEIT, vermogenIds: [regels[0].id] }))
    const uit = await bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [{ ...regels[0], domeinId: 'fin' }, regels[1], regels[2]] })
    assert.equal(uit.verplaatst, 1)
    assert.deepEqual(await lees('vermogens', regels[0].id), { naam: 'Ledenwerving', domeinId: 'fin', volgorde: 2 })
    assert.deepEqual((await laadVermogensVanDomein(db, CLUB, 'leden')).map(v => v.volgorde), [1, 2])
    assert.deepEqual((await lees('activiteiten', 'a1')).vermogenIds, [regels[0].id])
  })

  test('verplaatsen naar een overkoepelend of verdwenen domein: niets opgeslagen', async () => {
    const { was, oud, regels } = await metDrie()
    const e = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [{ ...regels[0], domeinId: 'proj' }, regels[1], vregel('n', 'Nieuw')] }))
    assert.equal(e.code, 'domein-overkoepelend')
    assert.deepEqual(e.sleutels, [regels[0].sleutel])
    const w = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [{ ...regels[0], domeinId: 'weg' }] }))
    assert.equal(w.code, 'domein-weg')
    assert.equal(await aantal('vermogens'), 3)
  })

  test('een vermogen met activiteiten weghalen: geblokkeerd, niets opgeslagen', async () => {
    const { was, oud, regels } = await metDrie()
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), { ...ACTIVITEIT, vermogenIds: [regels[1].id] }))
    const e = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: { ...DOMEIN_VELDEN(was), naam: 'Leden 2' }, oud, regels: [regels[0]] }))
    assert.equal(e.code, 'vermogen-heeft-activiteiten')
    assert.deepEqual(e.vermogens, [{ id: regels[1].id, naam: 'Ledenbeheer', aantal: 1 }])
    assert.equal(await aantal('vermogens'), 3)
    assert.equal((await lees('structuurelementen', 'leden')).naam, 'Leden')
  })

  test('namen: dubbel bij een ander domein, en een naam die pas in deze batch vrijkomt', async () => {
    await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' })
    const { was, oud, regels } = await metDrie()
    const d = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [...regels, vregel('n', 'KASCONTROLE')] }))
    assert.equal(d.code, 'dubbel-vermogen')
    assert.equal(d.domeinNaam, 'Financiën')
    assert.deepEqual(d.sleutels, ['n'])
    const v = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [{ ...regels[0], naam: 'Anders' }, regels[1], regels[2], vregel('n', 'Ledenwerving')] }))
    assert.equal(v.code, 'naam-nog-bezet')
    const b = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [regels[0], regels[2], vregel('n', 'Ledenbeheer')] }))
    assert.equal(b.code, 'naam-nog-bezet')
    assert.equal(await aantal('vermogens'), 4)
  })

  test('intussen door een ander weggehaald of toegevoegd', async () => {
    const { was, oud, regels } = await metDrie()
    await admin(async a => {
      await deleteDoc(doc(a, ...pad('vermogens', regels[0].id)))
      await deleteDoc(doc(a, ...pad('vermogensnamen', 'ledenwerving')))
    })
    const e = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [{ ...regels[0], naam: 'Werving' }, regels[1], regels[2]] }))
    assert.equal(e.code, 'vermogen-intussen-weg')
    assert.deepEqual(e.sleutels, [regels[0].sleutel])
    await voegVermogenToe(db, CLUB, { naam: 'Van een ander', domeinId: 'leden' })
    await bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud, regels: [regels[2], regels[1]] })
    assert.deepEqual((await laadVermogensVanDomein(db, CLUB, 'leden')).map(v => [v.naam, v.volgorde]),
      [['Ledenbinding', 1], ['Ledenbeheer', 2], ['Van een ander', 3]])
  })

  test('oude tellervelden en een oude omschrijving gaan weg bij opslaan; ongewijzigde velden worden niet geschreven', async () => {
    await admin(a => updateDoc(doc(a, ...pad('structuurelementen', 'leden')), { aantalVermogens: 2, laatsteVermogenId: 'x', omschrijving: 'oud' }))
    const was = await lees('structuurelementen', 'leden')
    await bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud: [], regels: [] })
    assert.deepEqual(await lees('structuurelementen', 'leden'), DOMEINEN.leden)
  })

  test('naar overkoepelend: met vermogens geblokkeerd (vers geteld), zonder toegestaan', async () => {
    const { was, oud, regels } = await metDrie()
    const e = await fout(bewaarDomein(db, CLUB, { id: 'leden', was, velden: { ...DOMEIN_VELDEN(was), type: 'overkoepelend' }, oud, regels }))
    assert.deepEqual([e.code, e.aantal], ['domein-heeft-vermogens', 3])
    await bewaarDomein(db, CLUB, { id: 'vrijw', was: DOMEINEN.vrijw, velden: { ...DOMEIN_VELDEN(DOMEINEN.vrijw), type: 'overkoepelend' }, oud: [], regels: [] })
    assert.equal((await lees('structuurelementen', 'vrijw')).type, 'overkoepelend')
  })

  test('vermogens niet geladen (oud = null): alleen het domein; verdwenen domein: not-found', async () => {
    const { was } = await metDrie()
    await bewaarDomein(db, CLUB, { id: 'leden', was, velden: { ...DOMEIN_VELDEN(was), naam: 'Leden 2' }, oud: null, regels: [] })
    assert.equal(await aantal('vermogens'), 3)
    assert.equal((await lees('structuurelementen', 'leden')).naam, 'Leden 2')
    const e = await fout(bewaarDomein(db, CLUB, { id: 'bestaatniet', was: {}, velden: DOMEIN_VELDEN(DOMEINEN.fin), oud: [], regels: [] }))
    assert.equal(e.code, 'not-found')
  })

  test('30 nieuwe vermogens in één batch blijven binnen de limieten', async () => {
    const was = await lees('structuurelementen', 'leden')
    const regels = Array.from({ length: 30 }, (_, k) => vregel(`n${k}`, `Vermogen ${k + 1}`))
    const uit = await bewaarDomein(db, CLUB, { id: 'leden', was, velden: DOMEIN_VELDEN(was), oud: [], regels })
    assert.equal(uit.toegevoegd, 30)
    assert.equal(await aantal('vermogensnamen'), 30)
  })

  test('verwijderDomein: domein, vermogens en naamdocumenten samen weg', async () => {
    await metDrie()
    await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' })
    assert.equal((await bekijkDomeinVoorVerwijderen(db, CLUB, 'leden')).vermogens.length, 3)
    const { aantal: n, nacontrole } = await verwijderDomein(db, CLUB, 'leden')
    assert.equal(n, 3)
    assert.equal(await nacontrole, true)
    assert.equal(await lees('structuurelementen', 'leden'), null)
    assert.equal(await aantal('vermogens'), 1)
    assert.equal(await aantal('vermogensnamen'), 1)
    assert.equal((await fout(verwijderDomein(db, CLUB, 'leden'))).code, 'not-found')
  })

  test('verwijderDomein met een vermogen dat activiteiten heeft: geblokkeerd, niets weg', async () => {
    const { regels } = await metDrie()
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), { ...ACTIVITEIT, vermogenIds: [regels[2].id] }))
    const { metActiviteiten } = await bekijkDomeinVoorVerwijderen(db, CLUB, 'leden')
    assert.deepEqual(metActiviteiten.map(x => x.naam), ['Ledenbinding'])
    assert.equal((await fout(verwijderDomein(db, CLUB, 'leden'))).code, 'vermogen-heeft-activiteiten')
    assert.equal(await aantal('vermogens'), 3)
    assert.ok(await lees('structuurelementen', 'leden'))
  })

  test('na het verwijderen weigeren de regels een nieuw vermogen bij dat domein', async () => {
    await verwijderDomein(db, CLUB, 'leden')
    await assertFails(rauwToevoegen(db, { id: 'z1', naam: 'Te laat', domeinId: 'leden' }))
  })
})

describe('scripts: importplan en controle', () => {
  const leesAlles = async () => admin(async a => {
    const l = async naam => (await getDocs(collection(a, ...pad(naam)))).docs.map(d => ({ id: d.id, ...d.data() }))
    return { domeinen: await l('structuurelementen'), vermogens: await l('vermogens'), namen: await l('vermogensnamen') }
  })

  async function hcaDomeinen() {
    await env.clearFirestore()
    await admin(async a => {
      await setDoc(doc(a, ...pad('leden', 'jan')), { rol: 'beheerder' })
      for (const [k, [label]] of HCA_VERMOGENS.entries()) {
        await setDoc(doc(a, ...pad('structuurelementen', `d${k}`)), { type: k < 3 ? 'pijler' : 'domein', naam: label, volgorde: k + 1 })
      }
      await setDoc(doc(a, ...pad('structuurelementen', 'proj')), { type: 'overkoepelend', naam: 'Projecten', volgorde: 14 })
    })
  }

  test('import: alle bronnamen nieuw over 13 domeinen, tweede keer 0, controle klopt', async () => {
    await hcaDomeinen()
    const eerste = maakImportplan(await leesAlles())
    assert.deepEqual(eerste.fouten, [])
    assert.equal(eerste.plan.length, BRON_AANTAL)
    assert.equal(new Set(eerste.plan.map(p => p.domeinId)).size, 13)
    for (const p of eerste.plan) await voegVermogenToe(db, CLUB, { naam: p.naam, domeinId: p.domeinId })
    const tweede = maakImportplan(await leesAlles())
    assert.equal(tweede.plan.length, 0)
    assert.equal(tweede.overgeslagen.length, BRON_AANTAL)
    const c = controleerVermogens(await leesAlles())
    assert.deepEqual(c, { afwijkingen: [], herstel: [] })
  })

  test('import vindt een pijler op hashtag en stopt bij een ontbrekend of overkoepelend domein', async () => {
    await hcaDomeinen()
    await admin(a => updateDoc(doc(a, ...pad('structuurelementen', 'd0')), { naam: 'Hockey', hashtag: '#hcaspeelt' }))
    assert.deepEqual(maakImportplan(await leesAlles()).fouten, [])
    await admin(a => updateDoc(doc(a, ...pad('structuurelementen', 'd3')), { type: 'overkoepelend' }))
    await admin(a => deleteDoc(doc(a, ...pad('structuurelementen', 'd4'))))
    const { fouten } = maakImportplan(await leesAlles())
    assert.equal(fouten.length, 2)
  })

  test('import laat een vermogen in een ander domein en een los naamdocument ongemoeid', async () => {
    await hcaDomeinen()
    await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'd3' })
    await admin(a => setDoc(doc(a, ...pad('vermogensnamen', 'begroting')), { vermogenId: 'weg' }))
    const { plan, letOp } = maakImportplan(await leesAlles())
    assert.equal(plan.length, BRON_AANTAL - 2)
    assert.equal(letOp.length, 2)
  })

  test('controle meldt consoleschade precies en herstelt naamdocumenten binnen de regels', async () => {
    const a = await voegVermogenToe(db, CLUB, { naam: 'Ledenwerving', domeinId: 'leden' })
    const b = await voegVermogenToe(db, CLUB, { naam: 'Ledenbeheer', domeinId: 'leden' })
    await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' })
    await admin(async x => {
      await deleteDoc(doc(x, ...pad('vermogens', a.id)))
      await deleteDoc(doc(x, ...pad('vermogensnamen', 'ledenbeheer')))
      await deleteDoc(doc(x, ...pad('structuurelementen', 'fin')))
    })
    const { afwijkingen, herstel } = controleerVermogens(await leesAlles())
    assert.ok(!afwijkingen.some(t => t.includes('aantalVermogens')), afwijkingen.join('\n'))
    assert.ok(afwijkingen.some(t => t.includes('domein dat niet bestaat')), afwijkingen.join('\n'))
    assert.deepEqual(herstel.map(h => [h.soort, h.sleutel]).sort(), [['naam-maken', 'ledenbeheer'], ['naam-weg', 'ledenwerving']])
    for (const h of herstel.sort((x, y) => (x.soort === 'naam-weg' ? -1 : 1))) {
      const ref = doc(db, ...pad('vermogensnamen', h.sleutel))
      await assertSucceeds(h.soort === 'naam-weg' ? deleteDoc(ref) : setDoc(ref, { vermogenId: h.vermogenId }))
    }
    assert.deepEqual(await lees('vermogensnamen', 'ledenbeheer'), { vermogenId: b.id })
    assert.deepEqual(controleerVermogens(await leesAlles()).herstel, [])
  })
})

// Aanvullende regeltests (tester, fase 5a): rechtstreekse updates buiten het app-protocol om
describe('aanvullend: rechtstreekse updates en regressie (tester)', () => {
  const vRef = id => doc(db, ...pad('vermogens', id))
  const dRef = id => doc(db, ...pad('structuurelementen', id))
  const nRef = sleutel => doc(db, ...pad('vermogensnamen', sleutel))

  test('hernoemen rechtstreeks volgens het protocol slaagt; alleen hoofdletters ook zonder naamdocument', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    await assertSucceeds(updateDoc(vRef(id), { naam: 'TEAMINDELING' }))
    const b = writeBatch(db)
    b.update(vRef(id), { naam: 'Teamsamenstelling' })
    b.delete(nRef('teamindeling'))
    b.set(nRef('teamsamenstelling'), { vermogenId: id })
    await assertSucceeds(b.commit())
  })

  test('hernoemen naar een naam van een ander vermogen of zonder naamdocument: geweigerd', async () => {
    const a = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    await voegVermogenToe(db, CLUB, { naam: 'Kascontrole', domeinId: 'fin' })
    await assertFails(updateDoc(vRef(a.id), { naam: 'Kascontrole' }))
    const b = writeBatch(db)
    b.update(vRef(a.id), { naam: 'kascontrole' })
    b.delete(nRef('teamindeling'))
    b.set(nRef('kascontrole'), { vermogenId: a.id })
    await assertFails(b.commit())
    assert.equal((await lees('vermogens', a.id)).naam, 'Teamindeling')
  })

  test('update met extra veld, ongeldige naam of ongeldige volgorde: geweigerd; alleen volgorde mag', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    await assertFails(updateDoc(vRef(id), { status: 'x' }))
    await assertFails(updateDoc(vRef(id), { naam: 'Teamindeling ' }))
    await assertFails(updateDoc(vRef(id), { naam: '<b>' }))
    await assertFails(updateDoc(vRef(id), { volgorde: 0 }))
    await assertFails(updateDoc(vRef(id), { volgorde: 2.5 }))
    await assertSucceeds(updateDoc(vRef(id), { volgorde: 7 }))
  })

  test('verplaatsen rechtstreeks naar overkoepelend of niet-bestaand domein: geweigerd', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Ledenwerving', domeinId: 'leden' })
    await assertFails(updateDoc(vRef(id), { domeinId: 'proj', volgorde: 1 }))
    await assertFails(updateDoc(vRef(id), { domeinId: 'bestaatniet', volgorde: 1 }))
    assert.equal((await lees('vermogens', id)).domeinId, 'leden')
  })

  test('twee vermogens tegelijk verplaatsen en hernoemen in één batch slaagt (CK-185)', async () => {
    const a = await voegVermogenToe(db, CLUB, { naam: 'Een', domeinId: 'leden' })
    const c = await voegVermogenToe(db, CLUB, { naam: 'Twee', domeinId: 'leden' })
    const b = writeBatch(db)
    b.update(vRef(a.id), { naam: 'Eén', domeinId: 'fin', volgorde: 1 })
    b.delete(nRef('een'))
    b.set(nRef('eén'), { vermogenId: a.id })
    b.update(vRef(c.id), { domeinId: 'fin', volgorde: 2 })
    await assertSucceeds(b.commit())
  })

  test('domein zonder tellerveld: bewerken en verwijderen zoals voorheen; ongeldig type of naam blijft geweigerd', async () => {
    await assertSucceeds(updateDoc(dRef('fin'), { naam: 'Financiën en fondsen' }))
    await assertFails(updateDoc(dRef('fin'), { type: 'iets' }))
    await assertFails(updateDoc(dRef('fin'), { naam: 'x'.repeat(201) }))
    await assertSucceeds(deleteDoc(dRef('fin')))
  })

  test('bestuursfuncties en clubprofiel: bestaande grenzen blijven gelden', async () => {
    await assertFails(addDoc(collection(db, ...pad('bestuursfuncties')), { naam: 'S', volgorde: 2 }))
    await assertFails(addDoc(collection(db, ...pad('bestuursfuncties')), { naam: 'x'.repeat(101), volgorde: 2 }))
    await assertFails(setDoc(doc(db, ...pad('instellingen', 'anders')), { naam: 'x' }))
    await assertFails(setDoc(doc(db, ...pad('instellingen', 'profiel')), { logo: 'http://example.com/x.png' }, { merge: true }))
    await assertSucceeds(setDoc(doc(db, ...pad('instellingen', 'profiel')), { logo: 'data:image/png;base64,AAAA' }, { merge: true }))
    await assertFails(updateDoc(doc(buiten, ...pad('structuurelementen', 'leden')), { naam: 'Hack' }))
    await assertFails(setDoc(doc(db, ...pad('onbekend', 'x')), { a: 1 }))
  })
})

// Aanvallende tests (fase 5c, beveiliging): pogingen om uniciteit, domein-guard en tenant-isolatie te omzeilen
describe('beveiliging: aanvallen via de API worden geweigerd', () => {
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))

  test('tenant-isolatie: lid van club1 kan niets in club2 lezen of schrijven', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2'), { naam: 'Andere club' })
      await setDoc(doc(a, 'clubs', 'club2', 'leden', 'piet'), { rol: 'beheerder' })
      await setDoc(doc(a, 'clubs', 'club2', 'structuurelementen', 'd2'), { type: 'pijler', naam: 'Anders' })
      await setDoc(doc(a, 'clubs', 'club2', 'vermogens', 'w1'), { naam: 'Geheim', domeinId: 'd2', volgorde: 1 })
    })
    await assertFails(getDoc(doc(db, 'clubs', 'club2', 'vermogens', 'w1')))
    await assertFails(getDocs(collection(db, 'clubs', 'club2', 'vermogensnamen')))
    const b = writeBatch(db)
    b.set(doc(db, 'clubs', 'club2', 'vermogens', 'x1'), { naam: 'Inbraak', domeinId: 'd2', volgorde: 1 })
    b.set(doc(db, 'clubs', 'club2', 'vermogensnamen', 'inbraak'), { vermogenId: 'x1' })
    await assertFails(b.commit())
  })

  test('domeinId met een pad (traversal) wordt geweigerd', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2', 'structuurelementen', 'd2'), { type: 'pijler', naam: 'Anders' })
    })
    for (const domeinId of ['../../club2/structuurelementen/d2', 'speelt/x/y', 'speelt/']) {
      const b = writeBatch(db)
      b.set(ref(db, 'vermogens', 'v9'), { naam: 'Padtruc', domeinId, volgorde: 1 })
      b.set(ref(db, 'vermogensnamen', 'padtruc'), { vermogenId: 'v9' })
      await assertFails(b.commit())
    }
  })

  test('naamdocument kapen: verwijderen en opnieuw zetten in één batch lukt niet', async () => {
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    const b = writeBatch(db)
    b.delete(ref(db, 'vermogensnamen', 'teamindeling'))
    b.set(ref(db, 'vermogensnamen', 'teamindeling'), { vermogenId: 'v2' })
    b.set(ref(db, 'vermogens', 'v2'), { naam: 'TEAMINDELING', domeinId: 'leden', volgorde: 1 })
    await assertFails(b.commit())
    assert.deepEqual(await lees('vermogensnamen', 'teamindeling'), { vermogenId: id })
    assert.equal(await lees('vermogens', 'v2'), null)
  })

  test('domein naar overkoepelend in dezelfde batch als een nieuw vermogen: geweigerd', async () => {
    const b = writeBatch(db)
    b.set(ref(db, 'vermogens', 'o1'), { naam: 'Stiekem', domeinId: 'leden', volgorde: 1 })
    b.set(ref(db, 'vermogensnamen', 'stiekem'), { vermogenId: 'o1' })
    b.update(ref(db, 'structuurelementen', 'leden'), { type: 'overkoepelend' })
    await assertFails(b.commit())
  })

  test('nieuw domein en zijn vermogen in één batch: toegestaan; met een nieuw overkoepelend domein niet', async () => {
    const goed = writeBatch(db)
    goed.set(ref(db, 'structuurelementen', 'n1'), { type: 'pijler', naam: 'Nieuw' })
    goed.set(ref(db, 'vermogens', 'nv'), { naam: 'Meteen', domeinId: 'n1', volgorde: 1 })
    goed.set(ref(db, 'vermogensnamen', 'meteen'), { vermogenId: 'nv' })
    await assertSucceeds(goed.commit())
    const fout = writeBatch(db)
    fout.set(ref(db, 'structuurelementen', 'n2'), { type: 'overkoepelend', naam: 'Blok' })
    fout.set(ref(db, 'vermogens', 'nw'), { naam: 'Mag niet', domeinId: 'n2', volgorde: 1 })
    fout.set(ref(db, 'vermogensnamen', 'mag niet'), { vermogenId: 'nw' })
    await assertFails(fout.commit())
  })

  test('nieuw domein met teller als string: geweigerd', async () => {
    await assertFails(setDoc(ref(db, 'structuurelementen', 'n1'), { type: 'pijler', naam: 'X', aantalVermogens: '0' }))
  })

  test('naamdocument voor een niet-bestaand vermogen: geweigerd', async () => {
    await assertFails(setDoc(ref(db, 'vermogensnamen', 'spook'), { vermogenId: 'bestaatniet' }))
  })

  // Herstelronde (beveiliging 2): volgorde heeft nu een bovengrens van 100000
  test('volgorde boven 100000 geweigerd, 100000 toegestaan', async () => {
    const poging = (id, naam, volgorde) => rauwToevoegen(db, { id, naam, volgorde })
    await assertFails(poging('g1', 'Groot', Number.MAX_SAFE_INTEGER))
    await assertFails(poging('g1', 'Groot', 100001))
    await assertSucceeds(poging('g2', 'Grens', 100000))
    await assertFails(updateDoc(ref(db, 'vermogens', 'g2'), { volgorde: 100001 }))
  })
})

describe('scripts: terminaluitvoer (beveiliging 3)', () => {
  test('veilig() maakt stuurtekens en richtingstekens zichtbaar', async () => {
    const { veilig } = await import('../scripts/lib/omgeving.mjs')
    assert.equal(veilig('Leden\u001b[2J\nnep\u202Eregel'), 'Leden\\u{1B}[2J\\u{A}nep\\u{202E}regel')
    assert.equal(veilig('Lief & Leed — Financiën'), 'Lief & Leed — Financiën')
  })
})

// ── Projecten en samenwerkingen (CK-046) ──
const PROJECT = { naam: 'LED-scorebord', bestuursfunctieId: 'vz', status: 'in-voorbereiding', begindatum: '', einddatum: '', volgorde: 1 }
const SAMENWERKING = { naam: 'KNHB', bestuursfunctieId: 'vz', volgorde: 1 }
const HCA_NAMEN = Object.values(HCA_ONDERDELEN).flatMap(l => l.map(([n]) => n))

describe('CK-046 app-functies', () => {
  test('naamregels: tekenset met / en dezelfde opbouw als vermogens', () => {
    assert.equal(onderdeelnaamFout(''), 'Vul een naam in.')
    assert.equal(onderdeelnaamFout('A'), 'Een naam heeft minimaal 2 tekens.')
    assert.match(onderdeelnaamFout('x'.repeat(101)), /maximaal 100 tekens\. Nu zijn het er 101\./)
    assert.equal(onderdeelnaamFout('-Bouw'), 'Begin de naam met een letter of cijfer.')
    assert.equal(onderdeelnaamFout('Seizoen 27/28'), '')
    assert.match(onderdeelnaamFout('Feest 🎉'), /^Er staat een teken in de naam dat niet kan, bijvoorbeeld een emoji\..*\( \) \+ \/$/)
    assert.match(onderdeelnaamFout('a_b'), /^Het teken _ kan niet in een naam\. Gebruik letters .*& ' - \. , \( \) \+ \/$/)
    assert.match(vermogensnaamFout('a/b'), /^Het teken \/ kan niet in een naam\..*\( \) \+$/)
  })
  test('alle 10 HCA-namen voldoen', () => {
    assert.equal(HCA_NAMEN.length, 10)
    for (const n of HCA_NAMEN) assert.equal(onderdeelnaamFout(n), '', n)
  })
  test('periodeTekst volgens de tabel in het ontwerp', () => {
    assert.equal(periodeTekst('2026-09-01', '2028-06-30'), 'sep 2026 – jun 2028')
    assert.equal(periodeTekst('2027-03-01', '2027-03-31'), 'mrt 2027')
    assert.equal(periodeTekst('2026-09-01', ''), 'vanaf sep 2026')
    assert.equal(periodeTekst('', '2028-06-30'), 't/m jun 2028')
    assert.equal(periodeTekst('', ''), '')
    assert.equal(periodeTekst(undefined, undefined), '')
  })
  test('datumFout: einde vóór begin bij de einddatum, half ingevulde datum', () => {
    assert.deepEqual(datumFout('2027-06-01', '2027-05-31'), { eind: 'De einddatum ligt vóór de begindatum.' })
    assert.deepEqual(datumFout('2027-06-01', '2027-06-01'), {})
    assert.deepEqual(datumFout('', '2027-01-01'), {})
    assert.deepEqual(datumFout('2027-6-1', ''), { begin: 'Vul een hele datum in, of maak het veld leeg.' })
  })
  test('naamBezet: hoofdletters en spaties tellen niet, eigen id telt niet', () => {
    const lijst = [{ id: 'a', naam: 'Ver(nieuw)bouw' }]
    assert.ok(naamBezet(lijst, 'ver(NIEUW)bouw  '))
    assert.ok(!naamBezet(lijst, 'VER(nieuw)bouw', 'a'))
    assert.ok(!naamBezet(lijst, 'Verbouw'))
  })
  test('geldigOnderdeel spiegelt de regels', () => {
    assert.ok(geldigOnderdeel('projecten', PROJECT))
    assert.ok(geldigOnderdeel('samenwerkingen', SAMENWERKING))
    assert.ok(!geldigOnderdeel('samenwerkingen', { ...SAMENWERKING, status: 'lopend' }))
    assert.ok(!geldigOnderdeel('projecten', { ...PROJECT, status: 'bezig' }))
    assert.ok(!geldigOnderdeel('projecten', { ...PROJECT, begindatum: '2027' }))
  })
})

describe('CK-046 regels: projecten en samenwerkingen slagen', () => {
  test('project toevoegen (lege velden), status en periode wijzigen, verwijderen', async () => {
    const { id, volgorde } = await assertSucceeds(voegOnderdeelToe(db, CLUB, 'projecten', { naam: 'Hoofdsponsoring 27/28+', status: 'lopend' }))
    assert.equal(volgorde, 1)
    assert.deepEqual(await lees('projecten', id), { naam: 'Hoofdsponsoring 27/28+', bestuursfunctieId: '', status: 'lopend', begindatum: '', einddatum: '', volgorde: 1 })
    const tweede = await voegOnderdeelToe(db, CLUB, 'projecten', { naam: 'Ver(nieuw)bouw', status: 'in-voorbereiding' })
    assert.equal(tweede.volgorde, 2)
    await assertSucceeds(bewerkOnderdeel(db, CLUB, 'projecten', id, {
      naam: 'Hoofdsponsoring 27/28+', bestuursfunctieId: 'vz', status: 'afgerond', begindatum: '2026-09-01', einddatum: '2028-06-30',
    }))
    assert.equal((await lees('projecten', id)).status, 'afgerond')
    assert.equal((await lees('projecten', id)).volgorde, 1)
    await assertSucceeds(verwijderOnderdeel(db, CLUB, 'projecten', id))
    assert.equal(await lees('projecten', id), null)
    const e = await fout(verwijderOnderdeel(db, CLUB, 'projecten', id))
    assert.equal(e.code, 'project-weg')
    const e2 = await fout(bewerkOnderdeel(db, CLUB, 'projecten', id, { naam: 'Weg', status: 'lopend' }))
    assert.equal(e2.code, 'project-weg')
  })
  test('samenwerking toevoegen, bewerken en verwijderen', async () => {
    const { id } = await assertSucceeds(voegOnderdeelToe(db, CLUB, 'samenwerkingen', { naam: 'KNHB' }))
    assert.deepEqual(await lees('samenwerkingen', id), { naam: 'KNHB', bestuursfunctieId: '', volgorde: 1 })
    await assertSucceeds(bewerkOnderdeel(db, CLUB, 'samenwerkingen', id, { naam: 'KNHB', bestuursfunctieId: 'vz' }))
    assert.equal((await laadOnderdelen(db, CLUB, 'samenwerkingen')).length, 1)
    await assertSucceeds(verwijderOnderdeel(db, CLUB, 'samenwerkingen', id))
  })
  test('alle HCA-namen geaccepteerd; ↑/↓ als batch over alle HCA-projecten', async () => {
    for (const [soort, lijst] of Object.entries(HCA_ONDERDELEN)) {
      for (const [naam, status] of lijst) await assertSucceeds(voegOnderdeelToe(db, CLUB, soort, { naam, status }))
    }
    const projecten = await laadOnderdelen(db, CLUB, 'projecten')
    assert.deepEqual(projecten.map(p => p.volgorde), [1, 2, 3, 4, 5])
    const b = writeBatch(db)
    projecten.reverse().forEach((p, k) => b.update(doc(db, ...pad('projecten', p.id)), { volgorde: k + 1 }))
    await assertSucceeds(b.commit())
    assert.equal((await laadOnderdelen(db, CLUB, 'projecten'))[0].naam, 'Buitenopslag (blaashal)')
  })
  test('grenzen: naam 2 en 100 tekens, Latin-1', async () => {
    const r = n => doc(db, ...pad('projecten', n))
    await assertSucceeds(setDoc(r('a'), { ...PROJECT, naam: 'xy' }))
    await assertSucceeds(setDoc(r('b'), { ...PROJECT, naam: 'x'.repeat(100) }))
    await assertSucceeds(setDoc(r('c'), { ...PROJECT, naam: 'Ærø Øst / Ñandú (ÀÖØöøÿ)' }))
  })
  test('domein: bewerken zonder bevat blijft slagen, bevat zetten op projecten of samenwerkingen slaagt', async () => {
    const d = doc(db, ...pad('structuurelementen', 'proj'))
    await assertSucceeds(updateDoc(d, { type: 'overkoepelend', naam: 'Projecten', bestuursfunctieId: 'vz', hashtag: '', icoon: '' }))
    await assertSucceeds(updateDoc(d, { bevat: 'projecten' }))
    await assertSucceeds(updateDoc(d, { naam: 'Trajecten' }))
    assert.equal((await lees('structuurelementen', 'proj')).bevat, 'projecten')
    await assertSucceeds(addDoc(collection(db, ...pad('structuurelementen')), { type: 'overkoepelend', naam: 'Partners', bevat: 'samenwerkingen' }))
  })
})

describe('CK-275 domein bij kaders en projecten', () => {
  const KADER = { titel: 'Statuten', soort: 'statuten', openbaar: false }
  const COORD = { rol: 'coordinator', onderdelen: ['projecten'] }
  for (const [soort, basis, wijziging] of [['projecten', PROJECT, { volgorde: 7 }], ['kaders', KADER, { titel: 'Statuten 2' }]]) {
    const r = (id, fs = db) => doc(fs, ...pad(soort, id))
    test(`${soort}: nieuw met, zonder en met een verkeerd domein`, async () => {
      await assertSucceeds(setDoc(r('a'), { ...basis, domeinId: 'leden' }))
      await assertSucceeds(setDoc(r('b'), basis))   // de app van vóór CK-275 en een oude back-up
      for (const domeinId of ['bestaatniet', '', 7, null, ['leden'], 'a/b']) await assertFails(setDoc(r('c'), { ...basis, domeinId }), String(domeinId))
    })
    test(`${soort}: oud stuk zonder domein, en een domein kan er nooit meer af`, async () => {
      await admin(a => setDoc(r('oud', a), basis))
      await assertSucceeds(updateDoc(r('oud'), wijziging))
      await assertSucceeds(updateDoc(r('oud'), { domeinId: 'leden' }))
      await assertSucceeds(updateDoc(r('oud'), { domeinId: 'speelt' }))
      await assertFails(updateDoc(r('oud'), { domeinId: 'bestaatniet' }))
      await assertFails(updateDoc(r('oud'), { domeinId: '' }))
      await assertFails(updateDoc(r('oud'), { domeinId: deleteField() }))
      await assertFails(setDoc(r('oud'), basis))
    })
    test(`${soort}: bij een verdwenen domein blijft het stuk te bewerken`, async () => {
      await admin(a => setDoc(r('wees', a), { ...basis, domeinId: 'weg' }))
      await assertSucceeds(updateDoc(r('wees'), wijziging))
      await assertSucceeds(updateDoc(r('wees'), { domeinId: 'leden' }))
      await assertFails(updateDoc(r('wees'), { domeinId: 'weg' }))
    })
  }
  test('coördinator met Projecten kiest elk domein, maar komt niet aan kaders', async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('leden', 'coord')), COORD)
      await setDoc(doc(a, ...pad('leden', 'ander')), { ...COORD, onderdelen: ['bibliotheek'] })
    })
    const [coord, ander] = ['coord', 'ander'].map(u => env.authenticatedContext(u).firestore())
    for (const domeinId of Object.keys(DOMEINEN)) await assertSucceeds(setDoc(doc(coord, ...pad('projecten', `p-${domeinId}`)), { ...PROJECT, domeinId }))
    await assertFails(setDoc(doc(ander, ...pad('projecten', 'x')), { ...PROJECT, domeinId: 'leden' }))
    await assertFails(setDoc(doc(coord, ...pad('kaders', 'x')), { ...KADER, domeinId: 'leden' }))
  })
  test('app: opslaan, groeperen en tellen wat er bij een domein hoort', async () => {
    const velden = { naam: 'Veld', bestuursfunctieId: '', status: 'lopend', begindatum: '', einddatum: '' }
    const { id } = await assertSucceeds(bewaarProject(db, CLUB, { velden: { ...velden, domeinId: 'leden' } }))
    assert.equal((await lees('projecten', id)).domeinId, 'leden')
    const oud = await voegOnderdeelToe(db, CLUB, 'projecten', { ...velden, naam: 'Oud' })
    assert.ok(!('domeinId' in await lees('projecten', oud.id)))
    await assertSucceeds(bewaarProject(db, CLUB, { id: oud.id, was: await lees('projecten', oud.id), velden: { ...velden, naam: 'Oud', domeinId: 'leden' } }))
    assert.equal((await lees('projecten', oud.id)).domeinId, 'leden')
    const kader = await assertSucceeds(bewaarKader(db, CLUB, { velden: { ...KADER, domeinId: 'leden' } }))
    assert.deepEqual(await lees('kaders', kader), { ...KADER, domeinId: 'leden' })
    await admin(a => setDoc(doc(a, ...pad('documenten', 'd')), { titel: 'x', soort: 'statuten', domeinId: 'speelt', link: '', openbaar: false }))
    assert.deepEqual(await assertSucceeds(telBijDomein(db, CLUB, 'leden')), { kaders: 1, projecten: 2, documenten: 0 })
    assert.deepEqual(await telBijDomein(db, CLUB, 'speelt'), { kaders: 0, projecten: 0, documenten: 1 })
    assert.ok(geldigOnderdeel('projecten', { ...PROJECT, domeinId: 'leden' }) && !geldigOnderdeel('projecten', { ...PROJECT, domeinId: '' }))
    assert.ok(!geldigOnderdeel('samenwerkingen', { ...SAMENWERKING, domeinId: 'leden' }))
    const lijst = [{ id: 1, domeinId: 'b' }, { id: 2 }, { id: 3, domeinId: 'a' }, { id: 4, domeinId: 'b' }]
    assert.deepEqual(perDomein(lijst, [{ id: 'a' }, { id: 'c' }, { id: 'b' }]).map(g => [g.domein?.id, g.items.map(x => x.id)]), [['a', [3]], ['b', [1, 4]], [undefined, [2]]])
    assert.deepEqual([domeinFout('', null), domeinFout('a', new Set(['a'])), domeinFout('a', null)], ['Kies een domein.', '', ''])
  })
  test('volgorde: alle projecten in één batch, met en zonder domein', async () => {
    await admin(async a => { for (let i = 0; i < 25; i++) await setDoc(doc(a, ...pad('projecten', `p${i}`)), { ...PROJECT, volgorde: i + 1, ...(i % 2 ? { domeinId: 'leden' } : {}) }) })
    const b = writeBatch(db)
    for (let i = 0; i < 25; i++) b.update(doc(db, ...pad('projecten', `p${i}`)), { volgorde: 25 - i })
    await assertSucceeds(b.commit())
  })
})

describe('CK-046 regels weigeren', () => {
  const r = (soort, id = 'x') => doc(db, ...pad(soort, id))
  test('niet-lid kan niet lezen of schrijven', async () => {
    await admin(a => setDoc(doc(a, ...pad('projecten', 'p1')), PROJECT))
    await assertFails(getDocs(collection(buiten, ...pad('projecten'))))
    await assertFails(getDoc(doc(buiten, ...pad('projecten', 'p1'))))
    await assertFails(setDoc(doc(buiten, ...pad('projecten', 'p2')), PROJECT))
    await assertFails(deleteDoc(doc(buiten, ...pad('projecten', 'p1'))))
    await assertFails(setDoc(doc(buiten, ...pad('samenwerkingen', 's1')), SAMENWERKING))
    await assertFails(getDocs(collection(buiten, ...pad('samenwerkingen'))))
  })
  test('extra of ontbrekend veld', async () => {
    await assertFails(setDoc(r('projecten'), { ...PROJECT, contactpersoon: 'Jan' }))
    await assertFails(setDoc(r('projecten'), { ...PROJECT, periode: '2026–2028' }))
    const { status, ...zonder } = PROJECT
    await assertFails(setDoc(r('projecten'), zonder))
    const { einddatum, ...zonderEinde } = PROJECT
    await assertFails(setDoc(r('projecten'), zonderEinde))
    await assertFails(setDoc(r('samenwerkingen'), { ...SAMENWERKING, status: 'lopend' }))
    await assertFails(setDoc(r('samenwerkingen'), { ...SAMENWERKING, begindatum: '' }))
    const { bestuursfunctieId, ...zonderEigenaar } = SAMENWERKING
    await assertFails(setDoc(r('samenwerkingen'), zonderEigenaar))
  })
  test('status en datums', async () => {
    await assertFails(setDoc(r('projecten'), { ...PROJECT, status: 'bezig' }))
    for (const datum of ['2027', '2027-3-1', '01-03-2027', '2027-03-01T00:00', 20270301, null]) {
      await assertFails(setDoc(r('projecten'), { ...PROJECT, begindatum: datum }), String(datum))
      await assertFails(setDoc(r('projecten'), { ...PROJECT, einddatum: datum }), String(datum))
    }
    await assertSucceeds(setDoc(r('projecten'), { ...PROJECT, begindatum: '2026-09-01', einddatum: '2028-06-30' }))
  })
  test('datums inhoudelijk: maand 01-12, dag 01-31, einde niet vóór begin (herstelronde)', async () => {
    for (const datum of ['2026-13-45', '2026-00-10', '2026-12-32', '2026-02-00', '0000-00-00']) {
      await assertFails(setDoc(r('projecten'), { ...PROJECT, begindatum: datum }), datum)
      await assertFails(setDoc(r('projecten'), { ...PROJECT, einddatum: datum }), datum)
    }
    await assertFails(setDoc(r('projecten'), { ...PROJECT, begindatum: '2027-06-01', einddatum: '2027-05-31' }))
    await assertSucceeds(setDoc(r('projecten'), { ...PROJECT, begindatum: '2027-06-01', einddatum: '2027-06-01' }))
    await assertSucceeds(setDoc(r('projecten'), { ...PROJECT, begindatum: '2027-06-01', einddatum: '' }))
    await assertSucceeds(setDoc(r('projecten'), { ...PROJECT, begindatum: '', einddatum: '2027-05-31' }))
    await assertSucceeds(setDoc(r('projecten'), { ...PROJECT, begindatum: '2026-01-31', einddatum: '2026-12-01' }))
    await assertSucceeds(setDoc(r('projecten', 'p'), { ...PROJECT, begindatum: '2027-01-01', einddatum: '2027-12-31' }))
    await assertFails(updateDoc(r('projecten', 'p'), { einddatum: '2026-12-31' }))
    assert.ok(!geldigOnderdeel('projecten', { ...PROJECT, begindatum: '2026-13-45' }))
    assert.ok(!geldigOnderdeel('projecten', { ...PROJECT, begindatum: '2027-06-01', einddatum: '2027-05-31' }))
    assert.deepEqual(datumFout('2026-13-45', ''), { begin: 'Vul een hele datum in, of maak het veld leeg.' })
  })
  test('ongeldige namen', async () => {
    for (const naam of ['x', 'x'.repeat(101), ' Bouw', 'Bouw ', 'Ver  bouw', 'a_b', 'Feest 🎉', '-Bouw', 'a\nb', 42]) {
      await assertFails(setDoc(r('projecten'), { ...PROJECT, naam }), String(naam))
      await assertFails(setDoc(r('samenwerkingen'), { ...SAMENWERKING, naam }), String(naam))
    }
  })
  test('omschrijving, eerste aanspreekpunt en volgorde', async () => {
    await assertFails(setDoc(r('projecten'), { ...PROJECT, omschrijving: '' }))
    await assertFails(setDoc(r('samenwerkingen'), { ...SAMENWERKING, omschrijving: 'De bond' }))
    await assertFails(setDoc(r('projecten'), { ...PROJECT, bestuursfunctieId: 7 }))
    await assertFails(setDoc(r('projecten'), { ...PROJECT, bestuursfunctieId: 'x'.repeat(101) }))
    for (const volgorde of [0, 1.5, '1', 100001]) {
      await assertFails(setDoc(r('projecten'), { ...PROJECT, volgorde }), String(volgorde))
      await assertFails(setDoc(r('samenwerkingen'), { ...SAMENWERKING, volgorde }), String(volgorde))
    }
  })
  test('update naar ongeldig wordt geweigerd', async () => {
    await assertSucceeds(setDoc(r('projecten', 'p'), PROJECT))
    await assertFails(updateDoc(r('projecten', 'p'), { status: 'weg' }))
    await assertFails(updateDoc(r('projecten', 'p'), { extra: true }))
    await assertSucceeds(updateDoc(r('projecten', 'p'), { volgorde: 2 }))
  })
  test('bevat met een andere waarde', async () => {
    const d = doc(db, ...pad('structuurelementen', 'proj'))
    await assertFails(updateDoc(d, { bevat: 'vermogens' }))
    await assertFails(updateDoc(d, { bevat: '' }))
    await assertFails(updateDoc(d, { bevat: ['projecten'] }))
    await assertFails(addDoc(collection(db, ...pad('structuurelementen')), { type: 'overkoepelend', naam: 'X', bevat: 'leden' }))
  })
})

describe('CK-046 inrichtscript: plan', () => {
  const leesAlles = async () => admin(async a => {
    const l = async naam => (await getDocs(collection(a, ...pad(naam)))).docs.map(d => ({ id: d.id, ...d.data() }))
    return { domeinen: await l('structuurelementen'), functies: await l('bestuursfuncties'), projecten: await l('projecten'), samenwerkingen: await l('samenwerkingen') }
  })
  const voerUit = async plan => {
    const b = writeBatch(db)
    for (const { soort, velden } of plan.nieuw) b.set(doc(collection(db, ...pad(soort))), velden)
    for (const x of plan.bevat) b.update(doc(db, ...pad('structuurelementen', x.domeinId)), { bevat: x.soort })
    await b.commit()
  }
  beforeEach(async () => {
    await admin(a => setDoc(doc(a, ...pad('structuurelementen', 'samen')), { type: 'overkoepelend', naam: 'Samenwerkingen', volgorde: 15 }))
  })

  test('eerste keer 10 items en 2 keer bevat in één batch, tweede keer niets; Voorzitter is eigenaar', async () => {
    const eerste = maakOnderdelenPlan(await leesAlles())
    assert.deepEqual(eerste.fouten, [])
    assert.equal(eerste.nieuw.length, 10)
    assert.equal(eerste.bevat.length, 2)
    await assertSucceeds(voerUit(eerste))
    const p = await laadOnderdelen(db, CLUB, 'projecten')
    assert.deepEqual(p.map(x => [x.naam, x.status, x.volgorde, x.bestuursfunctieId]), HCA_ONDERDELEN.projecten.map(([n, s], k) => [n, s, k + 1, 'vz']))
    assert.equal((await lees('structuurelementen', 'proj')).bevat, 'projecten')
    assert.equal((await lees('structuurelementen', 'samen')).bevat, 'samenwerkingen')
    const tweede = maakOnderdelenPlan(await leesAlles())
    assert.deepEqual([tweede.fouten, tweede.nieuw, tweede.bevat, tweede.letOp], [[], [], [], []])
    assert.equal(tweede.overgeslagen.length, 10)
  })
  test('bestaand item met andere status: ongemoeid, LET OP; nieuwe volgorde na de hoogste', async () => {
    await voegOnderdeelToe(db, CLUB, 'projecten', { naam: 'Eigen project', status: 'lopend' })
    await voegOnderdeelToe(db, CLUB, 'projecten', { naam: 'buitenopslag (BLAASHAL)', status: 'lopend' })
    const plan = maakOnderdelenPlan(await leesAlles())
    assert.equal(plan.nieuw.filter(x => x.soort === 'projecten').length, 4)
    assert.equal(plan.nieuw[0].velden.volgorde, 3)
    assert.deepEqual(plan.letOp, ['buitenopslag (BLAASHAL) staat er al met status lopend, ongemoeid.'])
  })
  test('stopt bij ontbrekend, dubbel of niet-overkoepelend domein, andere bevat of geen Voorzitter', async () => {
    await admin(a => deleteDoc(doc(a, ...pad('structuurelementen', 'samen'))))
    assert.equal(maakOnderdelenPlan(await leesAlles()).fouten.length, 1)
    await admin(a => setDoc(doc(a, ...pad('structuurelementen', 'samen')), { type: 'domein', naam: 'Samenwerkingen' }))
    assert.equal(maakOnderdelenPlan(await leesAlles()).fouten.length, 1)
    await admin(a => setDoc(doc(a, ...pad('structuurelementen', 'samen')), { type: 'overkoepelend', naam: 'samenwerkingen ', bevat: 'projecten' }))
    const { fouten } = maakOnderdelenPlan(await leesAlles())
    assert.equal(fouten.length, 1)
    assert.match(fouten[0], /toont al "projecten"/)
    await admin(a => setDoc(doc(a, ...pad('structuurelementen', 'samen')), { type: 'overkoepelend', naam: 'Samenwerkingen' }))
    await admin(a => setDoc(doc(a, ...pad('bestuursfuncties', 'vz')), { naam: 'Penningmeester', volgorde: 1 }))
    assert.equal(maakOnderdelenPlan(await leesAlles()).fouten.length, 1)
  })
  test('vindt een hernoemd domein op bevat', async () => {
    await admin(a => updateDoc(doc(a, ...pad('structuurelementen', 'proj')), { naam: 'Trajecten', bevat: 'projecten' }))
    const plan = maakOnderdelenPlan(await leesAlles())
    assert.deepEqual(plan.fouten, [])
    assert.deepEqual(plan.bevat.map(x => x.soort), ['samenwerkingen'])
  })
})

// ── Commissies (CK-041) ──
const COMMISSIE = { naam: 'Kascommissie', bestuursfunctieId: 'vz', volgorde: 1 }

describe('CK-041 commissies', () => {
  const r = (id = 'x') => doc(db, ...pad('commissies', id))
  test('soort zonder status, niet op de plaat', () => {
    assert.equal(SOORT_ONDERDEEL.commissies.status, false)
    assert.deepEqual(PLAAT_SOORTEN, ['projecten', 'samenwerkingen'])
    assert.ok(geldigOnderdeel('commissies', COMMISSIE))
    assert.ok(!geldigOnderdeel('commissies', { ...COMMISSIE, status: 'lopend' }))
    assert.deepEqual(onderdeelVelden('commissies', { naam: 'X y', volgorde: 3 }), { naam: 'X y', bestuursfunctieId: '', volgorde: 3 })
  })
  test('toevoegen, bewerken, volgorde en verwijderen slagen', async () => {
    const { id, volgorde } = await assertSucceeds(voegOnderdeelToe(db, CLUB, 'commissies', { naam: 'Kascommissie' }))
    assert.equal(volgorde, 1)
    assert.deepEqual(await lees('commissies', id), { naam: 'Kascommissie', bestuursfunctieId: '', volgorde: 1 })
    const tweede = await voegOnderdeelToe(db, CLUB, 'commissies', { naam: 'Activiteitencommissie' })
    assert.equal(tweede.volgorde, 2)
    await assertSucceeds(bewerkOnderdeel(db, CLUB, 'commissies', id, { naam: 'Kascommissie', bestuursfunctieId: 'pm' }))
    assert.equal((await lees('commissies', id)).volgorde, 1)
    await assertSucceeds(updateDoc(r(tweede.id), { volgorde: 1 }))
    await assertSucceeds(verwijderOnderdeel(db, CLUB, 'commissies', id))
    assert.equal((await fout(verwijderOnderdeel(db, CLUB, 'commissies', id))).code, 'commissie-weg')
    assert.equal((await fout(bewerkOnderdeel(db, CLUB, 'commissies', id, { naam: 'Weg' }))).code, 'commissie-weg')
  })
  test('niet-lid kan niet lezen of schrijven', async () => {
    await admin(a => setDoc(doc(a, ...pad('commissies', 'c1')), COMMISSIE))
    await assertFails(getDocs(collection(buiten, ...pad('commissies'))))
    await assertFails(getDoc(doc(buiten, ...pad('commissies', 'c1'))))
    await assertFails(setDoc(doc(buiten, ...pad('commissies', 'c2')), COMMISSIE))
    await assertFails(updateDoc(doc(buiten, ...pad('commissies', 'c1')), { volgorde: 2 }))
    await assertFails(deleteDoc(doc(buiten, ...pad('commissies', 'c1'))))
  })
  test('weigert extra en ontbrekende velden (geen persoonsgegevens)', async () => {
    for (const extra of [{ leden: ['Jan'] }, { voorzitter: 'Jan' }, { status: 'lopend' }, { domeinId: 'fin' }, { begindatum: '' }]) {
      await assertFails(setDoc(r(), { ...COMMISSIE, ...extra }), JSON.stringify(extra))
    }
    for (const veld of Object.keys(COMMISSIE)) {
      const { [veld]: _, ...zonder } = COMMISSIE
      await assertFails(setDoc(r(), zonder), veld)
    }
    await assertSucceeds(setDoc(r('c'), COMMISSIE))
    await assertFails(updateDoc(r('c'), { leden: ['Jan'] }))
  })
  test('weigert ongeldige naam, omschrijving, eerste aanspreekpunt en volgorde', async () => {
    for (const naam of ['x', 'x'.repeat(101), ' Kas', 'Kas ', 'Kas  commissie', 'a_b', 'Feest 🎉', '-Kas', 42]) {
      await assertFails(setDoc(r(), { ...COMMISSIE, naam }), String(naam))
    }
    await assertFails(setDoc(r(), { ...COMMISSIE, omschrijving: '' }))
    await assertSucceeds(setDoc(r('grens'), { ...COMMISSIE, naam: 'x'.repeat(100) }))
    await assertFails(setDoc(r(), { ...COMMISSIE, bestuursfunctieId: 7 }))
    await assertFails(setDoc(r(), { ...COMMISSIE, bestuursfunctieId: 'x'.repeat(101) }))
    for (const volgorde of [0, 1.5, '1', 100001]) await assertFails(setDoc(r(), { ...COMMISSIE, volgorde }), String(volgorde))
  })
  test('bevat kan niet op commissies', async () => {
    await assertFails(addDoc(collection(db, ...pad('structuurelementen')), { type: 'overkoepelend', naam: 'Commissies', bevat: 'commissies' }))
  })
})

// ── P0d: alleen de rol beheerder schrijft masterdata ──
// kees is lid met rol 'lid', bram is lid zonder rol; jan is beheerder (zie beforeEach hierboven).
import { controleerProfiel, controleerBestuursfunctie, controleerDomein, controleerP0d, LOGO_MAX_TEKENS } from '../scripts/lib/p0d-velden.mjs'
import { bepaalOmgeving, PRODUCTIE_PROJECT_ID, FIREBASE_SLEUTELS } from '../src/omgeving.js'

const P0D_PROFIEL = { naam: 'Testclub', afkorting: 'TST' }
const P0D_PROJECT = { naam: 'Nieuw veld', bestuursfunctieId: 'vz', status: 'lopend', begindatum: '', einddatum: '', volgorde: 1 }
const P0D_SAMEN = { naam: 'Gemeente', bestuursfunctieId: 'vz', volgorde: 1 }
const png = n => `data:image/png;base64,${'A'.repeat(n)}`

describe('P0d: alleen een beheerder schrijft', () => {
  let kees, bram
  beforeEach(async () => {
    await admin(async a => {
      await setDoc(doc(a, 'gebruikers', 'kees'), { clubId: CLUB })
      await setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lid' })
      await setDoc(doc(a, 'gebruikers', 'bram'), { clubId: CLUB })
      await setDoc(doc(a, ...pad('leden', 'bram')), { email: 'bram@example.com' })
      await setDoc(doc(a, ...pad('instellingen', 'profiel')), P0D_PROFIEL)
      await setDoc(doc(a, ...pad('projecten', 'p1')), P0D_PROJECT)
      await setDoc(doc(a, ...pad('samenwerkingen', 's1')), P0D_SAMEN)
      await setDoc(doc(a, ...pad('commissies', 'c1')), P0D_SAMEN)
    })
    kees = env.authenticatedContext('kees').firestore()
    bram = env.authenticatedContext('bram').firestore()
  })

  test('een lid zonder beheerrol kan alles lezen', async () => {
    for (const fs of [kees, bram]) {
      await assertSucceeds(getDoc(doc(fs, ...pad('instellingen', 'profiel'))))
      for (const c of ['bestuursfuncties', 'structuurelementen', 'vermogens', 'vermogensnamen', 'projecten', 'samenwerkingen', 'commissies']) {
        await assertSucceeds(getDocs(collection(fs, ...pad(c))))
      }
    }
  })

  test('instellingen, bestuursfuncties en structuurelementen: lid geweigerd, beheerder toegestaan', async () => {
    for (const fs of [kees, bram]) {
      await assertFails(setDoc(doc(fs, ...pad('instellingen', 'profiel')), { naam: 'Overgenomen' }, { merge: true }))
      await assertFails(setDoc(doc(fs, ...pad('instellingen', 'profiel')), { logo: png(8) }, { merge: true }))
      await assertFails(addDoc(collection(fs, ...pad('bestuursfuncties')), { naam: 'Secretaris', volgorde: 2 }))
      await assertFails(updateDoc(doc(fs, ...pad('bestuursfuncties', 'vz')), { naam: 'Baas' }))
      await assertFails(deleteDoc(doc(fs, ...pad('bestuursfuncties', 'vz'))))
      await assertFails(addDoc(collection(fs, ...pad('structuurelementen')), { type: 'domein', naam: 'Nieuw', volgorde: 20 }))
      await assertFails(updateDoc(doc(fs, ...pad('structuurelementen', 'leden')), { naam: 'Leden & co' }))
      await assertFails(updateDoc(doc(fs, ...pad('structuurelementen', 'leden')), { volgorde: 1 }))
      await assertFails(deleteDoc(doc(fs, ...pad('structuurelementen', 'proj'))))
    }
    await assertSucceeds(setDoc(doc(db, ...pad('instellingen', 'profiel')), { naam: 'Testclub HCA' }, { merge: true }))
    await assertSucceeds(addDoc(collection(db, ...pad('bestuursfuncties')), { naam: 'Secretaris', volgorde: 2 }))
    await assertSucceeds(updateDoc(doc(db, ...pad('structuurelementen', 'leden')), { naam: 'Leden & co' }))
    await assertSucceeds(deleteDoc(doc(db, ...pad('structuurelementen', 'proj'))))
  })

  test('bevat zetten of weghalen: alleen een beheerder', async () => {
    const d = fs => doc(fs, ...pad('structuurelementen', 'proj'))
    await assertFails(updateDoc(d(kees), { bevat: 'projecten' }))
    await assertSucceeds(updateDoc(d(db), { bevat: 'projecten' }))
    const { deleteField } = await import('firebase/firestore')
    await assertFails(updateDoc(d(kees), { bevat: deleteField() }))
    await assertFails(updateDoc(d(bram), { bevat: 'samenwerkingen' }))
    await assertSucceeds(updateDoc(d(db), { bevat: deleteField() }))
    assert.equal('bevat' in (await lees('structuurelementen', 'proj')), false)
  })

  test('vermogens en naamdocumenten: lid geweigerd via de app-functies en rechtstreeks', async () => {
    assert.equal((await fout(voegVermogenToe(kees, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' }))).code, 'permission-denied')
    await assertFails(rauwToevoegen(kees))
    const { id } = await voegVermogenToe(db, CLUB, { naam: 'Teamindeling', domeinId: 'speelt' })
    const was = await lees('structuurelementen', 'speelt')
    const velden = { type: 'pijler', naam: was.naam, hashtag: '', bestuursfunctieId: '', icoon: '' }
    const oud = await laadVermogensVanDomein(db, CLUB, 'speelt')
    await assertFails(bewaarDomein(kees, CLUB, { id: 'speelt', was, velden, oud, regels: [{ sleutel: id, id, naam: 'Teamplanning', domeinId: '' }] }))
    await assertFails(bewaarDomein(kees, CLUB, { id: 'speelt', was, velden, oud, regels: [{ sleutel: id, id, naam: 'Teamindeling', domeinId: 'leden' }] }))
    await assertFails(verwijderDomein(kees, CLUB, 'speelt'))
    await assertFails(updateDoc(doc(kees, ...pad('vermogens', id)), { volgorde: 2 }))
    await assertFails(setDoc(doc(kees, ...pad('vermogensnamen', 'los')), { vermogenId: id }))
    await assertFails(deleteDoc(doc(kees, ...pad('vermogensnamen', 'teamindeling'))))
    await assertSucceeds(verwijderDomein(db, CLUB, 'speelt'))
  })

  test('projecten, samenwerkingen en commissies: lid geweigerd, beheerder toegestaan', async () => {
    for (const [soort, data] of [['projecten', P0D_PROJECT], ['samenwerkingen', P0D_SAMEN], ['commissies', P0D_SAMEN]]) {
      const bestaand = { projecten: 'p1', samenwerkingen: 's1', commissies: 'c1' }[soort]
      for (const fs of [kees, bram]) {
        await assertFails(setDoc(doc(fs, ...pad(soort, 'nieuw')), data), soort)
        await assertFails(updateDoc(doc(fs, ...pad(soort, bestaand)), { volgorde: 2 }), soort)
        await assertFails(deleteDoc(doc(fs, ...pad(soort, bestaand))), soort)
      }
      await assertFails(voegOnderdeelToe(kees, CLUB, soort, { naam: 'Iets nieuws', status: 'lopend', begindatum: '', einddatum: '' }))
      await assertSucceeds(setDoc(doc(db, ...pad(soort, 'nieuw')), data))
      await assertSucceeds(deleteDoc(doc(db, ...pad(soort, bestaand))))
    }
  })

  test('rol moet precies "beheerder" zijn', async () => {
    for (const rol of ['Beheerder', ' beheerder', 'bestuurder', 'admin', '', 1, true]) {
      await admin(a => setDoc(doc(a, ...pad('leden', 'kees')), { rol }))
      await assertFails(updateDoc(doc(kees, ...pad('bestuursfuncties', 'vz')), { naam: 'Baas' }), JSON.stringify(rol))
    }
    await admin(a => setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'beheerder' }))
    await assertSucceeds(updateDoc(doc(kees, ...pad('bestuursfuncties', 'vz')), { naam: 'Baas' }))
  })

  test('beheerder van een andere club schrijft niet in deze club', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2', 'leden', 'piet'), { rol: 'beheerder' })
    })
    await assertFails(updateDoc(doc(buiten, ...pad('bestuursfuncties', 'vz')), { naam: 'Baas' }))
    await assertFails(setDoc(doc(buiten, ...pad('instellingen', 'profiel')), { naam: 'Overgenomen' }, { merge: true }))
  })

  // CK-056 (L1): alle collecties, zodat een fout in één match-blok een test laat falen
  test('beheerder van een andere club: geen toevoegen, wijzigen of verwijderen in alle collecties', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2', 'leden', 'piet'), { rol: 'beheerder' })
      await setDoc(doc(a, ...pad('vermogens', 'v1')), { naam: 'Teamindeling', domeinId: 'speelt', volgorde: 1 })
      await setDoc(doc(a, ...pad('vermogensnamen', 'teamindeling')), { vermogenId: 'v1' })
    })
    const gevallen = [
      ['instellingen', 'profiel', P0D_PROFIEL, { naam: 'Overgenomen' }],
      ['bestuursfuncties', 'vz', { naam: 'Secretaris', volgorde: 9 }, { naam: 'Baas' }],
      ['structuurelementen', 'leden', { type: 'pijler', naam: 'Nieuw', volgorde: 9 }, { naam: 'Overgenomen' }],
      ['vermogens', 'v1', { naam: 'Nieuw', domeinId: 'speelt', volgorde: 9 }, { volgorde: 2 }],
      ['vermogensnamen', 'teamindeling', { vermogenId: 'v1' }, { vermogenId: 'v2' }],
      ['projecten', 'p1', P0D_PROJECT, { volgorde: 2 }],
      ['samenwerkingen', 's1', P0D_SAMEN, { volgorde: 2 }],
      ['commissies', 'c1', P0D_SAMEN, { volgorde: 2 }],
    ]
    for (const [col, id, nieuw, wijziging] of gevallen) {
      await assertFails(setDoc(doc(buiten, ...pad(col, 'van-buiten')), nieuw), `${col}: toevoegen`)
      await assertFails(updateDoc(doc(buiten, ...pad(col, id)), wijziging), `${col}: wijzigen`)
      await assertFails(deleteDoc(doc(buiten, ...pad(col, id))), `${col}: verwijderen`)
    }
    // Positieve controle (CK-057): dezelfde wijziging mag de eigen beheerder wel, dus de weigering hierboven komt door de club
    for (const [col, id, , wijziging] of gevallen) {
      if (col === 'vermogensnamen') continue   // naamdocumenten wijzigen alleen via een vermogen-transactie
      await assertSucceeds(updateDoc(doc(db, ...pad(col, id)), wijziging), `${col}: eigen beheerder wijzigt`)
    }
  })
})

describe('P0d: veldcontrole op instellingen, bestuursfuncties en structuurelementen', () => {
  const profiel = () => doc(db, ...pad('instellingen', 'profiel'))
  const domein = (id = 'x') => doc(db, ...pad('structuurelementen', id))
  const DOMEIN = { type: 'pijler', naam: 'Hockey', hashtag: '#HCASpeelt', bestuursfunctieId: 'vz', icoon: 'hcaspeelt', volgorde: 1 }

  test('clubprofiel: alleen naam, afkorting, slogan, maildomein, oprichtingsdatum en de twee logo\'s', async () => {
    await assertSucceeds(setDoc(profiel(), P0D_PROFIEL))
    await assertSucceeds(setDoc(profiel(), { naam: 'n'.repeat(100), afkorting: 'a'.repeat(20) }))
    await assertFails(setDoc(profiel(), { ...P0D_PROFIEL, beheerder: 'jan' }))
    await assertFails(setDoc(profiel(), { ...P0D_PROFIEL, seizoen: '2026–2027' }))   // vervallen (Paul, 18-12-2026)
    await assertFails(setDoc(profiel(), { kleur: 'rood' }, { merge: true }))
    await assertFails(setDoc(profiel(), { naam: '' }, { merge: true }))
    await assertFails(setDoc(profiel(), { naam: '   ' }, { merge: true }))
    await assertFails(setDoc(profiel(), { naam: 'n'.repeat(101) }, { merge: true }))
    await assertFails(setDoc(profiel(), { afkorting: 'a'.repeat(21) }, { merge: true }))
    await assertFails(setDoc(profiel(), { seizoen: 2026 }, { merge: true }))
    await assertFails(setDoc(profiel(), { naam: 'Hockey Club\u202E' }, { merge: true }))   // bidi-teken (CK-056)
    await assertSucceeds(setDoc(profiel(), { naam: 'Hockeyclub Ède-Zuid' }, { merge: true }))
  })

  test('logo: alleen PNG, JPEG of WebP als base64, met een maximale lengte', async () => {
    for (const soort of ['png', 'jpeg', 'webp']) {
      await assertSucceeds(setDoc(profiel(), { logo: `data:image/${soort};base64,iVBORw0KGgo=` }, { merge: true }), soort)
    }
    await assertSucceeds(setDoc(profiel(), { logo: png(LOGO_MAX_TEKENS - 'data:image/png;base64,'.length) }, { merge: true }))
    await assertFails(setDoc(profiel(), { logo: png(LOGO_MAX_TEKENS - 'data:image/png;base64,'.length + 1) }, { merge: true }))
    for (const logo of [
      'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/svg+xml,<svg onload=alert(1)>', 'data:image/gif;base64,R0lGOD',
      'data:image/png,ruw', 'data:image/png;base64,', 'data:image/png;base64,AA AA', 'data:image/png;base64,AA"><script>',
      'DATA:image/png;base64,AAAA', 'http://example.com/x.png', 'javascript:alert(1)', 42,
    ]) {
      await assertFails(setDoc(profiel(), { logo }, { merge: true }), String(logo))
      await assertFails(setDoc(profiel(), { logoDonker: logo }, { merge: true }), String(logo))
    }
  })

  test('oprichtingsdatum (CK-236): leeg of een datum als JJJJ-MM-DD', async () => {
    for (const oprichtingsdatum of ['', '1974-05-01', '2026-12-31']) {
      await assertSucceeds(setDoc(profiel(), { ...P0D_PROFIEL, oprichtingsdatum }), oprichtingsdatum)
      assert.equal(controleerProfiel({ oprichtingsdatum }).fouten.length, 0)
    }
    for (const oprichtingsdatum of ['1974', '01-05-1974', '1974-13-01', '1974-05-32', ' 1974-05-01', 1974, null]) {
      await assertFails(setDoc(profiel(), { ...P0D_PROFIEL, oprichtingsdatum }), String(oprichtingsdatum))
      assert.equal(controleerProfiel({ oprichtingsdatum }).fouten.length, 1)
    }
  })

  test('slogan (CK-266): leeg of tekst tot 100 tekens, zonder onzichtbare tekens', async () => {
    for (const slogan of ['', 'Samen Spelen. Samen Groeien. Samen Doen.', 's'.repeat(100)]) {
      await assertSucceeds(setDoc(profiel(), { ...P0D_PROFIEL, slogan }), slogan)
      assert.equal(controleerProfiel({ slogan }).fouten.length, 0)
    }
    for (const slogan of ['s'.repeat(101), 'Samen\u202E', 'Samen\nDoen', 7, null]) {
      await assertFails(setDoc(profiel(), { ...P0D_PROFIEL, slogan }), String(slogan))
      assert.equal(controleerProfiel({ slogan }).fouten.length, 1)
    }
  })

  test('logo voor donkere modus (CK-235): zelfde eisen, en samen met het logo max. 1.000.000 tekens', async () => {
    const kop = 'data:image/png;base64,'.length
    await assertSucceeds(setDoc(profiel(), { logoDonker: png(8) }))
    await assertSucceeds(setDoc(profiel(), { logoDonker: png(LOGO_MAX_TEKENS - kop) }))
    await assertFails(setDoc(profiel(), { logoDonker: png(LOGO_MAX_TEKENS - kop + 1) }))
    await assertSucceeds(setDoc(profiel(), { ...P0D_PROFIEL, logo: png(500000 - kop), logoDonker: png(500000 - kop) }))
    await assertFails(setDoc(profiel(), { ...P0D_PROFIEL, logo: png(500000 - kop), logoDonker: png(500001 - kop) }))
    assert.equal(controleerProfiel({ logo: png(500000 - kop), logoDonker: png(500000 - kop) }).fouten.length, 0)
    assert.equal(controleerProfiel({ logo: png(500000 - kop), logoDonker: png(500001 - kop) }).fouten.length, 1)
  })

  test('bestuursfuncties: alleen naam en volgorde', async () => {
    const col = collection(db, ...pad('bestuursfuncties'))
    await assertSucceeds(addDoc(col, { naam: 'Secretaris', volgorde: 2 }))
    await assertSucceeds(addDoc(col, { naam: 'Zonder volgorde' }))
    await assertFails(addDoc(col, { naam: 'Secretaris', volgorde: 2, persoon: 'Jan Jansen' }))
    await assertFails(addDoc(col, { naam: 'Secretaris', volgorde: '2' }))
    await assertFails(addDoc(col, { naam: 'Secretaris', volgorde: 0 }))
    await assertFails(addDoc(col, { naam: '   ', volgorde: 3 }))
    await assertFails(addDoc(col, { naam: ' x ', volgorde: 3 }))
    await assertFails(addDoc(col, { volgorde: 3 }))
    await assertFails(addDoc(col, { naam: 'Voorzitter\u202Eresiwe', volgorde: 3 }))   // bidi-teken (CK-056)
    await assertFails(addDoc(col, { naam: 'Secre\u0007taris', volgorde: 3 }))        // stuurteken
    await assertFails(addDoc(col, { naam: 'Secre\ntaris\nx', volgorde: 3 }))       // meerdere regeleinden
    await assertSucceeds(addDoc(col, { naam: 'Penningmeester – Café & Bar', volgorde: 4 }))
    await assertFails(updateDoc(doc(db, ...pad('bestuursfuncties', 'vz')), { email: 'vz@example.com' }))
  })

  test('domein: soort wijzigen van overkoepelend met bevat naar pijler kan, mits bevat weg gaat (CK-057)', async () => {
    await assertSucceeds(setDoc(domein('ov'), { type: 'overkoepelend', naam: 'Projecten', bevat: 'projecten', volgorde: 5 }))
    await assertFails(updateDoc(domein('ov'), { type: 'pijler' }))
    const { deleteField } = await import('firebase/firestore')
    await assertSucceeds(updateDoc(domein('ov'), { type: 'pijler', bevat: deleteField() }))
  })

  test('domein: geldige namen met accenten, leestekens en emoji mogen', async () => {
    for (const naam of ['Café & Bar – \'s-Hertogenbosch', 'Jeugd\u00A0O12', '🏑 Hockey', 'Oranje 🇳🇱', 'Top 👍🏽']) {
      await assertSucceeds(setDoc(domein('n'), { ...DOMEIN, naam }), naam)
    }
  })

  test('domein: toegestane velden en grenzen', async () => {
    await assertSucceeds(setDoc(domein('a'), DOMEIN))
    await assertSucceeds(setDoc(domein('b'), { ...DOMEIN, naam: 'x'.repeat(200), icoon: 'samenwerkingen', hashtag: `#${'h'.repeat(49)}` }))
    await assertSucceeds(setDoc(domein('c'), { ...DOMEIN, hashtag: '' }))
    await assertSucceeds(setDoc(domein('d'), { type: 'overkoepelend', naam: 'Projecten', bevat: 'projecten' }))
  })

  test('domein: weigert extra velden, lege naam, een omschrijving en ongeldige waarden', async () => {
    const weiger = [
      { verantwoordelijke: 'Voorzitter' }, { leden: ['Jan'] }, { email: 'x@example.com' },
      { naam: '' }, { naam: '   ' }, { naam: 'x'.repeat(201) }, { naam: 7 },
      { omschrijving: '' }, { omschrijving: 'Alles rond hockey' }, { omschrijving: 5 },
      { hashtag: 'HCASpeelt' }, { hashtag: '#HCA Speelt' }, { hashtag: '#' }, { hashtag: '#a#b' }, { hashtag: `#${'h'.repeat(50)}` },
      { icoon: 'i'.repeat(51) }, { icoon: 'stick' }, { icoon: 'HCASpeelt' }, { naam: 'Hockey\u202E' }, { naam: 'Hoc\u200Bkey' }, { naam: 'Hockey\n' }, { naam: 'a\nb\nc' }, { naam: 'Hoc\tkey\r\nclub' }, { naam: 'Hockey\u2028' }, { naam: '\uFEFFHockey' }, { naam: 'Hoc\u00ADkey' }, { naam: 'Hockey\u0085' }, { naam: 'Hoc\u2060key' }, { bestuursfunctieId: 'b'.repeat(101) }, { bestuursfunctieId: 3 },
      { volgorde: 0 }, { volgorde: 1.5 }, { volgorde: '1' }, { volgorde: 100001 },
      { type: 'iets' }, { bevat: 'commissies' }, { bevat: 'projecten' }, { type: 'domein', bevat: 'samenwerkingen' },
    ]
    for (const extra of weiger) await assertFails(setDoc(domein(), { ...DOMEIN, ...extra }), JSON.stringify(extra).slice(0, 60))
    const { naam, ...zonderNaam } = DOMEIN
    await assertFails(setDoc(domein(), zonderNaam))
    const { type, ...zonderType } = DOMEIN
    await assertFails(setDoc(domein(), zonderType))
    await assertFails(updateDoc(domein('leden'), { omschrijving: 'Nieuw' }))
    await assertFails(updateDoc(domein('leden'), { naam: ' ' }))
  })

  test('oud document met een onbekend veld: eerst opschonen, dan weer te bewerken', async () => {
    await admin(a => setDoc(doc(a, ...pad('structuurelementen', 'oud')), { type: 'domein', naam: 'Oud', verantwoordelijke: 'Voorzitter', volgorde: 4 }))
    await assertFails(updateDoc(domein('oud'), { volgorde: 5 }))
    const { deleteField } = await import('firebase/firestore')
    await assertSucceeds(updateDoc(domein('oud'), { verantwoordelijke: deleteField() }))
    await assertSucceeds(updateDoc(domein('oud'), { volgorde: 5 }))
  })

  test('de JavaScript-spiegel (scripts/lib/p0d-velden.mjs) oordeelt zoals de regels', async () => {
    const gevallen = [
      ['instellingen', 'profiel', controleerProfiel, P0D_PROFIEL],
      ['instellingen', 'profiel', controleerProfiel, { ...P0D_PROFIEL, kleur: 'rood' }],
      ['instellingen', 'profiel', controleerProfiel, { naam: ' ' }],
      ['instellingen', 'profiel', controleerProfiel, { logo: 'data:image/svg+xml;base64,PHN2Zz4=' }],
      ['instellingen', 'profiel', controleerProfiel, { logo: 'data:image/webp;base64,UklGR==' }],
      ['bestuursfuncties', 'f', controleerBestuursfunctie, { naam: 'Secretaris', volgorde: 2 }],
      ['bestuursfuncties', 'f', controleerBestuursfunctie, { naam: 'S', volgorde: 2 }],
      ['bestuursfuncties', 'f', controleerBestuursfunctie, { naam: '   ', volgorde: 2 }],
      ['bestuursfuncties', 'f', controleerBestuursfunctie, { naam: 'Secretaris', persoon: 'Jan' }],
      ['structuurelementen', 'd', controleerDomein, DOMEIN],
      ['structuurelementen', 'd', controleerDomein, { ...DOMEIN, verantwoordelijke: 'x' }],
      ['structuurelementen', 'd', controleerDomein, { ...DOMEIN, omschrijving: 'Oud' }],
      ['structuurelementen', 'd', controleerDomein, { ...DOMEIN, hashtag: '#a b' }],
      ['structuurelementen', 'd', controleerDomein, { ...DOMEIN, naam: '' }],
      ['structuurelementen', 'd', controleerDomein, { type: 'overkoepelend', naam: 'P', bevat: 'samenwerkingen' }],
      ['structuurelementen', 'd', controleerDomein, { naam: 'Zonder type' }],
    ]
    for (const [c, id, check, data] of gevallen) {
      const { onbekend, fouten } = check(data)
      const goed = onbekend.length === 0 && fouten.length === 0
      const ref = doc(db, ...pad(c, id))
      await (goed ? assertSucceeds : assertFails)(setDoc(ref, data), `${c} ${JSON.stringify(data).slice(0, 60)}`)
      await admin(a => deleteDoc(doc(a, ...pad(c, id))))
    }
  })

  test('controleerP0d: meldt een ontbrekende beheerrol en ruimt alleen onbekende velden op', () => {
    const r = controleerP0d({
      rol: 'lid',
      profiel: { ...P0D_PROFIEL, kleur: 'rood' },
      functies: [{ id: 'vz', data: { naam: 'Voorzitter', volgorde: 1 } }],
      domeinen: [
        { id: 'a', data: DOMEIN },
        { id: 'b', data: { type: 'domein', naam: 'Oud', verantwoordelijke: 'Voorzitter' } },
        { id: 'c', data: { type: 'domein', naam: 'Lang', hashtag: '#a b' } },
        { id: 'd', data: { type: 'domein', naam: 'Met id', id: 'nep' } },
      ],
    })
    assert.equal(r.afwijkingen.length, 2)
    assert.match(r.afwijkingen[0], /niet "beheerder"/)
    assert.match(r.afwijkingen[1], /structuurelementen\/c .*hashtag/)
    assert.deepEqual(r.herstel.map(h => [h.pad, h.velden]), [['instellingen/profiel', ['kleur']], ['structuurelementen/b', ['verantwoordelijke']], ['structuurelementen/d', ['id']]])
    assert.deepEqual(controleerP0d({ rol: 'beheerder', profiel: null, functies: [], domeinen: [] }), { afwijkingen: [], herstel: [] })
  })
})

// ── P0c: gebruikers en leden zijn vanuit de app alleen te lezen, en alleen je eigen document ──
describe('P0c: gebruikers, leden en het clubdocument', () => {
  beforeEach(async () => {
    await admin(async a => {
      await setDoc(doc(a, 'gebruikers', 'kees'), { clubId: CLUB })
      await setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lid' })
    })
  })
  const kees = () => env.authenticatedContext('kees').firestore()

  test('je eigen documenten lezen mag', async () => {
    await assertSucceeds(getDoc(doc(db, 'gebruikers', 'jan')))
    await assertSucceeds(getDoc(doc(db, ...pad('leden', 'jan'))))
    await assertSucceeds(getDoc(doc(db, 'clubs', CLUB)))
  })
  test('zelf gebruikers/{uid} schrijven: geweigerd (ook je eigen, ook naar een andere club)', async () => {
    await assertFails(setDoc(doc(db, 'gebruikers', 'jan'), { clubId: 'club2' }))
    await assertFails(updateDoc(doc(db, 'gebruikers', 'jan'), { clubId: 'club2' }))
    await assertFails(deleteDoc(doc(db, 'gebruikers', 'jan')))
    await assertFails(setDoc(doc(buiten, 'gebruikers', 'piet'), { clubId: CLUB }))
  })
  test('zelf leden/{uid} aanmaken: geweigerd', async () => {
    await assertFails(setDoc(doc(buiten, ...pad('leden', 'piet')), { rol: 'beheerder' }))
    await assertFails(setDoc(doc(buiten, ...pad('leden', 'piet')), { rol: 'lid' }))
    await assertFails(setDoc(doc(db, ...pad('leden', 'nieuw')), { rol: 'lid' }))
  })
  test('je rol ophogen of je lidmaatschap weghalen: geweigerd', async () => {
    await assertFails(updateDoc(doc(kees(), ...pad('leden', 'kees')), { rol: 'beheerder' }))
    await assertFails(setDoc(doc(kees(), ...pad('leden', 'kees')), { rol: 'beheerder' }))
    await assertFails(updateDoc(doc(db, ...pad('leden', 'jan')), { rol: 'eigenaar' }))
    await assertFails(deleteDoc(doc(kees(), ...pad('leden', 'kees'))))
  })
  test('clubs/{id} schrijven: geweigerd, ook voor een beheerder', async () => {
    await assertFails(updateDoc(doc(db, 'clubs', CLUB), { naam: 'Overgenomen' }))
    await assertFails(setDoc(doc(db, 'clubs', 'club3'), { naam: 'Nieuwe club' }))
    await assertFails(deleteDoc(doc(db, 'clubs', CLUB)))
    await assertFails(getDoc(doc(buiten, 'clubs', CLUB)))
  })
  test('het document van een ander lezen: geweigerd (een beheerder leest wel de gebruikers van de club, CK-226)', async () => {
    await assertFails(getDoc(doc(db, 'gebruikers', 'kees')))
    await assertSucceeds(getDoc(doc(db, ...pad('leden', 'kees'))))
    await assertFails(getDoc(doc(kees(), ...pad('leden', 'jan'))))
    await assertFails(getDocs(collection(kees(), ...pad('leden'))))
    await assertFails(getDocs(collection(db, 'gebruikers')))
  })
  test('niet ingelogd: niets te lezen', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertFails(getDoc(doc(anoniem, 'gebruikers', 'jan')))
    await assertFails(getDoc(doc(anoniem, ...pad('instellingen', 'profiel'))))
    await assertFails(getDocs(collection(anoniem, ...pad('structuurelementen'))))
  })
})

// ── Omgevingsguard (src/omgeving.js, gebruikt door src/firebase.js) ──
describe('omgevingsguard', () => {
  const config = (projectId, anders = {}) => ({
    apiKey: 'sleutel', authDomain: `${projectId}.firebaseapp.com`, projectId,
    storageBucket: `${projectId}.appspot.com`, messagingSenderId: '123', appId: '1:123:web:abc', ...anders,
  })
  const TEST = 'svn10-clubkompas-test'
  const g = invoer => bepaalOmgeving({ dev: false, modus: 'production', label: '', vercelEnv: '', modusSleutels: [], ...invoer })

  test('lokaal: npm run dev tegen test, dev:productie tegen productie', () => {
    assert.deepEqual(g({ dev: true, modus: 'test', config: config(TEST), modusSleutels: FIREBASE_SLEUTELS }),
      { soort: 'ontwikkel', label: 'Ontwikkel', configFout: null, labelWijktAf: false, liveOnvolledig: false })
    const p = g({ dev: true, modus: 'productie', config: config(PRODUCTIE_PROJECT_ID) })
    assert.equal(p.soort, 'productie-lokaal')
    assert.equal(p.configFout, null)
  })
  test('lokaal: productieproject zonder modus productie stopt', () => {
    assert.equal(g({ dev: true, modus: 'test', config: config(PRODUCTIE_PROJECT_ID), modusSleutels: FIREBASE_SLEUTELS }).configFout, 'productie-lokaal')
    assert.equal(g({ dev: true, modus: 'development', config: config(PRODUCTIE_PROJECT_ID) }).configFout, 'productie-lokaal')
  })
  test('lokaal: gemengde of onvolledige config stopt', () => {
    assert.equal(g({ dev: true, modus: 'test', config: config(TEST), modusSleutels: FIREBASE_SLEUTELS.slice(1) }).configFout, 'gemengde-config')
    assert.equal(g({ dev: true, modus: 'test', config: config(TEST, { authDomain: 'svn10-clubkompas.firebaseapp.com' }), modusSleutels: FIREBASE_SLEUTELS }).configFout, 'gemengde-config')
    assert.equal(g({ dev: true, modus: 'test', config: config(TEST, { appId: '1:999:web:abc' }), modusSleutels: FIREBASE_SLEUTELS }).configFout, 'gemengde-config')
    assert.equal(g({ dev: true, modus: 'test', config: config(TEST, { apiKey: '' }), modusSleutels: FIREBASE_SLEUTELS }).configFout, 'gemengde-config')
  })
  test('geen project: geen-config', () => {
    assert.equal(g({ config: config('') }).configFout, 'geen-config')
    assert.equal(g({ dev: true, modus: 'test', config: config('') }).configFout, 'geen-config')
  })
  test('Vercel Production: altijd productie, breekt nooit op een onvolledige config', () => {
    const live = g({ vercelEnv: 'production', label: 'productie', config: config(PRODUCTIE_PROJECT_ID) })
    assert.deepEqual([live.soort, live.configFout, live.labelWijktAf], ['productie', null, false])
    assert.equal(g({ vercelEnv: 'production', label: 'test', config: config(PRODUCTIE_PROJECT_ID) }).soort, 'productie')
    const half = g({ vercelEnv: 'production', label: 'productie', config: config(PRODUCTIE_PROJECT_ID, { apiKey: '' }) })
    assert.deepEqual([half.configFout, half.liveOnvolledig], [null, true])
  })
  test('Vercel Preview met het productieproject: stopt (test-met-productie)', () => {
    assert.equal(g({ vercelEnv: 'preview', label: 'productie', config: config(PRODUCTIE_PROJECT_ID) }).configFout, 'test-met-productie')
    assert.equal(g({ vercelEnv: 'preview', label: 'ontwikkel', config: config(PRODUCTIE_PROJECT_ID) }).configFout, 'test-met-productie')
  })
  test('Vercel Preview met het testproject: test, met balk', () => {
    const r = g({ vercelEnv: 'preview', label: 'test', config: config(TEST) })
    assert.deepEqual([r.soort, r.configFout, r.labelWijktAf], ['test', null, false])
    assert.equal(g({ vercelEnv: 'preview', label: 'test', config: config(TEST, { appId: '1:999:web:abc' }) }).configFout, 'gemengde-config')
  })
  test('lokale build (vite build, geen Vercel): label bepaalt test of ontwikkel; afwijkend label geeft alleen een waarschuwing', () => {
    const bewust = g({ modus: 'productie', label: 'productie', config: config(PRODUCTIE_PROJECT_ID) })
    assert.deepEqual([bewust.soort, bewust.configFout], ['productie', null])
    assert.equal(g({ label: 'test', config: config(PRODUCTIE_PROJECT_ID) }).configFout, 'test-met-productie')
    const r = g({ label: 'productie', config: config(TEST) })
    assert.deepEqual([r.soort, r.labelWijktAf, r.configFout], ['test', true, null])
  })
  test('lokale build met het productieproject zonder --mode productie: stopt (CK-180, L1)', () => {
    assert.equal(g({ label: 'productie', config: config(PRODUCTIE_PROJECT_ID) }).configFout, 'test-met-productie')
    assert.equal(g({ label: '', config: config(PRODUCTIE_PROJECT_ID) }).configFout, 'test-met-productie')
    assert.equal(g({ modus: 'test', label: '', config: config(PRODUCTIE_PROJECT_ID), modusSleutels: FIREBASE_SLEUTELS }).configFout, 'test-met-productie')
  })
  test('lokale build in modus test met een ontbrekende sleutel in het modusbestand: stopt (CK-180, L1)', () => {
    assert.equal(g({ modus: 'test', label: 'test', config: config(TEST), modusSleutels: FIREBASE_SLEUTELS.slice(1) }).configFout, 'gemengde-config')
    assert.equal(g({ modus: 'test', label: 'test', config: config(TEST), modusSleutels: FIREBASE_SLEUTELS }).configFout, null)
  })
})


// ── Activiteiten (CK-170) en uitvoeringen (CK-172) ──
const ACTIVITEIT = { naam: 'Clubdag 2027', soort: 'evenement', vermogenIds: ['v1'], commissieId: '' }
const UITVOERING = { begindatum: '2027-06-12', einddatum: '' }

const gemeenschappelijk = async () => {
  await admin(async a => {
    await setDoc(doc(a, 'gebruikers', 'kees'), { clubId: CLUB })
    await setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lid' })
    await setDoc(doc(a, ...pad('vermogens', 'v1')), { naam: 'Teamindeling', domeinId: 'speelt', volgorde: 1 })
    await setDoc(doc(a, ...pad('vermogens', 'v2')), { naam: 'Ledenwerving', domeinId: 'leden', volgorde: 1 })
    await setDoc(doc(a, ...pad('commissies', 'c1')), { naam: 'Activiteitencommissie', bestuursfunctieId: '', volgorde: 1 })
  })
  return env.authenticatedContext('kees').firestore()
}

describe('CK-170 activiteiten: app-functies', () => {
  test('soorten en labels', () => {
    assert.deepEqual(ACTIVITEIT_SOORTEN.map(([k]) => k), ['toernooi', 'clinic', 'evenement', 'bijeenkomst', 'opleiding', 'actie', 'overig'])
    assert.equal(ACTIVITEIT_SOORT_LABEL.clinic, 'Clinic of training')
    assert.equal(activiteitSoortLabel({ soort: 'feest' }), 'Onbekende soort')   // CK-221: was Overig
  })
  test('datumTekst volgens het ontwerp', () => {
    assert.equal(datumTekst('2027-03-12', ''), '12 mrt 2027')
    assert.equal(datumTekst('2027-03-12', '2027-03-12'), '12 mrt 2027')
    assert.equal(datumTekst('2027-03-12', '2027-03-14'), '12 – 14 mrt 2027')
    assert.equal(datumTekst('2027-03-30', '2027-04-02'), '30 mrt – 2 apr 2027')
    assert.equal(datumTekst('2026-12-30', '2027-01-02'), '30 dec 2026 – 2 jan 2027')
    assert.equal(datumTekst('', ''), '')
  })
  test('uitvoeringDatumFout (en de oude naam activiteitDatumFout): begin verplicht, eind niet vóór begin, eind leeg mag', () => {
    assert.equal(activiteitDatumFout, uitvoeringDatumFout)
    assert.deepEqual(uitvoeringDatumFout('', ''), { begin: 'Vul een begindatum in.' })
    assert.deepEqual(uitvoeringDatumFout('2027-03-12', '2027-03-11'), { eind: 'De einddatum ligt vóór de begindatum.' })
    assert.deepEqual(uitvoeringDatumFout('2027-03-12', ''), {})
    assert.deepEqual(uitvoeringDatumFout('2027-03-12', '2027-03-12'), {})
    assert.equal(uitvoeringDatumFout('2027-13-01', '').begin, 'Vul een hele datum in.')
  })
  test('activiteitBezet: op de hele club, hoofdletters en spaties tellen niet, eigen id telt niet', () => {
    const l = [{ id: 'a', naam: 'Clubdag 2027' }, { id: 'b', naam: 'ALV' }]
    assert.ok(activiteitBezet(l, 'clubdag  2027 '))
    assert.ok(activiteitBezet(l, 'CLUBDAG 2027', 'x'))
    assert.ok(activiteitBezet(l, 'alv'))
    assert.ok(!activiteitBezet(l, 'ALV', 'b'))
    assert.ok(!activiteitBezet(l, 'Clubdag 2028'))
    assert.ok(!activiteitBezet([], 'Clubdag 2027'))
  })
  test('sorteerActiviteiten zonder uitvoeringen: op naam met nl-volgorde', () => {
    const l = [{ id: 'a', naam: 'Één' }, { id: 'b', naam: 'Echt' }, { id: 'c', naam: 'Oud' }, { id: 'd', naam: 'ALV' }]
    assert.deepEqual(sorteerActiviteiten(l).map(x => x.id), ['d', 'b', 'a', 'c'])
  })
  test('activiteitVelden en de spiegel van de regels: vier velden, geen datums', () => {
    assert.deepEqual(activiteitVelden({ naam: 'X y', soort: 'actie', vermogenIds: ['v1'], begindatum: '2027-01-01' }),
      { naam: 'X y', soort: 'actie', vermogenIds: ['v1'], commissieId: '' })
    assert.ok(geldigeActiviteit(ACTIVITEIT))
    assert.ok(geldigeActiviteit({ id: 'a1', ...ACTIVITEIT }))
    assert.ok(!geldigeActiviteit({ ...ACTIVITEIT, omschrijving: '' }))
    assert.ok(!geldigeActiviteit({ ...ACTIVITEIT, begindatum: '2027-06-12' }))
    assert.ok(!geldigeActiviteit({ ...ACTIVITEIT, vermogenIds: [] }))
    assert.ok(!geldigeActiviteit({ ...ACTIVITEIT, soort: 'feest' }))
  })
})

describe('CK-170 activiteiten: regels', () => {
  let kees
  const r = (fs, id = 'a1') => doc(fs, ...pad('activiteiten', id))
  beforeEach(async () => { kees = await gemeenschappelijk() })

  test('beheerder: aanmaken, bewerken en verwijderen via de app-functies', async () => {
    const { id } = await assertSucceeds(voegActiviteitToe(db, CLUB, ACTIVITEIT))
    assert.deepEqual(await lees('activiteiten', id), ACTIVITEIT)
    const nieuw = { ...ACTIVITEIT, soort: 'toernooi', vermogenIds: ['v2'], commissieId: 'c1' }
    await assertSucceeds(bewerkActiviteit(db, CLUB, id, nieuw))
    assert.deepEqual(await lees('activiteiten', id), nieuw)
    assert.equal((await laadActiviteiten(db, CLUB)).length, 1)
    assert.equal((await laadActiviteitenVanVermogen(db, CLUB, 'v2')).length, 1)
    assert.equal((await laadActiviteitenVanVermogen(db, CLUB, 'v1')).length, 0)
    assert.equal(await telActiviteitenVanCommissie(db, CLUB, 'c1'), 1)
    assert.equal(await assertSucceeds(verwijderActiviteit(db, CLUB, id)), 0)
    assert.equal((await fout(verwijderActiviteit(db, CLUB, id))).code, 'activiteit-weg')
    assert.equal((await fout(bewerkActiviteit(db, CLUB, id, ACTIVITEIT))).code, 'activiteit-weg')
    assert.equal(await telActiviteitenVanCommissie(db, CLUB, 'c1'), 0)
  })

  test('bewerken van een oud document met datums: de datums gaan mee weg', async () => {
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), { ...ACTIVITEIT, begindatum: '2027-06-12', einddatum: '' }))
    await assertFails(updateDoc(r(db), { naam: 'Clubdag 2028' }))
    await assertSucceeds(bewerkActiviteit(db, CLUB, 'a1', { ...ACTIVITEIT, naam: 'Clubdag 2028' }))
    assert.deepEqual(await lees('activiteiten', 'a1'), { ...ACTIVITEIT, naam: 'Clubdag 2028' })
  })

  test('lid zonder beheerrol leest, maar schrijft niet; niet-lid leest niet', async () => {
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), ACTIVITEIT))
    await assertSucceeds(getDocs(collection(kees, ...pad('activiteiten'))))
    await assertSucceeds(getDoc(r(kees)))
    await assertFails(addDoc(collection(kees, ...pad('activiteiten')), ACTIVITEIT))
    await assertFails(setDoc(r(kees, 'a2'), ACTIVITEIT))
    await assertFails(updateDoc(r(kees), { naam: 'Andere naam' }))
    await assertFails(deleteDoc(r(kees)))
    await assertFails(getDocs(collection(buiten, ...pad('activiteiten'))))
    await assertFails(getDoc(r(buiten)))
    await assertFails(setDoc(r(buiten, 'a3'), ACTIVITEIT))
    await assertFails(deleteDoc(r(buiten)))
  })

  test('extra of ontbrekend veld: geweigerd, ook begindatum of einddatum', async () => {
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, omschrijving: 'Met Jan en Piet' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, volgorde: 1 }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, begindatum: '2027-06-12' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, einddatum: '' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, begindatum: '2027-06-12', einddatum: '' }))
    for (const veld of Object.keys(ACTIVITEIT)) {
      const { [veld]: _, ...zonder } = ACTIVITEIT
      await assertFails(setDoc(r(db), zonder))
    }
    await assertSucceeds(setDoc(r(db), ACTIVITEIT))
  })

  test('soort: alleen de vaste lijst', async () => {
    for (const soort of ['feest', '', 'Toernooi', 1]) await assertFails(setDoc(r(db), { ...ACTIVITEIT, soort }))
    for (const [soort] of ACTIVITEIT_SOORTEN) await assertSucceeds(setDoc(r(db), { ...ACTIVITEIT, soort }))
  })

  test('vermogenIds: precies één bestaand vermogen in een lijst', async () => {
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: [] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['v1', 'v2'] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: 'v1' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: [''] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: [1] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['x'.repeat(101)] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['bestaat-niet'] }))
    await assertSucceeds(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['v2'] }))
  })

  test('commissieId: leeg of een bestaande commissie', async () => {
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, commissieId: 'bestaat-niet' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, commissieId: 'x'.repeat(101) }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, commissieId: null }))
    await assertSucceeds(setDoc(r(db), { ...ACTIVITEIT, commissieId: 'c1' }))
  })

  test('naam: 2-100 tekens, geen onzichtbare tekens, getrimd en zonder dubbele spaties', async () => {
    for (const naam of ['A', 'x'.repeat(101), 'Club​dag', 'Club‮dag', '﻿Clubdag', ' Clubdag', 'Club  dag', '-Clubdag', 'Clubdag 🎉', 'Club<b>dag']) {
      await assertFails(setDoc(r(db), { ...ACTIVITEIT, naam }))
    }
    for (const naam of ['xy', 'x'.repeat(100), 'Oud-en-nieuw (jeugd) 26/27']) await assertSucceeds(setDoc(r(db), { ...ACTIVITEIT, naam }))
  })

  test('bewerken met een verdwenen vermogen: geweigerd tot er een ander vermogen is gekozen', async () => {
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), ACTIVITEIT))
    await admin(a => deleteDoc(doc(a, ...pad('vermogens', 'v1'))))
    await assertFails(updateDoc(r(db), { naam: 'Clubdag 2027 jeugd' }))
    await assertSucceeds(updateDoc(r(db), { naam: 'Clubdag 2027 jeugd', vermogenIds: ['v2'] }))
  })

  test('paden in een id: niet naar een andere club en niet naar een subdocument', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2', 'commissies', 'c9'), { naam: 'Vreemde commissie', bestuursfunctieId: '', volgorde: 1 })
      await setDoc(doc(a, 'clubs', 'club2', 'vermogens', 'v9'), { naam: 'Vreemd vermogen', domeinId: 'x', volgorde: 1 })
      await setDoc(doc(a, ...pad('vermogens', 'v1', 'sub', 'x')), { iets: 1 })
      await setDoc(doc(a, ...pad('commissies', 'c1', 'sub', 'x')), { iets: 1 })
    })
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, commissieId: '../../club2/commissies/c9' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, commissieId: 'c1/sub/x' }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['../../club2/vermogens/v9'] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['v1/sub/x'] }))
  })

  test('verplicht veld weghalen met deleteField of een null in vermogenIds: geweigerd', async () => {
    const { deleteField } = await import('firebase/firestore')
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), ACTIVITEIT))
    for (const veld of Object.keys(ACTIVITEIT)) await assertFails(updateDoc(r(db), { [veld]: deleteField() }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: ['v1', null] }))
    await assertFails(setDoc(r(db), { ...ACTIVITEIT, vermogenIds: [null] }))
    await assertSucceeds(updateDoc(r(db), { commissieId: 'c1' }))
  })

  test('andere club: geen verwijzing naar een vermogen of commissie van club1', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2'), { naam: 'Andere club' })
      await setDoc(doc(a, 'clubs', 'club2', 'leden', 'jan'), { rol: 'beheerder' })
    })
    await assertFails(setDoc(doc(db, 'clubs', 'club2', 'activiteiten', 'a1'), ACTIVITEIT))
    await assertFails(setDoc(doc(db, 'clubs', 'club2', 'activiteiten', 'a1'), { ...ACTIVITEIT, vermogenIds: ['../../club1/vermogens/v1'] }))
  })
})

describe('CK-172 uitvoeringen: pure functies', () => {
  const VANDAAG = '2026-11-25'
  const u = (id, begindatum, einddatum = '', activiteitId = 'a1') => ({ id, activiteitId, begindatum, einddatum })

  test('vandaagTekst: de lokale datum, met voorloopnullen, zonder UTC', () => {
    assert.equal(vandaagTekst(new Date(2026, 10, 25, 23, 59)), '2026-11-25')
    assert.equal(vandaagTekst(new Date(2027, 0, 1, 0, 1)), '2027-01-01')
    assert.equal(vandaagTekst(new Date(2027, 2, 9, 12)), '2027-03-09')
    assert.match(vandaagTekst(), /^\d{4}-\d{2}-\d{2}$/)
  })

  test('uitvoeringStand: de grens op vandaag', () => {
    assert.equal(uitvoeringStand(u('x', VANDAAG), VANDAAG), 'bezig')
    assert.equal(uitvoeringStand(u('x', '2026-11-24'), VANDAAG), 'voorbij')
    assert.equal(uitvoeringStand(u('x', '2026-11-26'), VANDAAG), 'komend')
    assert.equal(uitvoeringStand(u('x', '2026-11-20', VANDAAG), VANDAAG), 'bezig')
    assert.equal(uitvoeringStand(u('x', '2026-11-20', '2026-11-24'), VANDAAG), 'voorbij')
  })

  test('eerstvolgendeUitvoering: bezig, komend, voorbij en geen', () => {
    assert.deepEqual(eerstvolgendeUitvoering([], VANDAAG), { stand: 'geen', uitvoering: null })
    assert.deepEqual(eerstvolgendeUitvoering(undefined, VANDAAG), { stand: 'geen', uitvoering: null })
    const bezig = eerstvolgendeUitvoering([u('k', '2027-03-12'), u('b', '2026-11-24', '2026-11-26'), u('v', '2026-02-03')], VANDAAG)
    assert.deepEqual([bezig.stand, bezig.uitvoering.id], ['bezig', 'b'])
    const vandaag = eerstvolgendeUitvoering([u('k', '2027-03-12'), u('d', VANDAAG)], VANDAAG)
    assert.deepEqual([vandaag.stand, vandaag.uitvoering.id], ['bezig', 'd'])
    const komend = eerstvolgendeUitvoering([u('k2', '2027-06-17'), u('k1', '2027-03-12'), u('v', '2026-02-03')], VANDAAG)
    assert.deepEqual([komend.stand, komend.uitvoering.id], ['komend', 'k1'])
    const morgen = eerstvolgendeUitvoering([u('m', '2026-11-26')], VANDAAG)
    assert.equal(morgen.stand, 'komend')
    const voorbij = eerstvolgendeUitvoering([u('v1', '2026-02-03'), u('v2', '2026-10-01', '2026-10-03'), u('gisteren', '2026-11-24')], VANDAAG)
    assert.deepEqual([voorbij.stand, voorbij.uitvoering.id], ['voorbij', 'gisteren'])
    const ongeldig = eerstvolgendeUitvoering([u('x', ''), u('y', '2027-3-1')], VANDAAG)
    assert.equal(ongeldig.stand, 'geen')
  })

  test('sorteerUitvoeringen: begindatum, einddatum, id; richting nieuw is precies andersom', () => {
    const l = () => [u('c', '2027-03-12', '2027-03-14'), u('a', '2026-02-03'), u('b', '2027-03-12'), u('d', '2027-03-12', '2027-03-14')]
    assert.deepEqual(sorteerUitvoeringen(l()).map(x => x.id), ['a', 'b', 'c', 'd'])
    assert.deepEqual(sorteerUitvoeringen(l(), 'oud').map(x => x.id), ['a', 'b', 'c', 'd'])
    assert.deepEqual(sorteerUitvoeringen(l(), 'nieuw').map(x => x.id), ['d', 'c', 'b', 'a'])
    assert.deepEqual(sorteerUitvoeringen(l(), 'onzin').map(x => x.id), ['a', 'b', 'c', 'd'])
  })

  test('uitvoeringenPerActiviteit: een Map op activiteitId, elke lijst op datum', () => {
    const per = uitvoeringenPerActiviteit([u('2', '2027-03-12', '', 'a1'), u('1', '2026-02-03', '', 'a1'), u('3', '2027-01-01', '', 'a2')])
    assert.deepEqual([...per.keys()].sort(), ['a1', 'a2'])
    assert.deepEqual(per.get('a1').map(x => x.id), ['1', '2'])
    assert.equal(per.get('a3'), undefined)
  })

  test('sorteerActiviteiten met uitvoeringen: bezig/komend op datum, dan voorbij (recent eerst), dan geen op naam', () => {
    const acts = [
      { id: 'kerst', naam: 'Kerstborrel' },
      { id: 'jeugd', naam: 'Jeugdclinic' },
      { id: 'alv', naam: 'ALV' },
      { id: 'clubdag', naam: 'Clubdag' },
      { id: 'oud', naam: 'Oud toernooi' },
      { id: 'b', naam: 'Borrel' },
      { id: 'a', naam: 'Aperitief' },
      { id: 'zz', naam: 'Zomerkamp' },
    ]
    const per = uitvoeringenPerActiviteit([
      u('1', '2026-02-03', '', 'alv'), u('2', '2027-03-12', '', 'alv'),
      u('3', '2026-11-24', '2026-11-26', 'clubdag'),
      u('4', '2026-10-03', '', 'jeugd'),
      u('5', '2025-05-01', '', 'oud'),
      u('6', '2027-03-12', '', 'b'), u('7', '2027-03-12', '', 'a'),
    ])
    assert.deepEqual(sorteerActiviteiten(acts, per, VANDAAG).map(x => x.id), ['clubdag', 'alv', 'a', 'b', 'jeugd', 'oud', 'kerst', 'zz'])
  })

  test('uitvoeringBezet: dezelfde begindatum bij een andere uitvoering', () => {
    const l = [u('1', '2027-03-12', '2027-03-14'), u('2', '2027-06-17')]
    assert.ok(uitvoeringBezet(l, '2027-03-12'))
    assert.ok(!uitvoeringBezet(l, '2027-03-12', '1'))
    assert.ok(!uitvoeringBezet(l, '2027-03-13'))
    assert.ok(!uitvoeringBezet([], '2027-03-12'))
  })

  test('uitvoeringVelden en de spiegel van de regels', () => {
    assert.deepEqual(uitvoeringVelden({ activiteitId: 'a1', begindatum: '2027-03-12' }), { activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '' })
    const g = { activiteitId: 'a1', ...UITVOERING }
    assert.ok(geldigeUitvoering(g))
    assert.ok(geldigeUitvoering({ id: 'u1', ...g }))
    assert.ok(!geldigeUitvoering({ ...g, status: 'gepland' }))
    assert.ok(!geldigeUitvoering({ ...g, begindatum: '' }))
    assert.ok(!geldigeUitvoering({ ...g, einddatum: '2027-06-11' }))
    assert.ok(!geldigeUitvoering({ ...g, activiteitId: '' }))
    assert.ok(!geldigeUitvoering({ ...g, activiteitId: 'x'.repeat(101) }))
  })
})

describe('CK-172 uitvoeringen: omzetscript (plan)', () => {
  const V = [{ id: 'v1' }]
  const C = [{ id: 'c1' }]
  test('oude datums worden één uitvoering met het id van de activiteit; nieuwe activiteiten blijven ongemoeid', () => {
    const { omzetten, afwijkingen } = planOmzetting({
      activiteiten: [
        { id: 'a1', ...ACTIVITEIT, begindatum: '2027-03-12', einddatum: '2027-03-14' },
        { id: 'a2', ...ACTIVITEIT, naam: 'ALV', begindatum: '2027-06-01', einddatum: '' },
        { id: 'a3', ...ACTIVITEIT, naam: 'Nieuw' },
      ],
      uitvoeringen: [],
      vermogens: V,
      commissies: C,
    })
    assert.deepEqual(afwijkingen, [])
    assert.deepEqual(omzetten.map(o => [o.activiteitId, o.datum, o.uitvoering, o.velden]), [
      ['a1', '12 – 14 mrt 2027', { activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '2027-03-14' }, ['begindatum', 'einddatum']],
      ['a2', '1 jun 2027', { activiteitId: 'a2', begindatum: '2027-06-01', einddatum: '' }, ['begindatum', 'einddatum']],
    ])
  })
  test('bestaat de uitvoering al: alleen de oude velden weg (tweede keer draaien maakt geen dubbele)', () => {
    const { omzetten } = planOmzetting({
      activiteiten: [{ id: 'a1', ...ACTIVITEIT, begindatum: '2027-03-12' }],
      uitvoeringen: [{ id: 'a1', activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '' }],
    })
    assert.deepEqual(omzetten.map(o => [o.uitvoering, o.velden]), [[null, ['begindatum']]])
    const tweede = planOmzetting({ activiteiten: [{ id: 'a1', ...ACTIVITEIT }], uitvoeringen: [{ id: 'a1', activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '' }] })
    assert.deepEqual(tweede, { omzetten: [], afwijkingen: [] })
  })
  test('bestaande uitvoering met hetzelfde id maar een andere activiteit of andere datums: overgeslagen en blokkerend', () => {
    const { omzetten, afwijkingen } = planOmzetting({
      activiteiten: [
        { id: 'a1', ...ACTIVITEIT, naam: 'Andere activiteit', begindatum: '2027-03-12' },
        { id: 'a2', ...ACTIVITEIT, naam: 'Andere begindatum', begindatum: '2027-03-12' },
        { id: 'a3', ...ACTIVITEIT, naam: 'Andere einddatum', begindatum: '2027-03-12', einddatum: '2027-03-14' },
        { id: 'a4', ...ACTIVITEIT, naam: 'Klopt', begindatum: '2027-03-12', einddatum: '2027-03-14' },
      ],
      uitvoeringen: [
        { id: 'a1', activiteitId: 'a9', begindatum: '2027-03-12', einddatum: '' },
        { id: 'a2', activiteitId: 'a2', begindatum: '2027-03-13', einddatum: '' },
        { id: 'a3', activiteitId: 'a3', begindatum: '2027-03-12', einddatum: '' },
        { id: 'a4', activiteitId: 'a4', begindatum: '2027-03-12', einddatum: '2027-03-14' },
      ],
    })
    assert.deepEqual(omzetten.map(o => [o.activiteitId, o.uitvoering]), [['a4', null]])
    const overgeslagen = afwijkingen.filter(a => a.soort === 'bestaande-uitvoering')
    assert.deepEqual(overgeslagen.map(a => a.activiteitId), ['a1', 'a2', 'a3'])
    assert.ok(overgeslagen.every(a => BLOKKEREND.has(a.soort)))
  })
  test('ongeldige datums en verdwenen verwijzingen: overgeslagen en gemeld', () => {
    const { omzetten, afwijkingen } = planOmzetting({
      activiteiten: [
        { id: 'leeg', ...ACTIVITEIT, naam: 'Leeg', begindatum: '', einddatum: '' },
        { id: 'fout', ...ACTIVITEIT, naam: 'Fout', begindatum: '2027-3-1', einddatum: '' },
        { id: 'alleen-eind', ...ACTIVITEIT, naam: 'Alleen eind', einddatum: '2027-03-01' },
        { id: 'omgekeerd', ...ACTIVITEIT, naam: 'Omgekeerd', begindatum: '2027-03-12', einddatum: '2027-03-11' },
        { id: 'vermogen', ...ACTIVITEIT, naam: 'Vermogen weg', vermogenIds: ['weg'], begindatum: '2027-03-12' },
        { id: 'commissie', ...ACTIVITEIT, naam: 'Commissie weg', commissieId: 'weg', begindatum: '2027-03-12' },
        { id: 'extra', ...ACTIVITEIT, naam: 'Met extra', volgorde: 1, begindatum: '2027-03-12' },
      ],
      uitvoeringen: [],
      vermogens: V,
      commissies: C,
    })
    assert.deepEqual(omzetten, [])
    assert.deepEqual(afwijkingen.map(a => [a.activiteitId, a.soort]), [
      ['leeg', 'datum'], ['fout', 'datum'], ['alleen-eind', 'datum'], ['omgekeerd', 'datum'],
      ['vermogen', 'regels'], ['commissie', 'regels'], ['extra', 'regels'],
    ])
    assert.ok(afwijkingen.every(a => BLOKKEREND.has(a.soort)))
  })
  test('dubbele namen en uitvoeringen zonder activiteit: alleen gemeld, het omzetten gaat door', () => {
    const { omzetten, afwijkingen } = planOmzetting({
      activiteiten: [
        { id: 'a1', ...ACTIVITEIT, naam: 'ALV', begindatum: '2026-03-01' },
        { id: 'a2', ...ACTIVITEIT, naam: 'alv', begindatum: '2026-10-01' },
      ],
      uitvoeringen: [{ id: 'u9', activiteitId: 'weg', begindatum: '2027-01-01', einddatum: '' }],
    })
    assert.equal(omzetten.length, 2)
    assert.deepEqual(afwijkingen.map(a => a.soort), ['dubbele-naam', 'wees'])
    assert.ok(afwijkingen.every(a => !BLOKKEREND.has(a.soort)))
    assert.match(afwijkingen[0].tekst, /a1, a2/)
  })
})

describe('CK-172 uitvoeringen: regels', () => {
  let kees
  const ru = (fs, uid = 'u1') => doc(fs, ...pad('uitvoeringen', uid))
  const ra = (fs, id = 'a1') => doc(fs, ...pad('activiteiten', id))
  const GELDIG = { activiteitId: 'a1', ...UITVOERING }
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'a1')), ACTIVITEIT))
  })

  test('beheerder: aanmaken, bewerken, laden, tellen en verwijderen via bewaarActiviteit', async () => {
    const r1 = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: [], regels: [{ sleutel: 'n1', id: '', ...UITVOERING }] }))
    const uid = r1.nieuweIds[0]
    assert.deepEqual(await lees('uitvoeringen', uid), GELDIG)
    const oud1 = await laadUitvoeringenVanActiviteit(db, CLUB, 'a1')
    await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: oud1, regels: [{ sleutel: uid, id: uid, ...UITVOERING }, { sleutel: 'n2', id: '', begindatum: '2027-03-12', einddatum: '2027-03-14' }] }))
    const oud2 = await laadUitvoeringenVanActiviteit(db, CLUB, 'a1')
    const ander = oud2.find(u => u.id !== uid)
    const regels = [{ sleutel: uid, id: uid, begindatum: '2027-06-13', einddatum: '2027-06-14' }, { sleutel: ander.id, id: ander.id, begindatum: ander.begindatum, einddatum: ander.einddatum }]
    assert.deepEqual(await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: oud2, regels })),
      { id: 'a1', nieuweIds: [], toegevoegd: 0, gewijzigd: 1, verwijderd: 0 })
    assert.deepEqual(await lees('uitvoeringen', uid), { activiteitId: 'a1', begindatum: '2027-06-13', einddatum: '2027-06-14' })
    assert.deepEqual((await laadUitvoeringenVanActiviteit(db, CLUB, 'a1')).map(u => u.begindatum), ['2027-03-12', '2027-06-13'])
    assert.equal((await laadUitvoeringen(db, CLUB)).length, 2)
    assert.equal(await telUitvoeringenVanActiviteit(db, CLUB, 'a1'), 2)
    const oud3 = await laadUitvoeringenVanActiviteit(db, CLUB, 'a1')
    assert.equal((await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: oud3, regels: regels.slice(1) }))).verwijderd, 1)
    assert.equal(await lees('uitvoeringen', uid), null)
    assert.equal((await fout(bewaarActiviteit(db, CLUB, { id: 'bestaat-niet', velden: ACTIVITEIT, oud: [], regels: [{ sleutel: 'n', id: '', ...UITVOERING }] }))).code, 'activiteit-weg')
    assert.equal(await telUitvoeringenVanActiviteit(db, CLUB, 'a1'), 1)
  })

  test('nieuwe activiteit met haar eerste uitvoering in één batch: lukt, en allebei of geen van beide', async () => {
    const { id, uitvoeringId } = await assertSucceeds(voegActiviteitToe(db, CLUB, { ...ACTIVITEIT, naam: 'ALV' }, { begindatum: '2027-03-12', einddatum: '' }))
    assert.deepEqual(await lees('activiteiten', id), { ...ACTIVITEIT, naam: 'ALV' })
    assert.deepEqual(await lees('uitvoeringen', uitvoeringId), { activiteitId: id, begindatum: '2027-03-12', einddatum: '' })
    await assertFails(voegActiviteitToe(db, CLUB, { ...ACTIVITEIT, naam: 'Kapot' }, { begindatum: '2027-03-12', einddatum: '2027-03-11' }))
    await assertFails(voegActiviteitToe(db, CLUB, { ...ACTIVITEIT, naam: 'Kapot', vermogenIds: ['weg'] }, UITVOERING))
    assert.equal(await aantal('activiteiten'), 2)
    assert.equal(await aantal('uitvoeringen'), 1)
  })

  test('verwijderen van een activiteit neemt alle uitvoeringen mee en geeft het echte aantal', async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('activiteiten', 'a2')), { ...ACTIVITEIT, naam: 'Andere' })
      for (const [uid, act, d] of [['u1', 'a1', '2026-02-03'], ['u2', 'a1', '2027-03-12'], ['u3', 'a1', '2027-06-17'], ['u4', 'a2', '2027-01-01']]) {
        await setDoc(doc(a, ...pad('uitvoeringen', uid)), { activiteitId: act, begindatum: d, einddatum: '' })
      }
    })
    assert.equal(await assertSucceeds(verwijderActiviteit(db, CLUB, 'a1')), 3)
    assert.equal(await lees('activiteiten', 'a1'), null)
    assert.equal(await aantal('uitvoeringen'), 1)
    assert.equal((await lees('uitvoeringen', 'u4')).activiteitId, 'a2')
  })

  test('batch: activiteit verwijderen en tegelijk een uitvoering daarvoor aanmaken: geweigerd', async () => {
    const b = writeBatch(db)
    b.delete(ra(db))
    b.set(ru(db, 'u9'), GELDIG)
    await assertFails(b.commit())
    assert.deepEqual(await lees('activiteiten', 'a1'), ACTIVITEIT)
  })

  test('batch: activiteit met al haar uitvoeringen verwijderen: lukt', async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('uitvoeringen', 'u1')), GELDIG)
      await setDoc(doc(a, ...pad('uitvoeringen', 'u2')), { ...GELDIG, begindatum: '2027-07-01' })
    })
    const b = writeBatch(db)
    b.delete(ru(db, 'u1'))
    b.delete(ru(db, 'u2'))
    b.delete(ra(db))
    await assertSucceeds(b.commit())
    assert.equal(await aantal('uitvoeringen'), 0)
  })

  test('lid zonder beheerrol leest, maar schrijft niet; niet-lid leest niet en schrijft niet', async () => {
    await admin(a => setDoc(doc(a, ...pad('uitvoeringen', 'u1')), GELDIG))
    await assertSucceeds(getDocs(collection(kees, ...pad('uitvoeringen'))))
    await assertSucceeds(getDoc(ru(kees)))
    await assertFails(addDoc(collection(kees, ...pad('uitvoeringen')), GELDIG))
    await assertFails(setDoc(ru(kees, 'u2'), GELDIG))
    await assertFails(updateDoc(ru(kees), { begindatum: '2027-06-13' }))
    await assertFails(deleteDoc(ru(kees)))
    await assertFails(getDocs(collection(buiten, ...pad('uitvoeringen'))))
    await assertFails(getDoc(ru(buiten)))
    await assertFails(setDoc(ru(buiten, 'u3'), GELDIG))
    await assertFails(updateDoc(ru(buiten), { begindatum: '2027-06-13' }))
    await assertFails(deleteDoc(ru(buiten)))
  })

  test('extra of ontbrekend veld: geweigerd', async () => {
    for (const extra of [{ status: 'gepland' }, { locatie: 'Veld 1' }, { clubId: CLUB }, { naam: 'ALV' }]) {
      await assertFails(setDoc(ru(db), { ...GELDIG, ...extra }))
    }
    for (const veld of Object.keys(GELDIG)) {
      const { [veld]: _, ...zonder } = GELDIG
      await assertFails(setDoc(ru(db), zonder))
    }
    await assertSucceeds(setDoc(ru(db), GELDIG))
    const { deleteField } = await import('firebase/firestore')
    for (const veld of Object.keys(GELDIG)) await assertFails(updateDoc(ru(db), { [veld]: deleteField() }))
    await assertFails(updateDoc(ru(db), { status: 'gepland' }))
  })

  test('activiteitId: moet bestaan in dezelfde club, 1-100 tekens, een string', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2', 'activiteiten', 'a9'), ACTIVITEIT)
      await setDoc(doc(a, ...pad('activiteiten', 'a1', 'sub', 'x')), { iets: 1 })
    })
    for (const activiteitId of ['bestaat-niet', '', 'x'.repeat(101), 1, null, ['a1'], '../../club2/activiteiten/a9', 'a9', 'a1/sub/x']) {
      await assertFails(setDoc(ru(db), { ...GELDIG, activiteitId }))
    }
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'x'.repeat(100))), ACTIVITEIT))
    await assertSucceeds(setDoc(ru(db), { ...GELDIG, activiteitId: 'x'.repeat(100) }))
  })

  test('andere club: een beheerder van club1 schrijft niet in club2, ook niet naar een activiteit van club1', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'clubs', 'club2'), { naam: 'Andere club' })
      await setDoc(doc(a, 'clubs', 'club2', 'activiteiten', 'a1'), ACTIVITEIT)
    })
    await assertFails(setDoc(doc(db, 'clubs', 'club2', 'uitvoeringen', 'u1'), GELDIG))
    await assertFails(getDocs(collection(db, 'clubs', 'club2', 'uitvoeringen')))
  })

  test('een update die activiteitId wijzigt: geweigerd, ook naar een bestaande activiteit', async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('activiteiten', 'a2')), { ...ACTIVITEIT, naam: 'Andere' })
      await setDoc(doc(a, ...pad('uitvoeringen', 'u1')), GELDIG)
    })
    await assertFails(updateDoc(ru(db), { activiteitId: 'a2' }))
    await assertFails(setDoc(ru(db), { ...GELDIG, activiteitId: 'a2' }))
    await assertSucceeds(updateDoc(ru(db), { begindatum: '2027-06-10' }))
  })

  test('datums: begin verplicht, vast formaat, eind niet vóór begin', async () => {
    await assertFails(setDoc(ru(db), { ...GELDIG, begindatum: '' }))
    for (const d of ['2027-3-1', '12-03-2027', '2027-13-01', '2027-06-32', '2027-06-12T10:00', 20270612, null]) {
      await assertFails(setDoc(ru(db), { ...GELDIG, begindatum: d }))
      await assertFails(setDoc(ru(db), { ...GELDIG, einddatum: d }))
    }
    await assertFails(setDoc(ru(db), { ...GELDIG, einddatum: '2027-06-11' }))
    await assertSucceeds(setDoc(ru(db), { ...GELDIG, einddatum: '2027-06-12' }))
    await assertSucceeds(setDoc(ru(db), { ...GELDIG, einddatum: '2027-06-14' }))
    await assertFails(updateDoc(ru(db), { begindatum: '2027-06-15' }))
  })

  test('een uitvoering bij een activiteit die intussen weg is: bewerken geeft activiteit-weg, verwijderen lukt', async () => {
    await admin(a => setDoc(doc(a, ...pad('uitvoeringen', 'u1')), GELDIG))
    await admin(a => deleteDoc(doc(a, ...pad('activiteiten', 'a1'))))
    const oud = [{ id: 'u1', ...GELDIG }]
    assert.equal((await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud, regels: [{ sleutel: 'u1', id: 'u1', begindatum: '2027-06-13', einddatum: '' }] }))).code, 'activiteit-weg')
    await assertFails(updateDoc(ru(db), { begindatum: '2027-06-13' }))
    await assertSucceeds(deleteDoc(ru(db)))
  })

  test('het omzetscript schrijft volgens de regels: uitvoering en oude velden weg in één batch', async () => {
    const { deleteField } = await import('firebase/firestore')
    await admin(a => setDoc(doc(a, ...pad('activiteiten', 'oud')), { ...ACTIVITEIT, naam: 'Oude clubdag', begindatum: '2027-03-12', einddatum: '2027-03-14' }))
    const lijst = async naam => admin(async a => (await getDocs(collection(a, ...pad(naam)))).docs.map(d => ({ id: d.id, ...d.data() })))
    const plan = planOmzetting({ activiteiten: await lijst('activiteiten'), uitvoeringen: await lijst('uitvoeringen') })
    assert.equal(plan.omzetten.length, 1)
    for (const o of plan.omzetten) {
      const b = writeBatch(db)
      if (o.uitvoering) b.set(doc(db, ...pad('uitvoeringen', o.activiteitId)), o.uitvoering)
      b.update(doc(db, ...pad('activiteiten', o.activiteitId)), Object.fromEntries(o.velden.map(k => [k, deleteField()])))
      await assertSucceeds(b.commit())
    }
    assert.deepEqual(await lees('activiteiten', 'oud'), { ...ACTIVITEIT, naam: 'Oude clubdag' })
    assert.deepEqual(await lees('uitvoeringen', 'oud'), { activiteitId: 'oud', begindatum: '2027-03-12', einddatum: '2027-03-14' })
    assert.deepEqual(planOmzetting({ activiteiten: await lijst('activiteiten'), uitvoeringen: await lijst('uitvoeringen') }), { omzetten: [], afwijkingen: [] })
  })
})

describe('CK-174 uitvoeringen in het formulier: pure functies', () => {
  const r = (sleutel, begindatum, einddatum = '', extra = {}) => ({ sleutel, begindatum, einddatum, beginHalf: false, eindHalf: false, ...extra })
  const LEEG = 'Vul een begindatum in, of haal deze uitvoering weg.'

  test('uitvoeringRegelFouten: leeg, half, einde vóór begin, einde gelijk aan begin', () => {
    assert.deepEqual(uitvoeringRegelFouten([r('a', '')]), [{ begin: LEEG }])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '', '', { beginHalf: true })]), [{ begin: 'Vul een hele datum in.' }])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-03-12', '', { eindHalf: true })]), [{ eind: 'Vul een hele datum in, of maak het veld leeg.' }])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-03-12', '2027-03-11')]), [{ eind: 'De einddatum ligt vóór de begindatum.' }])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-03-12', '2027-03-12')]), [{}])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-3-1')]), [{ begin: 'Vul een hele datum in.' }])
    assert.deepEqual(uitvoeringRegelFouten([]), [])
  })

  test('uitvoeringRegelFouten: dubbel bij de lagere regel met het nummer van de hogere; drie gelijke; omgeruild; lege regel', () => {
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-03-12'), r('b', '2027-06-01'), r('c', '2027-03-12', '2027-03-14')]),
      [{}, {}, { begin: 'Deze begindatum staat al bij uitvoering 1.' }])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-03-12'), r('b', '2027-03-12'), r('c', '2027-03-12')]),
      [{}, { begin: 'Deze begindatum staat al bij uitvoering 1.' }, { begin: 'Deze begindatum staat al bij uitvoering 1.' }])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-06-01'), r('b', '2027-03-12')]), [{}, {}])
    assert.deepEqual(uitvoeringRegelFouten([r('a', '2027-03-12'), r('b', '')]), [{}, { begin: LEEG }])
  })

  const OUD = [{ id: 'u1', begindatum: '2027-03-12', einddatum: '' }, { id: 'u2', begindatum: '2027-06-01', einddatum: '2027-06-02' }]
  const zo = (u, extra = {}) => ({ sleutel: u.id, id: u.id, begindatum: u.begindatum, einddatum: u.einddatum, ...extra })

  test('uitvoeringWijzigingen: niets, alleen de einddatum, leeg en undefined gelijk', () => {
    assert.deepEqual(uitvoeringWijzigingen(OUD, OUD.map(u => zo(u))), { nieuw: [], gewijzigd: [], weg: [] })
    assert.deepEqual(uitvoeringWijzigingen(OUD, [zo(OUD[0], { einddatum: '2027-03-13' }), zo(OUD[1])]),
      { nieuw: [], gewijzigd: [{ id: 'u1', sleutel: 'u1', begindatum: '2027-03-12', einddatum: '2027-03-13' }], weg: [] })
    assert.deepEqual(uitvoeringWijzigingen([{ id: 'u1', begindatum: '2027-03-12' }], [zo(OUD[0], { einddatum: undefined })]), { nieuw: [], gewijzigd: [], weg: [] })
    assert.deepEqual(uitvoeringWijzigingen([{ id: 'u1', begindatum: '2027-03-12', einddatum: '' }], [{ sleutel: 'u1', id: 'u1', begindatum: '2027-03-12' }]), { nieuw: [], gewijzigd: [], weg: [] })
  })

  test('uitvoeringWijzigingen: nieuw, gewijzigd en weg samen; alles weg; onbekend id wordt nieuw', () => {
    assert.deepEqual(uitvoeringWijzigingen(OUD, [zo(OUD[1], { begindatum: '2027-05-31' }), { sleutel: 'n1', id: '', begindatum: '2027-09-01', einddatum: '' }]), {
      nieuw: [{ sleutel: 'n1', begindatum: '2027-09-01', einddatum: '' }],
      gewijzigd: [{ id: 'u2', sleutel: 'u2', begindatum: '2027-05-31', einddatum: '2027-06-02' }],
      weg: ['u1'],
    })
    assert.deepEqual(uitvoeringWijzigingen(OUD, []), { nieuw: [], gewijzigd: [], weg: ['u1', 'u2'] })
    assert.deepEqual(uitvoeringWijzigingen(OUD, [...OUD.map(u => zo(u)), { sleutel: 'x', id: 'onbekend', begindatum: '2027-01-01', einddatum: '' }]),
      { nieuw: [{ sleutel: 'x', begindatum: '2027-01-01', einddatum: '' }], gewijzigd: [], weg: [] })
    assert.deepEqual(uitvoeringWijzigingen([], [{ sleutel: 'n1', id: '', begindatum: '2027-01-01', einddatum: '' }]).nieuw.length, 1)
  })

  test('controleerUitvoeringEindstand: intussen weg, al weg, dubbel met een ander, vrijgekomen datum', () => {
    const vers = [{ id: 'u1', begindatum: '2027-03-12', einddatum: '' }, { id: 'u3', begindatum: '2027-09-01', einddatum: '' }]
    assert.deepEqual(controleerUitvoeringEindstand(vers, { nieuw: [], gewijzigd: [{ id: 'u2', sleutel: 'u2', begindatum: '2027-06-05', einddatum: '' }], weg: [] }),
      { dubbel: [], intussenWeg: ['u2'], wegAlWeg: [] })
    assert.deepEqual(controleerUitvoeringEindstand(vers, { nieuw: [], gewijzigd: [], weg: ['u2', 'u1'] }), { dubbel: [], intussenWeg: [], wegAlWeg: ['u2'] })
    assert.deepEqual(controleerUitvoeringEindstand(vers, { nieuw: [{ sleutel: 'n1', begindatum: '2027-09-01', einddatum: '' }], gewijzigd: [], weg: [] }),
      { dubbel: ['n1'], intussenWeg: [], wegAlWeg: [] })
    assert.deepEqual(controleerUitvoeringEindstand(vers, {
      nieuw: [{ sleutel: 'n1', begindatum: '2027-03-12', einddatum: '' }],
      gewijzigd: [{ id: 'u1', sleutel: 'u1', begindatum: '2027-04-01', einddatum: '' }],
      weg: [],
    }), { dubbel: [], intussenWeg: [], wegAlWeg: [] })
    assert.deepEqual(controleerUitvoeringEindstand(vers, { nieuw: [{ sleutel: 'n1', begindatum: '2027-09-01', einddatum: '' }], gewijzigd: [], weg: ['u3'] }),
      { dubbel: [], intussenWeg: [], wegAlWeg: [] })
  })

  test('uitvoeringWijzigingTekst: alle combinaties van 0 en 1, het meervoud, alles 0', () => {
    const t = (toegevoegd, gewijzigd, verwijderd) => uitvoeringWijzigingTekst({ toegevoegd, gewijzigd, verwijderd })
    assert.equal(t(0, 0, 0), '')
    assert.equal(t(1, 0, 0), '1 uitvoering toegevoegd')
    assert.equal(t(0, 1, 0), '1 uitvoering gewijzigd')
    assert.equal(t(0, 0, 1), '1 uitvoering verwijderd')
    assert.equal(t(1, 1, 0), '1 uitvoering toegevoegd, 1 gewijzigd')
    assert.equal(t(1, 0, 1), '1 uitvoering toegevoegd, 1 verwijderd')
    assert.equal(t(0, 1, 1), '1 uitvoering gewijzigd, 1 verwijderd')
    assert.equal(t(1, 1, 1), '1 uitvoering toegevoegd, 1 gewijzigd, 1 verwijderd')
    assert.equal(t(0, 2, 0), '2 uitvoeringen gewijzigd')
    assert.equal(t(3, 2, 4), '3 uitvoeringen toegevoegd, 2 gewijzigd, 4 verwijderd')
  })
})

describe('CK-174 bewaarActiviteit: regels', () => {
  const ra = (fs, id = 'a1') => doc(fs, ...pad('activiteiten', id))
  const uitvoeringenVan = async id => admin(async a => (await getDocs(collection(a, ...pad('uitvoeringen')))).docs
    .map(d => ({ id: d.id, ...d.data() })).filter(u => u.activiteitId === id).sort((x, y) => x.begindatum.localeCompare(y.begindatum)))
  const zet = (uid, begindatum, einddatum = '', activiteitId = 'a1') => admin(a => setDoc(doc(a, ...pad('uitvoeringen', uid)), { activiteitId, begindatum, einddatum }))
  const regel = (u, extra = {}) => ({ sleutel: u.id, id: u.id, begindatum: u.begindatum, einddatum: u.einddatum, ...extra })
  const nieuweRegel = (sleutel, begindatum, einddatum = '') => ({ sleutel, id: '', begindatum, einddatum })
  const datum = (i, jaar = 2027) => { const d = new Date(Date.UTC(jaar, 0, 1 + i)); return d.toISOString().slice(0, 10) }
  const stand = async () => ({ activiteiten: await aantal('activiteiten'), uitvoeringen: await uitvoeringenVan('a1') })

  beforeEach(async () => {
    await gemeenschappelijk()
    await admin(a => setDoc(ra(a), ACTIVITEIT))
  })

  test('nieuw zonder uitvoering, met 1 en met 3: allemaal met het juiste activiteitId', async () => {
    const r0 = await assertSucceeds(bewaarActiviteit(db, CLUB, { velden: { ...ACTIVITEIT, naam: 'Nul' }, regels: [] }))
    assert.deepEqual([r0.toegevoegd, r0.nieuweIds], [0, []])
    assert.deepEqual(await lees('activiteiten', r0.id), { ...ACTIVITEIT, naam: 'Nul' })
    const r1 = await assertSucceeds(bewaarActiviteit(db, CLUB, { velden: { ...ACTIVITEIT, naam: 'Een' }, regels: [nieuweRegel('n1', '2027-03-12')] }))
    assert.deepEqual(await lees('uitvoeringen', r1.nieuweIds[0]), { activiteitId: r1.id, begindatum: '2027-03-12', einddatum: '' })
    const r3 = await assertSucceeds(bewaarActiviteit(db, CLUB, {
      velden: { ...ACTIVITEIT, naam: 'Drie' },
      regels: [nieuweRegel('n1', '2027-03-12'), nieuweRegel('n2', '2027-04-12', '2027-04-13'), nieuweRegel('n3', '2027-05-12')],
    }))
    assert.equal(r3.toegevoegd, 3)
    assert.deepEqual((await uitvoeringenVan(r3.id)).map(u => [u.begindatum, u.einddatum]), [['2027-03-12', ''], ['2027-04-12', '2027-04-13'], ['2027-05-12', '']])
    assert.equal(await aantal('uitvoeringen'), 4)
  })

  test('bewerken met nieuw, gewijzigd en weg samen', async () => {
    await zet('u1', '2027-03-12')
    await zet('u2', '2027-06-01')
    const oud = await uitvoeringenVan('a1')
    const nieuw = { ...ACTIVITEIT, naam: 'ALV', commissieId: 'c1' }
    const uit = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: nieuw, oud, regels: [regel(oud[1], { einddatum: '2027-06-02' }), nieuweRegel('n1', '2027-03-12')] }))
    assert.deepEqual([uit.toegevoegd, uit.gewijzigd, uit.verwijderd], [1, 1, 1])
    assert.deepEqual(await lees('activiteiten', 'a1'), nieuw)
    assert.equal(await lees('uitvoeringen', 'u1'), null)
    assert.deepEqual(await lees('uitvoeringen', 'u2'), { activiteitId: 'a1', begindatum: '2027-06-01', einddatum: '2027-06-02' })
    assert.deepEqual(await lees('uitvoeringen', uit.nieuweIds[0]), { activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '' })
  })

  test('alleen uitvoeringen (de activiteit wordt niet geschreven) en alleen de activiteit', async () => {
    await zet('u1', '2027-03-12')
    const oud = await uitvoeringenVan('a1')
    // Zonder schrijfrecht op de activiteit (vermogen weg) zou een update geweigerd worden: dus wordt ze niet geschreven
    await admin(a => deleteDoc(doc(a, ...pad('vermogens', 'v1'))))
    await assertFails(updateDoc(ra(db), { naam: 'Andere naam' }))
    const uit = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud, regels: [regel(oud[0], { begindatum: '2027-03-13' })] }))
    assert.deepEqual([uit.toegevoegd, uit.gewijzigd, uit.verwijderd], [0, 1, 0])
    assert.equal((await lees('uitvoeringen', 'u1')).begindatum, '2027-03-13')
    const nieuw = { ...ACTIVITEIT, vermogenIds: ['v2'], soort: 'toernooi' }
    const oud2 = await uitvoeringenVan('a1')
    assert.deepEqual(await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: nieuw, oud: oud2, regels: oud2.map(u => regel(u)) })),
      { id: 'a1', nieuweIds: [], toegevoegd: 0, gewijzigd: 0, verwijderd: 0 })
    assert.deepEqual(await lees('activiteiten', 'a1'), nieuw)
    await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: { ...nieuw, naam: 'Zonder lijst' }, oud: null, regels: [] }))
    assert.equal((await lees('activiteiten', 'a1')).naam, 'Zonder lijst')
    assert.equal(await aantal('uitvoeringen'), 1)
  })

  test('oude datumvelden op de activiteit gaan mee weg (deleteField)', async () => {
    await admin(a => setDoc(ra(a), { ...ACTIVITEIT, begindatum: '2027-06-12', einddatum: '' }))
    await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: [], regels: [nieuweRegel('n1', '2027-06-12')] }))
    assert.deepEqual(await lees('activiteiten', 'a1'), ACTIVITEIT)
    assert.equal(await aantal('uitvoeringen'), 1)
  })

  test('de activiteit is intussen weg: activiteit-weg, er is niets geschreven', async () => {
    await zet('u1', '2027-03-12')
    const oud = await uitvoeringenVan('a1')
    await admin(a => deleteDoc(ra(a)))
    const e = await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud, regels: [regel(oud[0], { begindatum: '2027-03-13' }), nieuweRegel('n1', '2027-09-01')] }))
    assert.equal(e.code, 'activiteit-weg')
    assert.deepEqual(await stand(), { activiteiten: 0, uitvoeringen: [{ id: 'u1', activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '' }] })
  })

  test('een gewijzigde uitvoering is intussen weg: uitvoering-intussen-weg met de sleutel, er is niets geschreven', async () => {
    await zet('u1', '2027-03-12')
    await zet('u2', '2027-06-01')
    const oud = await uitvoeringenVan('a1')
    await admin(a => deleteDoc(doc(a, ...pad('uitvoeringen', 'u2'))))
    const voor = await stand()
    const e = await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: { ...ACTIVITEIT, naam: 'ALV' }, oud, regels: [regel(oud[1], { begindatum: '2027-06-03' }), nieuweRegel('n1', '2027-09-01')] }))
    assert.deepEqual([e.code, e.sleutels], ['uitvoering-intussen-weg', ['u2']])
    assert.deepEqual(await stand(), voor)
    assert.deepEqual(await lees('activiteiten', 'a1'), ACTIVITEIT)
  })

  test('een weggehaalde uitvoering is al weg: het lukt, verwijderd telt hem niet', async () => {
    await zet('u1', '2027-03-12')
    await zet('u2', '2027-06-01')
    const oud = await uitvoeringenVan('a1')
    await admin(a => deleteDoc(doc(a, ...pad('uitvoeringen', 'u1'))))
    const uit = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud, regels: [] }))
    assert.equal(uit.verwijderd, 1)
    assert.equal(await aantal('uitvoeringen'), 0)
    await zet('u3', '2027-07-01')
    const oud2 = await uitvoeringenVan('a1')
    await admin(a => deleteDoc(doc(a, ...pad('uitvoeringen', 'u3'))))
    assert.equal((await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: oud2, regels: [] }))).verwijderd, 0)
  })

  test('wat iemand anders intussen toevoegde, blijft staan; op dezelfde datum: dubbele-uitvoering-vers, niets geschreven', async () => {
    await zet('u1', '2027-03-12')
    const oud = await uitvoeringenVan('a1')
    await zet('ander', '2027-09-01')
    await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud, regels: [regel(oud[0]), nieuweRegel('n1', '2027-10-01')] }))
    assert.deepEqual((await uitvoeringenVan('a1')).map(u => u.begindatum), ['2027-03-12', '2027-09-01', '2027-10-01'])
    const oud2 = oud
    const voor = await stand()
    const e = await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: { ...ACTIVITEIT, naam: 'ALV' }, oud: oud2, regels: [regel(oud2[0], { begindatum: '2027-09-01' })] }))
    assert.deepEqual([e.code, e.sleutels], ['dubbele-uitvoering-vers', ['u1']])
    assert.deepEqual(await stand(), voor)
    assert.equal((await lees('activiteiten', 'a1')).naam, ACTIVITEIT.naam)
  })

  test('uitvoeringen van een andere activiteit worden nooit geraakt', async () => {
    await admin(a => setDoc(ra(a, 'a2'), { ...ACTIVITEIT, naam: 'Andere' }))
    await zet('x1', '2027-03-12', '', 'a2')
    const vreemd = [{ id: 'x1', activiteitId: 'a2', begindatum: '2027-03-12', einddatum: '' }]
    assert.equal((await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: vreemd, regels: [regel(vreemd[0], { begindatum: '2027-03-13' })] }))).code, 'uitvoering-intussen-weg')
    assert.equal((await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: vreemd, regels: [] }))).verwijderd, 0)
    assert.deepEqual(await lees('uitvoeringen', 'x1'), { activiteitId: 'a2', begindatum: '2027-03-12', einddatum: '' })
  })

  test('meer dan 499 wijzigingen: te-veel-uitvoeringen, er is niets geschreven', async () => {
    const regels = Array.from({ length: 500 }, (_, i) => nieuweRegel(`n${i}`, datum(i)))
    assert.equal(uitvoeringWijzigingen([], regels).nieuw.length, 500)
    assert.equal((await fout(bewaarActiviteit(db, CLUB, { velden: { ...ACTIVITEIT, naam: 'Te groot' }, regels }))).code, 'te-veel-uitvoeringen')
    assert.equal((await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACTIVITEIT, oud: [], regels }))).code, 'te-veel-uitvoeringen')
    assert.deepEqual(await stand(), { activiteiten: 1, uitvoeringen: [] })
  })

  test('een grote gemengde batch slaagt (de activiteit plus 30 nieuw, 30 gewijzigd en 30 weg), en nieuw met 40', async () => {
    await admin(async a => {
      const b = writeBatch(a)
      for (let i = 0; i < 60; i++) b.set(doc(a, ...pad('uitvoeringen', `u${i}`)), { activiteitId: 'a1', begindatum: datum(i), einddatum: '' })
      await b.commit()
    })
    const oud = await uitvoeringenVan('a1')
    const regels = [
      ...oud.slice(0, 30).map(u => regel(u, { einddatum: datum(Number(u.id.slice(1)) + 1) })),
      ...Array.from({ length: 30 }, (_, i) => nieuweRegel(`n${i}`, datum(i, 2028))),
    ]
    const uit = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: { ...ACTIVITEIT, naam: 'Groot' }, oud, regels }))
    assert.deepEqual([uit.toegevoegd, uit.gewijzigd, uit.verwijderd], [30, 30, 30])
    assert.equal((await uitvoeringenVan('a1')).length, 60)
    assert.equal((await lees('activiteiten', 'a1')).naam, 'Groot')
    const r40 = await assertSucceeds(bewaarActiviteit(db, CLUB, { velden: { ...ACTIVITEIT, naam: 'Veertig' }, regels: Array.from({ length: 40 }, (_, i) => nieuweRegel(`n${i}`, datum(i))) }))
    assert.equal((await uitvoeringenVan(r40.id)).length, 40)
  })
})

// ── CK-179: geen omschrijvingen meer; een oude mag blijven staan tot het opruimscript hem weghaalt ──
describe('CK-179: omschrijvingen', () => {
  const OUD_PROJECT = { naam: 'LED-scorebord', omschrijving: 'Oud', bestuursfunctieId: 'vz', status: 'lopend', begindatum: '', einddatum: '', volgorde: 1 }
  const OUDE_COMMISSIE = { naam: 'Kascommissie', omschrijving: 'Oud', bestuursfunctieId: '', volgorde: 1 }
  beforeEach(async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('projecten', 'p1')), OUD_PROJECT)
      await setDoc(doc(a, ...pad('commissies', 'c1')), OUDE_COMMISSIE)
      await updateDoc(doc(a, ...pad('structuurelementen', 'leden')), { omschrijving: 'Ledenzaken' })
    })
  })
  test('een oude omschrijving blijft staan bij volgorde en andere velden wijzigen', async () => {
    await assertSucceeds(updateDoc(doc(db, ...pad('projecten', 'p1')), { volgorde: 2 }))
    await assertSucceeds(updateDoc(doc(db, ...pad('commissies', 'c1')), { naam: 'Kas commissie' }))
    await assertSucceeds(updateDoc(doc(db, ...pad('structuurelementen', 'leden')), { volgorde: 4 }))
  })
  test('een oude omschrijving wijzigen of een nieuwe toevoegen wordt geweigerd', async () => {
    await assertFails(updateDoc(doc(db, ...pad('projecten', 'p1')), { omschrijving: 'Nieuw' }))
    await assertFails(updateDoc(doc(db, ...pad('commissies', 'c1')), { omschrijving: '' }))
    await assertFails(updateDoc(doc(db, ...pad('structuurelementen', 'leden')), { omschrijving: 'Nieuw' }))
    await assertFails(updateDoc(doc(db, ...pad('structuurelementen', 'vrijw')), { omschrijving: 'Nieuw' }))
    await assertFails(setDoc(doc(db, ...pad('samenwerkingen', 's1')), { naam: 'KNHB', omschrijving: 'De bond', bestuursfunctieId: '', volgorde: 1 }))
  })
  test('opslaan zoals de app haalt de oude omschrijving weg', async () => {
    await assertSucceeds(bewerkOnderdeel(db, CLUB, 'projecten', 'p1', { naam: 'LED-scorebord', bestuursfunctieId: 'vz', status: 'afgerond' }))
    assert.ok(!('omschrijving' in await lees('projecten', 'p1')))
    await assertSucceeds(updateDoc(doc(db, ...pad('structuurelementen', 'leden')), { type: 'domein', naam: 'Leden', hashtag: '', bestuursfunctieId: 'vz', icoon: 'leden', omschrijving: deleteField() }))
    assert.ok(!('omschrijving' in await lees('structuurelementen', 'leden')))
  })
  test('opruimscript: plan en weghalen', async () => {
    const lijsten = {
      structuurelementen: [{ id: 'leden', naam: 'Leden', omschrijving: 'Ledenzaken' }, { id: 'vrijw', naam: 'Vrijwilligers' }],
      commissies: [{ id: 'c1', ...OUDE_COMMISSIE }],
      projecten: [{ id: 'p1', ...OUD_PROJECT }],
      samenwerkingen: [],
    }
    const plan = planOpruimen(lijsten)
    assert.deepEqual(plan.map(w => [w.lijst, w.id]), [['structuurelementen', 'leden'], ['commissies', 'c1'], ['projecten', 'p1']])
    for (const w of plan) await assertSucceeds(updateDoc(doc(db, ...pad(w.lijst, w.id)), { omschrijving: deleteField() }))
    assert.ok(!('omschrijving' in await lees('commissies', 'c1')))
    assert.deepEqual(planOpruimen({}), [])
  })
})

// ── Commissierollen en e-mailadressen bij commissies (CK-182) ──
const GOEDE_ADRESSEN = [
  '', 'kascommissie@voorbeeld.nl', 'voorzitter.kas@voorbeeld.nl', 'a@b.nl', '1kas@voorbeeld.nl', 'kas_com+a%b-c@mail.voorbeeld.co.uk',
  'kas@voor-beeld.nl', `${'a'.repeat(241)}@voorbeeld.nl`,
]
const FOUTE_ADRESSEN = [
  'kas', 'kas@', '@voorbeeld.nl', 'kas@voorbeeld', 'kas@@voorbeeld.nl', 'kas@voorbeeld.nl@voorbeeld.nl', 'kas com@voorbeeld.nl', ' kas@voorbeeld.nl',
  'kas@voorbeeld.nl ', 'kas@voorbeeld.nl\n', 'Kas@voorbeeld.nl', 'kas@Voorbeeld.nl', 'kás@voorbeeld.nl', 'kas@voorbéeld.nl', 'kas@-voorbeeld.nl',
  'kas@voorbeeld-.nl', 'kas@voorbeeld..nl', 'kas@.nl', 'kas@voorbeeld.n', 'kas@voorbeeld.n1', '.kas@voorbeeld.nl', 'kas@voorbeeld.nl,bar@voorbeeld.nl',
  'kas@voorbeeld.nl;bar@voorbeeld.nl', 'Kas <kas@voorbeeld.nl>', '<b>@voorbeeld.nl', 'kas@voorbeeldxnl', `${'a'.repeat(242)}@voorbeeld.nl`,
]
const ROLLEN = [{ id: 'r1', naam: 'Voorzitter' }, { id: 'r2', naam: 'Secretaris' }, { id: 'r3', naam: 'Inkoop' }]
const kop = (id, commissierolId, volgorde, email = '') => ({ id, commissieId: 'c1', commissierolId, email, volgorde })
const rolRegel = (k, extra = {}) => ({ sleutel: k.id, id: k.id, commissierolId: k.commissierolId, email: k.email, ...extra })
const nieuweRol = (sleutel, commissierolId, email = '') => ({ sleutel, id: '', commissierolId, email })

describe('CK-182 pure functies', () => {
  const [a, b, c] = [kop('a', 'r1', 1), kop('b', 'r2', 2, 'secretaris@voorbeeld.nl'), kop('c', 'r3', 3)]

  test('e-mailcontrole: goede en foute adressen, spaties en hoofdletters', () => {
    for (const v of GOEDE_ADRESSEN) { assert.ok(geldigEmail(v), v); assert.equal(emailFout(v), '') }
    for (const v of [...FOUTE_ADRESSEN, 42, null, undefined]) assert.ok(!geldigEmail(v), String(v))
    assert.equal(emailFout('kas'), 'Dit is geen geldig e-mailadres. Vul één adres in, zoals naam@voorbeeld.nl.')
    assert.equal(normaliseerEmail('  Kas@Voorbeeld.NL '), 'kas@voorbeeld.nl')
    assert.equal(normaliseerEmail(undefined), '')
  })

  test('email alleen bij commissies: projecten en samenwerkingen houden hun velden', () => {
    const email = 'kas@voorbeeld.nl'
    assert.deepEqual(Object.keys(SOORT_ONDERDEEL).filter(s => SOORT_ONDERDEEL[s].email || SOORT_ONDERDEEL[s].rollen), ['commissies'])
    assert.deepEqual(onderdeelVelden('samenwerkingen', { naam: 'KNHB', email }), { naam: 'KNHB', bestuursfunctieId: '' })
    assert.deepEqual(onderdeelVelden('projecten', { naam: 'Veld', status: 'lopend', email }), { naam: 'Veld', bestuursfunctieId: '', status: 'lopend', begindatum: '', einddatum: '' })
    assert.deepEqual(onderdeelVelden('commissies', { naam: 'Kas', email }), { naam: 'Kas', bestuursfunctieId: '', email })
    assert.ok(geldigOnderdeel('commissies', { ...COMMISSIE, email }))
    assert.ok(!geldigOnderdeel('commissies', { ...COMMISSIE, email: 'kas' }))
    assert.ok(!geldigOnderdeel('samenwerkingen', { ...SAMENWERKING, email }))
    assert.ok(!geldigOnderdeel('projecten', { ...PROJECT, email }))
  })

  test('rolRegelFouten: leeg, rol weg, dubbel bij de onderste, ongeldig adres', () => {
    assert.deepEqual(rolRegelFouten([nieuweRol('n1', 'r1'), nieuweRol('n2', 'r2')], ROLLEN), [{}, {}])
    const fouten = rolRegelFouten([
      nieuweRol('n1', 'r1'), nieuweRol('n2', ''), { ...nieuweRol('n3', ''), rolWeg: true }, nieuweRol('n4', 'bestaat-niet'), nieuweRol('n5', 'r1', 'kas'),
    ], ROLLEN)
    assert.deepEqual(fouten[1], { rol: 'Kies een rol, of haal deze regel weg.' })
    assert.deepEqual(fouten[2], { rol: ROL_WEG })
    assert.deepEqual(fouten[3], { rol: ROL_WEG })
    assert.equal(fouten[4].rol, 'Deze rol staat al op regel 1.')
    assert.ok(fouten[4].mail)
  })

  test('koppelingWijzigingen: niets, nieuw, gewijzigd, weg en alleen de volgorde', () => {
    const oud = [a, b, c]
    assert.ok(!heeftKoppelingWijzigingen(koppelingWijzigingen(oud, oud.map(k => rolRegel(k)))))
    assert.deepEqual(koppelingWijzigingen(oud, [rolRegel(c), rolRegel(a), rolRegel(b)]), { nieuw: [], gewijzigd: [], weg: [], volgordeAnders: true })
    // Een rol weghalen of ertussen zetten verandert de onderlinge volgorde van de rest niet
    assert.deepEqual(koppelingWijzigingen(oud, [rolRegel(a), nieuweRol('n1', 'r4'), rolRegel(c, { email: 'inkoop@voorbeeld.nl' })]), {
      nieuw: [{ sleutel: 'n1', commissierolId: 'r4', email: '' }],
      gewijzigd: [{ id: 'c', sleutel: 'c', commissierolId: 'r3', email: 'inkoop@voorbeeld.nl' }], weg: ['b'], volgordeAnders: false,
    })
    assert.deepEqual(koppelingWijzigingen([a], [rolRegel(a, { commissierolId: 'r2' })]).gewijzigd.length, 1)
    assert.equal(koppelingWijzigingen([], [rolRegel(a)]).nieuw.length, 1)
  })

  test('bepaalKoppelingEindstand: nummeren van 1 tot n, alleen schrijven wat verandert', () => {
    const stand = (vers, oud, regels, rollen = ROLLEN) => bepaalKoppelingEindstand(vers, rollen, regels, koppelingWijzigingen(oud, regels))
    const kort = e => e.rijen.map(x => [x.id, x.volgorde, x.schrijf])
    // b weg: alleen c schuift op
    assert.deepEqual(kort(stand([a, b, c], [a, b, c], [rolRegel(a), rolRegel(c)])), [['a', 1, ''], ['c', 2, 'volgorde']])
    // Een ander voegde c toe: die blijft en komt onderaan
    assert.deepEqual(kort(stand([a, b, c], [a, b], [rolRegel(b), rolRegel(a)])), [['b', 1, 'volgorde'], ['a', 2, 'volgorde'], ['c', 3, '']])
    // Een ander haalde a weg: zonder eigen wijziging vervalt de regel, met een wijziging is het een conflict
    assert.deepEqual(kort(stand([b, c], [a, b, c], [rolRegel(c), rolRegel(a), rolRegel(b)])), [['c', 1, 'volgorde'], ['b', 2, '']])
    assert.deepEqual(stand([b], [a, b], [rolRegel(a, { email: 'x@voorbeeld.nl' }), rolRegel(b)]).intussenWeg, ['a'])
    // Al weg: overslaan
    assert.deepEqual(stand([a], [a, b], [rolRegel(a)]).weg, [])
    // Dezelfde rol als een ander intussen toevoegde
    assert.deepEqual(stand([a, c], [a], [rolRegel(a), nieuweRol('n1', 'r3')]).dubbel, ['n1'])
    // Een rol vrijgemaakt in hetzelfde formulier is geen dubbel
    assert.deepEqual(stand([a, b], [a, b], [rolRegel(b), nieuweRol('n1', 'r1')]).dubbel, [])
    assert.deepEqual(stand([a, b], [a, b], [rolRegel(a, { commissierolId: 'r2' }), rolRegel(b, { commissierolId: 'r1' })]).dubbel, [])
    // Commissierol verdwenen
    const weg = stand([a], [a], [rolRegel(a), nieuweRol('n1', 'r3')], ROLLEN.slice(0, 2))
    assert.deepEqual([weg.rolWeg, weg.rolIds], [['n1'], ['r3']])
  })

  test('sorteren per commissie en tellen zonder wezen', () => {
    assert.deepEqual(sorteerKoppelingen([kop('z', 'r1', 2), kop('y', 'r2', 1), kop('x', 'r3', 2), { id: 'w' }, { id: 'v' }]).map(k => k.id), ['y', 'x', 'z', 'v', 'w'])
    const lijst = [c, a, { ...kop('d', 'r1', 1), commissieId: 'c2' }, { ...kop('wees', 'r1', 1), commissieId: 'weg' }, { ...kop('wees2', 'r9', 1), commissieId: 'weg' }]
    assert.deepEqual(koppelingenPerCommissie(lijst).get('c1').map(k => k.id), ['a', 'c'])
    const t = telCommissiesPerRol([...lijst, kop('nogeens', 'r1', 4)], [{ id: 'c1' }, { id: 'c2' }])
    assert.deepEqual([t.get('r1'), t.get('r3'), t.get('r9')], [2, 1, undefined])
  })

  test('koppelingWijzigingTekst', () => {
    assert.equal(koppelingWijzigingTekst({}), '')
    assert.equal(koppelingWijzigingTekst({ toegevoegd: 1, gewijzigd: 1, verwijderd: 1, volgordeAnders: true }), '1 rol toegevoegd, 1 gewijzigd, 1 verwijderd')
    assert.equal(koppelingWijzigingTekst({ verwijderd: 2 }), '2 rollen verwijderd')
    assert.equal(koppelingWijzigingTekst({ volgordeAnders: true }), 'volgorde van de rollen gewijzigd')
  })
})

describe('CK-182 regels', () => {
  let kees
  const KOPPELING = { commissieId: 'c1', commissierolId: 'r1', email: '', volgorde: 1 }
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  beforeEach(async () => {
    kees = await gemeenschappelijk()   // c1 is een commissie zonder email
    await admin(async x => {
      for (const [i, { id, naam }] of ROLLEN.entries()) await setDoc(ref(x, 'commissierollen', id), { naam, volgorde: i + 1 })
      await setDoc(ref(x, 'rolkoppelingen', 'k1'), KOPPELING)
      await setDoc(doc(x, 'clubs', 'club2', 'leden', 'piet'), { rol: 'beheerder' })
      await setDoc(doc(x, 'clubs', 'club2', 'commissies', 'ander'), COMMISSIE)
    })
  })

  test('commissie: zonder en met email; de regels oordelen over elk adres zoals de app', async () => {
    await assertSucceeds(setDoc(ref(db, 'commissies', 'x'), COMMISSIE))
    for (const email of GOEDE_ADRESSEN) await assertSucceeds(setDoc(ref(db, 'commissies', 'x'), { ...COMMISSIE, email }), email)
    for (const email of [...FOUTE_ADRESSEN, 42, null, ['kas@voorbeeld.nl']]) await assertFails(setDoc(ref(db, 'commissies', 'x'), { ...COMMISSIE, email }), String(email))
  })

  test('oude commissie zonder email: verplaatsen, bewerken en verwijderen; een oude omschrijving blijft toegestaan', async () => {
    await assertSucceeds(updateDoc(ref(db, 'commissies', 'c1'), { volgorde: 2 }))
    assert.equal('email' in (await lees('commissies', 'c1')), false)
    await admin(x => setDoc(ref(x, 'commissies', 'oud'), { ...COMMISSIE, omschrijving: 'Oud' }))
    await assertSucceeds(updateDoc(ref(db, 'commissies', 'oud'), { volgorde: 3 }))
    await assertFails(updateDoc(ref(db, 'commissies', 'oud'), { omschrijving: 'Nieuw' }))
    // De oude app kent email niet en laat het staan
    await assertSucceeds(updateDoc(ref(db, 'commissies', 'c1'), { email: 'kas@voorbeeld.nl' }))
    await assertSucceeds(bewerkOnderdeel(db, CLUB, 'commissies', 'c1', { naam: 'Kascommissie', bestuursfunctieId: '' }))
    assert.equal((await lees('commissies', 'c1')).email, 'kas@voorbeeld.nl')
    await assertSucceeds(deleteDoc(ref(db, 'commissies', 'c1')))
  })

  test('project en samenwerking met email: geweigerd', async () => {
    for (const email of ['', 'kas@voorbeeld.nl']) {
      await assertFails(setDoc(ref(db, 'projecten', 'x'), { ...PROJECT, email }))
      await assertFails(setDoc(ref(db, 'samenwerkingen', 'x'), { ...SAMENWERKING, email }))
    }
  })

  test('commissierol: namen, velden en volgorde', async () => {
    const x = ref(db, 'commissierollen', 'x')
    for (const naam of ['Voorzitter', 'x'.repeat(100), 'PR & media', 'Coördinator']) {
      assert.ok(geldigeCommissierol({ naam, volgorde: 1 }))
      await assertSucceeds(setDoc(x, { naam, volgorde: 1 }), naam)
    }
    for (const d of [
      ...['x', 'x'.repeat(101), ' Lid', 'Lid ', 'Gewoon  lid', 'a_b', 'Lid\u202E', '-Lid', 42].map(naam => ({ naam, volgorde: 1 })),
      ...[0, 1.5, '1', 100001].map(volgorde => ({ naam: 'Lid', volgorde })),
      { naam: 'Lid' }, { volgorde: 1 }, { naam: 'Lid', volgorde: 1, email: 'kas@voorbeeld.nl' }, { naam: 'Lid', volgorde: 1, persoon: 'Jan' },
    ]) {
      assert.ok(!geldigeCommissierol(d), JSON.stringify(d))
      await assertFails(setDoc(x, d), JSON.stringify(d))
    }
  })

  test('commissierol via de app-functies: onderaan toevoegen, hernoemen, verplaatsen, verwijderen', async () => {
    const id = await assertSucceeds(voegCommissierolToe(db, CLUB, { naam: 'Penningmeester' }))
    assert.deepEqual(await lees('commissierollen', id), { naam: 'Penningmeester', volgorde: 4, bestuursfunctie: false })
    await assertSucceeds(bewerkCommissierol(db, CLUB, id, { was: { naam: 'Penningmeester' }, naam: 'Kashouder', bestuursfunctie: false }))
    await assertSucceeds(updateDoc(ref(db, 'commissierollen', id), { volgorde: 1 }))
    assert.equal((await laadCommissierollen(db, CLUB)).length, 4)
    await assertSucceeds(verwijderCommissierol(db, CLUB, id))
    assert.equal((await fout(bewerkCommissierol(db, CLUB, id, { was: { naam: 'Kashouder' }, naam: 'Weg', bestuursfunctie: false }))).code, 'not-found')
    assert.equal((await fout(verwijderCommissierol(db, CLUB, id))).code, 'not-found')
  })

  test('koppeling: extra, ontbrekende en ongeldige velden', async () => {
    const x = ref(db, 'rolkoppelingen', 'x')
    assert.ok(geldigeRolkoppeling(KOPPELING))
    await assertSucceeds(setDoc(x, { ...KOPPELING, email: 'kas@voorbeeld.nl' }))
    for (const veld of Object.keys(KOPPELING)) {
      const { [veld]: _, ...zonder } = KOPPELING
      await assertFails(setDoc(x, zonder), veld)
    }
    for (const extra of [
      { naam: 'Voorzitter' }, { persoon: 'Jan' }, { email: 'kas' }, { email: null }, { email: 'Kas@voorbeeld.nl' },
      { commissierolId: '' }, { commissierolId: 'x'.repeat(101) }, { commissierolId: 7 }, { commissieId: '' }, { commissieId: 7 },
      { volgorde: 0 }, { volgorde: 1.5 }, { volgorde: '1' }, { volgorde: 100001 },
    ]) {
      assert.ok(!geldigeRolkoppeling({ ...KOPPELING, ...extra }), JSON.stringify(extra))
      await assertFails(setDoc(x, { ...KOPPELING, ...extra }), JSON.stringify(extra))
    }
  })

  test('koppeling: de commissie moet bestaan in dezelfde club', async () => {
    for (const commissieId of ['bestaat-niet', 'ander', '../../club2/commissies/ander', 'c1/x/y']) {
      await assertFails(setDoc(ref(db, 'rolkoppelingen', 'x'), { ...KOPPELING, commissieId }), commissieId)
    }
    await assertFails(setDoc(doc(db, 'clubs', 'club2', 'rolkoppelingen', 'x'), { ...KOPPELING, commissieId: 'ander' }))
  })

  test('koppeling wijzigen: commissieId niet, commissierolId, email en volgorde wel; een wees is te verwijderen', async () => {
    const k = ref(db, 'rolkoppelingen', 'k1')
    await assertSucceeds(setDoc(ref(db, 'commissies', 'c2'), COMMISSIE))
    await assertFails(updateDoc(k, { commissieId: 'c2' }))
    await assertSucceeds(updateDoc(k, { commissierolId: 'r2' }))
    await assertSucceeds(updateDoc(k, { email: 'kas@voorbeeld.nl' }))
    await assertSucceeds(updateDoc(k, { volgorde: 5 }))
    await assertFails(updateDoc(k, { volgorde: 0 }))
    await admin(x => deleteDoc(ref(x, 'commissies', 'c1')))
    await assertFails(updateDoc(k, { volgorde: 2 }))
    await assertSucceeds(deleteDoc(k))
  })

  test('rechten: beheerder schrijft, lid leest alleen, buitenstaander en niet-ingelogd niets', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    for (const [col, id, data] of [['commissierollen', 'r1', { naam: 'Lid', volgorde: 1 }], ['rolkoppelingen', 'k1', KOPPELING]]) {
      await assertSucceeds(getDocs(collection(kees, ...pad(col))))
      await assertSucceeds(getDoc(ref(kees, col, id)))
      for (const fs of [buiten, anoniem]) {
        await assertFails(getDocs(collection(fs, ...pad(col))))
        await assertFails(getDoc(ref(fs, col, id)))
      }
      for (const fs of [kees, buiten, anoniem]) {
        await assertFails(setDoc(ref(fs, col, 'x'), data))
        await assertFails(updateDoc(ref(fs, col, id), { volgorde: 2 }))
        await assertFails(deleteDoc(ref(fs, col, id)))
      }
      await assertSucceeds(setDoc(ref(db, col, 'x'), data))
      await assertSucceeds(updateDoc(ref(db, col, id), { volgorde: 2 }))
      await assertSucceeds(deleteDoc(ref(db, col, id)))
    }
    await assertFails(updateDoc(ref(kees, 'commissies', 'c1'), { email: 'kas@voorbeeld.nl' }))
  })
})

describe('CK-182 bewaarCommissie en verwijderCommissie', () => {
  const VELDEN = { naam: 'Kascommissie', bestuursfunctieId: '', email: 'kas@voorbeeld.nl' }
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  const zetKoppeling = ({ id, ...data }) => admin(x => setDoc(ref(x, 'rolkoppelingen', id), data))
  const rollenVan = async (id = 'c1') => (await laadRollenVanCommissie(db, CLUB, id)).map(k => [k.commissierolId, k.email, k.volgorde])
  const [a, b] = [kop('a', 'r1', 1), kop('b', 'r2', 2, 'secretaris@voorbeeld.nl')]
  const WAS = { naam: 'Activiteitencommissie', bestuursfunctieId: '' }   // c1 uit gemeenschappelijk(), zonder email
  const bewaar = (oud, regels, velden = VELDEN, was = WAS) => bewaarCommissie(db, CLUB, { id: 'c1', was, velden, oud, regels })
  // Verwacht deze foutcode en dat er niets is geschreven
  const weigert = async (code, oud, regels) => {
    const voor = [await lees('commissies', 'c1'), await laadRolkoppelingen(db, CLUB)]
    const e = await fout(bewaar(oud, regels))
    assert.equal(e.code, code)
    assert.deepEqual([await lees('commissies', 'c1'), await laadRolkoppelingen(db, CLUB)], voor)
    return e
  }
  beforeEach(async () => {
    await gemeenschappelijk()
    await admin(async x => {
      for (const [i, { id, naam }] of ROLLEN.entries()) await setDoc(ref(x, 'commissierollen', id), { naam, volgorde: i + 1 })
    })
    await zetKoppeling(a)
    await zetKoppeling(b)
  })

  test('nieuwe commissie: zonder rollen, en met rollen in de volgorde van het formulier', async () => {
    const leeg = await assertSucceeds(bewaarCommissie(db, CLUB, { velden: VELDEN }))
    assert.deepEqual(await lees('commissies', leeg.id), { ...VELDEN, volgorde: 2 })
    const uit = await assertSucceeds(bewaarCommissie(db, CLUB, { velden: { ...VELDEN, naam: 'Barcommissie' }, regels: [nieuweRol('n2', 'r3'), nieuweRol('n1', 'r1', 'bar@voorbeeld.nl')] }))
    assert.equal(uit.toegevoegd, 2)
    assert.deepEqual(await rollenVan(uit.id), [['r3', '', 1], ['r1', 'bar@voorbeeld.nl', 2]])
  })

  test('nieuwe commissie met 30 verschillende rollen in één batch (limiet op documentlezingen)', async () => {
    const ids = Array.from({ length: 30 }, (_, i) => `rol${i}`)
    await admin(async x => { for (const [i, id] of ids.entries()) await setDoc(ref(x, 'commissierollen', id), { naam: `Rol ${i}`, volgorde: i + 10 }) })
    const uit = await assertSucceeds(bewaarCommissie(db, CLUB, { velden: VELDEN, regels: ids.map((id, i) => nieuweRol(`n${i}`, id)) }))
    assert.deepEqual((await rollenVan(uit.id)).map(([id]) => id), ids)
  })

  test('gemengd: nieuw bovenaan, gewijzigd en weg; andere commissies en de lijst blijven gelijk', async () => {
    await admin(x => setDoc(ref(x, 'commissies', 'c2'), COMMISSIE))
    await zetKoppeling({ ...kop('ander', 'r1', 7), commissieId: 'c2' })
    const lijst = await laadCommissierollen(db, CLUB)
    const uit = await assertSucceeds(bewaar([a, b], [nieuweRol('n1', 'r3'), rolRegel(b, { email: '' })]))
    assert.deepEqual(uit, { id: 'c1', naam: 'Kascommissie', toegevoegd: 1, gewijzigd: 1, verwijderd: 1, volgordeAnders: false })
    assert.deepEqual(await rollenVan(), [['r3', '', 1], ['r2', '', 2]])
    assert.deepEqual(await rollenVan('c2'), [['r1', '', 7]])
    assert.deepEqual(await laadCommissierollen(db, CLUB), lijst)
    assert.equal((await lees('commissies', 'c1')).email, 'kas@voorbeeld.nl')
  })

  test('alleen de volgorde: een gelijktijdig gewijzigd adres van een ander blijft staan', async () => {
    await zetKoppeling({ ...a, email: 'voorzitter@voorbeeld.nl' })
    const uit = await assertSucceeds(bewaar([a, b], [rolRegel(b), rolRegel(a)]))
    assert.equal(koppelingWijzigingTekst(uit), 'volgorde van de rollen gewijzigd')
    assert.deepEqual(await rollenVan(), [['r2', 'secretaris@voorbeeld.nl', 1], ['r1', 'voorzitter@voorbeeld.nl', 2]])
  })

  test('alleen de commissie: de volgorde van een ander blijft; koppelingen niet geladen (oud = null) blijven ongemoeid', async () => {
    await zetKoppeling({ ...a, volgorde: 9 })
    await assertSucceeds(bewaar([a, b], [rolRegel(a), rolRegel(b)]))
    await assertSucceeds(bewaar(null, [], { ...VELDEN, naam: 'Kas' }))
    assert.equal((await lees('commissies', 'c1')).naam, 'Kas')
    assert.deepEqual((await rollenVan()).map(x => x[2]), [2, 9])
  })

  test('een oude omschrijving gaat bij opslaan weg en de volgorde van de commissie blijft', async () => {
    await admin(x => setDoc(ref(x, 'commissies', 'c1'), { ...COMMISSIE, omschrijving: 'Oud', volgorde: 4 }))
    await assertSucceeds(bewaar([a, b], [rolRegel(a), rolRegel(b)], VELDEN, COMMISSIE))
    assert.deepEqual(await lees('commissies', 'c1'), { ...VELDEN, volgorde: 4 })
    // Ook als alleen een rol wijzigt
    await admin(x => setDoc(ref(x, 'commissies', 'c1'), { ...COMMISSIE, omschrijving: 'Oud' }))
    await assertSucceeds(bewaar([a, b], [rolRegel(a)], { ...COMMISSIE, email: '' }, COMMISSIE))
    assert.deepEqual(await lees('commissies', 'c1'), COMMISSIE)
  })

  test('alleen gewijzigde velden: een naam, adres of aanspreekpunt van een ander blijft staan', async () => {
    // Een ontbrekend email telt als '': alleen een rol wijzigen schrijft de commissie niet
    const uit = await assertSucceeds(bewaar([a, b], [rolRegel(a), rolRegel(b), nieuweRol('n1', 'r3')], { ...WAS, email: '' }))
    assert.equal('email' in (await lees('commissies', 'c1')), false)
    assert.equal(uit.naam, 'Activiteitencommissie')
    const ander = { naam: 'Feestcommissie', bestuursfunctieId: 'vz', email: 'feest@voorbeeld.nl', volgorde: 5 }
    await admin(x => setDoc(ref(x, 'commissies', 'c1'), ander))
    assert.equal((await bewaar([a, b], [rolRegel(b), rolRegel(a)], { ...WAS, email: '' })).naam, 'Feestcommissie')
    assert.deepEqual(await lees('commissies', 'c1'), ander)
    // Alleen het adres gewijzigd, en daarna leeggemaakt
    const was = { ...WAS, email: 'oud@voorbeeld.nl' }
    await assertSucceeds(bewaar(null, [], { ...was, email: 'nieuw@voorbeeld.nl' }, was))
    assert.deepEqual(await lees('commissies', 'c1'), { ...ander, email: 'nieuw@voorbeeld.nl' })
    await assertSucceeds(bewaar(null, [], { ...was, email: '' }, was))
    assert.deepEqual(await lees('commissies', 'c1'), { ...ander, email: '' })
  })

  test('gelijktijdig: commissie weg, commissierol weg, koppeling weg en dezelfde rol toegevoegd', async () => {
    assert.deepEqual((await weigert('commissierol-intussen-weg', [a, b], [rolRegel(a), rolRegel(b), nieuweRol('n1', 'weg')])).rolIds, ['weg'])
    await zetKoppeling(kop('c', 'r3', 3))
    assert.deepEqual((await weigert('dubbele-rol-vers', [a, b], [rolRegel(a), rolRegel(b), nieuweRol('n1', 'r3')])).sleutels, ['n1'])
    await admin(x => deleteDoc(ref(x, 'rolkoppelingen', 'a')))
    assert.deepEqual((await weigert('rolkoppeling-intussen-weg', [a, b], [rolRegel(a, { email: 'x@voorbeeld.nl' }), rolRegel(b)])).sleutels, ['a'])
    // Alleen de plek veranderd: de verdwenen regel vervalt, en de rol van een ander komt onderaan
    await assertSucceeds(bewaar([a, b], [rolRegel(b), rolRegel(a)]))
    assert.deepEqual((await rollenVan()).map(([id, , v]) => [id, v]), [['r2', 1], ['r3', 2]])
    await admin(x => deleteDoc(ref(x, 'commissies', 'c1')))
    assert.equal((await fout(bewaar([b], []))).code, 'commissie-weg')
  })

  test('een weggehaalde koppeling was al weg: geen fout en niet meegeteld', async () => {
    await admin(x => deleteDoc(ref(x, 'rolkoppelingen', 'a')))
    assert.equal((await assertSucceeds(bewaar([a, b], [rolRegel(b)]))).verwijderd, 0)
    assert.deepEqual((await rollenVan()).map(([id, , v]) => [id, v]), [['r2', 1]])
  })

  test('alles of niets: een ongeldig adres in één regel laat de hele batch mislukken', async () => {
    await weigert('permission-denied', [a, b], [rolRegel(a), rolRegel(b), nieuweRol('n1', 'r3', 'kas')])
  })

  test('verwijderen: de commissie met al haar koppelingen, de lijst en andere commissies blijven', async () => {
    await admin(x => setDoc(ref(x, 'commissies', 'c2'), COMMISSIE))
    await zetKoppeling({ ...kop('ander', 'r1', 1), commissieId: 'c2' })
    assert.equal(await telRollenVanCommissie(db, CLUB, 'c1'), 2)
    const uit = await assertSucceeds(verwijderCommissie(db, CLUB, 'c1'))
    assert.equal(uit.aantal, 2)
    assert.equal(await uit.nacontrole, true)
    assert.equal(await lees('commissies', 'c1'), null)
    assert.deepEqual((await laadRolkoppelingen(db, CLUB)).map(k => k.id), ['ander'])
    assert.equal(await aantal('commissierollen'), 3)
    assert.equal((await fout(verwijderCommissie(db, CLUB, 'c1'))).code, 'commissie-weg')
  })

  test('nacontrole: een achtergebleven koppeling gaat weg; mislukken geeft false en geen fout', async () => {
    await admin(async x => {
      await setDoc(ref(x, 'commissies', 'c2'), COMMISSIE)
      await deleteDoc(ref(x, 'commissies', 'c1'))
    })
    await zetKoppeling({ ...kop('ander', 'r1', 1), commissieId: 'c2' })
    const lid = env.authenticatedContext('kees').firestore()   // mag lezen, niet verwijderen
    assert.equal(await ruimRollenNa(lid, CLUB, 'c1'), false)
    assert.equal(await aantal('rolkoppelingen'), 3)
    assert.equal(await ruimRollenNa(db, CLUB, 'c1'), true)
    assert.deepEqual((await laadRolkoppelingen(db, CLUB)).map(k => k.id), ['ander'])
  })

  test('commissierol verwijderen telt vers: in gebruik blijft staan, een wees telt niet', async () => {
    assert.equal((await telRolGebruik(db, CLUB)).get('r1').rolBij, 1)
    const e = await fout(verwijderCommissierol(db, CLUB, 'r1'))
    assert.deepEqual([e.code, e.gebruik.rolBij], ['commissierol-in-gebruik', 1])
    assert.ok(await lees('commissierollen', 'r1'))
    await admin(x => deleteDoc(ref(x, 'commissies', 'c1')))
    await assertSucceeds(verwijderCommissierol(db, CLUB, 'r1'))
    assert.equal(await lees('commissierollen', 'r1'), null)
  })
})

describe('CK-183 rollen met het vinkje bestuursfunctie', () => {
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  const zet = (col, id, data) => admin(x => setDoc(ref(x, col, id), data))

  test('regels: bestuursfunctie mag ontbreken en is anders waar of onwaar', async () => {
    for (const extra of [{}, { bestuursfunctie: true }, { bestuursfunctie: false }]) {
      assert.ok(geldigeCommissierol({ naam: 'Lid', volgorde: 1, ...extra }))
      await assertSucceeds(setDoc(ref(db, 'commissierollen', 'x'), { naam: 'Lid', volgorde: 1, ...extra }))
    }
    for (const bestuursfunctie of ['true', 1, null, []]) {
      assert.ok(!geldigeCommissierol({ naam: 'Lid', volgorde: 1, bestuursfunctie }))
      await assertFails(setDoc(ref(db, 'commissierollen', 'x'), { naam: 'Lid', volgorde: 1, bestuursfunctie }))
    }
  })

  test('bepaalRolGebruik telt per bron; een koppeling zonder commissie telt niet', () => {
    const g = bepaalRolGebruik({
      domeinen: [{ id: 'd', bestuursfunctieId: 'a' }, { id: 'e', bestuursfunctieId: 'a' }, { id: 'f' }],
      commissies: [{ id: 'c1', bestuursfunctieId: 'a' }], projecten: [{ id: 'p', bestuursfunctieId: 'b' }], samenwerkingen: [{ id: 's', bestuursfunctieId: '' }],
      koppelingen: [{ commissieId: 'c1', commissierolId: 'a' }, { commissieId: 'weg', commissierolId: 'b' }],
    })
    assert.deepEqual(g.get('a'), { domeinen: 2, commissies: 1, projecten: 0, samenwerkingen: 0, rolBij: 1, themas: 0 })
    assert.equal(alsBestuursfunctie(g.get('a')), 3)
    assert.deepEqual([g.get('b').projecten, g.get('b').rolBij], [1, 0])
    assert.equal(alsBestuursfunctie(gebruikVan(g, 'onbekend')), 0)
  })

  test('verwijderen en uitvinken: geblokkeerd bij elke bron van bestuursfunctieId, hernoemen mag', async () => {
    const was = { naam: 'Voorzitter', bestuursfunctie: true }
    for (const [bron, col, data] of [
      ['domeinen', 'structuurelementen', { type: 'domein', naam: 'Bestuur', volgorde: 1 }], ['commissies', 'commissies', COMMISSIE],
      ['projecten', 'projecten', PROJECT], ['samenwerkingen', 'samenwerkingen', SAMENWERKING],
    ]) {
      await zet('commissierollen', 'vz', { ...was, volgorde: 1 })
      await zet(col, 'x', { ...data, bestuursfunctieId: 'vz' })
      for (const actie of [() => verwijderCommissierol(db, CLUB, 'vz'), () => bewerkCommissierol(db, CLUB, 'vz', { was, naam: 'Preses', bestuursfunctie: false })]) {
        assert.equal((await fout(actie())).gebruik[bron], 1, bron)
        assert.deepEqual(await lees('commissierollen', 'vz'), { ...was, volgorde: 1 })
      }
      await assertSucceeds(bewerkCommissierol(db, CLUB, 'vz', { was, naam: 'Preses', bestuursfunctie: true }))
      assert.equal((await lees('commissierollen', 'vz')).naam, 'Preses')
      await admin(x => deleteDoc(ref(x, col, 'x')))
      await assertSucceeds(bewerkCommissierol(db, CLUB, 'vz', { was: { ...was, naam: 'Preses' }, naam: 'Preses', bestuursfunctie: false }))
      assert.equal((await lees('commissierollen', 'vz')).bestuursfunctie, false)
    }
  })

  test('uitvinken mag als de rol alleen bij een commissie hoort; een wijziging van een ander blijft staan', async () => {
    const was = { naam: 'Voorzitter', bestuursfunctie: true }
    await zet('commissies', 'c1', { ...COMMISSIE, bestuursfunctieId: '' })
    await zet('rolkoppelingen', 'k', { commissieId: 'c1', commissierolId: 'vz', email: '', volgorde: 1 })
    await zet('commissierollen', 'vz', { naam: 'Intussen hernoemd', bestuursfunctie: true, volgorde: 3 })
    await assertSucceeds(bewerkCommissierol(db, CLUB, 'vz', { was, naam: 'Voorzitter', bestuursfunctie: false }))
    assert.deepEqual(await lees('commissierollen', 'vz'), { naam: 'Intussen hernoemd', bestuursfunctie: false, volgorde: 3 })
  })
})

describe('CK-193 keuzelijst Rollen in één keer opslaan', () => {
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  const zet = (col, id, data) => admin(x => setDoc(ref(x, col, id), data))
  const alles = async () => (await laadCommissierollen(db, CLUB)).map(({ id, naam, volgorde, bestuursfunctie }) => ({ id, naam, volgorde, bestuursfunctie }))

  test('toevoegen, hernoemen, vinkje, volgorde en verwijderen in één batch', async () => {
    await zet('commissierollen', 'a', { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true })
    await zet('commissierollen', 'b', { naam: 'Secretaris', volgorde: 2, bestuursfunctie: false })
    await zet('commissierollen', 'c', { naam: 'Lid', volgorde: 3, bestuursfunctie: false })
    const oud = await alles()
    const uit = await bewaarRollen(db, CLUB, { oud, regels: [
      { sleutel: 'b', id: 'b', naam: 'Secretaris bestuur', bestuursfunctie: true },
      { sleutel: 'a', id: 'a', naam: 'Voorzitter', bestuursfunctie: true },
      { sleutel: 'n1', id: '', naam: 'Penningmeester', bestuursfunctie: false },
    ] })
    assert.deepEqual(uit, { toegevoegd: 1, gewijzigd: 1, verwijderd: 1 })
    const na = await alles()
    assert.deepEqual(na.map(x => [x.naam, x.volgorde, x.bestuursfunctie]), [['Secretaris bestuur', 1, true], ['Voorzitter', 2, true], ['Penningmeester', 3, false]])
  })

  test('een rol in gebruik kan niet weg en het vinkje kan niet uit; er wordt niets opgeslagen', async () => {
    await zet('commissierollen', 'vz', { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true })
    await zet('commissierollen', 'lid', { naam: 'Lid', volgorde: 2, bestuursfunctie: false })
    await zet('projecten', 'p', { ...PROJECT, bestuursfunctieId: 'vz' })
    await zet('commissies', 'c1', { ...COMMISSIE, bestuursfunctieId: '' })
    await zet('rolkoppelingen', 'k', { commissieId: 'c1', commissierolId: 'lid', email: '', volgorde: 1 })
    const oud = await alles()
    const vz = { sleutel: 'vz', id: 'vz', naam: 'Voorzitter', bestuursfunctie: true }
    const lid = { sleutel: 'lid', id: 'lid', naam: 'Lid', bestuursfunctie: false }
    const e1 = await fout(bewaarRollen(db, CLUB, { oud, regels: [vz, { sleutel: 'n', id: '', naam: 'Nieuw', bestuursfunctie: false }] }))
    assert.equal(e1.code, 'rol-weg-in-gebruik')
    assert.deepEqual(e1.ids, ['lid'])
    const e2 = await fout(bewaarRollen(db, CLUB, { oud, regels: [{ ...vz, bestuursfunctie: false }, lid] }))
    assert.equal(e2.code, 'rol-functie-in-gebruik')
    assert.deepEqual(e2.sleutels, ['vz'])
    assert.deepEqual(await alles(), oud)
  })

  test('intussen verwijderd of dezelfde naam toegevoegd: niets opgeslagen; een rol van een ander blijft achteraan', async () => {
    await zet('commissierollen', 'a', { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: false })
    const oud = await alles()
    await zet('commissierollen', 'x', { naam: 'Trainer', volgorde: 2, bestuursfunctie: false })
    const e = await fout(bewaarRollen(db, CLUB, { oud, regels: [{ sleutel: 'a', id: 'a', naam: 'Voorzitter', bestuursfunctie: false }, { sleutel: 'n', id: '', naam: 'trainer', bestuursfunctie: false }] }))
    assert.deepEqual([e.code, e.sleutels], ['rol-dubbel-vers', ['n']])
    await assertSucceeds(bewaarRollen(db, CLUB, { oud, regels: [{ sleutel: 'n', id: '', naam: 'Coach', bestuursfunctie: false }, { sleutel: 'a', id: 'a', naam: 'Voorzitter', bestuursfunctie: false }] }))
    assert.deepEqual((await alles()).map(x => [x.naam, x.volgorde]), [['Coach', 1], ['Voorzitter', 2], ['Trainer', 3]])
    await admin(x => deleteDoc(ref(x, 'commissierollen', 'a')))
    const oud2 = await alles()
    const e2 = await fout(bewaarRollen(db, CLUB, { oud: [...oud2, { id: 'a', naam: 'Voorzitter', bestuursfunctie: false }], regels: [{ sleutel: 'a', id: 'a', naam: 'Voorzitter', bestuursfunctie: false }] }))
    assert.deepEqual([e2.code, e2.sleutels], ['rol-intussen-weg', ['a']])
  })

  test('alleen een beheerder kan de lijst opslaan', async () => {
    await zet('commissierollen', 'a', { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: false })
    const oud = await alles()
    await admin(async a => {
      await setDoc(doc(a, 'gebruikers', 'kees'), { clubId: CLUB })
      await setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lid' })
    })
    const lidDb = env.authenticatedContext('kees').firestore()
    await assertFails(bewaarRollen(lidDb, CLUB, { oud, regels: [{ sleutel: 'n', id: '', naam: 'Coach', bestuursfunctie: false }, { sleutel: 'a', id: 'a', naam: 'Voorzitter', bestuursfunctie: false }] }))
  })
})

describe('CK-183 omzetten van bestuursfuncties', () => {
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  const COLS = ['bestuursfuncties', 'commissierollen', 'rolkoppelingen', 'commissies']
  const stand = async () => admin(async a => Object.fromEntries(await Promise.all(COLS.map(async c => [c, (await getDocs(collection(a, ...pad(c)))).docs.map(d => ({ id: d.id, ...d.data() }))]))))
  const plan = async () => { const s = await stand(); return planRollen({ functies: s.bestuursfuncties, rollen: s.commissierollen, koppelingen: s.rolkoppelingen, commissies: s.commissies }) }
  const rollen = async () => (await laadCommissierollen(db, CLUB)).map(r => [r.id, r.naam, r.bestuursfunctie === true])
  const klaar = { fouten: [], nieuw: [], volgorde: [], samenvoegen: [] }

  beforeEach(async () => {   // vz (Voorzitter) staat al in bestuursfuncties
    await admin(async x => {
      await setDoc(ref(x, 'bestuursfuncties', 'pm'), { naam: 'Penningmeester ', volgorde: 2 })
      await setDoc(ref(x, 'commissierollen', 'r1'), { naam: 'Inkoop', volgorde: 1 })
      await setDoc(ref(x, 'commissierollen', 'r2'), { naam: 'voorzitter', volgorde: 2 })
      for (let i = 0; i < 25; i++) {
        await setDoc(ref(x, 'commissies', `c${i}`), { ...COMMISSIE, naam: `Commissie ${i}`, bestuursfunctieId: 'vz' })
        await setDoc(ref(x, 'rolkoppelingen', `k${i}`), { commissieId: `c${i}`, commissierolId: 'r2', email: `vz${i}@voorbeeld.nl`, volgorde: 2 })
      }
      await setDoc(ref(x, 'rolkoppelingen', 'inkoop'), { commissieId: 'c0', commissierolId: 'r1', email: '', volgorde: 1 })
      await setDoc(ref(x, 'rolkoppelingen', 'wees'), { commissieId: 'weg', commissierolId: 'r2', email: '', volgorde: 1 })
    })
  })

  test('zelfde id, bestuursfuncties bovenaan, dubbele naam samengevoegd in 25 commissies, adressen en volgorde blijven', async () => {
    const voor = await stand()
    assert.deepEqual(await voerRollenUit(db, CLUB, await plan()), { gebleven: [] })
    assert.deepEqual(await rollen(), [['vz', 'Voorzitter', true], ['pm', 'Penningmeester', true], ['r1', 'Inkoop', false]])
    const na = await stand()
    assert.deepEqual(na.bestuursfuncties, voor.bestuursfuncties)
    assert.deepEqual(na.commissies, voor.commissies)
    assert.deepEqual(na.rolkoppelingen, voor.rolkoppelingen.filter(k => k.id !== 'wees').map(k => (k.commissierolId === 'r2' ? { ...k, commissierolId: 'vz' } : k)))
    const g = gebruikVan(await telRolGebruik(db, CLUB), 'vz')
    assert.deepEqual([g.commissies, g.rolBij], [25, 25])
  })

  test('tweede keer: niets te doen, en een latere naam, volgorde of vinkje blijft staan', async () => {
    await voerRollenUit(db, CLUB, await plan())
    assert.deepEqual(await plan(), klaar)
    await admin(x => setDoc(ref(x, 'commissierollen', 'pm'), { naam: 'Kashouder', volgorde: 9, bestuursfunctie: false }))
    assert.deepEqual(await plan(), klaar)
  })

  test('halverwege gestopt: opnieuw draaien maakt het af', async () => {
    const p = await plan()
    await voerRollenUit(db, CLUB, { ...p, samenvoegen: [] })
    await voerRollenUit(db, CLUB, { nieuw: [], volgorde: [], samenvoegen: [{ ...p.samenvoegen[0], koppelingen: p.samenvoegen[0].koppelingen.slice(0, 5), wezen: [] }] })
    assert.ok(await lees('commissierollen', 'r2'))   // nog in gebruik: blijft staan
    assert.deepEqual(await voerRollenUit(db, CLUB, await plan()), { gebleven: [] })
    assert.deepEqual((await rollen()).map(r => r[0]), ['vz', 'pm', 'r1'])
    assert.ok((await stand()).rolkoppelingen.every(k => k.commissierolId !== 'r2'))
  })

  test('iemand kiest de dubbele rol tijdens het omzetten: die rol blijft staan en wordt gemeld', async () => {
    const p = await plan()
    await admin(async x => {
      await setDoc(ref(x, 'commissies', 'nieuw'), COMMISSIE)
      await setDoc(ref(x, 'rolkoppelingen', 'nieuw'), { commissieId: 'nieuw', commissierolId: 'r2', email: '', volgorde: 1 })
    })
    assert.deepEqual(await voerRollenUit(db, CLUB, p), { gebleven: ['Voorzitter'] })
    assert.ok(await lees('commissierollen', 'r2'))
    assert.deepEqual(await voerRollenUit(db, CLUB, await plan()), { gebleven: [] })
  })

  test('fouten vooraf: ongeldige naam, dubbele bestuursfunctie, dezelfde rol twee keer bij een commissie', () => {
    const basis = { functies: [], rollen: [], koppelingen: [], commissies: [] }
    const vz = { id: 'vz', naam: 'Voorzitter', volgorde: 1 }
    assert.match(planRollen({ ...basis, functies: [{ id: 'a', naam: 'PR_media', volgorde: 1 }] }).fouten[0], /voldoet niet/)
    assert.match(planRollen({ ...basis, functies: [{ id: 'a', volgorde: 1 }] }).fouten[0], /voldoet niet/)
    assert.match(planRollen({ ...basis, functies: [vz, { ...vz, id: 'b', naam: ' voorzitter' }] }).fouten[0], /twee keer/)
    assert.match(planRollen({
      functies: [vz], rollen: [vz, { id: 'r', naam: 'voorzitter', volgorde: 2 }], commissies: [{ id: 'c', naam: 'Kas' }],
      koppelingen: [{ id: '1', commissieId: 'c', commissierolId: 'vz' }, { id: '2', commissieId: 'c', commissierolId: 'r' }],
    }).fouten[0], /Commissie "Kas" heeft de rol "voorzitter" twee keer/)
  })
})

describe('CK-184 maildomein van de club', () => {
  const profiel = () => doc(db, ...pad('instellingen', 'profiel'))
  const GOED = ['', 'hcalphen.nl', 'mail.hcalphen.nl', 'hc-alphen.nl', 'x1.com']
  const FOUT = ['@hcalphen.nl', 'HCAlphen.nl', 'hcalphen', 'hcalphen.n', '.hcalphen.nl', 'hcalphen..nl', '-hc.nl', 'hc-.nl', 'hc alphen.nl', 'hcalphen.nl ', 'kas@hcalphen.nl', 42, null]

  test('normaliseren en controleren in de app', () => {
    assert.equal(normaliseerMaildomein('  @HCAlphen.NL '), 'hcalphen.nl')
    assert.equal(normaliseerMaildomein(undefined), '')
    for (const v of GOED) { assert.ok(geldigMaildomein(v), v); assert.equal(maildomeinFout(v), '') }
    for (const v of FOUT) assert.ok(!geldigMaildomein(v), String(v))
  })

  test('regels: maildomein mag ontbreken, leeg zijn of een geldig domein', async () => {
    for (const maildomein of GOED) await assertSucceeds(setDoc(profiel(), { maildomein }, { merge: true }), maildomein)
    for (const maildomein of FOUT) await assertFails(setDoc(profiel(), { maildomein }, { merge: true }), String(maildomein))
    const lid = env.authenticatedContext('kees').firestore()
    await admin(a => setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lid' }))
    await assertFails(setDoc(doc(lid, ...pad('instellingen', 'profiel')), { maildomein: 'hcalphen.nl' }, { merge: true }))
  })

  test('emailFout met domein: alleen exact @domein, leeg mag, zonder domein geen controle', () => {
    assert.equal(emailFout('kas@hcalphen.nl', 'hcalphen.nl'), '')
    assert.equal(emailFout('', 'hcalphen.nl'), '')
    assert.equal(emailFout('kas@gmail.com', 'hcalphen.nl'), 'Gebruik een adres van de club dat eindigt op @hcalphen.nl.')
    assert.ok(emailFout('kas@mail.hcalphen.nl', 'hcalphen.nl'))
    assert.ok(emailFout('kas@nothcalphen.nl', 'hcalphen.nl'))
    assert.equal(emailFout('kas@gmail.com'), '')
    assert.match(emailFout('kas', 'hcalphen.nl'), /geen geldig e-mailadres/)
  })

  test('rolRegelFouten: een al opgeslagen adres blijft toegestaan, een nieuw of gewijzigd adres niet', () => {
    const R = [{ id: 'r1', naam: 'Voorzitter' }, { id: 'r2', naam: 'Secretaris' }, { id: 'r3', naam: 'Inkoop' }]
    const fouten = rolRegelFouten([
      { commissierolId: 'r1', email: 'oud@gmail.com', oudEmail: 'oud@gmail.com' },
      { commissierolId: 'r2', email: 'nieuw@gmail.com', oudEmail: 'oud@gmail.com' },
      { commissierolId: 'r3', email: 'kas@hcalphen.nl' },
    ], R, 'hcalphen.nl')
    assert.deepEqual([fouten[0].mail, !!fouten[1].mail, fouten[2].mail], [undefined, true, undefined])
  })
})

describe('CK-190 thema\'s bij samenwerkingen', () => {
  let kees
  const THEMA = { samenwerkingId: 's1', naam: 'Jeugdopleiding', rolId: 'r1', volgorde: 1 }
  const VELDEN = { naam: 'KNHB', bestuursfunctieId: '' }
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  const themasVan = async (id = 's1') => (await laadThemasVanSamenwerking(db, CLUB, id)).map(t => [t.naam, t.rolId, t.volgorde])
  const regel = (t, extra = {}) => ({ sleutel: t.id, id: t.id, naam: t.naam, rolId: t.rolId, ...extra })
  const nieuw = (sleutel, naam, rolId = '') => ({ sleutel, id: '', naam, rolId })
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      for (const [i, { id, naam }] of ROLLEN.entries()) await setDoc(ref(x, 'commissierollen', id), { naam, volgorde: i + 1 })
      await setDoc(ref(x, 'samenwerkingen', 's1'), { ...SAMENWERKING, bestuursfunctieId: '' })
      await setDoc(ref(x, 'themas', 't1'), THEMA)
      await setDoc(ref(x, 'themas', 't2'), { ...THEMA, naam: 'Scheidsrechters', rolId: '', volgorde: 2 })
    })
  })

  test('pure functies: geldig, tekst, fouten per regel en wijzigingen', () => {
    assert.ok(geldigThema(THEMA))
    assert.ok(geldigThema({ ...THEMA, rolId: '' }))
    for (const extra of [{ naam: '' }, { naam: 'x' }, { naam: 'x'.repeat(101) }, { rolId: 'x'.repeat(101) }, { volgorde: 0 }, { samenwerkingId: '' }, { omschrijving: 'x' }]) {
      assert.ok(!geldigThema({ ...THEMA, ...extra }), JSON.stringify(extra))
    }
    assert.deepEqual([themasTekst(1), themasTekst(3)], ['1 thema', "3 thema's"])
    const f = themaRegelFouten([{ naam: 'Jeugd', rolId: '' }, { naam: 'jeugd', rolId: 'r1' }, { naam: '', rolId: 'weg' }], ROLLEN)
    assert.equal(f[0].naam, undefined)
    assert.equal(f[1].naam, 'Dit thema staat al op regel 1.')
    assert.ok(f[2].naam && f[2].rol)
    const oud = [{ id: 'a', naam: 'A', rolId: '' }, { id: 'b', naam: 'B', rolId: 'r1' }]
    const w = themaWijzigingen(oud, [{ sleutel: 'b', id: 'b', naam: 'B', rolId: 'r2' }, { sleutel: 'n', id: '', naam: 'C', rolId: '' }])
    assert.deepEqual([w.nieuw.length, w.gewijzigd.length, w.weg, w.volgordeAnders], [1, 1, ['a'], false])
    assert.equal(themaWijzigingTekst({ toegevoegd: 2, verwijderd: 1 }), "2 thema's toegevoegd, 1 verwijderd")
    assert.equal(themaWijzigingTekst({ volgordeAnders: true }), "volgorde van de thema's gewijzigd")
  })

  test('rechten: lid leest, alleen beheerder schrijft en verwijdert', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(collection(kees, ...pad('themas'))))
    await assertSucceeds(getDoc(ref(kees, 'themas', 't1')))
    for (const fs of [buiten, anoniem]) await assertFails(getDoc(ref(fs, 'themas', 't1')))
    for (const fs of [kees, buiten, anoniem]) {
      await assertFails(setDoc(ref(fs, 'themas', 'x'), THEMA))
      await assertFails(updateDoc(ref(fs, 'themas', 't1'), { volgorde: 3 }))
      await assertFails(deleteDoc(ref(fs, 'themas', 't1')))
    }
    await assertSucceeds(setDoc(ref(db, 'themas', 'x'), THEMA))
    await assertSucceeds(updateDoc(ref(db, 'themas', 't1'), { volgorde: 3 }))
    await assertSucceeds(deleteDoc(ref(db, 'themas', 't1')))
  })

  test('regels: onbekend veld, ontbrekend veld, naam, volgorde en rolId', async () => {
    const x = ref(db, 'themas', 'x')
    await assertSucceeds(setDoc(x, { ...THEMA, rolId: '' }))
    for (const veld of Object.keys(THEMA)) {
      const { [veld]: _, ...zonder } = THEMA
      await assertFails(setDoc(x, zonder), veld)
    }
    for (const extra of [
      { omschrijving: 'x' }, { email: '' }, { naam: '' }, { naam: 'x' }, { naam: 'x'.repeat(101) }, { naam: ' Jeugd' }, { naam: 'a_b' }, { naam: 7 },
      { volgorde: 0 }, { volgorde: 1.5 }, { volgorde: '1' }, { volgorde: 100001 }, { rolId: 'x'.repeat(101) }, { rolId: 7 }, { rolId: null },
      { samenwerkingId: '' }, { samenwerkingId: 7 },
    ]) await assertFails(setDoc(x, { ...THEMA, ...extra }), JSON.stringify(extra))
  })

  test('regels: de samenwerking moet bestaan, samenwerkingId wijzigt nooit', async () => {
    for (const samenwerkingId of ['bestaat-niet', '../../club2/samenwerkingen/s1', 's1/x/y']) {
      await assertFails(setDoc(ref(db, 'themas', 'x'), { ...THEMA, samenwerkingId }), samenwerkingId)
    }
    await assertSucceeds(setDoc(ref(db, 'samenwerkingen', 's2'), SAMENWERKING))
    await assertFails(updateDoc(ref(db, 'themas', 't1'), { samenwerkingId: 's2' }))
    await assertSucceeds(updateDoc(ref(db, 'themas', 't1'), { naam: 'Jeugd', rolId: 'r2' }))
  })

  test('batch: nieuwe samenwerking met thema\'s in één keer; verwijderen samen in één batch', async () => {
    const batch = writeBatch(db)
    const s = doc(collection(db, ...pad('samenwerkingen')))
    batch.set(s, { ...SAMENWERKING, naam: 'Gemeente' })
    batch.set(ref(db, 'themas', 'n1'), { ...THEMA, samenwerkingId: s.id })
    await assertSucceeds(batch.commit())
    const weg = writeBatch(db)
    weg.delete(ref(db, 'themas', 't1'))
    weg.delete(ref(db, 'themas', 't2'))
    weg.delete(ref(db, 'samenwerkingen', 's1'))
    await assertSucceeds(weg.commit())
    assert.equal(await lees('samenwerkingen', 's1'), null)
  })

  test('nieuwe samenwerking met 40 thema\'s in één batch', async () => {
    const regels = Array.from({ length: 40 }, (_, i) => nieuw(`n${i}`, `Thema ${i}`, i % 2 ? 'r1' : ''))
    const uit = await assertSucceeds(bewaarSamenwerking(db, CLUB, { velden: { ...VELDEN, naam: 'Gemeente' }, regels }))
    assert.equal(uit.toegevoegd, 40)
    assert.equal((await themasVan(uit.id)).length, 40)
  })

  test('bewaarSamenwerking: nieuw met thema\'s, gemengd wijzigen en conflicten', async () => {
    const uit = await assertSucceeds(bewaarSamenwerking(db, CLUB, { velden: { ...VELDEN, naam: 'Gemeente' }, regels: [nieuw('a', 'Sport', 'r1'), nieuw('b', 'Accommodatie')] }))
    assert.equal(uit.toegevoegd, 2)
    assert.deepEqual(await themasVan(uit.id), [['Sport', 'r1', 1], ['Accommodatie', '', 2]])

    const oud = await laadThemasVanSamenwerking(db, CLUB, 's1')
    const was = { ...SAMENWERKING, bestuursfunctieId: '' }
    const w = await assertSucceeds(bewaarSamenwerking(db, CLUB, { id: 's1', was, velden: VELDEN, oud, regels: [nieuw('n', 'Hockeyclinics'), regel(oud[1], { rolId: 'r3' })] }))
    assert.deepEqual([w.toegevoegd, w.gewijzigd, w.verwijderd], [1, 1, 1])
    assert.deepEqual(await themasVan(), [['Hockeyclinics', '', 1], ['Scheidsrechters', 'r3', 2]])

    const nu = await laadThemasVanSamenwerking(db, CLUB, 's1')
    await admin(x => setDoc(ref(x, 'themas', 'ander'), { ...THEMA, naam: 'Arbitrage', volgorde: 9 }))
    assert.equal((await fout(bewaarSamenwerking(db, CLUB, { id: 's1', was, velden: VELDEN, oud: nu, regels: [...nu.map(t => regel(t)), nieuw('x', 'arbitrage')] }))).code, 'dubbel-thema-vers')
    assert.equal((await fout(bewaarSamenwerking(db, CLUB, { id: 's1', was, velden: VELDEN, oud: nu, regels: [...nu.map(t => regel(t)), nieuw('x', 'Nieuw', 'weg')] }))).code, 'thema-rol-intussen-weg')
    await admin(x => deleteDoc(ref(x, 'themas', nu[0].id)))
    assert.equal((await fout(bewaarSamenwerking(db, CLUB, { id: 's1', was, velden: VELDEN, oud: nu, regels: [regel(nu[0], { naam: 'Clinics' }), regel(nu[1])] }))).code, 'thema-intussen-weg')
    await admin(x => deleteDoc(ref(x, 'samenwerkingen', 's1')))
    assert.equal((await fout(bewaarSamenwerking(db, CLUB, { id: 's1', was, velden: VELDEN, oud: [], regels: [] }))).code, 'samenwerking-weg')
  })

  test('verwijderSamenwerking: samen met haar thema\'s; andere samenwerkingen blijven', async () => {
    await admin(async x => {
      await setDoc(ref(x, 'samenwerkingen', 's2'), SAMENWERKING)
      await setDoc(ref(x, 'themas', 'ander'), { ...THEMA, samenwerkingId: 's2' })
    })
    assert.equal(await telThemasVanSamenwerking(db, CLUB, 's1'), 2)
    const uit = await assertSucceeds(verwijderSamenwerking(db, CLUB, 's1'))
    assert.equal(uit.aantal, 2)
    assert.equal(await uit.nacontrole, true)
    assert.equal(await lees('samenwerkingen', 's1'), null)
    assert.deepEqual(await themasVan('s2'), [['Jeugdopleiding', 'r1', 1]])
    assert.equal((await fout(verwijderSamenwerking(db, CLUB, 's1'))).code, 'samenwerking-weg')
  })

  test('een rol die aanspreekpunt van een thema is, is in gebruik en kan niet weg', async () => {
    const g = (await telRolGebruik(db, CLUB)).get('r1')
    assert.equal(g.themas, 1)
    const e = await fout(verwijderCommissierol(db, CLUB, 'r1'))
    assert.deepEqual([e.code, e.gebruik.themas], ['commissierol-in-gebruik', 1])
    await admin(x => deleteDoc(ref(x, 'samenwerkingen', 's1')))   // een thema zonder samenwerking telt niet
    await assertSucceeds(verwijderCommissierol(db, CLUB, 'r1'))
  })
})

describe('CK-191 mijlpalen bij projecten', () => {
  let kees
  const MIJLPAAL = { projectId: 'p1', soort: 'tussenresultaat', datum: '2027-03-01', beschrijving: 'Offertes binnen' }
  const VELDEN = { naam: 'LED-scorebord', bestuursfunctieId: '', status: 'lopend', begindatum: '', einddatum: '' }
  const WAS = { ...PROJECT, bestuursfunctieId: '' }
  const ref = (fs, ...delen) => doc(fs, ...pad(...delen))
  const mijlpalenVan = async (id = 'p1') => (await laadMijlpalenVanProject(db, CLUB, id)).map(m => [m.datum, m.soort, m.beschrijving])
  const regel = (m, extra = {}) => ({ sleutel: m.id, id: m.id, soort: m.soort, datum: m.datum, beschrijving: m.beschrijving, ...extra })
  const nieuw = (sleutel, datum, soort = 'tussenresultaat', beschrijving = 'Klaar') => ({ sleutel, id: '', soort, datum, beschrijving })
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(ref(x, 'projecten', 'p1'), WAS)
      await setDoc(ref(x, 'mijlpalen', 'm1'), MIJLPAAL)
      await setDoc(ref(x, 'mijlpalen', 'm2'), { ...MIJLPAAL, soort: 'eindresultaat', datum: '2027-06-01', beschrijving: 'Scorebord hangt' })
    })
  })

  test('pure functies: geldig, normaliseren, fouten per regel, eerstvolgende en wijzigingen', () => {
    assert.ok(geldigeMijlpaal(MIJLPAAL))
    assert.ok(geldigeMijlpaal({ ...MIJLPAAL, beschrijving: 'x'.repeat(120) }))
    for (const extra of [{ beschrijving: '' }, { beschrijving: 'x'.repeat(121) }, { beschrijving: ' x' }, { beschrijving: 'a\nb' }, { datum: '' },
      { datum: '2027-13-01' }, { soort: 'deadline' }, { projectId: '' }, { omschrijving: 'x' }]) {
      assert.ok(!geldigeMijlpaal({ ...MIJLPAAL, ...extra }), JSON.stringify(extra))
    }
    assert.equal(normaliseerBeschrijving('  a\n\tb\u200b  c '), 'a b c')
    assert.deepEqual([mijlpalenTekst(1), mijlpalenTekst(3)], ['1 mijlpaal', '3 mijlpalen'])
    const f = mijlpaalRegelFouten([
      { soort: 'eindresultaat', datum: '2027-01-01', beschrijving: 'A' },
      { soort: 'eindresultaat', datum: '', beschrijving: '' },
      { soort: 'tussenresultaat', datum: '', datumHalf: true, beschrijving: 'x'.repeat(121) },
    ])
    assert.deepEqual(f[0], {})
    assert.deepEqual(f[1], { datum: 'Kies een datum.', soort: 'Een project heeft maar één Eindresultaat. Dat staat al op regel 1.', beschrijving: 'Vul een korte beschrijving in.' })
    assert.deepEqual(f[2], { datum: 'Vul een hele datum in.', beschrijving: 'Gebruik maximaal 120 tekens (nu 121).' })
    const v = mijlpaalRegelFouten([
      { soort: 'tussenresultaat', datum: '2027-03-01', beschrijving: 'A' },
      { soort: 'eindresultaat', datum: '2027-02-01', beschrijving: 'B' },
      { soort: 'tussenresultaat', datum: '2027-04-01', beschrijving: 'C' },
    ])
    assert.equal(v[1].datum, 'Het Eindresultaat kan niet eerder zijn dan een Tussenresultaat. Kijk naar regel 3.')
    assert.deepEqual([v[0], v[2]], [{}, {}])
    assert.deepEqual(mijlpaalRegelFouten([
      { soort: 'eindresultaat', datum: '2027-02-01', beschrijving: 'B' },
      { soort: 'tussenresultaat', datum: '2027-02-01', beschrijving: 'A' },
    ]), [{}, {}])
    const lijst = [{ id: 'a', ...MIJLPAAL, datum: '2026-01-01' }, { id: 'b', ...MIJLPAAL, soort: 'eindresultaat', datum: '2027-06-01' }, { id: 'c', ...MIJLPAAL, datum: '2027-06-01' }]
    assert.equal(eerstvolgendeMijlpaal(lijst, '2026-12-11').id, 'c')
    assert.equal(eerstvolgendeMijlpaal(lijst, '2027-07-01'), null)
    assert.equal(mijlpaalTekst(lijst[1]), '1 jun 2027 · Eindresultaat')
    const oud = [{ id: 'a', ...MIJLPAAL }, { id: 'b', ...MIJLPAAL, datum: '2027-04-01' }]
    const w = mijlpaalWijzigingen(oud, [regel(oud[1], { beschrijving: 'Anders' }), nieuw('n', '2027-05-01')])
    assert.deepEqual([w.nieuw.length, w.gewijzigd.length, w.weg], [1, 1, ['a']])
    assert.equal(mijlpaalWijzigingTekst({ toegevoegd: 2, verwijderd: 1 }), '2 mijlpalen toegevoegd, 1 verwijderd')
  })

  test('rechten: lid leest, alleen beheerder schrijft en verwijdert', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(collection(kees, ...pad('mijlpalen'))))
    await assertSucceeds(getDoc(ref(kees, 'mijlpalen', 'm1')))
    for (const fs of [buiten, anoniem]) await assertFails(getDoc(ref(fs, 'mijlpalen', 'm1')))
    for (const fs of [kees, buiten, anoniem]) {
      await assertFails(setDoc(ref(fs, 'mijlpalen', 'x'), MIJLPAAL))
      await assertFails(updateDoc(ref(fs, 'mijlpalen', 'm1'), { beschrijving: 'Anders' }))
      await assertFails(deleteDoc(ref(fs, 'mijlpalen', 'm1')))
    }
    await assertSucceeds(setDoc(ref(db, 'mijlpalen', 'x'), MIJLPAAL))
    await assertSucceeds(updateDoc(ref(db, 'mijlpalen', 'm1'), { beschrijving: 'Anders' }))
    await assertSucceeds(deleteDoc(ref(db, 'mijlpalen', 'm1')))
  })

  test('regels: vaste velden, soort, datum en beschrijving', async () => {
    const x = ref(db, 'mijlpalen', 'x')
    await assertSucceeds(setDoc(x, { ...MIJLPAAL, soort: 'eindresultaat', beschrijving: 'x'.repeat(120) }))
    await assertSucceeds(setDoc(x, { ...MIJLPAAL, beschrijving: 'Ontwerp & offerte (fase 1/2) – 100% klaar!' }))
    for (const veld of Object.keys(MIJLPAAL)) {
      const { [veld]: _, ...zonder } = MIJLPAAL
      await assertFails(setDoc(x, zonder), veld)
    }
    for (const extra of [
      { omschrijving: 'x' }, { volgorde: 1 }, { rolId: '' }, { soort: 'deadline' }, { soort: '' }, { soort: 7 },
      { datum: '' }, { datum: '2027-13-01' }, { datum: '1-3-2027' }, { datum: 20270301 },
      { beschrijving: '' }, { beschrijving: ' ' }, { beschrijving: ' Offertes' }, { beschrijving: 'Offertes ' }, { beschrijving: 'x'.repeat(121) },
      { beschrijving: 'regel 1\nregel 2' }, { beschrijving: 'a\tb' }, { beschrijving: 'a\u200bb' }, { beschrijving: 7 }, { beschrijving: null },
      { projectId: '' }, { projectId: 7 }, { projectId: 'x'.repeat(101) },
    ]) await assertFails(setDoc(x, { ...MIJLPAAL, ...extra }), JSON.stringify(extra))
  })

  test('regels: het project moet bestaan, projectId wijzigt nooit', async () => {
    for (const projectId of ['bestaat-niet', '../../club2/projecten/p1', 'p1/x/y']) {
      await assertFails(setDoc(ref(db, 'mijlpalen', 'x'), { ...MIJLPAAL, projectId }), projectId)
    }
    await assertSucceeds(setDoc(ref(db, 'projecten', 'p2'), { ...PROJECT, naam: 'Clubhuis' }))
    await assertFails(updateDoc(ref(db, 'mijlpalen', 'm1'), { projectId: 'p2' }))
    await assertSucceeds(updateDoc(ref(db, 'mijlpalen', 'm1'), { datum: '2027-02-01', soort: 'eindresultaat' }))
  })

  test('batch: nieuw project met mijlpalen in één keer; verwijderen samen in één batch', async () => {
    const batch = writeBatch(db)
    const p = doc(collection(db, ...pad('projecten')))
    batch.set(p, { ...PROJECT, naam: 'Clubhuis' })
    batch.set(ref(db, 'mijlpalen', 'n1'), { ...MIJLPAAL, projectId: p.id })
    await assertSucceeds(batch.commit())
    const weg = writeBatch(db)
    weg.delete(ref(db, 'mijlpalen', 'm1'))
    weg.delete(ref(db, 'mijlpalen', 'm2'))
    weg.delete(ref(db, 'projecten', 'p1'))
    await assertSucceeds(weg.commit())
    assert.equal(await lees('projecten', 'p1'), null)
  })

  test('bewaarProject: nieuw met mijlpalen, gemengd wijzigen en conflicten', async () => {
    const uit = await assertSucceeds(bewaarProject(db, CLUB, { velden: { ...VELDEN, naam: 'Clubhuis' }, regels: [nieuw('a', '2027-09-01', 'eindresultaat', 'Open'), nieuw('b', '2027-02-01')] }))
    assert.equal(uit.toegevoegd, 2)
    assert.deepEqual(await mijlpalenVan(uit.id), [['2027-02-01', 'tussenresultaat', 'Klaar'], ['2027-09-01', 'eindresultaat', 'Open']])
    assert.equal((await lees('projecten', uit.id)).volgorde, 2)

    const oud = await laadMijlpalenVanProject(db, CLUB, 'p1')
    const w = await assertSucceeds(bewaarProject(db, CLUB, { id: 'p1', was: WAS, velden: VELDEN, oud, regels: [regel(oud[1], { datum: '2027-07-01' }), nieuw('n', '2027-04-01')] }))
    assert.deepEqual([w.toegevoegd, w.gewijzigd, w.verwijderd], [1, 1, 1])
    assert.deepEqual(await mijlpalenVan(), [['2027-04-01', 'tussenresultaat', 'Klaar'], ['2027-07-01', 'eindresultaat', 'Scorebord hangt']])
    assert.equal((await lees('projecten', 'p1')).status, 'lopend')

    // Een ander voegde intussen een eindresultaat toe
    const nu = await laadMijlpalenVanProject(db, CLUB, 'p1')
    const eind = nu.find(m => m.soort === 'eindresultaat')
    await admin(x => deleteDoc(ref(x, 'mijlpalen', eind.id)))
    await admin(x => setDoc(ref(x, 'mijlpalen', 'ander'), { ...MIJLPAAL, soort: 'eindresultaat' }))
    const zonderEind = nu.filter(m => m !== eind)
    const e = await fout(bewaarProject(db, CLUB, { id: 'p1', was: WAS, velden: VELDEN, oud: zonderEind, regels: [...zonderEind.map(m => regel(m)), nieuw('x', '2027-08-01', 'eindresultaat')] }))
    assert.deepEqual([e.code, e.sleutels], ['eindresultaat-vers', ['x']])
    // Een tussenresultaat toevoegen mag dan wel
    await assertSucceeds(bewaarProject(db, CLUB, { id: 'p1', was: WAS, velden: VELDEN, oud: zonderEind, regels: [...zonderEind.map(m => regel(m)), nieuw('y', '2027-08-01')] }))

    const vers = await laadMijlpalenVanProject(db, CLUB, 'p1')
    await admin(x => deleteDoc(ref(x, 'mijlpalen', vers[0].id)))
    assert.equal((await fout(bewaarProject(db, CLUB, { id: 'p1', was: WAS, velden: VELDEN, oud: vers, regels: vers.map((m, i) => regel(m, i ? {} : { beschrijving: 'Anders' })) }))).code, 'mijlpaal-intussen-weg')
    await admin(x => deleteDoc(ref(x, 'projecten', 'p1')))
    assert.equal((await fout(bewaarProject(db, CLUB, { id: 'p1', was: WAS, velden: VELDEN, oud: [], regels: [] }))).code, 'project-weg')
  })

  test('bewaarProject: meer dan 499 wijzigingen schrijft niets', async () => {
    const regels = Array.from({ length: 500 }, (_, i) => nieuw(`n${i}`, '2027-01-01'))
    assert.equal((await fout(bewaarProject(db, CLUB, { velden: { ...VELDEN, naam: 'Groot' }, regels }))).code, 'te-veel-mijlpalen')
    assert.equal(await aantal('projecten'), 1)
  })

  test('verwijderProject: samen met zijn mijlpalen; andere projecten blijven', async () => {
    await admin(async x => {
      await setDoc(ref(x, 'projecten', 'p2'), { ...PROJECT, naam: 'Clubhuis' })
      await setDoc(ref(x, 'mijlpalen', 'ander'), { ...MIJLPAAL, projectId: 'p2' })
    })
    assert.equal(await telMijlpalenVanProject(db, CLUB, 'p1'), 2)
    const uit = await assertSucceeds(verwijderProject(db, CLUB, 'p1'))
    assert.equal(uit.aantal, 2)
    assert.equal(await uit.nacontrole, true)
    assert.equal(await lees('projecten', 'p1'), null)
    assert.deepEqual(await mijlpalenVan('p2'), [['2027-03-01', 'tussenresultaat', 'Offertes binnen']])
    assert.equal((await fout(verwijderProject(db, CLUB, 'p1'))).code, 'project-weg')
  })
})

describe('CK-211a missie en waarden', () => {
  let kees
  const ref = (fs, id) => doc(fs, ...pad('identiteit', id))
  const BASIS = { status: 'concept', geldigVanaf: '', vastgesteldDoor: '', besluitdatum: '', reden: '', openbaar: false }
  const MISSIE = { soort: 'missie', tekst: 'Wij maken hockey mogelijk voor iedereen in Alphen.', ...BASIS }
  const W = (naam = 'Samen', uitleg = 'Wij doen het met elkaar.') => ({ naam, uitleg })
  const WAARDEN = { soort: 'waarden', waarden: [W(), W('Sportief', 'Wij spelen eerlijk.')], ...BASIS }
  const VAST = { status: 'vastgesteld', geldigVanaf: '2026-09-01', vastgesteldDoor: 'alv', besluitdatum: '2026-06-12', reden: 'Eerste versie', openbaar: false }
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(ref(x, 'mc'), MISSIE)
      await setDoc(ref(x, 'mv'), { ...MISSIE, ...VAST })
      await setDoc(ref(x, 'wc'), WAARDEN)
      await setDoc(ref(x, 'wv'), { ...WAARDEN, ...VAST })
    })
  })

  test('pure functies: geldig, wijziging, geldende en eerdere versies, fouten', () => {
    assert.ok(geldigeIdentiteit(MISSIE))
    assert.ok(geldigeIdentiteit({ ...WAARDEN, ...VAST }))
    assert.ok(geldigeIdentiteit({ ...WAARDEN, waarden: Array.from({ length: 10 }, () => W()) }))
    for (const extra of [{ waarden: Array.from({ length: 11 }, () => W()) }, { waarden: [] }, { waarden: [{ ...W(), x: 1 }] },
      { waarden: [W('x'.repeat(41))] }, { waarden: [W('a', 'x'.repeat(201))] }, { openbaar: true }, { status: 'vastgesteld' }]) {
      assert.ok(!geldigeIdentiteit({ ...WAARDEN, ...extra }), JSON.stringify(extra))
    }
    for (const extra of [{ tekst: 'x'.repeat(501) }, { tekst: ' x' }, { tekst: 'a\nb' }, { waarden: [] }, { soort: 'visie' }, { reden: 'x'.repeat(121) },
      { ...VAST, besluitdatum: '2026-09-02' }, { geldigVanaf: '2026-13-01' }]) {
      assert.ok(!geldigeIdentiteit({ ...MISSIE, ...extra }), JSON.stringify(extra))
    }
    const mv = { ...MISSIE, ...VAST }
    assert.ok(toegestaneWijziging(mv, { ...mv, tekst: 'Anders.', openbaar: true }))
    assert.ok(!toegestaneWijziging(mv, { ...mv, reden: 'Anders' }))
    assert.ok(!toegestaneWijziging(mv, { ...mv, ...BASIS }))
    assert.ok(toegestaneWijziging(MISSIE, mv))
    assert.equal(normaliseerTekst('  a\n\tb​  c '), 'a b c')
    assert.equal(datumVoluit('2026-06-12'), '12 juni 2026')
    assert.equal(besluitTekst(mv), 'Vastgesteld door de ALV op 12 juni 2026')
    const lijst = [
      { id: 'a', ...mv, geldigVanaf: '2022-09-01', besluitdatum: '2022-06-01' },
      { id: 'b', ...mv },
      { id: 'c', ...mv, geldigVanaf: '2027-09-01' },
      { id: 'd', ...MISSIE },
    ]
    assert.equal(geldendeVersie(lijst, 'missie', '2026-12-13').id, 'b')
    assert.deepEqual(eerdereVersies(lijst, 'missie', '2026-12-13').map(x => x.id), ['a'])
    assert.equal(komendeVersie(lijst, 'missie', '2026-12-13').id, 'c')
    assert.equal(geldendeVersie(lijst, 'missie', '2022-01-01'), null)
    assert.deepEqual(lijst.map(x => versieStand(x, lijst, '2026-12-13')), ['vervangen', 'geldend', 'komend', 'concept'])
    const f = identiteitFouten({ soort: 'waarde', status: 'vastgesteld', naam: '', uitleg: 'x'.repeat(201), geldigVanaf: '2026-01-01', besluitdatum: '2026-02-01', vastgesteldDoor: '', reden: '' })
    assert.deepEqual(f, { naam: 'Vul een naam in.', uitleg: 'Gebruik maximaal 200 tekens (nu 201).', vastgesteldDoor: 'Maak een keuze.', besluitdatum: 'Mag niet na Geldig vanaf liggen.' })
    assert.deepEqual(identiteitFouten({ soort: 'missie', status: 'concept', tekst: 'x', geldigVanaf: '', besluitdatum: '', vastgesteldDoor: '', reden: '' }), {})
  })

  test('1-2: lid leest, niet-lid niet; alleen een beheerder schrijft', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(query(collection(kees, ...pad('identiteit')), where('status', '==', 'vastgesteld'))))
    await assertSucceeds(getDoc(ref(kees, 'mv')))
    for (const fs of [buiten, anoniem]) await assertFails(getDoc(ref(fs, 'mv')))
    for (const fs of [kees, buiten, anoniem]) {
      await assertFails(setDoc(ref(fs, 'x'), MISSIE))
      await assertFails(updateDoc(ref(fs, 'mc'), { tekst: 'Anders.' }))
      await assertFails(deleteDoc(ref(fs, 'mc')))
    }
  })

  test('CK-233: een concept leest alleen een beheerder', async () => {
    await assertFails(getDoc(ref(kees, 'mc')))
    await assertFails(getDocs(collection(kees, ...pad('identiteit'))))
    await assertFails(getDocs(query(collection(kees, ...pad('identiteit')), where('status', '==', 'concept'))))
    await assertFails(getDocs(query(collection(buiten, ...pad('identiteit')), where('status', '==', 'vastgesteld'))))
    assert.deepEqual((await laadIdentiteit(kees, CLUB, { alleenVast: true })).map(x => x.id).sort(), ['mv', 'wv'])
    assert.equal((await fout(laadIdentiteit(kees, CLUB))).code, 'permission-denied')
    await assertSucceeds(getDoc(ref(db, 'mc')))
    assert.equal((await laadIdentiteit(db, CLUB)).length, 4)
  })

  test('3: beheerder maakt een missie- en een waarden-concept', async () => {
    await assertSucceeds(setDoc(ref(db, 'x'), MISSIE))
    await assertSucceeds(setDoc(ref(db, 'y'), WAARDEN))
    await assertSucceeds(setDoc(ref(db, 'z'), { ...MISSIE, tekst: 'x'.repeat(500), reden: 'r'.repeat(120) }))
    await assertSucceeds(setDoc(ref(db, 'v'), { ...WAARDEN, ...VAST, openbaar: true }))
  })

  test('4: ongeldige velden worden geweigerd', async () => {
    const x = ref(db, 'x')
    for (const veld of Object.keys(MISSIE)) {
      const { [veld]: _, ...zonder } = MISSIE
      await assertFails(setDoc(x, zonder), veld)
    }
    for (const extra of [
      { soort: 'visie' }, { soort: 'waarden' }, { volgorde: 1 }, { waarden: [W()] }, { tekst: 'x'.repeat(501) }, { tekst: '' },
      { tekst: 'regel 1\nregel 2' }, { tekst: ' Wij' }, { tekst: 'Wij ' }, { tekst: 7 }, { reden: 'x'.repeat(121) }, { reden: ' x' },
      { geldigVanaf: '2026-13-01' }, { besluitdatum: '1-9-2026' }, { vastgesteldDoor: 'leden' }, { status: 'gepland' }, { openbaar: 'nee' },
    ]) await assertFails(setDoc(x, { ...MISSIE, ...extra }), JSON.stringify(extra))
    for (const waarden of [
      Array.from({ length: 11 }, () => W()), [], [W('x'.repeat(41))], [W('a', 'x'.repeat(201))], [{ ...W(), extra: 'x' }],
      [{ naam: 'Samen' }], [W('')], [W(' Samen')], [W('a', 'b\nc')], [W(), 'tekst'], 'Samen',
    ]) await assertFails(setDoc(x, { ...WAARDEN, waarden }), JSON.stringify(waarden))
    await assertFails(setDoc(x, { ...WAARDEN, tekst: 'Ook tekst' }))
    await assertSucceeds(setDoc(x, { ...WAARDEN, waarden: Array.from({ length: 10 }, () => W('x'.repeat(40), 'y'.repeat(200))) }))
    await assertSucceeds(updateDoc(x, { waarden: Array.from({ length: 9 }, () => W()).concat([W('Laatste')]) }))
    await assertFails(updateDoc(x, { waarden: Array.from({ length: 9 }, () => W()).concat([W('')]) }))
  })

  test('5-6: concept nooit openbaar; vastgesteld met datums, door en besluit niet na ingang', async () => {
    const x = ref(db, 'x')
    await assertFails(setDoc(x, { ...MISSIE, openbaar: true }))
    for (const extra of [{ geldigVanaf: '' }, { besluitdatum: '' }, { vastgesteldDoor: '' }, { besluitdatum: '2026-09-02' }]) {
      await assertFails(setDoc(x, { ...MISSIE, ...VAST, ...extra }), JSON.stringify(extra))
    }
    await assertSucceeds(setDoc(x, { ...MISSIE, ...VAST, besluitdatum: VAST.geldigVanaf }))
  })

  test('7: concept naar vastgesteld mag; terug naar concept niet', async () => {
    await assertSucceeds(updateDoc(ref(db, 'mc'), VAST))
    await assertFails(updateDoc(ref(db, 'mv'), BASIS))
    await assertFails(updateDoc(ref(db, 'mv'), { status: 'concept', openbaar: false }))
  })

  test('8: vastgesteld: alleen tekst, naam/uitleg en openbaar wijzigen', async () => {
    await assertSucceeds(updateDoc(ref(db, 'mv'), { tekst: 'Wij maken hockey mogelijk voor iedereen.' }))
    await assertSucceeds(updateDoc(ref(db, 'mv'), { openbaar: true }))
    await assertSucceeds(updateDoc(ref(db, 'mv'), { openbaar: false }))
    await assertSucceeds(updateDoc(ref(db, 'wv'), { waarden: [W('Samen!', 'Anders gezegd.'), W('Sportief', 'Wij spelen eerlijk.')] }))
    await assertFails(updateDoc(ref(db, 'wv'), { waarden: [W()] }))
    await assertFails(updateDoc(ref(db, 'wv'), { waarden: [W(), W(), W()] }))
    for (const extra of [{ soort: 'waarden' }, { geldigVanaf: '2026-10-01' }, { vastgesteldDoor: 'bestuur' }, { besluitdatum: '2026-06-13' }, { reden: 'Anders' }]) {
      await assertFails(updateDoc(ref(db, 'mv'), extra), JSON.stringify(extra))
    }
  })

  test('9: een beheerder verwijdert elke versie, een lid niets (CK-249)', async () => {
    for (const id of ['mc', 'mv', 'wc', 'wv']) await assertFails(deleteDoc(ref(kees, id)))
    await assertSucceeds(deleteDoc(ref(db, 'mc')))
    await assertSucceeds(deleteDoc(ref(db, 'wc')))
    await assertSucceeds(deleteDoc(ref(db, 'mv')))
    await assertSucceeds(deleteDoc(ref(db, 'wv')))
  })

  test('naVerwijderen: wat er daarna geldt', () => {
    const m = (id, geldigVanaf) => ({ id, soort: 'missie', status: 'vastgesteld', geldigVanaf, besluitdatum: geldigVanaf })
    const [oud, nu, straks] = [m('a', '2020-06-01'), m('b', '2026-12-01'), m('c', '2027-01-01')]
    const lijst = [oud, nu, straks]
    assert.deepEqual(naVerwijderen(nu, lijst, '2026-12-19'), { wijzigt: true, versie: oud })
    assert.deepEqual(naVerwijderen(nu, [nu, straks], '2026-12-19'), { wijzigt: true, versie: null })
    assert.equal(naVerwijderen(straks, lijst, '2026-12-19').wijzigt, false)
    assert.equal(naVerwijderen(oud, lijst, '2026-12-19').wijzigt, false)
  })

  test('10: soort van een concept wijzigt niet', async () => {
    await assertFails(setDoc(ref(db, 'mc'), WAARDEN))
    await assertFails(setDoc(ref(db, 'wc'), MISSIE))
    await assertSucceeds(setDoc(ref(db, 'mc'), { ...MISSIE, tekst: 'Nieuw.' }))
  })

  test('bewaarIdentiteit en verwijderIdentiteit: één concept per soort, weg = not-found', async () => {
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { velden: { soort: 'missie', tekst: 'Tweede concept' } }))).code, 'concept-bestaat')
    await assertSucceeds(bewaarIdentiteit(db, CLUB, { id: 'mc', velden: { soort: 'missie', tekst: '  Nieuwe\ntekst ' } }))
    assert.equal((await lees('identiteit', 'mc')).tekst, 'Nieuwe tekst')
    // CK-249: alleen opslaan als de versie nog is zoals de gebruiker hem zag
    const mc = { soort: 'missie', tekst: 'Nieuwe tekst' }
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { id: 'mc', oud: { ...mc, tekst: 'Oud' }, velden: mc }))).code, 'intussen-gewijzigd')
    await assertSucceeds(bewaarIdentiteit(db, CLUB, { id: 'mc', oud: mc, velden: mc }))
    const id = await assertSucceeds(bewaarIdentiteit(db, CLUB, { velden: { soort: 'missie', tekst: 'Meteen vast', ...VAST, openbaar: true } }))
    assert.equal((await lees('identiteit', id)).openbaar, true)
    await assertSucceeds(verwijderIdentiteit(db, CLUB, 'mc'))
    assert.equal((await fout(verwijderIdentiteit(db, CLUB, 'mc'))).code, 'not-found')
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { id: 'mc', velden: { soort: 'missie', tekst: 'x' } }))).code, 'not-found')
    assert.equal((await laadIdentiteit(db, CLUB)).length, 4)
  })
})

describe('CK-250 waarden per stuk', () => {
  let kees
  const NU = '2026-12-19'
  const ref = (fs, id) => doc(fs, ...pad('identiteit', id))
  const BASIS = { status: 'concept', geldigVanaf: '', vastgesteldDoor: '', besluitdatum: '', reden: '', openbaar: false }
  const VAST = { status: 'vastgesteld', geldigVanaf: '2026-09-01', vastgesteldDoor: 'alv', besluitdatum: '2026-06-12', reden: '', openbaar: false }
  const WAARDE = { soort: 'waarde', waardeId: 'a', volgorde: 1, naam: 'Samen', uitleg: 'Wij doen het met elkaar.', ...BASIS }
  const set = (namen, extra) => ({ soort: 'waarden', waarden: namen.map(([naam, uitleg = 'Uitleg.']) => ({ naam, uitleg })), ...VAST, ...extra })
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(ref(x, 'a1'), { ...WAARDE, ...VAST })
      await setDoc(ref(x, 'a2'), { ...WAARDE, uitleg: 'Nieuwe uitleg.' })
      await setDoc(ref(x, 'b1'), { ...WAARDE, waardeId: 'b', volgorde: 2, naam: 'Sportief' })
    })
  })

  test('geldig: model en regels gelijk', async () => {
    const goed = [{}, VAST, { volgorde: 99 }, { naam: 'x'.repeat(40), uitleg: 'y'.repeat(200) }]
    const fout = [{ naam: '' }, { naam: ' x' }, { naam: 'x'.repeat(41) }, { uitleg: '' }, { uitleg: 'y'.repeat(201) }, { uitleg: 'a\nb' }, { volgorde: 0 },
      { volgorde: 1.5 }, { volgorde: 100 }, { volgorde: '1' }, { waardeId: '' }, { waardeId: 'a/b' }, { waardeId: 3 }, { tekst: 'x' }, { waarden: [] }, { openbaar: true }, { status: 'vastgesteld' }]
    for (const extra of goed) {
      assert.ok(geldigeIdentiteit({ ...WAARDE, ...extra }), JSON.stringify(extra))
      await assertSucceeds(setDoc(ref(db, `n${goed.indexOf(extra)}`), { ...WAARDE, ...extra }))
    }
    for (const extra of fout) {
      assert.ok(!geldigeIdentiteit({ ...WAARDE, ...extra }), JSON.stringify(extra))
      await assertFails(setDoc(ref(db, 'x'), { ...WAARDE, ...extra }), JSON.stringify(extra))
    }
    const { waardeId, ...zonder } = WAARDE
    await assertFails(setDoc(ref(db, 'x'), zonder))
    await assertFails(setDoc(ref(kees, 'x'), WAARDE))
    await assertFails(setDoc(ref(db, 'x'), { soort: 'missie', tekst: 'x', naam: 'y', ...BASIS }))
  })

  test('wijzigen: na vaststellen alleen tekst, volgorde en openbaar; waardeId nooit', async () => {
    const x = ref(db, 'a1')
    await assertSucceeds(updateDoc(x, { naam: 'Samen!', uitleg: 'Anders.', volgorde: 3, openbaar: true }))
    for (const extra of [{ waardeId: 'b' }, { reden: 'x' }, { geldigVanaf: '2026-10-01' }, BASIS]) await assertFails(updateDoc(x, extra), JSON.stringify(extra))
    await assertFails(updateDoc(ref(db, 'a2'), { waardeId: 'b' }))
    await assertFails(getDoc(ref(kees, 'a2')))
    await assertSucceeds(getDoc(ref(kees, 'a1')))
  })

  test('bewaren: één concept per waarde, nieuwe waarde krijgt eigen waardeId, volgorde blijft', async () => {
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { velden: { ...WAARDE } }))).code, 'concept-bestaat')
    const id = await bewaarIdentiteit(db, CLUB, { velden: { soort: 'waarde', naam: 'Open', uitleg: 'Iedereen hoort erbij.', volgorde: 3 } })
    assert.equal((await lees('identiteit', id)).waardeId, id)
    const oud = { id: 'a2', ...WAARDE, uitleg: 'Nieuwe uitleg.' }
    await updateDoc(ref(db, 'a2'), { volgorde: 5 })
    await bewaarIdentiteit(db, CLUB, { id: 'a2', oud, velden: { ...oud, uitleg: 'Nog nieuwer.' } })
    const a2 = await lees('identiteit', 'a2')
    assert.deepEqual([a2.uitleg, a2.volgorde], ['Nog nieuwer.', 5])
  })

  test('vaststellen per waarde: de andere concepten blijven concept', async () => {
    const besluit = { status: 'vastgesteld', besluitdatum: NU, geldigVanaf: '2027-01-01', vastgesteldDoor: 'bestuur', reden: '' }
    const oud = (await laadIdentiteit(db, CLUB)).find(x => x.id === 'a2')
    await updateDoc(ref(db, 'a2'), { uitleg: 'Iemand anders.' })
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { id: 'a2', oud, velden: { ...oud, ...besluit } }))).code, 'intussen-gewijzigd')
    const nu = { ...oud, uitleg: 'Iemand anders.' }
    await assertSucceeds(bewaarIdentiteit(db, CLUB, { id: 'a2', oud: nu, velden: { ...nu, ...besluit } }))
    const lijst = await laadIdentiteit(db, CLUB)
    assert.deepEqual(lijst.filter(x => x.status === 'concept').map(x => x.id), ['b1'])
    const w = waardenPerStuk(lijst, NU).find(x => x.waardeId === 'a')
    assert.deepEqual([w.geldend.id, w.komend.map(x => x.id)], ['a1', ['a2']])
  })

  test('CK-252 besluit wijzigen: alleen zolang de versie niet is ingegaan', async () => {
    const dag = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
    const [gisteren, vandaag, morgen] = [dag(-1), dag(0), dag(1)]
    const maak = geldigVanaf => ({ ...WAARDE, ...VAST, geldigVanaf })
    const missie = { soort: 'missie', tekst: 'Straks.', ...VAST, geldigVanaf: morgen }
    await admin(async x => {
      for (const [id, d] of [['k1', maak(morgen)], ['k2', maak(vandaag)], ['k3', maak(gisteren)], ['k4', missie]]) await setDoc(ref(x, id), d)
    })
    const anders = { vastgesteldDoor: 'bestuur', besluitdatum: '2026-07-01', reden: 'Andere datum' }
    for (const [id, oud, mag] of [['k1', maak(morgen), true], ['k4', missie, true], ['k2', maak(vandaag), false], ['k3', maak(gisteren), false]]) {
      const nieuw = { ...oud, ...anders, geldigVanaf: dag(30) }
      assert.equal(toegestaneWijziging(oud, nieuw, vandaag), mag, id)
      await (mag ? assertSucceeds : assertFails)(setDoc(ref(db, id), nieuw))
    }
    // terug naar concept, een onmogelijk besluit, een andere waarde of een gewoon lid: nooit
    await assertFails(setDoc(ref(db, 'k1'), { ...WAARDE }))
    await assertFails(updateDoc(ref(db, 'k1'), { geldigVanaf: '2026-06-30' }))
    await assertFails(updateDoc(ref(db, 'k1'), { geldigVanaf: '' }))
    await assertFails(updateDoc(ref(db, 'k1'), { waardeId: 'b' }))
    await assertFails(updateDoc(ref(kees, 'k1'), { reden: 'x' }))
    // meteen laten ingaan mag; daarna ligt het besluit vast
    await assertSucceeds(updateDoc(ref(db, 'k1'), { geldigVanaf: vandaag }))
    await assertFails(updateDoc(ref(db, 'k1'), { geldigVanaf: morgen }))
  })

  test('CK-257 archiveren: alle versies, ook vastgestelde; terugzetten zet achteraan', async () => {
    await assertSucceeds(archiveerWaarde(db, CLUB, 'a', NU))
    assert.deepEqual((await laadIdentiteit(db, CLUB)).map(x => x.gearchiveerd || ''), [NU, NU, ''])
    await assertFails(updateDoc(ref(kees, 'a1'), { gearchiveerd: '2026-01-01' }))
    for (const gearchiveerd of ['', 'x', 3]) await assertFails(updateDoc(ref(db, 'a1'), { gearchiveerd }))
    await assertFails(setDoc(ref(db, 'm'), { soort: 'missie', tekst: 'x', ...BASIS, gearchiveerd: NU }))
    await assertSucceeds(archiveerWaarde(db, CLUB, 'a', ''))
    const na = await laadIdentiteit(db, CLUB)
    assert.ok(na.every(x => !('gearchiveerd' in x)))
    assert.deepEqual(waardenPerStuk(na, NU).map(w => w.waardeId), ['b', 'a'])
    assert.equal((await fout(archiveerWaarde(db, CLUB, 'weg', NU))).code, 'not-found')
  })

  test('CK-257 nummer: bij het vaststellen, daarna ligt het vast', async () => {
    const a2 = { ...WAARDE, ...VAST, nummer: 2 }
    for (const nummer of [0, 1.5, '2', 1000]) await assertFails(setDoc(ref(db, 'a2'), { ...a2, nummer }))
    const missie = { soort: 'missie', tekst: 'x', ...VAST }
    for (const nummer of [0, '2']) await assertFails(setDoc(ref(db, 'm'), { ...missie, nummer }))
    await assertSucceeds(setDoc(ref(db, 'm'), { ...missie, nummer: 2 }))
    await assertFails(updateDoc(ref(db, 'm'), { nummer: 3 }))
    await assertSucceeds(updateDoc(ref(db, 'm'), { tekst: 'Typefout hersteld.' }))
    await assertSucceeds(setDoc(ref(db, 'a2'), a2))
    for (const nummer of [3, deleteField()]) await assertFails(updateDoc(ref(db, 'a2'), { nummer }))
    assert.equal(toegestaneWijziging(a2, { ...a2, nummer: 3 }, NU), false)
    await assertSucceeds(updateDoc(ref(db, 'a2'), { uitleg: 'Typefout hersteld.' }))
    await assertSucceeds(archiveerWaarde(db, CLUB, 'a', NU))
    assert.equal(waardenNu(await laadIdentiteit(db, CLUB), NU).waarden.length, 0)
  })

  test('volgorde: alle versies van een waarde schuiven mee', async () => {
    const stuks = waardenPerStuk(await laadIdentiteit(db, CLUB), NU)
    assert.deepEqual(stuks.map(w => w.waardeId), ['a', 'b'])
    await assertSucceeds(schrijfWaardeVolgorde(db, CLUB, [stuks[1], stuks[0]]))
    const na = await laadIdentiteit(db, CLUB)
    assert.deepEqual(waardenPerStuk(na, NU).map(w => w.waardeId), ['b', 'a'])
    assert.deepEqual(na.filter(x => x.waardeId === 'a').map(x => x.volgorde), [2, 2])
  })

  test('waardenNu: set geldt tot de eerste losse vastgestelde waarde', () => {
    const s = { id: 's', ...set([['Samen'], ['Open']]) }
    const a = { id: 'a1', ...WAARDE, ...VAST }
    const c = { id: 'b1', ...WAARDE, waardeId: 'b', volgorde: 2, naam: 'Sportief' }
    assert.deepEqual(waardenNu([s, c], NU).waarden.map(w => w.naam), ['Samen', 'Open'])
    assert.equal(waardenNu([s, c], NU).set, s)
    const n = waardenNu([s, a, c], NU)
    assert.deepEqual([n.set, n.waarden, n.eerdere], [null, [a], []])
    const b = { ...c, ...VAST, vastgesteldDoor: 'bestuur' }
    assert.deepEqual(waardenNu([], NU), { set: null, waarden: [], stuks: [], komend: '', eerdere: [] })
    const a0 = { ...a, id: 'a0', geldigVanaf: '2020-01-01' }
    assert.deepEqual(waardenNu([a, a0, b], NU).stuks.map(w => w.eerdere), [[a0], []])
    // Een andere waarde verandert niets aan welke versie geldt
    const b2 = { ...b, geldigVanaf: '2026-12-01' }
    assert.equal(versieStand(a, [a, b2], NU), 'geldend')
    assert.deepEqual(naVerwijderen(a, [a, a0, b2], NU), { wijzigt: true, versie: a0 })
    const stuks = waardenPerStuk([a, c], NU)
    assert.ok(zelfdeNaam(stuks, 'samen', 'b') && !zelfdeNaam(stuks, 'Samen', 'a'))
  })

  test('omzetten: zelfde besluit, latere set en concept worden nieuwe versies, sets blijven', async () => {
    const sets = [
      { id: 's1', ...set([['Samen', 'Een.'], ['Open', 'Twee.'], ['Weg', 'Drie.']], { reden: 'Eerste' }) },
      { id: 's2', ...set([['Samen', 'Een.'], ['Open', 'Twee nieuw.'], ['Extra', 'Vier.']], { geldigVanaf: '2027-01-01' }) },
      { id: 's3', ...set([['samen', 'Een anders.'], ['Open', 'Twee nieuw.']], BASIS) },
    ]
    const { nieuw, weg } = setNaarStuks(sets, NU)
    assert.ok(nieuw.every(geldigeIdentiteit))
    assert.deepEqual(nieuw.map(x => [x.id, x.waardeId, x.volgorde, x.status]), [
      ['s1-1', 's1-1', 1, 'vastgesteld'], ['s1-2', 's1-2', 2, 'vastgesteld'], ['s1-3', 's1-3', 3, 'vastgesteld'],
      ['s2-2', 's1-2', 2, 'vastgesteld'], ['s2-3', 's2-3', 4, 'vastgesteld'], ['s3-1', 's1-1', 1, 'concept']])
    assert.equal(nieuw[0].reden, 'Eerste')
    assert.deepEqual(weg, ['Weg'])
    assert.equal((await fout(zetSetOm(db, CLUB, NU))).code, 'al-omgezet')
    for (const id of ['a1', 'a2', 'b1']) await deleteDoc(ref(db, id))
    const tien = set(Array.from({ length: 10 }, (_, i) => [`Waarde ${i}`, 'y'.repeat(200)]))
    await setDoc(ref(db, 's'), tien)
    await assertSucceeds(zetSetOm(db, CLUB, NU))
    const na = await laadIdentiteit(db, CLUB)
    assert.equal(na.length, 11)
    assert.deepEqual(waardenNu(na, NU).waarden.map(({ naam, uitleg }) => ({ naam, uitleg })), tien.waarden)
    assert.equal(waardenNu(await laadIdentiteit(kees, CLUB, { alleenVast: true }), NU).waarden.length, 10)
  })
})

describe('CK-211b Bibliotheek: documenten als link', () => {
  let kees
  const ref = (fs, id) => doc(fs, ...pad('documenten', id))
  const LINK = 'https://hcalphen.sharepoint.com/sites/bestuur/Gedeelde%20documenten/Statuten.pdf?web=1'
  const DOC = { titel: 'Statuten HCA', soort: 'statuten', domeinId: 'leden', link: '', openbaar: false }
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => { await setDoc(ref(x, 'd1'), DOC) })
  })

  test('pure functies: geldig, link, fouten, groeperen en zoeken', () => {
    assert.equal(DOCUMENT_SOORTEN.length, 8)
    assert.ok(geldigDocument(DOC))
    assert.ok(geldigDocument({ ...DOC, link: LINK, openbaar: true }))
    for (const extra of [{ titel: '' }, { titel: ' x' }, { titel: 'x'.repeat(81) }, { titel: 'a\nb' }, { soort: 'notulen' }, { domeinId: '' },
      { link: 'ftp://hcalphen.nl/x' }, { openbaar: 'ja' }, { omschrijving: 'x' }]) {
      assert.ok(!geldigDocument({ ...DOC, ...extra }), JSON.stringify(extra))
    }
    for (const l of ['', LINK, 'https://hcalphen-my.sharepoint.com/:b:/g/personal/x/abc', 'https://a.sharepoint.com', 'http://www.hcalphen.nl', 'https://drive.google.com/file/d/1a_B/view?usp=sharing#p=2',
      'https://A.nl:8443/x', 'https://hcalphen.nl?a=b@c', 'https://één.nl/x']) assert.ok(geldigeLink(l), l)
    for (const l of ['hcalphen.nl', 'https://', 'https://statuten', 'https://.nl/x', 'https://a.nl@evil.com', 'https://a:b@evil.com', 'https://a.nl\\@evil.com', 'https://a.sharepoint.com/a b',
      'javascript:alert(1)', 'javascript://a.nl/%0aalert(1)', 'data:text/html,x', 'mailto:a@a.nl', 'file:///x.nl/a', 'https://a.sharepoint.com/' + 'x'.repeat(1000)]) assert.ok(!geldigeLink(l), l)
    assert.deepEqual(documentVelden({ titel: '  Statuten\n HCA ', soort: 'statuten', domeinId: 'leden', link: ' https://a.sharepoint.com/x \n', openbaar: 'ja' }),
      { titel: 'Statuten HCA', soort: 'statuten', domeinId: 'leden', link: 'https://a.sharepoint.com/x', openbaar: false })
    const ids = new Set(['leden'])
    assert.deepEqual(documentFouten(documentVelden({}), ids), { titel: 'Vul een titel in.', soort: 'Kies een soort.', domeinId: 'Kies een domein.' })
    assert.match(documentFouten(documentVelden({ ...DOC, domeinId: 'weg' }), ids).domeinId, /bestaat niet meer/)
    assert.equal(documentVelden({ link: 'www.x.nl' }).link, 'https://www.x.nl')   // aangevuld (CK-279)
    assert.deepEqual(documentFouten(documentVelden({ ...DOC, link: 'drive.google.com/x' }), ids), {})
    assert.equal(documentVelden({ link: 'www.hcalphen.nl:443/x' }).link, 'https://www.hcalphen.nl:443/x')
    assert.match(documentFouten(documentVelden({ ...DOC, link: 'statuten' }), ids).link, /geldig webadres/)
    assert.deepEqual(documentFouten(documentVelden({ ...DOC, link: LINK }), ids), {})
    const lijst = [{ id: 'a', titel: 'Zwemprotocol', domeinId: 'leden' }, { id: 'b', titel: 'Begroting', domeinId: 'fin' },
      { id: 'c', titel: 'Ārbo', domeinId: 'leden' }, { id: 'd', titel: 'Los', domeinId: 'weg' }]
    const domeinen = [{ id: 'speelt' }, { id: 'leden' }, { id: 'fin' }]
    assert.deepEqual(documentenPerDomein(lijst, domeinen).map(g => [g.domein?.id ?? null, g.items.map(x => x.id)]),
      [['leden', ['c', 'a']], ['fin', ['b']], [null, ['d']]])
    assert.deepEqual(zoekDocumenten(lijst, ' arbo ').map(x => x.id), ['c'])
    assert.equal(zoekDocumenten(lijst, '').length, 4)
  })

  test('1-2: lid leest, niet-lid niet; alleen een beheerder schrijft', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(collection(kees, ...pad('documenten'))))
    await assertSucceeds(getDoc(ref(kees, 'd1')))
    for (const fs of [buiten, anoniem]) await assertFails(getDoc(ref(fs, 'd1')))
    for (const fs of [kees, buiten, anoniem]) {
      await assertFails(setDoc(ref(fs, 'x'), DOC))
      await assertFails(updateDoc(ref(fs, 'd1'), { titel: 'Anders' }))
      await assertFails(deleteDoc(ref(fs, 'd1')))
    }
  })

  test('3: beheerder maakt, wijzigt en verwijdert een document', async () => {
    await assertSucceeds(setDoc(ref(db, 'x'), { ...DOC, titel: 'x'.repeat(80), link: LINK, openbaar: true }))
    await assertSucceeds(setDoc(ref(db, 'y'), { ...DOC, domeinId: 'proj', soort: 'overig' }))
    await assertSucceeds(updateDoc(ref(db, 'd1'), { link: LINK, domeinId: 'fin', soort: 'beleidsstuk' }))
    await assertSucceeds(updateDoc(ref(db, 'd1'), { link: '' }))
    await assertSucceeds(deleteDoc(ref(db, 'd1')))
  })

  test('4: ongeldige velden worden geweigerd', async () => {
    const x = ref(db, 'x')
    for (const veld of Object.keys(DOC)) {
      const { [veld]: _, ...zonder } = DOC
      await assertFails(setDoc(x, zonder), veld)
    }
    for (const extra of [
      { omschrijving: 'Tekst' }, { volgorde: 1 }, { titel: '' }, { titel: 'x'.repeat(81) }, { titel: ' Statuten' }, { titel: 'a\nb' },
      { titel: 'a\u200bb' }, { titel: 7 }, { soort: 'notulen' }, { soort: '' }, { domeinId: '' }, { domeinId: 'bestaatniet' },
      { domeinId: 'x'.repeat(101) }, { openbaar: 'nee' }, { link: 'ftp://hcalphen.nl/x' }, { link: 'https://statuten' },
      { link: 'hcalphen.nl/x' }, { link: 'javascript://a.nl/%0aalert(1)' }, { link: 'data:text/html,x' },
      { link: 'https://hcalphen.nl@evil.com/x' }, { link: 'https://a:b@evil.com/x' },
      { link: 'https://hcalphen.sharepoint.com/a b' }, { link: 'https://hcalphen.sharepoint.com/a\u202eb' },
      { link: 'javascript:alert(1)//.sharepoint.com' }, { link: 'https://hcalphen.sharepoint.com/' + 'x'.repeat(1000) }, { link: 7 },
    ]) await assertFails(setDoc(x, { ...DOC, ...extra }), JSON.stringify(extra))
    // Elk webadres mag (CK-279); app en regels zijn het eens
    for (const link of ['http://www.hcalphen.nl', 'https://drive.google.com/file/d/1a_B/view?usp=sharing#p=2', 'https://A.nl:8443/x',
      'https://hcalphen.nl?a=b@c', 'https://één.nl/x']) {
      assert.ok(geldigeLink(link), link)
      await assertSucceeds(updateDoc(ref(db, 'd1'), { link }), link)
    }
    for (const link of ['https://.nl/x', 'https://a.nl\\@evil.com', 'file:///x.nl/a']) await assertFails(updateDoc(ref(db, 'd1'), { link }), link)
    await assertFails(updateDoc(ref(db, 'd1'), { domeinId: 'bestaatniet' }))
    await assertFails(updateDoc(ref(db, 'd1'), { omschrijving: 'x' }))
  })

  test('bewaarDocument en verwijderDocument: normaliseren, weg = not-found', async () => {
    const id = await assertSucceeds(bewaarDocument(db, CLUB, { velden: { titel: ' Gedragscode\n', soort: 'gedragscode', domeinId: 'vrijw', link: ` ${LINK} ` } }))
    assert.deepEqual(await lees('documenten', id), { titel: 'Gedragscode', soort: 'gedragscode', domeinId: 'vrijw', link: LINK, openbaar: false })
    await assertSucceeds(bewaarDocument(db, CLUB, { id: 'd1', velden: { ...DOC, titel: 'Statuten 2027' } }))
    assert.equal((await lees('documenten', 'd1')).titel, 'Statuten 2027')
    assert.equal((await laadDocumenten(kees, CLUB)).length, 2)
    await assertSucceeds(verwijderDocument(db, CLUB, 'd1'))
    assert.equal((await fout(verwijderDocument(db, CLUB, 'd1'))).code, 'not-found')
    assert.equal((await fout(bewaarDocument(db, CLUB, { id: 'd1', velden: DOC }))).code, 'not-found')
  })
})

describe('CK-211c Afspraken (sinds CK-219 alleen lezen en opruimen)', () => {
  const ref = (fs, id) => doc(fs, ...pad('afspraken', id))
  const OUD = { soort: 'gedragscode', titel: 'Gedragscode', status: 'concept', vastgesteldOp: '', vastgesteldDoor: '', herzienOp: '',
    eigenaar: { soort: 'rol', id: 'vz' }, documentId: '', vervangt: '', openbaar: false }
  test('lid leest; niemand schrijft; een beheerder kan verwijderen', async () => {
    const kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(doc(x, ...pad('commissierollen', 'vz')), { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true })
      await setDoc(ref(x, 'a1'), { ...OUD, status: 'vastgesteld', vastgesteldOp: '2026-06-12', vastgesteldDoor: 'alv' })
      await setDoc(ref(x, 'c1'), OUD)
    })
    await assertSucceeds(getDoc(ref(kees, 'a1')))
    await assertFails(getDoc(ref(buiten, 'a1')))
    for (const fs of [db, kees]) {
      await assertFails(setDoc(ref(fs, 'x'), OUD))
      await assertFails(updateDoc(ref(fs, 'c1'), { titel: 'Anders' }))
    }
    await assertFails(deleteDoc(ref(kees, 'a1')))
    await assertSucceeds(deleteDoc(ref(db, 'a1')))
    await assertSucceeds(deleteDoc(ref(db, 'c1')))
  })
})

describe('CK-219 Kaders', () => {
  let kees
  const kref = (fs, id) => doc(fs, ...pad('kaders', id))
  const vref = (fs, id, n) => doc(fs, ...pad('kaders', id, 'versies', String(n)))
  const ROL = { soort: 'rol', id: 'vz' }
  const KADER = { titel: 'Gedragscode', soort: 'gedragscode', openbaar: true }
  const LINK = 'https://hcalphen.sharepoint.com/sites/bestuur/gedragscode-v1.pdf'
  const CONCEPT = { nummer: 1, status: 'concept', vastgesteldOp: '', vastgesteldDoor: '', herzienOp: '', link: '' }
  const VAST = { nummer: 1, status: 'vastgesteld', vastgesteldOp: '2026-06-12', vastgesteldDoor: 'alv', herzienOp: '2028-06-12', link: LINK }
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(doc(x, ...pad('commissierollen', 'vz')), { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true })
      await setDoc(kref(x, 'k1'), KADER)                                   // versie 1 vastgesteld
      await setDoc(vref(x, 'k1', 1), VAST)
      await setDoc(kref(x, 'k2'), { ...KADER, titel: 'Protocol ongevallen', soort: 'protocol', eigenaar: { soort: 'commissie', id: 'c1' } })   // oud: nog met eigenaar (CK-259)
      await setDoc(vref(x, 'k2', 1), CONCEPT)                              // alleen een concept
      await setDoc(kref(x, 'k3'), { ...KADER, titel: 'Statuten', soort: 'statuten' })   // 1 vervallen, 2 vastgesteld
      await setDoc(vref(x, 'k3', 1), { ...VAST, status: 'vervallen', vastgesteldOp: '2010-01-01', herzienOp: '' })
      await setDoc(vref(x, 'k3', 2), { ...VAST, nummer: 2, vastgesteldOp: '2020-01-01', herzienOp: '' })
      await setDoc(kref(x, 'k4'), { ...KADER, titel: 'Leeg' })             // nog geen versie
    })
  })

  test('pure functies: geldig, wijziging, velden, fouten, volgorde', () => {
    assert.equal(KADER_SOORTEN.length, 6)
    assert.ok(!KADER_SOORTEN.some(([k]) => k === 'afspraak'))
    assert.ok(geldigKader(KADER) && geldigKader({ ...KADER, id: 'k1', versies: [] }))
    for (const extra of [{ omschrijving: 'x' }, { soort: 'afspraak' }, { titel: '' }, { titel: 'x'.repeat(81) }, { titel: 'a\nb' },
      { openbaar: 'ja' }]) {
      assert.ok(!geldigKader({ ...KADER, ...extra }), JSON.stringify(extra))
    }
    for (const x of [CONCEPT, VAST, { ...VAST, status: 'vervallen' }, { ...VAST, herzienOp: '', link: '' }]) assert.ok(geldigeKaderversie(x), JSON.stringify(x))
    for (const extra of [{ nummer: 0 }, { nummer: 1.5 }, { nummer: '1' }, { nummer: 1000 }, { status: 'x' }, { vastgesteldOp: '' },
      { vastgesteldDoor: 'leden' }, { herzienOp: '2026-06-12' }, { link: 'ftp://hcalphen.nl/x' }, { link: 'https://a.nl@evil.com/x' },
      { documentId: 'd1' }]) {
      assert.ok(!geldigeKaderversie({ ...VAST, ...extra }), JSON.stringify(extra))
    }
    assert.ok(toegestaneVersiewijziging(CONCEPT, VAST))
    assert.ok(toegestaneVersiewijziging(VAST, { ...VAST, herzienOp: '', link: '' }))
    for (const extra of [{ vastgesteldOp: '2026-06-13' }, { vastgesteldDoor: 'bestuur' }, { nummer: 2 }, { status: 'concept' }]) {
      assert.ok(!toegestaneVersiewijziging(VAST, { ...VAST, ...extra }), JSON.stringify(extra))
    }
    assert.ok(toegestaneVersiewijziging(VAST, { ...VAST, status: 'vervallen' }))
    assert.ok(!toegestaneVersiewijziging(VAST, { ...VAST, status: 'vervallen', link: '' }))
    assert.ok(!toegestaneVersiewijziging({ ...VAST, status: 'vervallen' }, VAST))
    assert.deepEqual(kaderVelden({ titel: ' Gedrags\ncode ', soort: 'gedragscode', eigenaar: ROL, openbaar: true }), { ...KADER, titel: 'Gedrags code' })
    assert.deepEqual(versieVelden({ nummer: 2, status: 'x', link: ' https://a.sharepoint.com/ b ' }), { ...CONCEPT, nummer: 2, link: 'https://a.sharepoint.com/b' })
    assert.deepEqual(Object.keys(kaderFouten(kaderVelden({}))), ['titel', 'soort', 'domeinId'])
    assert.deepEqual(kaderFouten({ ...KADER, domeinId: 'leden' }, new Set(['leden'])), {})
    assert.ok(geldigKader({ ...KADER, eigenaar: ROL }))   // een oud document (CK-259)
    assert.deepEqual(Object.keys(versieFouten(versieVelden({ status: 'vastgesteld', link: 'statuten' }))), ['vastgesteldOp', 'vastgesteldDoor', 'link'])
    assert.deepEqual(versieFouten(VAST), {})
    assert.deepEqual(versieFouten(CONCEPT), {})
    assert.match(versieFouten({ ...VAST, herzienOp: '2026-06-12' }).herzienOp, /na Vastgesteld op/)
    assert.match(versieFouten({ ...VAST, nummer: 2 }, { ...VAST, vastgesteldOp: '2027-01-01' }).vastgesteldOp, /vóór de vaststelling van versie 1/)
    assert.match(versieFouten({ ...VAST, link: 'https://a.nl@evil.com/x' }).link, /geldig webadres/)
    assert.ok(kaderHerzienVoorbij(VAST, '2028-06-12') && !kaderHerzienVoorbij(VAST, '2028-06-11') && !kaderHerzienVoorbij(null, '2099-01-01'))
    const k = { versies: [{ ...CONCEPT, nummer: 3 }, { ...VAST, nummer: 2 }, { ...VAST, status: 'vervallen' }] }
    assert.equal(geldendeKaderversie(k).nummer, 2)
    assert.equal(conceptKaderversie(k).nummer, 3)
    assert.equal(laatsteKaderversie(k).nummer, 3)
    assert.equal(geldendeKaderversie({ versies: [] }), null)
    const lijst = [{ id: 'a', ...KADER, titel: 'B', versies: [VAST] }, { id: 'b', ...KADER, soort: 'statuten', titel: 'S', versies: [VAST] },
      { id: 'c', ...KADER, titel: 'A', versies: [CONCEPT] }, { id: 'd', ...KADER, titel: 'A2', versies: [VAST] }]
    const metDomein = lijst.map(x => (x.id === 'c' ? x : { ...x, domeinId: x.id === 'b' ? 'weg' : 'leden' }))
    assert.deepEqual(kadersPerDomein(metDomein, [{ id: 'speelt' }, { id: 'leden' }]).map(g => [g.domein?.id, g.items.map(x => x.id)]), [['leden', ['d', 'a']], [undefined, ['c', 'b']]])
    assert.deepEqual(kaderVelden({ ...KADER, domeinId: 'leden' }), { ...KADER, domeinId: 'leden' })
    assert.ok(geldigKader({ ...KADER, domeinId: 'leden' }) && !geldigKader({ ...KADER, domeinId: '' }) && !geldigeKaderversie({ ...VAST, domeinId: 'leden' }))
    assert.match(kaderFouten({ ...KADER, domeinId: 'weg' }, new Set(['leden'])).domeinId, /bestaat niet meer/)
    assert.ok(kaderKanWeg({ versies: [] }) && kaderKanWeg({ versies: [CONCEPT] }) && !kaderKanWeg({ versies: [VAST] }))
  })

  test('1-2: lid leest, niet-lid niet; alleen een beheerder schrijft', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(collection(kees, ...pad('kaders'))))
    await assertSucceeds(getDocs(query(collection(kees, ...pad('kaders', 'k1', 'versies')), where('status', '==', 'vastgesteld'))))
    for (const fs of [buiten, anoniem]) {
      await assertFails(getDoc(kref(fs, 'k1')))
      await assertFails(getDoc(vref(fs, 'k1', 1)))
    }
    for (const fs of [kees, buiten, anoniem]) {
      await assertFails(setDoc(kref(fs, 'x'), KADER))
      await assertFails(updateDoc(kref(fs, 'k1'), { titel: 'Anders' }))
      await assertFails(deleteDoc(kref(fs, 'k4')))
      await assertFails(setDoc(vref(fs, 'k4', 1), CONCEPT))
      await assertFails(updateDoc(vref(fs, 'k2', 1), { link: LINK }))
      await assertFails(deleteDoc(vref(fs, 'k2', 1)))
    }
  })

  test('CK-233: concept en vervallen versie leest alleen een beheerder', async () => {
    await assertFails(getDoc(vref(kees, 'k2', 1)))
    await assertFails(getDoc(vref(kees, 'k3', 1)))
    await assertSucceeds(getDoc(vref(kees, 'k3', 2)))
    await assertFails(getDocs(collection(kees, ...pad('kaders', 'k3', 'versies'))))
    await assertFails(getDocs(query(collection(buiten, ...pad('kaders', 'k1', 'versies')), where('status', '==', 'vastgesteld'))))
    const versies = async (fs, o) => Object.fromEntries((await laadKaders(fs, CLUB, o)).map(k => [k.id, k.versies.map(v => v.nummer)]))
    assert.deepEqual(await versies(kees, { alleenVast: true }), { k1: [1], k2: [], k3: [2], k4: [] })
    assert.deepEqual(await versies(db), { k1: [1], k2: [1], k3: [2, 1], k4: [] })
  })

  test('3: document (laag 1): vorm, oude eigenaar mag nog, verwijderen alleen zonder geschiedenis', async () => {
    await assertSucceeds(setDoc(kref(db, 'x'), KADER))
    await assertSucceeds(setDoc(kref(db, 'y'), { ...KADER, soort: 'overig', eigenaar: { soort: 'commissie', id: 'c1' } }))
    for (const extra of [{ eigenaar: { soort: 'persoon', id: 'jan' } },
      { soort: 'afspraak' }, { omschrijving: 'x' }, { titel: ' x' }, { titel: 'a\u200bb' }, { eigenaar: 'vz' },
      { eigenaar: { soort: 'rol', id: 'vz', email: 'a@b.nl' } }, { openbaar: 1 }]) {
      await assertFails(setDoc(kref(db, 'z'), { ...KADER, ...extra }), JSON.stringify(extra))
    }
    for (const veld of Object.keys(KADER)) {
      const { [veld]: _, ...zonder } = KADER
      await assertFails(setDoc(kref(db, 'z'), zonder), veld)
    }
    // na vaststellen blijft de identificatie te wijzigen; een oude eigenaar houdt dat niet tegen en valt weg bij opslaan (CK-259)
    await assertSucceeds(updateDoc(kref(db, 'k1'), { titel: 'Gedragscode HCA', soort: 'beleidsstuk', openbaar: false }))
    await admin(async x => { await setDoc(kref(x, 'k5'), { ...KADER, eigenaar: { soort: 'rol', id: 'weg' } }) })
    await assertSucceeds(updateDoc(kref(db, 'k5'), { titel: 'Nog steeds' }))
    await assertSucceeds(setDoc(kref(db, 'k5'), KADER))
    // verwijderen: niet met vastgestelde of vervallen versies, wel leeg of samen met het concept van versie 1
    await assertFails(deleteDoc(kref(db, 'k1')))
    await assertFails(deleteDoc(kref(db, 'k3')))
    await assertFails(deleteDoc(kref(db, 'k2')))
    await assertSucceeds(deleteDoc(kref(db, 'k4')))
    const b = writeBatch(db)
    b.delete(vref(db, 'k2', 1))
    b.delete(kref(db, 'k2'))
    await assertSucceeds(b.commit())
  })

  test('4: versies (laag 2): nummer volgt, één concept, één vastgestelde versie', async () => {
    // versie 1 bij een leeg document; het nummer is het id; niet meteen vervallen
    await assertFails(setDoc(vref(db, 'k4', 2), { ...CONCEPT, nummer: 2 }))
    await assertFails(setDoc(vref(db, 'k4', 1), { ...CONCEPT, nummer: 2 }))
    await assertFails(setDoc(vref(db, 'k4', 1), { ...VAST, status: 'vervallen' }))
    await assertFails(setDoc(vref(db, 'bestaatniet', 1), CONCEPT))
    for (const extra of [{ link: 'https://a.nl@evil.com/x' }, { link: 'javascript:alert(1)' }, { vastgesteldDoor: '' },
      { herzienOp: VAST.vastgesteldOp }, { nummer: '1' }, { documentId: '' }]) {
      await assertFails(setDoc(vref(db, 'k4', 1), { ...VAST, ...extra }), JSON.stringify(extra))
    }
    await assertFails(setDoc(doc(db, ...pad('kaders', 'k4', 'versies', '01')), CONCEPT))   // id moet precies het nummer zijn
    await assertSucceeds(setDoc(vref(db, 'k4', 1), CONCEPT))
    // na een concept geen nieuwe versie; een nummer overslaan kan niet
    await assertFails(setDoc(vref(db, 'k2', 2), { ...CONCEPT, nummer: 2 }))
    await assertFails(setDoc(vref(db, 'k1', 3), { ...CONCEPT, nummer: 3 }))
    // een vastgestelde versie 2 kan alleen samen met het laten vervallen van versie 1
    await assertFails(setDoc(vref(db, 'k1', 2), { ...VAST, nummer: 2, vastgesteldOp: '2027-01-01' }))
    const b = writeBatch(db)
    b.set(vref(db, 'k1', 2), { ...VAST, nummer: 2, vastgesteldOp: '2027-01-01' })
    b.update(vref(db, 'k1', 1), { status: 'vervallen' })
    await assertSucceeds(b.commit())
    // concept vaststellen terwijl de vorige nog geldt: zelfde eis
    await assertSucceeds(setDoc(vref(db, 'k3', 3), { ...CONCEPT, nummer: 3 }))
    await assertFails(updateDoc(vref(db, 'k3', 3), { status: 'vastgesteld', vastgesteldOp: '2026-12-01', vastgesteldDoor: 'alv' }))
    const b2 = writeBatch(db)
    b2.update(vref(db, 'k3', 3), { status: 'vastgesteld', vastgesteldOp: '2026-12-01', vastgesteldDoor: 'alv' })
    b2.update(vref(db, 'k3', 2), { status: 'vervallen' })
    await assertSucceeds(b2.commit())
  })

  test('5: wijzigen na vaststellen, vervallen en verwijderen', async () => {
    await assertSucceeds(updateDoc(vref(db, 'k1', 1), { herzienOp: '', link: '' }))
    for (const extra of [{ vastgesteldOp: '2026-06-13' }, { vastgesteldDoor: 'bestuur' }, { nummer: 2 }, { status: 'concept' },
      { link: 'https://a.nl@evil.com/x' }]) {
      await assertFails(updateDoc(vref(db, 'k1', 1), extra), JSON.stringify(extra))
    }
    await assertFails(updateDoc(vref(db, 'k1', 1), { status: 'vervallen', link: LINK }))
    await assertFails(deleteDoc(vref(db, 'k1', 1)))
    await assertSucceeds(updateDoc(vref(db, 'k1', 1), { status: 'vervallen' }))
    for (const extra of [{ status: 'vastgesteld' }, { link: '' }]) await assertFails(updateDoc(vref(db, 'k3', 1), extra))
    await assertFails(deleteDoc(vref(db, 'k3', 1)))
    // concept: vrij, maar niet meteen vervallen
    await assertSucceeds(updateDoc(vref(db, 'k2', 1), { link: LINK, herzienOp: '2027-01-01' }))
    await assertFails(updateDoc(vref(db, 'k2', 1), { status: 'vervallen', vastgesteldOp: '2026-01-01', vastgesteldDoor: 'bestuur' }))
    await assertSucceeds(deleteDoc(vref(db, 'k2', 1)))
  })

  test('app: bewaarKader, bewaarVersie, laatVersieVervallen, verwijderVersie, verwijderKader', async () => {
    const id = await assertSucceeds(bewaarKader(db, CLUB, { velden: { ...KADER, titel: ' Huishoudelijk  reglement ', soort: 'huishoudelijk-reglement' }, versie: VAST }))
    assert.equal((await lees('kaders', id)).titel, 'Huishoudelijk reglement')
    assert.deepEqual(await lees('kaders', id, 'versies', '1'), VAST)
    assert.equal(await assertSucceeds(bewaarVersie(db, CLUB, id, { velden: CONCEPT })), 2)
    assert.equal((await fout(bewaarVersie(db, CLUB, id, { velden: CONCEPT }))).code, 'concept-bestaat')
    assert.equal(await assertSucceeds(bewaarVersie(db, CLUB, id, { nummer: 2, velden: { ...VAST, vastgesteldOp: '2027-01-01', herzienOp: '' } })), 2)
    assert.equal((await lees('kaders', id, 'versies', '1')).status, 'vervallen')
    assert.equal((await lees('kaders', id, 'versies', '2')).status, 'vastgesteld')
    // direct een vastgestelde nieuwe versie
    assert.equal(await assertSucceeds(bewaarVersie(db, CLUB, id, { velden: { ...VAST, vastgesteldOp: '2028-01-01', herzienOp: '' } })), 3)
    assert.equal((await lees('kaders', id, 'versies', '2')).status, 'vervallen')
    await assertSucceeds(bewaarVersie(db, CLUB, id, { nummer: 3, velden: { ...VAST, vastgesteldOp: '2028-01-01', herzienOp: '2030-01-01', link: '' } }))
    await assertSucceeds(laatVersieVervallen(db, CLUB, id, 3))
    assert.equal((await fout(laatVersieVervallen(db, CLUB, id, 3))).code, 'niet-vastgesteld')
    assert.equal((await fout(verwijderKader(db, CLUB, id))).code, 'heeft-versies')
    const geladen = (await laadKaders(db, CLUB)).find(k => k.id === id)
    assert.deepEqual(geladen.versies.map(v => v.nummer), [3, 2, 1])
    assert.equal((await laadKaders(db, CLUB)).length, 5)
    await assertSucceeds(bewaarKader(db, CLUB, { id: 'k1', velden: { ...KADER, titel: 'Gedragscode HCA' } }))
    assert.equal((await fout(bewaarKader(db, CLUB, { id: 'weg', velden: KADER }))).code, 'not-found')
    assert.equal((await fout(bewaarVersie(db, CLUB, 'weg', { velden: CONCEPT }))).code, 'not-found')
    assert.equal((await fout(bewaarVersie(db, CLUB, 'k1', { nummer: 5, velden: CONCEPT }))).code, 'not-found')
    assert.equal((await fout(verwijderVersie(db, CLUB, 'k1', 1))).code, 'niet-concept')
    await assertSucceeds(verwijderKader(db, CLUB, 'k2'))
    assert.equal(await lees('kaders', 'k2', 'versies', '1'), null)
    await assertSucceeds(verwijderKader(db, CLUB, 'k4'))
    assert.equal((await fout(verwijderKader(db, CLUB, 'k4'))).code, 'not-found')
  })
})

describe('CK-221 soortlijsten: soorten activiteit en document als keuzelijst', () => {
  let kees
  const lijstRef = (fs, id) => doc(fs, ...pad('keuzelijsten', id))
  const act = (fs, id = 'a1') => doc(fs, ...pad('activiteiten', id))
  const dok = (fs, id = 'd1') => doc(fs, ...pad('documenten', id))
  const DOC = { titel: 'Statuten HCA', soort: 'statuten', domeinId: 'leden', link: '', openbaar: false }
  const LIJST = { sleutels: ['toernooi', 'feest'], namen: { toernooi: 'Wedstrijd', feest: 'Feest' } }
  const herstel = () => { for (const [id, l] of Object.entries(SOORTLIJSTEN)) zetSoorten(id, l.standaard) }
  beforeEach(async () => { kees = await gemeenschappelijk(); herstel() })
  after(herstel)

  test('pure functies: standaardlijsten, geldigeSoortlijst, optiesVan en nieuweSleutel', () => {
    assert.deepEqual(STANDAARD_ACTIVITEITSOORTEN.map(([k]) => k), ['toernooi', 'clinic', 'evenement', 'bijeenkomst', 'opleiding', 'actie', 'overig'])
    assert.equal(STANDAARD_DOCUMENTSOORTEN.length, 8)
    assert.ok(geldigeSoortlijst(LIJST))
    assert.ok(geldigeSoortlijst(soortlijstVelden(STANDAARD_DOCUMENTSOORTEN)))
    for (const d of [
      { sleutels: [], namen: {} }, { sleutels: ['a', 'a'], namen: { a: 'Aa' } }, { sleutels: ['A'], namen: { A: 'Aa' } },
      { sleutels: ['a'], namen: { a: 'Aa', b: 'Bb' } }, { sleutels: ['a'], namen: { a: ' Aa' } }, { sleutels: ['a'], namen: { a: 'A' } },
      { sleutels: ['a'], namen: { a: 'Aa' }, extra: 1 }, { sleutels: ['a-'], namen: { 'a-': 'Aa' } }, { sleutels: ['a'], namen: { a: 'A|b' } },
      { sleutels: Array.from({ length: 51 }, (_, i) => `s${i}`), namen: Object.fromEntries(Array.from({ length: 51 }, (_, i) => [`s${i}`, `Soort ${i}`])) },
    ]) assert.ok(!geldigeSoortlijst(d), JSON.stringify(d).slice(0, 80))
    assert.deepEqual(optiesVan('activiteitsoorten', null), STANDAARD_ACTIVITEITSOORTEN)
    assert.deepEqual(optiesVan('activiteitsoorten', { sleutels: [] }), STANDAARD_ACTIVITEITSOORTEN)
    assert.deepEqual(optiesVan('activiteitsoorten', LIJST), [['toernooi', 'Wedstrijd'], ['feest', 'Feest']])
    assert.equal(nieuweSleutel('Één dag Clinic!', new Set()), 'een-dag-clinic')
    assert.equal(nieuweSleutel('Toernooi', new Set(['toernooi', 'toernooi-2'])), 'toernooi-3')
    assert.equal(nieuweSleutel('&&', new Set()), 'soort')
    assert.ok(/^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$/.test(nieuweSleutel('x'.repeat(80) + '-', new Set())))
  })

  test('de standaardlijsten in firestore.rules zijn gelijk aan die in de app', () => {
    const regels = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8')
    const lijst = naam => JSON.parse(regels.match(new RegExp(`soortInLijst\\(clubId, '${naam}', d\\.soort, (\\[[^\\]]*\\])\\)`))[1].replaceAll("'", '"'))
    assert.deepEqual(lijst('activiteitsoorten'), STANDAARD_ACTIVITEITSOORTEN.map(([k]) => k))
    assert.deepEqual(lijst('documentsoorten'), STANDAARD_DOCUMENTSOORTEN.map(([k]) => k))
  })

  test('de huidige lijst bepaalt labels en de spiegel van de regels', () => {
    zetSoorten('activiteitsoorten', optiesVan('activiteitsoorten', LIJST))
    assert.equal(activiteitSoortLabel({ soort: 'toernooi' }), 'Wedstrijd')
    assert.equal(activiteitSoortLabel({ soort: 'overig' }), 'Onbekende soort')
    assert.ok(geldigeActiviteit({ ...ACTIVITEIT, soort: 'feest' }))
    assert.ok(!geldigeActiviteit(ACTIVITEIT))   // evenement staat niet meer in de lijst
    assert.ok(kentSoort('documentsoorten', 'jaarverslag'))
    assert.ok(!geldigDocument({ ...DOC, soort: 'notulen' }))
  })

  test('zonder lijst gelden de standaardsoorten (bestaande gegevens blijven geldig)', async () => {
    await assertSucceeds(setDoc(act(db), ACTIVITEIT))
    await assertFails(setDoc(act(db), { ...ACTIVITEIT, soort: 'feest' }))
    await assertSucceeds(setDoc(dok(db), DOC))
    await assertFails(setDoc(dok(db), { ...DOC, soort: 'notulen' }))
    assert.deepEqual(await laadSoortlijst(kees, CLUB, 'activiteitsoorten'), STANDAARD_ACTIVITEITSOORTEN)
  })

  test('met een lijst: alleen soorten uit de lijst van de club; hernoemen houdt de sleutel', async () => {
    await admin(async a => { await setDoc(act(a), { ...ACTIVITEIT, soort: 'toernooi' }) })
    await assertSucceeds(setDoc(lijstRef(db, 'activiteitsoorten'), LIJST))
    await assertSucceeds(setDoc(act(db), { ...ACTIVITEIT, soort: 'toernooi', naam: 'Clubdag 2028' }))
    await assertSucceeds(setDoc(act(db, 'a2'), { ...ACTIVITEIT, soort: 'feest' }))
    await assertFails(setDoc(act(db, 'a3'), ACTIVITEIT))   // evenement is uit de lijst
    // documenten volgen hun eigen lijst
    await assertSucceeds(setDoc(dok(db), DOC))
    await assertSucceeds(setDoc(lijstRef(db, 'documentsoorten'), { sleutels: ['notulen-vrij'], namen: { 'notulen-vrij': 'Verslag' } }))
    await assertFails(setDoc(dok(db, 'd2'), DOC))
    await assertSucceeds(setDoc(dok(db, 'd2'), { ...DOC, soort: 'notulen-vrij' }))
  })

  test('alleen een beheerder wijzigt de lijst; leden lezen; geen andere lijsten; nooit weghalen', async () => {
    await assertFails(setDoc(lijstRef(kees, 'activiteitsoorten'), LIJST))
    await assertFails(setDoc(lijstRef(buiten, 'activiteitsoorten'), LIJST))
    await assertSucceeds(setDoc(lijstRef(db, 'activiteitsoorten'), LIJST))
    await assertSucceeds(getDoc(lijstRef(kees, 'activiteitsoorten')))
    await assertFails(getDoc(lijstRef(buiten, 'activiteitsoorten')))
    await assertFails(setDoc(lijstRef(db, 'kadersoorten'), LIJST))
    await assertFails(deleteDoc(lijstRef(db, 'activiteitsoorten')))
    await assertFails(updateDoc(lijstRef(kees, 'activiteitsoorten'), { namen: { toernooi: 'X x', feest: 'Feest' } }))
  })

  test('regels weigeren een ongeldige lijst', async () => {
    const r = lijstRef(db, 'documentsoorten')
    for (const d of [
      { sleutels: [], namen: {} },
      { sleutels: ['a', 'a'], namen: { a: 'Aa', b: 'Bb' } },
      { sleutels: ['A'], namen: { A: 'Aa' } },
      { sleutels: ['a|b'], namen: { 'a|b': 'Aa' } },
      { sleutels: ['a'], namen: { a: 'Aa|Bb' } },
      { sleutels: ['a'], namen: { b: 'Aa' } },
      { sleutels: ['a'], namen: { a: 'Aa', b: 'Bb' } },
      { sleutels: ['a'], namen: { a: ' Aa' } },
      { sleutels: ['a'], namen: { a: 'Aa ' } },
      { sleutels: ['a', 'b'], namen: { a: 'Aa ', b: 'Bb' } },
      { sleutels: ['a'], namen: { a: 'A  a' } },
      { sleutels: ['a'], namen: { a: 'A' } },
      { sleutels: ['a'], namen: { a: 'x'.repeat(101) } },
      { sleutels: ['a'], namen: { a: 'A<script>' } },
      { sleutels: ['a'], namen: { a: 12 } },
      { sleutels: ['a', 'b'], namen: { a: 'Aa', b: 12 } },
      { sleutels: [12], namen: { 12: 'Aa' } },
      { sleutels: ['a'], namen: { a: ['Aa'] } },
      { sleutels: ['a'], namen: { a: 'Aa' }, extra: true },
      { sleutels: 'a', namen: { a: 'Aa' } },
      soortlijstVelden(Array.from({ length: 51 }, (_, i) => [`s${i}`, `Soort ${i}`])),
    ]) await assertFails(setDoc(r, d)).catch(e => { throw new Error(`niet geweigerd: ${JSON.stringify(d).slice(0, 80)}`, { cause: e }) })
    await assertSucceeds(setDoc(r, soortlijstVelden(Array.from({ length: 50 }, (_, i) => [`s${i}`, `Soort ${i} ${'x'.repeat(80)}`]))))
    await assertSucceeds(setDoc(r, { sleutels: ['a', 'b'], namen: { a: "Één & (twee)", b: 'Bb' } }))
  })

  test('bewaarSoortlijst: toevoegen, hernoemen, volgorde en verwijderen in één keer', async () => {
    const oud = await laadSoortlijst(db, CLUB, 'activiteitsoorten')
    const regels = [
      { sleutel: 'clinic', naam: 'Training' },
      { sleutel: 'toernooi', naam: 'Toernooi' },
      ...oud.filter(([k]) => !['clinic', 'toernooi', 'overig'].includes(k)).map(([sleutel, naam]) => ({ sleutel, naam })),
      { sleutel: '', naam: 'Feest' },
      { sleutel: '', naam: 'Toernooi jeugd' },
    ]
    const uit = await bewaarSoortlijst(db, CLUB, 'activiteitsoorten', { oud, regels })
    assert.deepEqual({ ...uit, opties: undefined }, { toegevoegd: 2, gewijzigd: 1, verwijderd: 1, opties: undefined })
    const na = await lees('keuzelijsten', 'activiteitsoorten')
    assert.deepEqual(na.sleutels, ['clinic', 'toernooi', 'evenement', 'bijeenkomst', 'opleiding', 'actie', 'feest', 'toernooi-jeugd'])
    assert.equal(na.namen.clinic, 'Training')
    assert.ok(kentSoort('activiteitsoorten', 'feest'))
    assert.deepEqual(soorten('activiteitsoorten'), uit.opties)
    await assertSucceeds(setDoc(act(db), { ...ACTIVITEIT, soort: 'toernooi-jeugd' }))
  })

  test('een soort in gebruik kan niet weg; een lijst die intussen wijzigde wordt niet overschreven', async () => {
    await admin(async a => { await setDoc(act(a), { ...ACTIVITEIT, soort: 'actie' }) })
    const oud = await laadSoortlijst(db, CLUB, 'activiteitsoorten')
    const gebruik = await telSoortGebruik(kees, CLUB, 'activiteitsoorten', oud.map(([k]) => k))
    assert.equal(gebruik.get('actie'), 1)
    assert.equal(gebruik.get('toernooi'), 0)
    const zonder = k => oud.filter(([s]) => s !== k).map(([sleutel, naam]) => ({ sleutel, naam }))
    const e = await fout(bewaarSoortlijst(db, CLUB, 'activiteitsoorten', { oud, regels: zonder('actie') }))
    assert.deepEqual(e, { code: 'soort-weg-in-gebruik', sleutels: ['actie'] })
    assert.equal(await lees('keuzelijsten', 'activiteitsoorten'), null)
    // een ander slaat intussen op
    await bewaarSoortlijst(db, CLUB, 'activiteitsoorten', { oud, regels: zonder('overig') })
    assert.equal((await fout(bewaarSoortlijst(db, CLUB, 'activiteitsoorten', { oud, regels: zonder('toernooi') }))).code, 'lijst-intussen-gewijzigd')
    assert.ok((await lees('keuzelijsten', 'activiteitsoorten')).sleutels.includes('toernooi'))
    // een lid kan niet opslaan
    const nu = await laadSoortlijst(kees, CLUB, 'activiteitsoorten')
    await assertFails(bewaarSoortlijst(kees, CLUB, 'activiteitsoorten', { oud: nu, regels: nu.map(([sleutel, naam]) => ({ sleutel, naam: `${naam} x` })) }))
  })
})

describe('CK-222a Visie en strategie', () => {
  let kees
  const kref = (fs, id) => doc(fs, ...pad('koers', id))
  const vref = (fs, n) => doc(fs, ...pad('visie', String(n)))
  const ROL = { soort: 'rol', id: 'vz' }
  const BASIS = { bovenId: '', volgorde: 1, beschrijving: '', resultaat: '', domeinen: [], status: 'concept', vanaf: '', tot: '' }
  const AMBITIE = { ...BASIS, laag: 'ambitie', titel: 'Een club voor iedereen', beschrijving: 'Iedereen kan bij HCA hockeyen.' }
  const DOEL = { ...BASIS, laag: 'doel', bovenId: 'a1', titel: 'Meer jeugdleden behouden', resultaat: 'Uitstroom jeugd onder 10 procent.', domeinen: ['leden', 'speelt'], vanaf: '2026-07-01', tot: '2030-06-30' }
  const TACTIEK = { ...BASIS, laag: 'tactiek', bovenId: 'd1', titel: 'Buddy voor nieuwe leden' }
  const VISIE = { nummer: 1, vastgesteldOp: '2026-06-12', vastgesteldDoor: 'alv', ambities: [{ titel: 'Een club voor iedereen', beschrijving: '' }] }
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(doc(x, ...pad('commissierollen', 'vz')), { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true })
      await setDoc(kref(x, 'a1'), { ...AMBITIE, status: 'vastgesteld' })
      await setDoc(kref(x, 'd1'), DOEL)
      await setDoc(kref(x, 't1'), TACTIEK)
      await setDoc(kref(x, 'a2'), { ...AMBITIE, titel: 'Gezond financieel', volgorde: 2 })
      await setDoc(vref(x, 1), VISIE)
    })
  })

  test('pure functies van de oude vorm: geldig, velden, boom, visie', () => {
    assert.deepEqual(LAGEN.map(([k]) => k), ['ambitie', 'doel', 'tactiek'])
    for (const x of [AMBITIE, DOEL, TACTIEK, { ...DOEL, id: 'd1' }]) assert.ok(geldigKoersonderdeel(x), JSON.stringify(x))
    for (const extra of [{ laag: 'visie' }, { bovenId: 'a1' }, { resultaat: 'x' }, { titel: '' }, { titel: 'x'.repeat(81) }, { titel: 'a\nb' },
      { beschrijving: 'x'.repeat(301) }, { volgorde: 0 }, { volgorde: 1.5 }, { domeinen: ['a', 'a'] },
      { domeinen: ['a|b'] }, { status: 'x' }, { vanaf: '2026-07-01', tot: '2026-06-30' }, { omschrijving: 'x' }]) {
      assert.ok(!geldigKoersonderdeel({ ...AMBITIE, ...extra }), JSON.stringify(extra))
    }
    assert.ok(!geldigKoersonderdeel({ ...DOEL, bovenId: '' }))
    assert.deepEqual(koersVelden({ laag: 'ambitie', bovenId: 'x', titel: ' Een\nclub ', resultaat: 'weg', eigenaar: ROL, volgorde: 1 }),
      { ...BASIS, laag: 'ambitie', titel: 'Een club' })
    const onderdelen = [{ id: 'a1', ...AMBITIE }, { id: 'd1', ...DOEL }, { id: 't1', ...TACTIEK }]
    // boom met nummers; vervallen telt niet mee en valt op het tabblad weg; los = zonder bovenliggend onderdeel
    const lijst = [...onderdelen, { id: 'a0', ...AMBITIE, titel: 'Eerst', volgorde: 0 }, { id: 'a3', ...AMBITIE, volgorde: 3, status: 'vervallen' },
      { id: 'd3', ...DOEL, bovenId: 'a3' }, { id: 'tx', ...TACTIEK, bovenId: 'weg' }]
    const boom = koersBoom(lijst)
    assert.deepEqual(boom.ambities.map(a => [a.id, a.nr]), [['a0', '1'], ['a1', '2'], ['a3', '']])
    assert.equal(boom.ambities[1].kinderen[0].kinderen[0].nr, '2.1.1')
    assert.equal(boom.ambities[2].kinderen[0].nr, '')
    assert.deepEqual(boom.los.map(x => x.id), ['tx'])
    assert.deepEqual(koersBoom(lijst, { zonderVervallen: true }).ambities.map(a => a.id), ['a0', 'a1'])
    // visie
    assert.ok(geldigeVisieversie(VISIE))
    for (const extra of [{ nummer: 0 }, { vastgesteldOp: '' }, { vastgesteldDoor: 'commissie' }, { ambities: [] },
      { ambities: Array(11).fill({ titel: 'x', beschrijving: '' }) }, { ambities: [{ titel: 'x' }] }, { reden: 'x' }]) {
      assert.ok(!geldigeVisieversie({ ...VISIE, ...extra }), JSON.stringify(extra))
    }
  })

  test('lezen: lid wel, niet-lid niet; schrijven alleen een beheerder', async () => {
    const anoniem = env.unauthenticatedContext().firestore()
    await assertSucceeds(getDocs(query(collection(kees, ...pad('koers')), where('status', '==', 'vastgesteld'))))
    await assertSucceeds(getDocs(collection(kees, ...pad('visie'))))
    for (const fs of [buiten, anoniem]) {
      await assertFails(getDoc(kref(fs, 'a1')))
      await assertFails(getDoc(vref(fs, 1)))
    }
    for (const fs of [kees, buiten, anoniem]) {
      await assertFails(setDoc(kref(fs, 'x'), AMBITIE))
      await assertFails(updateDoc(kref(fs, 'd1'), { titel: 'Anders' }))
      await assertFails(deleteDoc(kref(fs, 't1')))
      await assertFails(setDoc(vref(fs, 2), { ...VISIE, nummer: 2 }))
    }
  })

  test('onderdeel: vorm, laag erboven, oude eigenaar mag nog, laag vast, een beheerder verwijdert', async () => {
    await assertSucceeds(setDoc(kref(db, 'n1'), AMBITIE))
    await assertSucceeds(setDoc(kref(db, 'n2'), { ...DOEL, status: 'vastgesteld' }))
    await assertSucceeds(setDoc(kref(db, 'n3'), TACTIEK))
    for (const extra of [{ ...DOEL, bovenId: 't1' }, { ...DOEL, bovenId: 'bestaatniet' }, { ...TACTIEK, bovenId: 'a1' },
      { ...AMBITIE, status: 'vastgesteld' }, { ...DOEL, status: 'vervallen' }, { ...DOEL, eigenaar: { soort: 'persoon', id: 'jan' } },
      { ...DOEL, titel: ' x' }, { ...DOEL, titel: 'a​b' },
      { ...DOEL, beschrijving: 'a\nb' }, { ...DOEL, resultaat: 'x'.repeat(301) }, { ...AMBITIE, resultaat: 'x' },
      { ...DOEL, domeinen: ['a', 'a'] }, { ...DOEL, domeinen: [1] }, { ...DOEL, domeinen: ['a|b'] }, { ...DOEL, titel: '\u00a0x' }, { ...DOEL, resultaat: 'x\u00a0' }, { ...DOEL, domeinen: Array.from({ length: 21 }, (_, i) => `d${i}`) },
      { ...DOEL, vanaf: '2027-01-01', tot: '2026-01-01' }, { ...DOEL, volgorde: 1000 }, { ...DOEL, naam: 'Jan' }]) {
      await assertFails(setDoc(kref(db, 'z'), extra), JSON.stringify(extra))
    }
    for (const veld of Object.keys(DOEL)) {
      const { [veld]: _, ...zonder } = DOEL
      await assertFails(setDoc(kref(db, 'z'), zonder), veld)
    }
    // wijzigen: laag vast, ander bovenliggend onderdeel moet kloppen, vervallen mag, een oude eigenaar valt weg bij opslaan (CK-259)
    await assertSucceeds(updateDoc(kref(db, 'd1'), { titel: 'Jeugd vasthouden', status: 'vervallen' }))
    await assertSucceeds(updateDoc(kref(db, 'd1'), { bovenId: 'a2' }))
    await assertFails(updateDoc(kref(db, 'd1'), { bovenId: 't1' }))
    await assertFails(updateDoc(kref(db, 'd1'), { laag: 'tactiek', bovenId: 'd1' }))
    await assertFails(updateDoc(kref(db, 'a2'), { laag: 'doel', bovenId: 'a1' }))
    await admin(async x => { await setDoc(kref(x, 'd5'), { ...DOEL, eigenaar: { soort: 'rol', id: 'weg' } }) })
    await assertSucceeds(updateDoc(kref(db, 'd5'), { titel: 'Nog steeds' }))
    await assertSucceeds(setDoc(kref(db, 'd5'), DOEL))
    // verwijderen: alleen een concept
    await assertFails(deleteDoc(kref(kees, 't1')))
    for (const id of ['t1', 'd1', 'a1']) await assertSucceeds(deleteDoc(kref(db, id)))   // concept, vervallen en vastgesteld (CK-255)
  })

  test('CK-233: een concept leest alleen een beheerder, ook geen coördinator', async () => {
    await admin(x => setDoc(doc(x, ...pad('leden', 'co233')), { rol: 'coordinator', email: 'co@voorbeeld.nl', onderdelen: ['projecten', 'bibliotheek'] }))
    const co = env.authenticatedContext('co233').firestore()
    for (const fs of [kees, co]) {
      await assertFails(getDoc(kref(fs, 'a2')))
      await assertFails(getDocs(collection(fs, ...pad('koers'))))
      assert.deepEqual((await laadKoers(fs, CLUB, { alleenVast: true })).map(x => x.id), ['a1'])
    }
    assert.equal((await laadKoers(db, CLUB)).length, 4)
  })

  test('visie: versies volgen op elkaar, niet eerder vastgesteld, en liggen vast', async () => {
    await assertSucceeds(setDoc(vref(db, 2), { ...VISIE, nummer: 2, vastgesteldOp: '2026-06-12', vastgesteldDoor: 'bestuur' }))
    await assertFails(setDoc(vref(db, 4), { ...VISIE, nummer: 4 }))                       // 3 ontbreekt
    await assertFails(setDoc(vref(db, 3), { ...VISIE, nummer: 3, vastgesteldOp: '2026-01-01' }))   // vóór versie 2
    await assertFails(setDoc(vref(db, 3), { ...VISIE, nummer: 4 }))                       // id en nummer verschillen
    await assertFails(setDoc(vref(db, '03'), { ...VISIE, nummer: 3 }))
    for (const extra of [{ vastgesteldDoor: 'commissie' }, { vastgesteldOp: '' }, { ambities: [] }, { ambities: [{ titel: ' x', beschrijving: '' }] },
      { ambities: [{ titel: 'x', beschrijving: 'a\nb' }] }, { ambities: [{ titel: 'x', beschrijving: '', eigenaar: 'jan' }] },
      { ambities: Array(11).fill({ titel: 'x', beschrijving: '' }) }, { reden: 'x' }]) {
      await assertFails(setDoc(vref(db, 3), { ...VISIE, nummer: 3, ...extra }), JSON.stringify(extra))
    }
    await assertSucceeds(setDoc(vref(db, 3), { ...VISIE, nummer: 3, ambities: Array(10).fill({ titel: 'x'.repeat(80), beschrijving: 'y'.repeat(300) }) }))
    await assertFails(updateDoc(vref(db, 1), { vastgesteldDoor: 'bestuur' }))
    await assertFails(setDoc(vref(db, 1), VISIE))
    await assertFails(deleteDoc(vref(db, 1)))
  })
})

describe('CK-254 ambities per stuk', () => {
  let kees
  const NU = '2026-12-20'
  const kref = (fs, id) => doc(fs, ...pad('koers', id))
  const iref = (fs, id) => doc(fs, ...pad('identiteit', id))
  const ONDERDEEL = { laag: 'ambitie', bovenId: '', volgorde: 1, titel: 'Groeien', beschrijving: 'Meer leden.', resultaat: '', eigenaar: { soort: 'rol', id: 'vz' }, domeinen: [], status: 'vastgesteld', vanaf: '', tot: '' }
  const VERSIE = { soort: 'ambitie', ambitieId: 'a1', titel: 'Groeien', beschrijving: 'Meer leden.', status: 'concept', geldigVanaf: '', vastgesteldDoor: '', besluitdatum: '', reden: '', openbaar: false }
  const BESLUIT = { status: 'vastgesteld', geldigVanaf: '2026-06-12', besluitdatum: '2026-06-12', vastgesteldDoor: 'alv' }
  const visie = (nummer, op, ...ambities) => ({ nummer, vastgesteldOp: op, vastgesteldDoor: 'alv', ambities: ambities.map(([titel, beschrijving = '']) => ({ titel, beschrijving })) })
  beforeEach(async () => {
    kees = await gemeenschappelijk()
    await admin(async x => {
      await setDoc(doc(x, ...pad('commissierollen', 'vz')), { naam: 'Voorzitter', volgorde: 1, bestuursfunctie: true })
      await setDoc(kref(x, 'a1'), ONDERDEEL)
      await setDoc(kref(x, 'd1'), { ...ONDERDEEL, laag: 'doel', bovenId: 'a1', titel: 'Werven' })
    })
  })
  const versies = () => laadIdentiteit(db, CLUB)

  test('geldig: model en regels gelijk', async () => {
    const goed = [{}, BESLUIT, { beschrijving: '' }, { titel: 'x'.repeat(80), beschrijving: 'y'.repeat(300) }]
    const fouten = [{ titel: '' }, { titel: ' x' }, { titel: 'x'.repeat(81) }, { beschrijving: 'y'.repeat(301) }, { beschrijving: 'a\nb' }, { ambitieId: '' }, { ambitieId: 'a/b' },
      { ambitieId: 3 }, { naam: 'x' }, { waardeId: 'a' }, { ...BESLUIT, vastgesteldDoor: 'commissie' }, { status: 'vastgesteld' }, { openbaar: true }]
    for (const [i, extra] of goed.entries()) {
      assert.ok(geldigeIdentiteit({ ...VERSIE, ...extra }), JSON.stringify(extra))
      await assertSucceeds(setDoc(iref(db, `n${i}`), { ...VERSIE, ...extra }))
    }
    for (const extra of fouten) {
      assert.ok(!geldigeIdentiteit({ ...VERSIE, ...extra }), JSON.stringify(extra))
      await assertFails(setDoc(iref(db, 'x'), { ...VERSIE, ...extra }), JSON.stringify(extra))
    }
    await assertFails(setDoc(iref(kees, 'x'), VERSIE))
    await assertFails(getDoc(iref(kees, 'n0')))
    await assertSucceeds(getDoc(iref(kees, 'n1')))
    // na vaststellen: tekst mag (typefout), besluit en ambitie liggen vast
    await assertSucceeds(updateDoc(iref(db, 'n1'), { titel: 'Groei' }))
    for (const extra of [{ ambitieId: 'a2' }, { reden: 'x' }, { status: 'concept' }]) await assertFails(updateDoc(iref(db, 'n1'), extra), JSON.stringify(extra))
    await assertFails(updateDoc(iref(db, 'n0'), { ambitieId: 'a2' }))
  })

  // ── CK-260: ambitie, doelen en tactieken in één blok ──
  const DEEL = { id: 'd', bovenId: '', titel: 'Werven', beschrijving: '', resultaat: 'Tien leden erbij.' }
  const BLOK = { ...VERSIE, volgorde: 1, onderdelen: [DEEL, { ...DEEL, id: 't', bovenId: 'd', titel: 'Clinics' }] }

  test('CK-260 blok: model en regels gelijk, behalve de inhoud van de lijst', async () => {
    const veel = Array.from({ length: 40 }, (_, i) => ({ ...DEEL, id: `x${i}`, titel: 'x'.repeat(80), beschrijving: 'y'.repeat(300), resultaat: 'z'.repeat(300) }))
    for (const [i, extra] of [{}, { ...BESLUIT, nummer: 2 }, { onderdelen: [] }, { onderdelen: veel }, { gearchiveerd: '2026-12-20' }].entries()) {
      assert.ok(geldigeIdentiteit({ ...BLOK, ...extra }), JSON.stringify(extra).slice(0, 80))
      await assertSucceeds(setDoc(iref(db, `g${i}`), { ...BLOK, ...extra }))
    }
    for (const extra of [{ volgorde: 0 }, { volgorde: 100 }, { onderdelen: 'x' }, { gearchiveerd: '' },
      { onderdelen: [...veel, { ...DEEL, id: 'y' }] }, { nummer: 0 }]) {
      assert.ok(!geldigeIdentiteit({ ...BLOK, ...extra }), JSON.stringify(extra).slice(0, 80))
      await assertFails(setDoc(iref(db, 'x'), { ...BLOK, ...extra }), JSON.stringify(extra).slice(0, 80))
    }
    const { volgorde, ...half } = BLOK
    assert.ok(!geldigeIdentiteit(half))
    await assertFails(setDoc(iref(db, 'x'), half))
    // Alleen de app kijkt in de lijst
    for (const deel of [{ ...DEEL, bovenId: 'weg' }, { ...DEEL, bovenId: 'd' }, { ...DEEL, titel: '' }, { ...DEEL, id: 'a/b' }, { ...DEEL, extra: 1 }, null]) {
      assert.ok(!geldigeIdentiteit({ ...BLOK, onderdelen: [deel] }), JSON.stringify(deel))
    }
    assert.ok(!geldigeIdentiteit({ ...BLOK, onderdelen: [DEEL, DEEL] }))
    // Vastgesteld: een typefout mag, een doel erbij of eraf niet
    const oud = { ...BLOK, ...BESLUIT, nummer: 2 }
    const typefout = { ...oud, onderdelen: [{ ...DEEL, titel: 'Werving' }, BLOK.onderdelen[1]] }
    assert.ok(toegestaneWijziging(oud, typefout, NU))
    await assertSucceeds(setDoc(iref(db, 'g1'), typefout))
    // het zwaarste geval blijft onder de grens van 1000 expressies
    const vol = { ...oud, gearchiveerd: NU, vanaf: '2026-07-01', tot: '2030-06-30', domeinen: Array.from({ length: 20 }, (_, i) => `d${i}`) }
    assert.ok(geldigeIdentiteit(vol))   // zo stond het vóór CK-261; bij opslaan vallen de drie velden weg
    await assertFails(setDoc(iref(db, 'x'), { ...BLOK, vanaf: '' }))
    await assertSucceeds(setDoc(iref(db, 'vol'), vol))
    await assertSucceeds(updateDoc(iref(db, 'vol'), { titel: 'Anders' }))
    const inDb = (await versies()).find(v => v.id === 'vol')
    await bewaarIdentiteit(db, CLUB, { id: 'vol', oud: inDb, velden: inDb })
    assert.deepEqual(await lees('identiteit', 'vol'), { ...oud, gearchiveerd: NU, titel: 'Anders' })
    for (const extra of [{ onderdelen: [DEEL] }, { onderdelen: [] }, { nummer: 3 }, { reden: 'x' }]) {
      assert.ok(!toegestaneWijziging(oud, { ...oud, ...extra }, NU))
      await assertFails(setDoc(iref(db, 'g1'), { ...oud, ...extra }), JSON.stringify(extra))
    }
    await assertFails(setDoc(iref(db, 'g1'), { ...VERSIE, ...BESLUIT, nummer: 2 }))
  })

  test('CK-260 doelen en tactieken: nummers, toevoegen, schuiven, verwijderen en fouten', () => {
    const l = [{ ...DEEL, id: 'a' }, { ...DEEL, id: 'a1', bovenId: 'a' }, { ...DEEL, id: 'b' }, { ...DEEL, id: 'a2', bovenId: 'a' }]
    assert.deepEqual(onderdelenPlat(l, 2).map(o => [o.id, o.nr, o.laag]), [['a', '2.1', 'doel'], ['a1', '2.1.1', 'tactiek'], ['a2', '2.1.2', 'tactiek'], ['b', '2.2', 'doel']])
    const ids = x => onderdelenPlat(x).map(o => o.id).join()
    assert.equal(ids(schuifOnderdeel(l, 'b', -1)), 'b,a,a1,a2')
    assert.equal(ids(schuifOnderdeel(l, 'a1', 1)), 'a,a2,a1,b')
    assert.equal(schuifOnderdeel(l, 'a', -1), l)
    assert.equal(ids(zonderOnderdeel(l, 'a')), 'b')
    assert.equal(ids(metOnderdeel(l, { ...DEEL, id: 'c' })), 'a,a1,a2,b,c')
    assert.equal(metOnderdeel(l, { ...DEEL, id: 'b', titel: 'Nieuw' })[2].titel, 'Nieuw')
    assert.deepEqual(onderdeelFouten(DEEL, 'doel'), {})
    assert.deepEqual(Object.keys(onderdeelFouten({ ...DEEL, titel: '', bovenId: 'weg' }, 'tactiek', ['a'])), ['bovenId', 'titel'])
  })

  test('CK-260 omzetten: historie, concept, vervallen en volgorde; twee keer kan niet', async () => {
    const o = (id, titel, status, extra) => ({ id, ...ONDERDEEL, titel, status, ...extra })
    const doel = (id, bovenId, status, extra) => o(id, `Doel ${id}`, status, { laag: 'doel', bovenId, ...extra })
    const onderdelen = [o('a', 'Groeien', 'vastgesteld', { beschrijving: 'Nieuw', volgorde: 2, vanaf: '2026-07-01', domeinen: ['leden'] }), o('b', 'Jeugd', 'concept', { beschrijving: 'Anders' }),
      o('c', 'Nieuw plan', 'concept', { beschrijving: '', volgorde: 3 }), o('d', 'Oud', 'vervallen', { beschrijving: '', volgorde: 4 }),
      doel('a1', 'a', 'vastgesteld'), doel('a2', 'a', 'concept', { volgorde: 2 }), doel('a3', 'a', 'vervallen'), doel('at', 'a1', 'vastgesteld', { laag: 'tactiek' }),
      doel('az', 'a2', 'vastgesteld', { laag: 'tactiek' }), doel('c1', 'c', 'concept'), doel('los', 'weg', 'concept')]
    const visies = [visie(3, '2026-03-01', ['Groeien', 'Nieuw'], ['Jeugd']), visie(2, '2026-02-01', ['Groeien', 'Nieuw'], ['Jeugd']), visie(1, '2026-01-01', ['groeien', 'Eerst'], ['Oud'])]
    assert.ok(omTeZetten(onderdelen, []))
    const uit = visieNaarBlokken(onderdelen, visies, [], NU)
    for (const { id, ...v } of uit.versies) assert.ok(geldigeIdentiteit(v), id)
    assert.deepEqual(uit.versies.map(v => [v.id, v.volgorde, v.beschrijving, v.geldigVanaf, v.onderdelen.map(x => x.id).join(), v.gearchiveerd]), [
      ['b-3', 1, '', '2026-03-01', '', undefined], ['b-concept', 1, 'Anders', '', '', undefined],
      ['a-1', 2, 'Eerst', '2026-01-01', '', undefined], ['a-3', 2, 'Nieuw', '2026-03-01', 'a1,at', undefined], ['a-blok', 2, 'Nieuw', '', 'a1,at,a2,az', undefined],
      ['c-concept', 3, '', '', 'c1', undefined], ['d-1', 4, '', '2026-01-01', '', NU]])
    assert.deepEqual(uit.mist, ['Doel a3', 'Doel los'])
    const a = uit.versies.find(v => v.id === 'a-3')
    assert.deepEqual(['vanaf' in a, 'domeinen' in a.onderdelen[0], a.onderdelen[0].bovenId, a.onderdelen[1].bovenId], [false, false, '', 'a1'])
    assert.ok(!omTeZetten(onderdelen, uit.versies))
    assert.equal(ambitieversies(onderdelen, visies, uit.versies, NU).length, uit.versies.length)
    // in de database, met een ambitie die al versies heeft (CK-254); leden zien ervoor en erna hetzelfde
    await admin(async x => {
      await setDoc(doc(x, ...pad('visie', '1')), visie(1, '2026-06-12', ['Groeien', 'Meer leden.']))
      await setDoc(kref(x, 'a2'), { ...ONDERDEEL, titel: 'Los', volgorde: 2 })
      await setDoc(iref(x, 'v2'), { ...VERSIE, ...BESLUIT, ambitieId: 'a2', titel: 'Los' })
      await setDoc(iref(x, 'v2c'), { ...VERSIE, ambitieId: 'a2', titel: 'Losser' })
      await setDoc(kref(x, 'c1'), { ...ONDERDEEL, laag: 'doel', bovenId: 'a1', titel: 'Geheim', status: 'concept' })
    })
    const zien = async () => waardenPerStuk(ambitieversies(await laadKoers(kees, CLUB, { alleenVast: true }), await laadVisie(kees, CLUB), await laadIdentiteit(kees, CLUB, { alleenVast: true }), NU), NU, 'ambitie')
      .map(w => [w.waardeId, w.geldend?.titel, w.geldend?.onderdelen.map(x => x.titel).join()])
    const voor = await zien()
    assert.deepEqual(voor, [['a1', 'Groeien', 'Werven'], ['a2', 'Los', '']])
    await assertFails(zetVisieOm(kees, CLUB, NU))
    await assertSucceeds(zetVisieOm(db, CLUB, NU))
    assert.deepEqual(await zien(), voor)
    assert.deepEqual((await versies()).map(v => [v.id, v.status, v.onderdelen.length]).sort(), [['a1-1', 'vastgesteld', 1], ['a1-blok', 'concept', 2], ['v2', 'vastgesteld', 0], ['v2c', 'concept', 0]])
    assert.equal((await fout(zetVisieOm(db, CLUB, NU))).code, 'al-omgezet')
  })

  test('CK-260 omzetten van een volle visie past binnen de regels', async () => {
    await admin(async x => {
      for (let i = 0; i < 10; i++) {
        await setDoc(kref(x, `v${i}`), { ...ONDERDEEL, titel: `Ambitie ${i}`, volgorde: i + 2 })
        for (let j = 0; j < 4; j++) await setDoc(iref(x, `v${i}-${j}`), { ...VERSIE, ambitieId: `v${i}`, ...(j < 3 ? { ...BESLUIT, geldigVanaf: `2026-0${j + 1}-01`, besluitdatum: `2026-0${j + 1}-01` } : {}) })
        for (let j = 0; j < 8; j++) await setDoc(kref(x, `v${i}d${j}`), { ...ONDERDEEL, laag: 'doel', bovenId: `v${i}`, domeinen: ['leden', 'speelt', 'geld'] })
      }
    })
    await assertSucceeds(zetVisieOm(db, CLUB, NU))
    assert.equal(waardenPerStuk(await versies(), NU, 'ambitie').length, 11)
  })

  test('CK-260 schrijven, vaststellen, volgorde en archief', async () => {
    const id = await bewaarIdentiteit(db, CLUB, { velden: { ...BLOK, ambitieId: '' } })
    let oud = (await versies()).find(v => v.id === id)
    assert.equal(oud.ambitieId, id)
    await bewaarIdentiteit(db, CLUB, { id, oud, velden: { ...oud, onderdelen: [DEEL] } })
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { id, oud, velden: { ...oud, ...BESLUIT } }))).code, 'intussen-gewijzigd')
    oud = (await versies()).find(v => v.id === id)
    await assertSucceeds(bewaarIdentiteit(db, CLUB, { id, oud, velden: { ...oud, ...BESLUIT, nummer: 1 } }))
    // een wijziging is een concept naast wat geldt
    const c = await bewaarIdentiteit(db, CLUB, { velden: { ...BLOK, ambitieId: id, titel: 'Geheim' } })
    assert.equal((await fout(bewaarIdentiteit(db, CLUB, { velden: { ...BLOK, ambitieId: id } }))).code, 'concept-bestaat')
    await assertFails(getDoc(iref(kees, c)))
    const ander = await bewaarIdentiteit(db, CLUB, { velden: { ...BLOK, ambitieId: '', volgorde: 2 } })
    const stuks = async () => waardenPerStuk(await versies(), NU, 'ambitie')
    const [x, y] = await stuks()
    assert.deepEqual([x.waardeId, x.geldend.id, x.concept.id, y.waardeId], [id, id, c, ander])
    await assertSucceeds(schrijfWaardeVolgorde(db, CLUB, [y, x]))
    assert.deepEqual((await stuks()).map(w => [w.waardeId, w.volgorde]), [[ander, 1], [id, 2]])
    await assertSucceeds(archiveerWaarde(db, CLUB, id, NU, 'ambitie'))
    assert.deepEqual([(await stuks()).map(w => w.waardeId), waardenArchief(await versies(), NU, 'ambitie').map(w => w.waardeId)], [[ander], [id]])
    await assertSucceeds(archiveerWaarde(db, CLUB, id, '', 'ambitie'))
    assert.equal((await stuks()).length, 2)
    await assertSucceeds(verwijderIdentiteit(db, CLUB, id))
  })
})

// ── CK-224: korte naam, verplichte commissie en titel van een uitvoering ──
describe('CK-224 nieuwe velden bij commissies, activiteiten en uitvoeringen', () => {
  const rc = (fs, id = 'c1') => doc(fs, ...pad('commissies', id))
  const ra = (fs, id = 'a1') => doc(fs, ...pad('activiteiten', id))
  const ru = (fs, id = 'u1') => doc(fs, ...pad('uitvoeringen', id))
  const OUDE_COMMISSIE = { naam: 'Activiteitencommissie', bestuursfunctieId: '', volgorde: 1 }
  const NIEUWE_COMMISSIE = { naam: 'Kascommissie', korteNaam: 'Kasco', bestuursfunctieId: 'vz', email: 'kas@voorbeeld.nl', volgorde: 2 }
  const OUD = { naam: 'Clubdag', soort: 'evenement', vermogenIds: ['v1'], commissieId: '' }
  const NIEUW = { ...OUD, commissieId: 'c1' }
  const OUDE_UITV = { activiteitId: 'a1', begindatum: '2027-03-12', einddatum: '' }
  beforeEach(() => admin(async a => {
    await setDoc(doc(a, ...pad('vermogens', 'v1')), { naam: 'Ledenbinding', domeinId: 'leden', volgorde: 1 })
    await setDoc(rc(a), OUDE_COMMISSIE)
    await setDoc(ra(a), OUD)
    await setDoc(ru(a), OUDE_UITV)
  }))

  test('hulpfuncties: naam en titel', () => {
    assert.equal(naamKort({ naam: 'Kascommissie', korteNaam: 'Kasco' }), 'Kasco')
    assert.equal(naamKort({ naam: 'Kascommissie', korteNaam: '' }), 'Kascommissie')
    assert.equal(naamKort({ naam: 'Kascommissie' }), 'Kascommissie')
    assert.equal(korteNaamFout(''), '')
    assert.equal(korteNaamFout('x'.repeat(30)), '')
    assert.match(korteNaamFout('x'.repeat(31)), /maximaal 30/)
    assert.ok(korteNaamFout('a_b'))
    assert.equal(uitvoeringNaam({ naam: 'Toernooi' }, { titel: 'Voorronde' }), 'Toernooi – Voorronde')
    assert.equal(uitvoeringNaam({ naam: 'Toernooi' }, {}), 'Toernooi')
    assert.ok(geldigOnderdeel('commissies', OUDE_COMMISSIE) && geldigOnderdeel('commissies', NIEUWE_COMMISSIE))
    assert.ok(!geldigOnderdeel('samenwerkingen', { ...OUDE_COMMISSIE, korteNaam: 'X1' }))
    assert.ok(geldigeActiviteit(OUD) && geldigeActiviteit(NIEUW) && !geldigeActiviteit({ ...NIEUW, standaard: {} }) && !geldigeActiviteit({ ...NIEUW, maanden: [5] }))
    assert.ok(geldigeUitvoering(OUDE_UITV) && geldigeUitvoering({ ...OUDE_UITV, titel: 'Finale' }))
  })
  test('uitvoeringWijzigingen: titel gewijzigd, geleegd of niet meegegeven', () => {
    const oud = [{ id: 'u1', begindatum: '2027-03-12', einddatum: '', titel: 'Voorronde' }]
    const r = extra => [{ sleutel: 'u1', id: 'u1', begindatum: '2027-03-12', einddatum: '', ...extra }]
    assert.deepEqual(uitvoeringWijzigingen(oud, r({ titel: 'Voorronde' })).gewijzigd, [])
    assert.deepEqual(uitvoeringWijzigingen(oud, r({})).gewijzigd, [])
    assert.equal(uitvoeringWijzigingen(oud, r({ titel: '' })).gewijzigd[0].titel, '')
    assert.deepEqual(uitvoeringWijzigingen([{ id: 'u1', begindatum: '2027-03-12', einddatum: '' }], r({ titel: '' })).gewijzigd, [])
  })

  test('regels commissie: oude en nieuwe vorm, ongeldige korte naam geweigerd', async () => {
    await assertSucceeds(setDoc(rc(db, 'c2'), OUDE_COMMISSIE))
    await assertSucceeds(setDoc(rc(db, 'c3'), NIEUWE_COMMISSIE))
    await assertSucceeds(setDoc(rc(db, 'c4'), { ...NIEUWE_COMMISSIE, korteNaam: '' }))
    for (const korteNaam of ['x', 'x'.repeat(31), ' Kas', 'a_b', 'Kas\nco', 42, null]) {
      await assertFails(setDoc(rc(db, 'c5'), { ...NIEUWE_COMMISSIE, korteNaam }))
    }
    await assertFails(setDoc(doc(db, ...pad('samenwerkingen', 's1')), { ...OUDE_COMMISSIE, korteNaam: 'Kasco' }))
    await assertFails(setDoc(rc(buiten, 'c6'), NIEUWE_COMMISSIE))
  })
  test('regels activiteit: oude en nieuwe vorm, de vervallen velden standaard en maanden geweigerd', async () => {
    await assertSucceeds(setDoc(ra(db, 'a2'), OUD))
    await assertSucceeds(setDoc(ra(db, 'a3'), NIEUW))
    await assertFails(setDoc(ra(db, 'a5'), { ...NIEUW, standaard: { sleutel: 'zaalseizoen', vorm: 'volgt', weken: 0 } }))
    await assertFails(setDoc(ra(db, 'a5'), { ...NIEUW, maanden: [5] }))
    await assertFails(setDoc(ra(db, 'a5'), { ...NIEUW, iets: 1 }))
  })
  test('regels uitvoering: oude en nieuwe vorm, ongeldige titel geweigerd', async () => {
    await assertSucceeds(setDoc(ru(db, 'u2'), OUDE_UITV))
    for (const titel of ['', 'Voorronde', 'Finale & prijsuitreiking!', 'x'.repeat(60)]) await assertSucceeds(setDoc(ru(db, 'u3'), { ...OUDE_UITV, titel }))
    for (const titel of ['x'.repeat(61), ' a', 'a ', 'a\nb', 'a\u202eb', 1, null]) await assertFails(setDoc(ru(db, 'u4'), { ...OUDE_UITV, titel }))
  })

  test('de vorige app schrijft over nieuwe documenten: lukt, en de nieuwe velden blijven staan', async () => {
    await admin(async a => {
      await setDoc(rc(a, 'c3'), NIEUWE_COMMISSIE)
      await setDoc(ra(a, 'a3'), NIEUW)
      await setDoc(ru(a, 'u3'), { ...OUDE_UITV, activiteitId: 'a3', titel: 'Voorronde' })
    })
    await assertSucceeds(updateDoc(rc(db, 'c3'), { email: '', bestuursfunctieId: '' }))
    await assertSucceeds(updateDoc(ra(db, 'a3'), { naam: 'Clubdag 2', soort: 'actie', vermogenIds: ['v1'], commissieId: '' }))
    await assertSucceeds(updateDoc(ru(db, 'u3'), { activiteitId: 'a3', begindatum: '2027-03-13', einddatum: '' }))
    assert.equal((await lees('commissies', 'c3')).korteNaam, 'Kasco')
    assert.equal((await lees('uitvoeringen', 'u3')).titel, 'Voorronde')
  })
  test('oude commissie: volgorde, rollen opslaan, aanvullen en verwijderen', async () => {
    await admin(a => setDoc(doc(a, ...pad('commissierollen', 'r1')), { naam: 'Voorzitter', volgorde: 1 }))
    await assertSucceeds(updateDoc(rc(db), { volgorde: 2 }))
    const was = { id: 'c1', ...OUDE_COMMISSIE, volgorde: 2 }
    const zelfde = { naam: was.naam, korteNaam: '', bestuursfunctieId: '', email: '' }
    await assertSucceeds(bewaarCommissie(db, CLUB, { id: 'c1', was, velden: zelfde, oud: [], regels: [{ sleutel: 'n1', id: '', commissierolId: 'r1', email: '' }] }))
    assert.deepEqual(await lees('commissies', 'c1'), { ...OUDE_COMMISSIE, volgorde: 2 })
    await assertSucceeds(bewaarCommissie(db, CLUB, { id: 'c1', was, velden: { naam: was.naam, korteNaam: 'Actie', bestuursfunctieId: 'vz', email: 'ac@voorbeeld.nl' }, oud: null }))
    assert.deepEqual(await lees('commissies', 'c1'), { naam: was.naam, korteNaam: 'Actie', bestuursfunctieId: 'vz', email: 'ac@voorbeeld.nl', volgorde: 2 })
    await admin(a => setDoc(rc(a, 'c9'), OUDE_COMMISSIE))
    await assertSucceeds(verwijderCommissie(db, CLUB, 'c9'))
  })
  test('oude activiteit: aanvullen met een titel bij een oude uitvoering, en verwijderen', async () => {
    const oud = [{ id: 'u1', ...OUDE_UITV }]
    const regel = titel => ({ sleutel: 'u1', id: 'u1', begindatum: '2027-03-12', einddatum: '', titel })
    // dezelfde velden: de maanden en de standaard van de testversie gaan toch weg
    await admin(a => setDoc(ra(a), { ...OUD, maanden: [9, 5], maandenToelichting: '', standaard: { sleutel: 'geen', vorm: 'dag', weken: 0 } }))
    await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: OUD, oud, regels: [regel('')] }))
    assert.deepEqual(await lees('activiteiten', 'a1'), OUD)
    assert.deepEqual(await lees('uitvoeringen', 'u1'), OUDE_UITV)
    const uit = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: NIEUW, oud, regels: [regel('Voorronde'), { sleutel: 'n1', id: '', begindatum: '2027-04-12', einddatum: '', titel: 'Finale' }] }))
    assert.deepEqual([uit.toegevoegd, uit.gewijzigd], [1, 1])
    assert.deepEqual(await lees('activiteiten', 'a1'), NIEUW)
    assert.equal((await lees('uitvoeringen', 'u1')).titel, 'Voorronde')
    assert.equal((await lees('uitvoeringen', uit.nieuweIds[0])).titel, 'Finale')
    await admin(a => setDoc(ra(a, 'a9'), OUD))
    assert.equal(await assertSucceeds(verwijderActiviteit(db, CLUB, 'a9')), 0)
    assert.equal(await assertSucceeds(verwijderActiviteit(db, CLUB, 'a1')), 2)
  })
  test('een grote batch met titels blijft binnen de grenzen van de regels', async () => {
    const regels = Array.from({ length: 40 }, (_, i) => ({ sleutel: `n${i}`, id: '', begindatum: `2027-${String(1 + Math.floor(i / 28)).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`, einddatum: '', titel: `Ronde ${i + 1}` }))
    assert.equal((await assertSucceeds(bewaarActiviteit(db, CLUB, { velden: { ...NIEUW, naam: 'Competitie' }, regels }))).toegevoegd, 40)
  })
})

// ── CK-225: seizoensbeheer en uitvoeringen die een moment of periode volgen ──
describe('CK-225 seizoenen', () => {
  const rs = (fs, jaar = '2026') => doc(fs, ...pad('seizoenen', jaar))
  const ru = (fs, id = 'u1') => doc(fs, ...pad('uitvoeringen', id))
  const ra = (fs, id = 'a1') => doc(fs, ...pad('activiteiten', id))
  const NAJAAR = 'eerste-competitiehelft'   // heet Najaarscompetitie
  const ACT = { naam: 'Clubdag', soort: 'evenement', vermogenIds: ['v1'], commissieId: '' }
  const DATA = { periodes: { [NAJAAR]: { begin: '2026-09-06', eind: '2026-11-29' }, zaalseizoen: { begin: '2026-12-05', eind: '2027-02-21' }, meivakantie: { begin: '2027-04-24', eind: '2027-05-09' } } }
  const S = { jaar: 2026, ...DATA }
  const k = (sleutel, vorm = 'volgt', weken = 0, seizoen = 2026) => ({ seizoen, sleutel, vorm, weken })
  const VANDAAG = '2026-08-01'
  beforeEach(() => admin(async a => {
    await setDoc(doc(a, ...pad('vermogens', 'v1')), { naam: 'Ledenbinding', domeinId: 'leden', volgorde: 1 })
    await setDoc(ra(a), ACT)
  }))

  test('datums uit een koppeling: weken, duur, hele periode en zomertijd', () => {
    assert.deepEqual(datumsUitKoppeling(k(NAJAAR, 'begin', -2), S), { begindatum: '2026-08-23', einddatum: '' })
    assert.deepEqual(datumsUitKoppeling(k(NAJAAR, 'begin', 8), S, { begindatum: '2026-01-01', einddatum: '2026-01-02' }), { begindatum: '2026-11-01', einddatum: '2026-11-02' })
    assert.deepEqual(datumsUitKoppeling(k(NAJAAR, 'eind', 1), S), { begindatum: '2026-12-06', einddatum: '' })
    assert.deepEqual(datumsUitKoppeling(k('zaalseizoen'), S), { begindatum: '2026-12-05', einddatum: '2027-02-21' })
    assert.equal(datumsUitKoppeling(k('zaalseizoen', 'dag'), S), null)
    assert.equal(datumsUitKoppeling(k('zomerstop'), S), null)
    assert.equal(datumsUitKoppeling(k('zaalseizoen'), null), null)
    assert.ok(binnenPeriode(k('meivakantie', 'dag'), S, { begindatum: '2027-04-24', einddatum: '2027-05-09' }))
    assert.ok(!binnenPeriode(k('meivakantie', 'dag'), S, { begindatum: '2027-05-09', einddatum: '2027-05-10' }))
  })
  test('keuzes en teksten', () => {
    assert.equal(hoeOpties('begin').length, 25)
    assert.deepEqual(hoeOpties('periode').map(([w]) => w), ['heel', 'dag'])
    assert.deepEqual(peildagen(S).slice(0, 4), [[NAJAAR, 'begin'], [NAJAAR, 'eind'], ['zaalseizoen', 'begin'], ['zaalseizoen', 'eind']])
    assert.deepEqual(peildagenVan({ jaar: 2026, periodes: {} }, 'naseizoen'), [])
    assert.deepEqual(peildagen(null), [])
    assert.ok(!peildagen(S).some(([s]) => s === 'meivakantie'))   // een vakantie alleen als periode
    // Aansluitende periodes delen één peildag met een eigen naam (Paul, 18-12-2026)
    const p = (begin, eind) => ({ begin, eind })
    const vol = { jaar: 2026, periodes: { seizoen: p('2026-07-01', '2027-06-30'), zomerstop: p('2026-07-01', '2026-07-31'), voorseizoen: p('2026-08-01', '2026-08-31'),
      [NAJAAR]: p('2026-09-01', '2026-11-30'), zaalseizoen: p('2026-12-01', '2027-02-28'), 'tweede-competitiehelft': p('2027-03-01', '2027-06-30') } }
    const namen = z => peildagen(z).map(([s, vorm]) => peildagNaam(s, vorm))
    const ZES = ['Seizoensstart', 'Trainingsstart', 'Competitiestart', 'Zaalstart', 'Veldstart', 'Seizoenseinde']
    assert.deepEqual(namen(vol), ZES)
    assert.deepEqual(namen({ ...vol, periodes: { ...vol.periodes, zomerstop: p('2026-07-01', '2026-07-30') } }), ['Seizoensstart', 'Einde zomerstop', ...ZES.slice(1)])
    // Een uitvoering valt binnen één seizoen (Paul, 18-12-2026)
    const u = (begindatum, einddatum = '', koppeling = null) => ({ begindatum, einddatum, koppeling })
    const fout = (zs, x) => Object.keys(buitenSeizoenFout(zs, x)).join()
    const volgend = { jaar: 2027, periodes: { seizoen: p('2027-08-01', '2028-07-31') } }
    assert.deepEqual([fout([vol], u('2026-07-01', '2027-06-30')), fout([vol], u('2027-06-30', '2027-07-31')), fout([vol], u('2027-06-30', '2027-08-01')), fout([vol], u('2027-07-01')), fout([vol], u('2026-06-30'))], ['', '', 'eind', 'begin', 'begin'])
    assert.deepEqual([fout([], u('2031-06-01')), fout([], u('2031-06-01', '2031-08-01'))], ['', 'eind'])   // geen seizoenen: juli t/m juni
    assert.deepEqual([fout([vol, volgend], u('2028-07-15')), fout([vol, volgend], u('2027-07-15')), fout([vol, volgend], u('2027-08-01', '2028-07-31'))], ['', 'begin', ''])
    assert.deepEqual([fout([{ jaar: 2026, periodes: {} }], u('2026-07-01')), fout([{ jaar: 2026, periodes: {} }], u('2027-07-01'))], ['', 'begin'])
    assert.deepEqual([fout([vol], u('2026-06-24', '', k('seizoen', 'begin', -1))), fout([vol], u('2026-07-08', '', k('seizoen', 'begin', 1)))], ['begin', ''])
    assert.deepEqual([seizoenenBereik([]), seizoenenBereik([vol, volgend])], [null, p('2026-07-01', '2028-08-31')])
    assert.equal(seizoenVanUitvoering([vol, volgend], u('2027-09-01')).jaar, 2027)
    assert.deepEqual([-5, -4, 0, 12].map(w => wekenBinnenSeizoen([vol], 2026, 'voorseizoen', 'begin', w)), [false, true, true, true])
    // De peildagen van één periode: het einde is de start van de periode die aansluit
    assert.deepEqual(peildagenVan(vol, 'voorseizoen'), [['Trainingsstart', '2026-08-01'], ['Competitiestart', '2026-09-01']])
    assert.deepEqual(peildagenVan(vol, 'zomerstop'), [['Seizoensstart', '2026-07-01'], ['Trainingsstart', '2026-08-01']])
    assert.deepEqual(peildagenVan(vol, 'tweede-competitiehelft'), [['Veldstart', '2027-03-01'], ['Seizoenseinde', '2027-06-30']])
    assert.deepEqual(peildagenVan(S, NAJAAR).map(([naam]) => naam), ['Competitiestart', 'Einde najaarscompetitie'])
    assert.deepEqual([peildagenVan(S, 'meivakantie'), peildagenVan(S, 'zomerstop'), peildagenVan(null, NAJAAR)], [[], [], []])
    assert.deepEqual(leegSeizoen(2027).periodes, { seizoen: { begin: '2027-07-01', eind: '2028-06-30' }, naseizoen: { begin: '2028-07-01', eind: '2028-07-31' } })
    for (const x of [k('zomerstop', 'begin', -3), k('zomerstop', 'eind'), k('zomerstop'), k('zomerstop', 'dag')]) assert.deepEqual({ seizoen: 2026, ...vanHoe(x.sleutel, deelVan(x), hoeWaarde(x)) }, x)
    assert.equal(koppelingTekst(k(NAJAAR, 'begin', -1)), '1 week voor competitiestart')
    assert.equal(koppelingTekst(k('tweede-competitiehelft', 'eind', 2)), '2 weken na einde lentecompetitie')
    assert.equal(koppelingTekst(k('zaalseizoen', 'eind')), 'Einde zaalseizoen')
    assert.equal(koppelingTekst(k('zaalseizoen', 'dag')), 'Een dag in: Zaalseizoen')
    assert.equal(koppelingTekst(undefined), '')
    assert.equal(aantalIngevuld(S), 3)
  })
  test('seizoenFouten: leeg mag, half of buiten het seizoen niet', () => {
    assert.deepEqual(seizoenFouten(2026, DATA), {})
    assert.deepEqual(seizoenFouten(2026, {}), {})
    assert.ok(seizoenFouten(2026, { periodes: { seizoen: { begin: '2027-02-30', eind: '2027-03-01' } } }).seizoen.begin)
    assert.ok(seizoenFouten(2026, { periodes: { zomerstop: { begin: '2026-07-01', eind: '' } } }).zomerstop.eind)
    assert.ok(seizoenFouten(2026, { periodes: { zomerstop: { begin: '2026-07-10', eind: '2026-07-01' } } }).zomerstop.eind)
    assert.ok(seizoenFouten(2026, { periodes: { zomerstop: { begin: '2027-07-01', eind: '2027-08-01' } } }).zomerstop.begin)
    assert.deepEqual(seizoenFouten(2026, { periodes: { zomerstop: { begin: '2026-06-15', eind: '2026-08-01' } } }), {})
    // Seizoen met andere maanden (Paul, 18-12-2026): andere periodes mogen daar ook in vallen
    const aug = { seizoen: { begin: '2026-08-01', eind: '2027-07-31' } }
    assert.deepEqual(seizoenFouten(2026, { periodes: { ...aug, zomerstop: { begin: '2027-07-05', eind: '2027-07-30' } } }), {})
    assert.ok(seizoenFouten(2026, { periodes: { ...aug, zomerstop: { begin: '2027-08-01', eind: '2027-08-20' } } }).zomerstop.begin)
    assert.ok(seizoenFouten(2026, { periodes: { seizoen: { begin: '2025-08-01', eind: '2027-06-30' } } }).seizoen.begin)
    assert.ok(seizoenFouten(2026, { periodes: { seizoen: { begin: '2026-08-01', eind: '2028-06-30' } } }).seizoen.eind)
  })

  test('Seizoensplan: de maanden volgen de datums van het seizoen', () => {
    const toon = (jaar, d) => { const s = planSeizoen(jaar, d); const m = seizoenMaanden(s); return [s.begin, s.eind, m.length, m[0].sleutel, m.at(-1).sleutel] }
    assert.deepEqual(toon(2026, seizoenTijdvak(null, 2026)), ['2026-07-01', '2027-07-31', 13, '2026-07', '2027-07'])
    assert.deepEqual(toon(2026, { begin: '2026-08-01', eind: '2027-07-31' }), ['2026-08-01', '2027-07-31', 12, '2026-08', '2027-07'])
    assert.deepEqual(toon(2026, { begin: '2026-08-15', eind: '2027-06-10' }), ['2026-08-01', '2027-06-30', 11, '2026-08', '2027-06'])
    assert.deepEqual(toon(2027, { begin: '2027-01-01', eind: '2028-02-03' }), ['2027-01-01', '2028-02-29', 14, '2027-01', '2028-02'])
    const m = seizoenMaanden(planSeizoen(2026, { begin: '2026-08-15', eind: '2027-06-10' }))
    assert.equal(m[0].links, 0)
    assert.ok(Math.abs(m.at(-1).links + m.at(-1).breedte - 1) < 1e-9)
  })

  test('naseizoen: juli na het seizoen, in precies één plan', () => {
    const p = (begin, eind) => ({ begin, eind })
    const A = { jaar: 2026, periodes: { seizoen: p('2026-07-01', '2027-06-30') } }
    const B = { jaar: 2027, periodes: { seizoen: p('2027-07-01', '2028-06-30') } }
    const u = (begindatum, einddatum = '', koppeling) => ({ id: begindatum, begindatum, einddatum, koppeling })
    const na = k('naseizoen', 'dag')
    // datums: standaard de maand erna, of eigen datums
    assert.deepEqual([ankerDatums(A, 'naseizoen'), ankerDatums(null, 'naseizoen')], [p('2027-07-01', '2027-07-31'), null])
    assert.deepEqual(ankerDatums({ jaar: 2026, periodes: { seizoen: p('2026-08-01', '2027-07-31') } }, 'naseizoen'), p('2027-08-01', '2027-08-31'))
    const kort = { jaar: 2026, periodes: { ...A.periodes, naseizoen: p('2027-07-01', '2027-07-10') } }
    assert.deepEqual(seizoenTijdvak([kort], 2026), p('2026-07-01', '2027-07-10'))
    assert.ok(!peildagen(A).some(([s]) => s === 'naseizoen'))
    assert.deepEqual(peildagenVan(A, 'naseizoen'), [['Seizoenseinde', '2027-06-30']])
    // het familietoernooi hoort bij het aflopende seizoen, een eigen datum in juli bij het nieuwe
    const familie = u('2027-07-10', '', na)
    assert.deepEqual(buitenSeizoenFout([A, B], familie), {})
    assert.match(buitenSeizoenFout([A], u('2027-07-10')).begin, /naseizoen van 2026–2027/)
    assert.deepEqual([familie, u('2027-07-10'), u('2027-06-28', '2027-07-04'), u('2027-08-05', '', na), u('2026-07-05')].map(x => seizoenInPlan([A, B], x)), [2026, 2027, 2026, 2027, 2026])
    assert.equal(seizoenInPlan(null, u('2027-07-10')), 2027)
    // fouten bij het invullen
    const f = (n, s = A.periodes.seizoen) => Object.keys(seizoenFouten(2026, { periodes: { seizoen: s, naseizoen: n } }).naseizoen || {}).join()
    assert.deepEqual([f(p('2027-07-01', '2027-07-31')), f(p('2027-06-30', '2027-07-31')), f(p('2027-07-01', '2027-10-31'))], ['', 'begin', 'eind'])
    // overlap alleen in het naseizoen; een gat geeft een melding
    assert.deepEqual(overlapFout([A], 2027, B), {})
    assert.deepEqual(Object.keys(overlapFout([A], 2027, { periodes: { seizoen: p('2027-06-01', '2028-06-30') } })), ['begin'])
    assert.deepEqual(Object.keys(overlapFout([A, B], 2026, { periodes: { seizoen: p('2026-07-01', '2027-07-31') } })), ['eind'])
    assert.deepEqual(seizoenGaten([A, B], 2027), [])
    assert.deepEqual(seizoenGaten([A, { jaar: 2027, periodes: { seizoen: p('2027-08-01', '2028-06-30') } }], 2026), [p('2027-07-01', '2027-07-31')])
    // een korter seizoen of naseizoen laat geen uitvoering los
    const later = { jaar: 2026, periodes: { seizoen: p('2026-08-01', '2027-06-30') } }
    assert.deepEqual(valtBuitenSeizoen([u('2026-07-05'), u('2026-09-01'), u('2025-07-05'), familie], [A], later).map(x => x.id), ['2026-07-05'])
    assert.deepEqual(valtBuitenSeizoen([familie, u('2027-07-12', '', na)], [A], kort).map(x => x.id), ['2027-07-12'])
  })
  test('seizoenOp: volgens de eigen datums, anders juli t/m juni', () => {
    const z = [{ jaar: 2026, periodes: { seizoen: { begin: '2026-08-01', eind: '2027-07-31' } } }]
    assert.equal(seizoenOp(z, '2027-07-15'), 2026)
    assert.equal(seizoenOp(z, '2026-12-18'), 2026)
    assert.equal(seizoenOp(null, '2027-07-01'), 2027)
    assert.equal(seizoenOp([], '2027-06-30'), 2026)
  })
  test('regels seizoen: alleen beheerder, vaste sleutels, geldige datums', async () => {
    await assertSucceeds(setDoc(rs(db), DATA))
    await assertSucceeds(setDoc(rs(db, '2027'), { periodes: {} }))
    const vol = { periodes: Object.fromEntries([...PERIODES, ...VAKANTIES].map(([x]) => [x, { begin: '2027-01-01', eind: '2027-01-02' }])) }
    await assertSucceeds(setDoc(rs(db, '2028'), vol))
    await assertFails(setDoc(rs(buiten), DATA))
    await assertFails(getDoc(rs(buiten)))
    await admin(a => setDoc(doc(a, ...pad('leden', 'lid')), { rol: 'lid' }))
    const lid = env.authenticatedContext('lid').firestore()
    await assertSucceeds(getDoc(rs(lid)))
    await assertFails(setDoc(rs(lid), DATA))
    for (const wie of [lid, buiten]) await assertFails(deleteDoc(rs(wie)))
    await assertSucceeds(deleteDoc(rs(db, '2028')))
    for (const jaar of ['26', 'abcd', '1999', '2026-2027']) await assertFails(setDoc(rs(db, jaar), DATA))
    for (const d of [{ ...DATA, x: 1 }, { ...DATA, momenten: {} }, {}, { periodes: [] }, { periodes: { weg: { begin: '2026-07-01', eind: '2026-07-02' } } }, { periodes: { zomerstop: { begin: 1, eind: 2 } } },
      { periodes: { seizoen: { begin: '2026-13-01', eind: '2027-01-01' } } }, { periodes: { seizoen: { begin: '2026-07-01|2026-07-02', eind: '2027-01-01' } } },
      { periodes: { zomerstop: '2026-07-01' } }, { periodes: { zomerstop: { begin: '2026-07-01' } } }, { periodes: { zomerstop: { begin: '2026-07-01', eind: '' } } },
      { periodes: { zomerstop: { begin: '2026-07-02', eind: '2026-07-01' } } }, { periodes: { zomervakantie: { begin: '2026-07-01', eind: '2026-07-02', x: 1 } } }]) {
      await assertFails(setDoc(rs(db, '2029'), d))
    }
  })
  test('regels uitvoering: geldige en ongeldige koppeling', async () => {
    const U = { activiteitId: 'a1', begindatum: '2026-12-05', einddatum: '' }
    for (const koppeling of [k('zaalseizoen'), k('naseizoen', 'dag'), k('zaalseizoen', 'dag'), k('zaalseizoen', 'begin', -12), k('seizoen', 'eind', 12)]) {
      assert.ok(geldigeUitvoering({ ...U, koppeling }))
      await assertSucceeds(setDoc(ru(db), { ...U, koppeling }))
    }
    for (const koppeling of [null, 'x', {}, k('geen', 'dag'), k('eerste-competitiedag'), k('zaalseizoen', 'midden'), k('zaalseizoen', 'begin', 13), k('zaalseizoen', 'eind', -13), k('zaalseizoen', 'begin', 1.5), k('zaalseizoen', 'dag', 1), k('zaalseizoen', 'volgt', 1), k('zaalseizoen', 'volgt', 0, '2026'), k('zaalseizoen', 'volgt', 0, 1999), { ...k('zaalseizoen'), x: 1 }]) {
      assert.ok(!geldigeKoppeling(koppeling), JSON.stringify(koppeling))
      await assertFails(setDoc(ru(db, 'u2'), { ...U, koppeling }))
    }
  })
  test('regels uitvoering: datums wijzigen mag, verhuizen of een wees verder aanpassen niet', async () => {
    const U = { activiteitId: 'a1', begindatum: '2026-12-05', einddatum: '' }
    await admin(async a => { await setDoc(ru(a), U); await setDoc(ru(a, 'wees'), { ...U, activiteitId: 'weg' }); await setDoc(ra(a, 'a2'), { ...ACT, naam: 'Ander' }) })
    await assertSucceeds(updateDoc(ru(db), { begindatum: '2026-12-06' }))
    await assertFails(updateDoc(ru(db), { begindatum: 'morgen' }))
    await assertFails(updateDoc(ru(db), { activiteitId: 'a2' }))
    await assertFails(updateDoc(ru(db, 'wees'), { titel: 'Finale' }))
    await assertFails(updateDoc(ru(buiten), { begindatum: '2026-12-07' }))
  })
  test('bewaarActiviteit: koppelen, ongewijzigd laten en weer loskoppelen', async () => {
    const regel = extra => ({ sleutel: 'n1', id: '', begindatum: '2026-12-05', einddatum: '2027-02-21', titel: '', ...extra })
    const { nieuweIds: [uid] } = await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACT, oud: [], regels: [regel({ koppeling: k('zaalseizoen') })] }))
    assert.deepEqual((await lees('uitvoeringen', uid)).koppeling, k('zaalseizoen'))
    const oud = await laadUitvoeringenVanActiviteit(db, CLUB, 'a1')
    assert.equal((await bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACT, oud, regels: [regel({ id: uid, koppeling: k('zaalseizoen') })] })).gewijzigd, 0)
    assert.equal((await assertSucceeds(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACT, oud, regels: [regel({ id: uid, koppeling: null })] }))).gewijzigd, 1)
    assert.ok(!('koppeling' in await lees('uitvoeringen', uid)))
    // intussen verschoven: een venster met de oude datum zet hem niet terug
    const oud2 = await laadUitvoeringenVanActiviteit(db, CLUB, 'a1')
    await admin(a => updateDoc(ru(a, uid), { begindatum: '2026-12-12' }))
    const e = await fout(bewaarActiviteit(db, CLUB, { id: 'a1', velden: ACT, oud: oud2, regels: [regel({ id: uid, koppeling: null, titel: 'Finale' })] }))
    assert.deepEqual([e.code, e.sleutels], ['uitvoering-intussen-gewijzigd', ['n1']])
    assert.equal((await lees('uitvoeringen', uid)).begindatum, '2026-12-12')
  })
  test('gevolgen: voorbij en een ander seizoen blijven staan', () => {
    const u = (id, koppeling, begindatum, einddatum = '') => ({ id, koppeling, begindatum, einddatum })
    const g = seizoenGevolgen([
      u('a', k(NAJAAR, 'begin'), '2026-09-01'), u('voorbij', k(NAJAAR, 'begin'), '2026-07-01'), u('ander', k(NAJAAR, 'begin', 0, 2027), '2027-09-01'),
      u('gelijk', k('zaalseizoen'), '2026-12-05', '2027-02-21'), u('dag', k('meivakantie', 'dag'), '2027-05-20'), u('los', undefined, '2026-10-01'), u('weg', k('zomerstop'), '2026-08-10'),
    ], S, VANDAAG)
    assert.deepEqual(g, { verschoven: [{ id: 'a', begindatum: '2026-09-06', einddatum: '' }], buiten: ['dag'], zonderDatum: ['zomerstop'] })
  })
  test('bewaarSeizoen: verschuift komende uitvoeringen van veel activiteiten in één keer', async () => {
    await admin(async a => {
      await setDoc(rs(a), DATA)
      const b = writeBatch(a)
      for (let i = 0; i < 45; i++) b.set(ra(a, `m${i}`), { ...ACT, naam: `Activiteit ${i}` })
      for (let i = 0; i < 399; i++) {
        b.set(ru(a, `m${i}`), { activiteitId: `m${i % 45}`, begindatum: '2026-09-06', einddatum: '2026-09-07', titel: 'T', koppeling: k(NAJAAR, 'begin') })
      }
      await b.commit()
      await setDoc(ru(a, 'oud'), { activiteitId: 'a1', begindatum: '2026-07-05', einddatum: '', koppeling: k(NAJAAR, 'begin') })
    })
    const velden = { periodes: { ...DATA.periodes, [NAJAAR]: { begin: '2026-09-13', eind: '2026-11-29' } } }
    assert.deepEqual(await assertSucceeds(bewaarSeizoen(db, CLUB, 2026, { oud: DATA, velden, vandaag: VANDAAG })), { verschoven: 399, buiten: 0 })
    assert.deepEqual(await lees('uitvoeringen', 'm44'), { activiteitId: 'm44', begindatum: '2026-09-13', einddatum: '2026-09-14', titel: 'T', koppeling: k(NAJAAR, 'begin') })
    assert.equal((await lees('uitvoeringen', 'oud')).begindatum, '2026-07-05')
    assert.deepEqual(await laadSeizoenen(db, CLUB), [{ jaar: 2026, ...velden }])
    // verouderd venster, en een datum weghalen die nog gebruikt wordt: niets opgeslagen
    assert.equal((await fout(bewaarSeizoen(db, CLUB, 2026, { oud: DATA, velden: DATA, vandaag: VANDAAG }))).code, 'seizoen-intussen-gewijzigd')
    const e = await fout(bewaarSeizoen(db, CLUB, 2026, { oud: velden, velden: { periodes: { zaalseizoen: DATA.periodes.zaalseizoen } }, vandaag: VANDAAG }))
    assert.deepEqual([e.code, e.sleutels], ['periode-in-gebruik', [NAJAAR]])
    assert.deepEqual(await lees('seizoenen', '2026'), velden)
    await assertFails(bewaarSeizoen(buiten, CLUB, 2026, { oud: velden, velden, vandaag: VANDAAG }))
  })
  test('seizoen toevoegen en verwijderen: niet dubbel, en niet weg zolang het gebruikt wordt', async () => {
    const nieuw = { oud: null, velden: DATA, vandaag: VANDAAG }
    assert.deepEqual(await assertSucceeds(bewaarSeizoen(db, CLUB, 2026, nieuw)), { verschoven: 0, buiten: 0 })
    assert.equal((await fout(bewaarSeizoen(db, CLUB, 2026, nieuw))).code, 'seizoen-bestaat')
    // ook een uitvoering die al voorbij is, houdt het seizoen vast
    await admin(a => setDoc(ru(a), { activiteitId: 'a1', begindatum: '2026-07-05', einddatum: '', koppeling: k('zaalseizoen', 'dag') }))
    assert.equal(await telSeizoenGebruik(db, CLUB, 2026), 1)
    const e = await fout(verwijderSeizoen(db, CLUB, 2026))
    assert.deepEqual([e.code, e.aantal], ['seizoen-in-gebruik', 1])
    assert.deepEqual(await lees('seizoenen', '2026'), DATA)
    await admin(a => deleteDoc(ru(a)))
    await assertSucceeds(verwijderSeizoen(db, CLUB, 2026))
    assert.deepEqual(await laadSeizoenen(db, CLUB), [])
    // een uitvoering met een eigen datum houdt het seizoen ook vast, en blijft er niet buiten achter
    await admin(async a => { await setDoc(rs(a), DATA); await setDoc(ru(a), { activiteitId: 'a1', begindatum: '2026-07-05', einddatum: '' }) })
    assert.deepEqual([await telSeizoenGebruik(db, CLUB, 2026), (await fout(verwijderSeizoen(db, CLUB, 2026))).code], [1, 'seizoen-in-gebruik'])
    const laat = { periodes: { ...DATA.periodes, seizoen: { begin: '2026-08-01', eind: '2027-06-30' } } }
    const los = await fout(bewaarSeizoen(db, CLUB, 2026, { oud: DATA, velden: laat, vandaag: VANDAAG }))
    assert.deepEqual([los.code, los.uitvoeringen.length], ['uitvoeringen-buiten-seizoen', 1])
    assert.deepEqual(await lees('seizoenen', '2026'), DATA)
    await admin(async a => { await deleteDoc(ru(a)); await deleteDoc(rs(a)) })
    // intussen verwijderd: een oud venster maakt het niet opnieuw aan
    assert.equal((await fout(bewaarSeizoen(db, CLUB, 2026, { oud: DATA, velden: DATA, vandaag: VANDAAG }))).code, 'seizoen-intussen-gewijzigd')
  })
})

// ── CK-019 en CK-226: clubprofiel veilig opslaan, en gebruikers met rollen ──
import { bewaarClubprofiel } from '../src/clubprofiel.js'
import { TOEGANG_ONDERDELEN, toegangVan, magOnderdeel, toegangTekst, toegangFouten, laadGebruikers, bewaarToegang, trekToegangIn } from '../src/gebruikers.js'

describe('CK-019: clubprofiel veilig opslaan', () => {
  const START = { naam: 'Testclub', afkorting: 'TST', maildomein: 'test.nl' }
  const ref = fs => doc(fs, ...pad('instellingen', 'profiel'))
  beforeEach(() => admin(a => setDoc(ref(a), START)))

  test('A wijzigt de afkorting, B daarna het logo zonder te herladen: allebei blijven staan', async () => {
    await bewaarClubprofiel(db, CLUB, { was: START, velden: { ...START, afkorting: 'NW' } })
    const nieuw = await bewaarClubprofiel(db, CLUB, { was: START, velden: { ...START, logo: png(8) } })
    assert.deepEqual(nieuw, { ...START, afkorting: 'NW', logo: png(8) })
    assert.deepEqual(await lees('instellingen', 'profiel'), nieuw)
  })

  test('hetzelfde veld intussen anders: niets opgeslagen; dezelfde waarde mag wel', async () => {
    await bewaarClubprofiel(db, CLUB, { was: START, velden: { ...START, naam: 'Club A' } })
    assert.equal((await fout(bewaarClubprofiel(db, CLUB, { was: START, velden: { ...START, naam: 'Club B', afkorting: 'B2' } }))).code, 'profiel-intussen-gewijzigd')
    assert.deepEqual(await lees('instellingen', 'profiel'), { ...START, naam: 'Club A' })
    await assertSucceeds(bewaarClubprofiel(db, CLUB, { was: START, velden: { ...START, naam: 'Club A' } }))
  })

  test('logo voor donkere modus (CK-235): toevoegen, weghalen, en samen te groot', async () => {
    const kop = 'data:image/png;base64,'.length
    const beide = { ...START, logo: png(8), logoDonker: png(12) }
    assert.deepEqual(await bewaarClubprofiel(db, CLUB, { was: START, velden: beide }), beide)
    await bewaarClubprofiel(db, CLUB, { was: beide, velden: { ...START, logoDonker: '' } })
    assert.deepEqual(await lees('instellingen', 'profiel'), { ...START, logo: png(8) })
    const groot = { logo: png(500000 - kop), logoDonker: png(500001 - kop) }
    assert.equal((await fout(bewaarClubprofiel(db, CLUB, { was: { ...START, logo: png(8) }, velden: groot }))).code, 'logos-te-groot')
    assert.deepEqual(await lees('instellingen', 'profiel'), { ...START, logo: png(8) })
  })

  test('logo weghalen, het oude veld seizoen gaat weg, en een eerste profiel', async () => {
    await admin(a => setDoc(ref(a), { ...START, logo: png(8), seizoen: '2026–2027' }))
    await bewaarClubprofiel(db, CLUB, { was: { ...START, logo: png(8) }, velden: { ...START, logo: '' } })
    assert.deepEqual(await lees('instellingen', 'profiel'), START)
    await admin(a => deleteDoc(ref(a)))
    await bewaarClubprofiel(db, CLUB, { was: {}, velden: { naam: 'Nieuw', afkorting: 'NW', maildomein: '' } })
    assert.deepEqual(await lees('instellingen', 'profiel'), { naam: 'Nieuw', afkorting: 'NW' })
  })
})

describe('CK-226: gebruikers met rollen', () => {
  const als = uid => env.authenticatedContext(uid).firestore()
  const lid = (fs, uid) => doc(fs, ...pad('leden', uid))
  const zetLid = (uid, d) => admin(a => setDoc(lid(a, uid), d))
  const ACT = { naam: 'Toernooi', soort: 'toernooi', vermogenIds: ['v1'], commissieId: 'c1' }
  // collectie → [onderdeel, document, wijziging]
  const COLLECTIES = {
    projecten: ['projecten', P0D_PROJECT, { volgorde: 2 }],
    mijlpalen: ['projecten', { projectId: 'p0', soort: 'tussenresultaat', datum: '2026-12-01', beschrijving: 'Klaar' }, { datum: '2026-12-02' }],
    samenwerkingen: ['samenwerkingen', P0D_SAMEN, { volgorde: 2 }],
    themas: ['samenwerkingen', { samenwerkingId: 's0', naam: 'Jeugd', rolId: 'r0', volgorde: 1 }, { naam: 'Senioren' }],
    documenten: ['bibliotheek', { titel: 'Statuten', soort: 'statuten', domeinId: 'leden', link: '', openbaar: false }, { titel: 'Nieuw' }],
    activiteiten: ['activiteiten', ACT, { naam: 'Clinic' }],
    uitvoeringen: ['activiteiten', { activiteitId: 'a0', begindatum: '2026-10-01', einddatum: '2026-10-01' }, { einddatum: '2026-10-02' }],
  }
  beforeEach(() => admin(async a => {
    await setDoc(doc(a, ...pad('projecten', 'p0')), P0D_PROJECT)
    await setDoc(doc(a, ...pad('samenwerkingen', 's0')), P0D_SAMEN)
    await setDoc(doc(a, ...pad('commissierollen', 'r0')), { naam: 'Lid', volgorde: 1, bestuursfunctie: false })
    await setDoc(doc(a, ...pad('commissies', 'c1')), P0D_SAMEN)
    await setDoc(doc(a, ...pad('vermogens', 'v1')), { naam: 'Toernooien', domeinId: 'speelt', volgorde: 1 })
    await setDoc(doc(a, ...pad('activiteiten', 'a0')), { ...ACT, naam: 'Vast' })
    await setDoc(lid(a, 'co'), { rol: 'coordinator', onderdelen: ['projecten'], email: 'co@test.nl' })
    await setDoc(lid(a, 'lezer'), { rol: 'lezer', email: 'lezer@test.nl' })
  }))

  // Toevoegen, wijzigen en verwijderen in één collectie
  async function alles(fs, col, controle) {
    const [, data, wijziging] = COLLECTIES[col]
    await admin(a => setDoc(doc(a, ...pad(col, 'x1')), data))
    await controle(setDoc(doc(fs, ...pad(col, 'x2')), data), `${col} toevoegen`)
    await controle(updateDoc(doc(fs, ...pad(col, 'x1')), wijziging), `${col} wijzigen`)
    await controle(deleteDoc(doc(fs, ...pad(col, 'x1'))), `${col} verwijderen`)
    await admin(a => deleteDoc(doc(a, ...pad(col, 'x2'))))
  }

  for (const [onderdeel] of TOEGANG_ONDERDELEN) {
    test(`coördinator met ${onderdeel}: alleen dat onderdeel, en alles lezen`, async () => {
      await zetLid('co', { rol: 'coordinator', onderdelen: [onderdeel] })
      const co = als('co')
      for (const col of Object.keys(COLLECTIES)) {
        await assertSucceeds(getDocs(collection(co, ...pad(col))))
        await alles(co, col, COLLECTIES[col][0] === onderdeel ? assertSucceeds : assertFails)
      }
    })
  }

  test('beheerder mag alles; lezer, coördinator zonder of met ongeldige onderdelen niets', async () => {
    for (const col of Object.keys(COLLECTIES)) await alles(db, col, assertSucceeds)
    for (const d of [{ rol: 'lezer' }, { rol: 'lezer', onderdelen: ['projecten'] }, { rol: 'coordinator' }, { rol: 'coordinator', onderdelen: [] },
      { rol: 'coordinator', onderdelen: 'projecten' }, { rol: 'coordinator', onderdelen: { projecten: true } }, { rol: 'Coordinator', onderdelen: ['projecten'] }]) {
      await zetLid('co', d)
      await alles(als('co'), 'projecten', assertFails)
    }
  })

  test('coördinator met alle onderdelen: de basis van de club blijft dicht', async () => {
    await zetLid('co', { rol: 'coordinator', onderdelen: TOEGANG_ONDERDELEN.map(([k]) => k) })
    const co = als('co')
    await admin(async a => {
      await setDoc(doc(a, ...pad('instellingen', 'profiel')), P0D_PROFIEL)
      await setDoc(doc(a, ...pad('seizoenen', '2026')), { periodes: {} })
    })
    for (const [col, id, w] of [['instellingen', 'profiel', { naam: 'Anders' }], ['structuurelementen', 'leden', { naam: 'Anders' }],
      ['vermogens', 'v1', { volgorde: 2 }], ['commissies', 'c1', { volgorde: 2 }], ['commissierollen', 'r0', { volgorde: 2 }]]) {
      await assertFails(updateDoc(doc(co, ...pad(col, id)), w), col)
      await assertSucceeds(updateDoc(doc(db, ...pad(col, id)), w), `${col} beheerder`)
    }
    for (const col of ['commissies', 'commissierollen', 'structuurelementen', 'seizoenen', 'vermogens']) {
      const id = { commissies: 'c1', commissierollen: 'r0', structuurelementen: 'proj', seizoenen: '2026', vermogens: 'v1' }[col]
      await assertFails(deleteDoc(doc(co, ...pad(col, id))), col)
    }
    for (const col of ['identiteit', 'kaders', 'koers', 'keuzelijsten', 'visie', 'rolkoppelingen']) await assertFails(setDoc(doc(co, ...pad(col, '1')), { titel: 'x' }), col)
  })

  test('gebruikers lezen: je eigen document, en alles alleen als beheerder', async () => {
    for (const uid of ['co', 'lezer']) {
      await assertSucceeds(getDoc(lid(als(uid), uid)))
      await assertFails(getDoc(lid(als(uid), 'jan')))
      await assertFails(getDocs(collection(als(uid), ...pad('leden'))))
    }
    const lijst = await laadGebruikers(db, CLUB)
    assert.deepEqual(lijst.map(g => [g.uid, g.rol]), [['jan', 'beheerder'], ['co', 'coordinator'], ['lezer', 'lezer']])
    await admin(a => setDoc(doc(a, 'clubs', 'club2', 'leden', 'piet'), { rol: 'beheerder' }))
    await assertFails(getDocs(collection(buiten, ...pad('leden'))))
    await assertFails(updateDoc(lid(buiten, 'co'), { rol: 'beheerder', onderdelen: deleteField() }))
    await assertFails(getDocs(collection(env.unauthenticatedContext().firestore(), ...pad('leden'))))
  })

  test('niemand geeft zichzelf rechten; een beheerder wijzigt en verwijdert zichzelf niet', async () => {
    for (const uid of ['co', 'lezer']) {
      const fs = als(uid)
      await assertFails(updateDoc(lid(fs, uid), { rol: 'beheerder', onderdelen: deleteField() }))
      await assertFails(updateDoc(lid(fs, uid), { rol: 'coordinator', onderdelen: ['projecten', 'bibliotheek'] }))
      await assertFails(setDoc(lid(fs, uid), { rol: 'beheerder' }))
      await assertFails(deleteDoc(lid(fs, uid)))
      await assertFails(deleteDoc(lid(fs, 'jan')))
    }
    // In één keer jezelf beheerder maken en dat recht meteen gebruiken: de regels kijken naar de stand vóór de schrijfactie
    const co = als('co')
    const b = writeBatch(co)
    b.set(lid(co, 'co'), { rol: 'beheerder', email: 'co@test.nl' })
    b.update(doc(co, ...pad('commissies', 'c1')), { volgorde: 2 })
    await assertFails(b.commit())
    await assertFails(setDoc(lid(buiten, 'piet'), { rol: 'lezer' }))
    await assertFails(setDoc(doc(buiten, 'gebruikers', 'piet'), { clubId: CLUB }))
    await assertFails(updateDoc(lid(db, 'jan'), { rol: 'lezer' }))
    await assertFails(trekToegangIn(db, CLUB, 'jan'))
  })

  test('beheerder: rol wijzigen en intrekken werkt direct; aanmaken en andere velden niet', async () => {
    const co = als('co')
    await bewaarToegang(db, CLUB, 'co', { rol: 'coordinator', onderdelen: ['bibliotheek', 'activiteiten'] })
    assert.deepEqual(await lees('leden', 'co'), { rol: 'coordinator', onderdelen: ['activiteiten', 'bibliotheek'], email: 'co@test.nl' })
    await alles(co, 'projecten', assertFails)
    await alles(co, 'documenten', assertSucceeds)
    await bewaarToegang(db, CLUB, 'co', { rol: 'lezer', onderdelen: ['projecten'] })
    assert.deepEqual(await lees('leden', 'co'), { rol: 'lezer', email: 'co@test.nl' })
    await bewaarToegang(db, CLUB, 'lezer', { rol: 'beheerder', onderdelen: [] })
    await assertSucceeds(updateDoc(doc(als('lezer'), ...pad('commissies', 'c1')), { volgorde: 3 }))
    await trekToegangIn(db, CLUB, 'co')
    await assertFails(getDocs(collection(co, ...pad('projecten'))))
    await assertFails(setDoc(lid(db, 'nieuw'), { rol: 'lezer', email: 'nieuw@test.nl' }))
    for (const w of [{ email: 'anders@test.nl' }, { rol: 'baas' }, { extra: 1 }, { onderdelen: ['projecten'] }, { rol: deleteField() },
      { rol: 'coordinator' }, { rol: 'coordinator', onderdelen: [] }, { rol: 'coordinator', onderdelen: ['commissies'] },
      { rol: 'coordinator', onderdelen: ['projecten', 'projecten'] }, { rol: 'coordinator', onderdelen: 'projecten' }]) {
      await assertFails(updateDoc(lid(db, 'lezer'), w), JSON.stringify(w))
    }
  })

  test('hulpfuncties: rechten, tekst en controle', () => {
    assert.deepEqual(toegangVan(undefined), { rol: 'lezer', onderdelen: [] })
    assert.deepEqual(toegangVan({ rol: 'lid', onderdelen: ['projecten'] }), { rol: 'lezer', onderdelen: [] })
    const co = toegangVan({ rol: 'coordinator', onderdelen: ['bibliotheek', 'onzin', 'projecten'] })
    assert.deepEqual(co.onderdelen, ['projecten', 'bibliotheek'])
    assert.equal(magOnderdeel(co, 'projecten'), true)
    for (const o of ['activiteiten', 'commissies', '', undefined]) assert.equal(magOnderdeel(co, o), false)
    assert.equal(magOnderdeel({ rol: 'beheerder', onderdelen: [] }, undefined), true)
    assert.equal(magOnderdeel(null, 'projecten'), false)
    assert.equal(toegangTekst(co), 'Coördinator: Projecten, Bibliotheek')
    assert.ok(toegangFouten({ rol: 'coordinator', onderdelen: [] }).onderdelen)
    assert.ok(toegangFouten({ rol: 'baas', onderdelen: [] }).rol)
    assert.deepEqual(toegangFouten({ rol: 'lezer', onderdelen: [] }), {})
  })
})

// ── CK-227: gebruikers toevoegen vanuit de app ──
import { serverTimestamp, Timestamp } from 'firebase/firestore'
import { voegGebruikerToe, magActiviteitVan } from '../src/gebruikers.js'

describe('CK-227: gebruikers toevoegen vanuit de app', () => {
  const als = uid => env.authenticatedContext(uid).firestore()
  const NIEUW = { rol: 'lezer', email: 'nieuw@test.nl', toegevoegdOp: serverTimestamp() }
  // Beide documenten in één batch; null = dat document weglaten
  function paar(fs, { uid = 'nieuw', lid = NIEUW, wijzer = { clubId: CLUB }, club = CLUB } = {}) {
    const b = writeBatch(fs)
    if (lid) b.set(doc(fs, 'clubs', club, 'leden', uid), lid)
    if (wijzer) b.set(doc(fs, 'gebruikers', uid), wijzer)
    return b.commit()
  }
  const account = (log, uid = 'nieuw') => async () => ({ uid, ongedaan: async () => { log.push('ongedaan') }, klaar: async () => { log.push('klaar') } })

  test('beheerder voegt toe: beide documenten, en de gebruiker kan meteen lezen', async () => {
    const log = []
    const uit = await voegGebruikerToe(db, CLUB, { email: 'nieuw@test.nl', rol: 'coordinator', onderdelen: ['projecten'] },
      { maakAccount: account(log), stuurMail: async m => { log.push(m) } })
    assert.deepEqual([uit, log], [{ uid: 'nieuw', gemaild: true }, ['klaar', 'nieuw@test.nl']])
    const { toegevoegdOp, ...rest } = await lees('leden', 'nieuw')
    assert.ok(toegevoegdOp)
    assert.deepEqual(rest, { rol: 'coordinator', onderdelen: ['projecten'], email: 'nieuw@test.nl' })
    const fs = als('nieuw')
    assert.equal((await getDoc(doc(fs, 'gebruikers', 'nieuw'))).data().clubId, CLUB)
    await assertSucceeds(getDocs(collection(fs, ...pad('projecten'))))
  })

  test('mislukt het koppelen, dan gaat het account weer weg; mislukt alleen de e-mail, dan blijft de gebruiker', async () => {
    const log = []
    await admin(a => setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lezer' }))
    const e = await fout(voegGebruikerToe(als('kees'), CLUB, { email: 'nieuw@test.nl', rol: 'lezer', onderdelen: [] },
      { maakAccount: account(log), stuurMail: async () => { log.push('mail') } }))
    assert.equal(e.code, 'permission-denied')
    assert.deepEqual(log, ['ongedaan', 'klaar'])
    const uit = await voegGebruikerToe(db, CLUB, { email: 'nieuw@test.nl', rol: 'lezer', onderdelen: [] },
      { maakAccount: account([]), stuurMail: async () => { throw new Error('geen mail') } })
    assert.deepEqual(uit, { uid: 'nieuw', gemaild: false })
    assert.equal((await lees('leden', 'nieuw')).rol, 'lezer')
  })

  test('alleen een beheerder, alleen voor de eigen club, en altijd allebei de documenten', async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lezer' })
      await setDoc(doc(a, ...pad('leden', 'co')), { rol: 'coordinator', onderdelen: TOEGANG_ONDERDELEN.map(([k]) => k) })
      await setDoc(doc(a, ...pad('leden', 'weg')), { rol: 'geen' })
      await setDoc(doc(a, 'clubs', 'club2', 'leden', 'piet'), { rol: 'beheerder' })
    })
    for (const uid of ['kees', 'co', 'weg', 'piet', 'vreemd']) await assertFails(paar(als(uid)), uid)
    await assertFails(paar(env.unauthenticatedContext().firestore()))
    await assertFails(paar(als('vreemd'), { uid: 'vreemd' }))                                   // jezelf toevoegen
    await assertFails(paar(db, { wijzer: null }))
    await assertFails(paar(db, { lid: null }))
    await assertFails(paar(db, { wijzer: { clubId: 'club2' } }))
    await assertFails(paar(db, { club: 'club2' }))
    await assertFails(paar(db, { club: 'club2', wijzer: { clubId: 'club2' } }))
    for (const clubId of [1, '', 'c/1', `${CLUB}/leden/jan`, null]) await assertFails(paar(db, { wijzer: { clubId } }), String(clubId))
    await assertFails(paar(db, { wijzer: { clubId: CLUB, extra: 1 } }))
    await assertSucceeds(paar(db))
  })

  test('velden van een nieuwe gebruiker worden gecontroleerd', async () => {
    const { email, ...zonderEmail } = NIEUW
    for (const lid of [zonderEmail, { ...NIEUW, email: '' }, { ...NIEUW, email: 'geen adres' }, { ...NIEUW, email: 'Hoofd@test.nl' }, { ...NIEUW, rol: 'geen' }, { ...NIEUW, rol: 'lid' },
      { ...NIEUW, onderdelen: ['projecten'] }, { ...NIEUW, rol: 'coordinator' }, { ...NIEUW, rol: 'coordinator', onderdelen: ['commissies'] }, { ...NIEUW, naam: 'Piet' },
      { ...NIEUW, toegevoegdOp: Timestamp.fromMillis(0) }]) await assertFails(paar(db, { lid }), JSON.stringify(lid))
  })

  test('een bestaande gebruiker of een gebruiker van een andere club is niet over te nemen', async () => {
    await admin(async a => {
      await setDoc(doc(a, 'gebruikers', 'ander'), { clubId: 'club2' })
      await setDoc(doc(a, 'clubs', 'club2', 'leden', 'ander'), { rol: 'lezer' })
      await setDoc(doc(a, 'gebruikers', 'kees'), { clubId: CLUB })
      await setDoc(doc(a, ...pad('leden', 'kees')), { rol: 'lezer', email: 'kees@test.nl' })
    })
    for (const uid of ['ander', 'kees', 'jan']) {
      await assertFails(paar(db, { uid }), uid)
      await assertFails(updateDoc(doc(db, 'gebruikers', uid), { clubId: CLUB }), uid)
      await assertFails(deleteDoc(doc(db, 'gebruikers', uid)), uid)
    }
    await assertFails(setDoc(doc(db, ...pad('leden', 'ander')), NIEUW))
  })

  test('intrekken sluit alles direct af, en een beheerder geeft de toegang terug', async () => {
    await paar(db)
    const fs = als('nieuw')
    await trekToegangIn(db, CLUB, 'nieuw')
    assert.deepEqual((await laadGebruikers(db, CLUB)).map(g => [g.uid, g.rol]), [['jan', 'beheerder'], ['nieuw', 'geen']])
    for (const col of ['projecten', 'structuurelementen', 'instellingen', 'leden', 'kaders']) await assertFails(getDocs(collection(fs, ...pad(col))), col)
    await assertFails(getDoc(doc(fs, 'clubs', CLUB)))
    await assertFails(updateDoc(doc(fs, ...pad('leden', 'nieuw')), { rol: 'lezer' }))
    await assertFails(deleteDoc(doc(db, ...pad('leden', 'nieuw'))))
    await bewaarToegang(db, CLUB, 'nieuw', { rol: 'lezer', onderdelen: [] })
    await assertSucceeds(getDocs(collection(fs, ...pad('projecten'))))
    assert.equal(toegangTekst(toegangVan({ rol: 'geen' })), 'Geen toegang')
    assert.equal(magOnderdeel(toegangVan({ rol: 'geen', onderdelen: ['projecten'] }), 'projecten'), false)
    assert.ok(toegangFouten({ rol: 'geen', onderdelen: [] }).rol)
  })
})

// ── CK-228: coördinator voor één of meer commissies ──
describe('CK-228: coördinator voor commissies', () => {
  const ACT = (commissieId, naam = 'Toernooi') => ({ naam, soort: 'toernooi', vermogenIds: ['v1'], commissieId })
  const UV = (activiteitId, begindatum = '2026-10-01') => ({ activiteitId, begindatum, einddatum: '' })
  const act = (fs, id) => doc(fs, ...pad('activiteiten', id))
  const uv = (fs, id) => doc(fs, ...pad('uitvoeringen', id))
  let fs

  beforeEach(async () => {
    await admin(async a => {
      await setDoc(doc(a, ...pad('vermogens', 'v1')), { naam: 'Jeugd', domeinId: 'd1', volgorde: 0 })
      for (const c of ['c1', 'c2', 'c3']) await setDoc(doc(a, ...pad('commissies', c)), { naam: `Commissie ${c}`, bestuursfunctieId: '', volgorde: 0 })
      await setDoc(doc(a, ...pad('leden', 'co')), { rol: 'coordinator', onderdelen: ['activiteiten'], commissies: ['c1', 'c2'] })
      for (const [id, c] of [['a1', 'c1'], ['a2', 'c2'], ['a3', 'c3'], ['a0', '']]) {
        await setDoc(act(a, id), ACT(c, `Activiteit ${id}`))
        await setDoc(uv(a, `u-${id}`), UV(id))
      }
      await setDoc(act(a, 'oud'), { naam: 'Oud', soort: 'toernooi', vermogenIds: ['v1'] })
      await setDoc(uv(a, 'u-los'), UV('bestaat-niet'))
    })
    fs = env.authenticatedContext('co').firestore()
  })

  test('eigen commissies: toevoegen, wijzigen, overzetten en verwijderen, met uitvoeringen', async () => {
    await assertSucceeds(setDoc(act(fs, 'nieuw'), ACT('c2')))
    const b = writeBatch(fs)
    b.set(act(fs, 'samen'), ACT('c1'))
    b.set(uv(fs, 'u-samen'), UV('samen'))
    await assertSucceeds(b.commit())
    await assertSucceeds(updateDoc(act(fs, 'a1'), { naam: 'Andere naam' }))
    await assertSucceeds(updateDoc(uv(fs, 'u-a1'), { begindatum: '2026-11-01' }))
    await assertSucceeds(setDoc(uv(fs, 'u-extra'), UV('a1', '2026-12-01')))
    await assertSucceeds(updateDoc(act(fs, 'a1'), { commissieId: 'c2' }))
    await assertSucceeds(deleteDoc(uv(fs, 'u-extra')))
    await assertSucceeds(getDocs(collection(fs, ...pad('activiteiten'))))
  })

  test('andere commissies en activiteiten zonder commissie: alleen kijken', async () => {
    for (const id of ['a3', 'a0', 'oud']) {
      await assertSucceeds(getDoc(act(fs, id)))
      await assertFails(updateDoc(act(fs, id), { naam: 'Gekaapt' }), id)
      await assertFails(updateDoc(act(fs, id), { commissieId: 'c1' }), id)
      await assertFails(deleteDoc(act(fs, id)), id)
      await assertFails(setDoc(uv(fs, 'u-x'), UV(id)), id)
    }
    for (const id of ['u-a3', 'u-a0', 'u-los']) {
      await assertFails(updateDoc(uv(fs, id), { begindatum: '2026-11-01' }), id)
      await assertFails(deleteDoc(uv(fs, id)), id)
    }
    await assertFails(updateDoc(uv(fs, 'u-a1'), { activiteitId: 'a3' }))
    await assertFails(setDoc(act(fs, 'n1'), ACT('c3')))
    await assertFails(setDoc(act(fs, 'n2'), ACT('')))
    await assertFails(setDoc(act(fs, 'n3'), { naam: 'Zonder', soort: 'toernooi', vermogenIds: ['v1'] }))
    await assertFails(updateDoc(act(fs, 'a1'), { commissieId: 'c3' }))
    await assertFails(updateDoc(act(fs, 'a1'), { commissieId: '' }))
  })

  test('een batch omzeilt de commissie niet', async () => {
    const pogingen = [
      b => { b.update(act(fs, 'a3'), { commissieId: 'c1' }); b.update(uv(fs, 'u-a3'), { begindatum: '2026-11-01' }) },
      b => { b.update(act(fs, 'a3'), { commissieId: 'c1' }); b.delete(uv(fs, 'u-a3')) },
      b => { b.delete(act(fs, 'a3')); b.delete(uv(fs, 'u-a3')) },
      b => { b.set(act(fs, 'nieuw'), ACT('c1')); b.set(uv(fs, 'u-nieuw'), UV('a3')) },
      b => { b.set(act(fs, 'bestaat-niet'), ACT('c1')); b.delete(uv(fs, 'u-los')) },
    ]
    for (const [i, vul] of pogingen.entries()) {
      const b = writeBatch(fs)
      vul(b)
      await assertFails(b.commit(), `poging ${i}`)
    }
  })

  test('verwijderen en opslaan zoals de app dat doet, ook met veel uitvoeringen', async () => {
    await admin(async a => { for (let i = 0; i < 60; i++) await setDoc(uv(a, `m${i}`), UV('a1', `2027-0${1 + (i % 5)}-${String(1 + (i % 28)).padStart(2, '0')}`)) })
    const uit = await bewaarActiviteit(fs, CLUB, { velden: ACT('c2', 'Clinic'), regels: Array.from({ length: 25 }, (_, i) => ({ sleutel: `s${i}`, id: '', begindatum: `2026-10-${String(i + 1).padStart(2, '0')}`, einddatum: '' })) })
    assert.equal(uit.toegevoegd, 25)
    assert.equal(await verwijderActiviteit(fs, CLUB, 'a1'), 61)
    assert.equal((await fout(verwijderActiviteit(fs, CLUB, 'a3'))).code, 'permission-denied')
  })

  test('verder niets: andere onderdelen en de eigen toegang blijven dicht, en een coördinator voor de hele club houdt alles', async () => {
    await assertFails(setDoc(doc(fs, ...pad('projecten', 'p1')), { naam: 'P', bestuursfunctieId: '', status: 'lopend', begindatum: '', einddatum: '', volgorde: 0 }))
    await assertFails(updateDoc(doc(fs, ...pad('commissies', 'c1')), { naam: 'Anders' }))
    await assertFails(updateDoc(doc(fs, ...pad('leden', 'co')), { commissies: ['c1', 'c3'] }))
    // Met de hand in de console een onmogelijke mix: andere onderdelen tellen dan niet mee, en een kapotte lijst geeft niets
    await admin(a => setDoc(doc(a, ...pad('leden', 'co')), { rol: 'coordinator', onderdelen: ['activiteiten', 'projecten'], commissies: 'c1' }))
    await assertFails(setDoc(doc(fs, ...pad('projecten', 'p1')), { naam: 'P', bestuursfunctieId: '', status: 'lopend', begindatum: '', einddatum: '', volgorde: 0 }))
    await assertFails(updateDoc(act(fs, 'a1'), { naam: 'X' }))
    await admin(a => setDoc(doc(a, ...pad('leden', 'co')), { rol: 'lezer', commissies: ['c1'] }))
    await assertFails(updateDoc(act(fs, 'a1'), { naam: 'X' }))
    await admin(a => setDoc(doc(a, ...pad('leden', 'co')), { rol: 'coordinator', onderdelen: ['activiteiten'] }))
    for (const id of ['a1', 'a3', 'a0']) await assertSucceeds(updateDoc(act(fs, id), { naam: `Club ${id}` }))
    await assertSucceeds(deleteDoc(uv(fs, 'u-los')))
  })

  test('beheerder stelt de commissies in; een ongeldige keuze wordt geweigerd', async () => {
    const lidCo = doc(db, ...pad('leden', 'co'))
    await bewaarToegang(db, CLUB, 'co', { rol: 'coordinator', onderdelen: ['activiteiten', 'projecten'], commissies: ['c3', 'c3'] })
    assert.deepEqual(await lees('leden', 'co'), { rol: 'coordinator', onderdelen: ['activiteiten'], commissies: ['c3'] })
    await assertSucceeds(updateDoc(act(fs, 'a3'), { naam: 'Nu wel' }))
    await assertFails(updateDoc(act(fs, 'a1'), { naam: 'Nu niet' }))
    for (const commissies of [[], 'c1', ['c1', 'c1'], [''], ['c/1'], Array.from({ length: 31 }, (_, i) => `k${i}`)]) {
      await assertFails(updateDoc(lidCo, { commissies }), JSON.stringify(commissies))
    }
    // Geen tekst in de lijst houden de regels niet tegen (geen lus), maar het geeft nergens recht op
    await assertSucceeds(updateDoc(lidCo, { commissies: ['c3', null] }))
    for (const id of ['a1', 'a0', 'oud']) await assertFails(updateDoc(act(fs, id), { naam: 'Nu niet' }), id)
    await assertSucceeds(updateDoc(lidCo, { commissies: ['c3'] }))
    await assertFails(updateDoc(lidCo, { onderdelen: ['activiteiten', 'projecten'] }))
    await assertFails(updateDoc(lidCo, { onderdelen: ['projecten'] }))
    await assertFails(updateDoc(lidCo, { rol: 'beheerder' }))
    await bewaarToegang(db, CLUB, 'co', { rol: 'coordinator', onderdelen: ['projecten'] })
    assert.deepEqual(await lees('leden', 'co'), { rol: 'coordinator', onderdelen: ['projecten'] })
    await bewaarToegang(db, CLUB, 'co', { rol: 'coordinator', onderdelen: ['activiteiten'], commissies: ['c1'] })
    await trekToegangIn(db, CLUB, 'co')
    assert.deepEqual(await lees('leden', 'co'), { rol: 'geen' })
    await voegGebruikerToe(db, CLUB, { email: 'nieuw@test.nl', rol: 'coordinator', onderdelen: ['activiteiten'], commissies: ['c1', 'c2'] },
      { maakAccount: async () => ({ uid: 'nieuw', ongedaan: async () => {}, klaar: async () => {} }), stuurMail: async () => {} })
    assert.deepEqual((await lees('leden', 'nieuw')).commissies, ['c1', 'c2'])
  })

  test('app: dezelfde rechten en leesbare tekst', () => {
    const t = toegangVan({ rol: 'coordinator', onderdelen: ['activiteiten', 'projecten'], commissies: ['c1', 'weg'] })
    assert.deepEqual(t, { rol: 'coordinator', onderdelen: ['activiteiten'], commissies: ['c1', 'weg'] })
    assert.deepEqual(['c1', 'c3', '', undefined].map(c => magActiviteitVan(t, c)), [true, false, false, false])
    assert.equal(magOnderdeel(t, 'projecten'), false)
    assert.equal(magActiviteitVan(toegangVan({ rol: 'coordinator', onderdelen: ['activiteiten'] }), ''), true)
    assert.equal(magActiviteitVan(toegangVan({ rol: 'beheerder' }), ''), true)
    assert.equal(magActiviteitVan(toegangVan({ rol: 'lezer', commissies: ['c1'] }), 'c1'), false)
    assert.equal(toegangTekst(t, [{ id: 'c1', naam: 'Jeugd' }]), 'Coördinator: Activiteiten van Jeugd, 1 verwijderde commissie')
    assert.equal(toegangTekst(t), 'Coördinator: Activiteiten van 2 commissies')
    assert.ok(toegangFouten({ rol: 'coordinator', onderdelen: ['activiteiten'], commissies: [] }).commissies)
    assert.deepEqual(toegangFouten({ rol: 'coordinator', onderdelen: ['activiteiten'], commissies: ['c1'] }), {})
    assert.ok(toegangFouten({ rol: 'coordinator', onderdelen: ['projecten'], commissies: ['c1'] }).onderdelen)   // sinds CK-273 kies je ook hier wat
  })
})

// ── CK-273: vacatures ──
import {
  puntenVan, metBollen, vacatureVelden, vacatureFouten, vacaturesPerDomein, laadOpenVacatures, laadVacatures, telVacaturesVan,
  bewaarVacature, herstelTypefout, zetOpen, zetWebsite, verwijderConcept,
} from '../src/vacatures.js'
import { magVacatureVan } from '../src/gebruikers.js'

describe('CK-273: vacatures', () => {
  const V = (extra = {}) => ({ titel: 'Teammanager', domeinId: 'vrijw', commissieId: 'c1', beschrijving: 'Vast aanspreekpunt van een team.', doen: ['Rijschema maken', 'Ouders bijpraten'], voorJou: 'Je regelt graag', tijd: '2 uur per week', ...extra })
  const als = (uid, email = `${uid}@test.nl`) => env.authenticatedContext(uid, { email }).firestore()
  const vac = (fs, id) => doc(fs, ...pad('vacatures', id))
  const ver = (fs, id, n) => doc(fs, ...pad('vacatures', id, 'versies', String(n)))
  const vandaag = '2027-01-05'
  const bewaar = (fs, o, uid = 'jan') => bewaarVacature(fs, CLUB, { door: `${uid}@test.nl`, vandaag, velden: V(), ...o })
  const versie = async (id, n) => lees('vacatures', id, 'versies', String(n))
  let baas, co, club, lezer

  beforeEach(async () => {
    await admin(async a => {
      for (const c of ['c1', 'c2']) await setDoc(doc(a, ...pad('commissies', c)), { naam: c, bestuursfunctieId: '', volgorde: 0, email: `${c}@test.nl` })
      await setDoc(doc(a, ...pad('leden', 'co')), { rol: 'coordinator', onderdelen: ['vacatures'], commissies: ['c1'] })
      await setDoc(doc(a, ...pad('leden', 'club')), { rol: 'coordinator', onderdelen: ['vacatures'] })
      await setDoc(doc(a, ...pad('leden', 'lezer')), { rol: 'lezer' })
      await setDoc(doc(a, ...pad('leden', 'ander')), { rol: 'coordinator', onderdelen: ['activiteiten', 'bibliotheek'] })
    })
    baas = als('jan'); co = als('co'); club = als('club'); lezer = als('lezer')
  })

  test('van concept naar gepubliceerd, een nieuwe versie, sluiten en opnieuw openen', async () => {
    const { id } = await bewaar(club, { velden: V({ doen: [], voorJou: '', tijd: '' }) }, 'club')
    assert.equal((await lees('vacatures', id)).status, 'concept')
    let c = await versie(id, 1)
    assert.deepEqual([c.status, c.gemaaktDoor, c.gemaaktOp, c.gepubliceerdOp], ['concept', 'club@test.nl', vandaag, ''])
    // Een ander maakt het concept af: de maker blijft
    await bewaar(baas, { id, concept: c, publiceren: true })
    c = await versie(id, 1)
    assert.deepEqual([c.status, c.gemaaktDoor, c.gepubliceerdOp], ['gepubliceerd', 'club@test.nl', vandaag])
    assert.deepEqual(await lees('vacatures', id), { ...V(), nummer: 1, status: 'open', openSinds: vandaag })
    // Een nieuwe versie in concept verandert niet wat leden zien, ook het domein niet
    await bewaar(club, { id, vanaf: 1, velden: V({ titel: 'Teamleider', domeinId: 'leden' }) }, 'club')
    assert.equal((await lees('vacatures', id)).titel, 'Teammanager')
    assert.equal((await fout(bewaar(baas, { id, vanaf: 1 }))).code, 'concept-bestaat')
    await bewaar(club, { id, concept: await versie(id, 2), velden: V({ titel: 'Teamleider', domeinId: 'leden' }), publiceren: true }, 'club')
    assert.deepEqual([(await versie(id, 1)).status, (await versie(id, 2)).status], ['vervallen', 'gepubliceerd'])
    assert.deepEqual(await lees('vacatures', id), { ...V({ titel: 'Teamleider', domeinId: 'leden' }), nummer: 2, status: 'open', openSinds: vandaag })
    await zetOpen(club, CLUB, id, false)
    assert.deepEqual(await laadOpenVacatures(lezer, CLUB), [])
    await zetOpen(club, CLUB, id, true, vandaag)
    assert.equal((await laadOpenVacatures(lezer, CLUB)).length, 1)
    // In één keer publiceren kan ook, voor een nieuwe vacature en een nieuwe versie
    await bewaar(club, { id, vanaf: 2, publiceren: true }, 'club')
    assert.equal((await versie(id, 2)).status, 'vervallen')
    assert.equal((await lees('vacatures', (await bewaar(club, { publiceren: true }, 'club')).id)).status, 'open')
  })

  test('open sinds: blijft bij een nieuwe versie, begint opnieuw bij heropenen (CK-276)', async () => {
    const { id } = await bewaar(club, {}, 'club')
    const sinds = async () => (await lees('vacatures', id)).openSinds
    assert.equal(await sinds(), '')
    await bewaar(club, { id, concept: await versie(id, 1), publiceren: true }, 'club')
    await bewaar(club, { id, vanaf: 1, publiceren: true, vandaag: '2027-02-01' }, 'club')
    assert.equal(await sinds(), vandaag)
    await zetOpen(club, CLUB, id, false)
    assert.equal(await sinds(), '')
    await zetOpen(club, CLUB, id, true, '2027-03-01')
    assert.equal(await sinds(), '2027-03-01')
    // Een nieuwe versie van een gesloten vacature opent haar weer
    await zetOpen(club, CLUB, id, false)
    await bewaar(club, { id, vanaf: 2, publiceren: true, vandaag: '2027-04-01' }, 'club')
    assert.equal(await sinds(), '2027-04-01')
    for (const openSinds of ['gisteren', 5]) await assertFails(updateDoc(vac(baas, id), { openSinds }))
    await assertFails(updateDoc(vac(baas, id), { status: 'gesloten' }))
    // Van vóór CK-276: zonder datum; een nieuwe versie neemt de publicatiedatum over
    await admin(a => updateDoc(vac(a, id), { openSinds: deleteField() }))
    await bewaar(club, { id, vanaf: 3, publiceren: true, vandaag: '2027-05-01' }, 'club')
    assert.equal(await sinds(), '2027-04-01')
  })

  test('ook op de clubwebsite (CK-274): alleen bij open, zonder nieuwe versie, en uit bij sluiten', async () => {
    const { id } = await bewaar(club, { publiceren: true, website: true }, 'club')
    const website = async () => (await lees('vacatures', id)).website
    assert.equal(await website(), true)
    // Een typefout en een nieuwe versie houden de keuze vast; een concept verandert niets
    await herstelTypefout(club, CLUB, id, await versie(id, 1), V({ titel: 'Teamleider' }))
    await bewaar(club, { id, vanaf: 1 }, 'club')
    assert.equal(await website(), true)
    await bewaar(club, { id, concept: await versie(id, 2), publiceren: true }, 'club')
    assert.equal(await website(), true)
    await bewaar(club, { id, vanaf: 2, publiceren: true, website: false }, 'club')
    assert.equal(await website(), undefined)
    await zetWebsite(co, CLUB, id, true)
    assert.equal((await lees('vacatures', id)).nummer, 3)
    // Sluiten haalt het eraf, heropenen zet het niet vanzelf terug
    await zetOpen(club, CLUB, id, false)
    assert.equal(await website(), undefined)
    assert.equal((await fout(zetWebsite(club, CLUB, id, true))).code, 'intussen-gewijzigd')
    await assertFails(updateDoc(vac(baas, id), { website: true }))
    await zetOpen(club, CLUB, id, true, vandaag)
    assert.equal(await website(), undefined)
    await zetOpen(club, CLUB, id, true, vandaag, true)
    assert.equal(await website(), true)
    await assertFails(updateDoc(vac(baas, id), { status: 'gesloten', openSinds: '' }))
    for (const x of ['ja', 1, null]) await assertFails(updateDoc(vac(baas, id), { website: x }))
    await assertSucceeds(updateDoc(vac(baas, id), { website: false }))
    for (const fs of [lezer, als('ander'), als('vreemd'), env.unauthenticatedContext().firestore()]) await assertFails(updateDoc(vac(fs, id), { website: true }))
    // Concept: nooit; een andere commissie: niet door een coördinator voor commissies
    const c = (await bewaar(club, { website: true }, 'club')).id
    assert.equal((await lees('vacatures', c)).website, undefined)
    await assertFails(updateDoc(vac(baas, c), { website: true }))
    const c2 = (await bewaar(club, { velden: V({ commissieId: 'c2' }), publiceren: true }, 'club')).id
    await assertFails(zetWebsite(co, CLUB, c2, true))
  })

  test('maker: de eigen naam of het eigen e-mailadres (CK-276)', async () => {
    const met = env.authenticatedContext('club', { email: 'club@test.nl', name: 'Sanne de Vries' }).firestore()
    const { id } = await bewaar(met, { door: 'Sanne de Vries' })
    assert.equal((await versie(id, 1)).gemaaktDoor, 'Sanne de Vries')
    await bewaar(met, {}, 'club')
    await assertFails(bewaar(met, { door: 'Iemand Anders' }))
    await assertFails(bewaar(club, { door: 'Sanne de Vries' }))
    await assertFails(bewaar(club, { door: '' }))
  })

  test('de langste inhoud past binnen de regels', async () => {
    const vol = V({ titel: 't'.repeat(80), beschrijving: 'é'.repeat(500), doen: Array(8).fill('a'.repeat(120)), voorJou: 'b'.repeat(300), tijd: 'c'.repeat(300), betaald: true })
    const { id } = await bewaar(club, { velden: vol, publiceren: true }, 'club')
    await bewaar(club, { id, vanaf: 1, velden: vol, publiceren: true }, 'club')
    await bewaar(co, { velden: vol, publiceren: true }, 'co')
  })

  test('een lid leest alleen wat open staat, en nooit de maker', async () => {
    const open = (await bewaar(baas, { publiceren: true })).id
    const concept = (await bewaar(baas, {})).id
    const dicht = (await bewaar(baas, { publiceren: true })).id
    await zetOpen(baas, CLUB, dicht, false)
    const ander = als('ander')
    for (const fs of [lezer, ander]) {
      assert.deepEqual((await laadOpenVacatures(fs, CLUB)).map(v => v.id), [open])
      assert.ok(!('gemaaktDoor' in (await getDoc(vac(fs, open))).data()))
      for (const id of [concept, dicht]) await assertFails(getDoc(vac(fs, id)))
      await assertFails(getDocs(collection(fs, ...pad('vacatures'))))
      await assertFails(getDoc(ver(fs, open, 1)))
      await assertFails(getDocs(collection(fs, ...pad('vacatures', open, 'versies'))))
      await assertFails(bewaar(fs, {}))
      await assertFails(zetOpen(fs, CLUB, open, false))
    }
    await assertFails(laadOpenVacatures(als('vreemd'), CLUB))
    await assertFails(laadOpenVacatures(env.unauthenticatedContext().firestore(), CLUB))
    assert.equal((await laadVacatures(co, CLUB)).length, 3)
  })

  test('coördinator voor commissies: alleen vacatures daarvan, ook niet verplaatsen', async () => {
    const eigen = (await bewaar(co, { publiceren: true }, 'co')).id
    const vreemd = (await bewaar(baas, { velden: V({ commissieId: 'c2' }), publiceren: true })).id
    const vreemdConcept = (await bewaar(baas, { velden: V({ commissieId: 'c2' }) })).id
    await assertFails(bewaar(co, { velden: V({ commissieId: 'c2' }) }, 'co'))
    await assertFails(bewaar(co, { id: eigen, vanaf: 1, velden: V({ commissieId: 'c2' }) }, 'co'))
    await assertFails(bewaar(co, { id: vreemd, vanaf: 1 }, 'co'))
    await assertFails(zetOpen(co, CLUB, vreemd, false))
    await assertFails(herstelTypefout(co, CLUB, vreemd, await versie(vreemd, 1), V({ titel: 'Gekaapt' })))
    await assertFails(verwijderConcept(co, CLUB, vreemdConcept, 1))
    await assertFails(bewaar(co, { id: vreemdConcept, concept: await versie(vreemdConcept, 1), velden: V() }, 'co'))
    await bewaar(co, { id: eigen, vanaf: 1, publiceren: true }, 'co')
    // Een beheerder zet hem over naar een andere commissie
    await bewaar(baas, { id: eigen, vanaf: 2, velden: V({ commissieId: 'c2' }), publiceren: true })
    await assertFails(zetOpen(co, CLUB, eigen, false))
  })

  test('betaalde functie (CK-287): hoort bij de inhoud, alleen in een nieuwe versie te wijzigen', async () => {
    const betaald = async id => [(await lees('vacatures', id)).betaald, (await versie(id, (await lees('vacatures', id)).nummer)).betaald]
    const { id } = await bewaar(co, { velden: V({ betaald: true }), publiceren: true }, 'co')
    assert.deepEqual(await betaald(id), [true, true])
    assert.equal((await laadOpenVacatures(lezer, CLUB))[0].betaald, true)
    // Een typefout, sluiten en openen laten het staan; aan- of uitzetten kan niet in de gepubliceerde versie
    await herstelTypefout(co, CLUB, id, await versie(id, 1), V({ titel: 'Barhoofd' }))
    await zetOpen(co, CLUB, id, false); await zetOpen(co, CLUB, id, true, vandaag)
    assert.deepEqual(await betaald(id), [true, true])
    const beide = (fs, wat) => { const b = writeBatch(fs); b.update(vac(fs, id), wat); b.update(ver(fs, id, 1), wat); return b.commit() }
    await assertFails(beide(baas, { betaald: deleteField() }))
    await assertFails(updateDoc(vac(baas, id), { betaald: deleteField() }))
    await bewaar(co, { id, vanaf: 1, publiceren: true }, 'co')
    assert.deepEqual(await betaald(id), [undefined, undefined])
    await assertFails(updateDoc(vac(baas, id), { betaald: true }))
    // Alleen het vinkje anders is ook een wijziging van de inhoud
    const c = await bewaar(club, {}, 'club')
    assert.equal((await fout(bewaar(club, { id: c.id, concept: { ...await versie(c.id, 1), betaald: true } }, 'club'))).code, 'intussen-gewijzigd')
    for (const x of [false, 'ja', 1, null]) {
      const b = writeBatch(club), d = { ...V({ betaald: x }), nummer: 1, status: 'concept' }
      b.set(vac(club, 'fout'), d); b.set(ver(club, 'fout', 1), { ...d, gemaaktDoor: 'club@test.nl', gemaaktOp: vandaag, gepubliceerdOp: '' })
      await assertFails(b.commit(), String(x))
    }
  })

  test('typefout: alleen teksten, evenveel punten, dezelfde versie', async () => {
    const { id } = await bewaar(club, { publiceren: true }, 'club')
    const was = await versie(id, 1)
    await herstelTypefout(club, CLUB, id, was, V({ titel: 'Teammanager jeugd', commissieId: 'c2' }))
    const nu = await versie(id, 1)
    assert.deepEqual(nu, { ...was, titel: 'Teammanager jeugd' })
    assert.equal((await lees('vacatures', id)).titel, 'Teammanager jeugd')
    assert.equal((await fout(herstelTypefout(club, CLUB, id, was, V()))).code, 'intussen-gewijzigd')
    await assertFails(herstelTypefout(club, CLUB, id, nu, V({ doen: ['Eén punt'] })))
    // Document en versie blijven altijd gelijk
    await assertFails(updateDoc(vac(baas, id), { titel: 'Los' }))
    await assertFails(updateDoc(ver(baas, id, 1), { titel: 'Los' }))
    for (const d of [{ gemaaktDoor: 'x@test.nl' }, { gepubliceerdOp: '2020-01-01' }, { status: 'concept', gepubliceerdOp: '' }, { status: 'vervallen' }]) await assertFails(updateDoc(ver(baas, id, 1), d), JSON.stringify(d))
  })

  test('voorJou als lijst (29-12-2026): blijft bruikbaar en wordt bij opslaan één tekst', async () => {
    const zet = (id, status) => admin(async a => {
      const oud = { ...V({ voorJou: ['Je regelt graag', 'Je bent sociaal'] }), nummer: 1 }
      await setDoc(vac(a, id), { ...oud, status: status === 'concept' ? 'concept' : 'open' })
      await setDoc(ver(a, id, 1), { ...oud, status, gemaaktDoor: 'club@test.nl', gemaaktOp: vandaag, gepubliceerdOp: status === 'concept' ? '' : vandaag })
    })
    const van = async id => (await laadVacatures(club, CLUB)).find(v => v.id === id)
    for (const id of ['a', 'b']) await zet(id, 'gepubliceerd')
    await zet('c', 'concept')
    assert.equal((await laadOpenVacatures(lezer, CLUB))[0].voorJou, 'Je regelt graag. Je bent sociaal')
    await zetOpen(club, CLUB, 'a', false); await zetOpen(club, CLUB, 'a', true, vandaag)
    const was = (await van('a')).versies[0]
    await herstelTypefout(club, CLUB, 'a', was, { ...was, tijd: '3 uur' })
    assert.equal((await versie('a', 1)).voorJou, 'Je regelt graag. Je bent sociaal')
    await bewaar(club, { id: 'b', vanaf: 1, publiceren: true }, 'club')
    assert.equal((await versie('b', 1)).status, 'vervallen')
    const c = (await van('c')).versies[0]
    await bewaar(club, { id: 'c', concept: c, velden: c, publiceren: true }, 'club')
    assert.equal((await lees('vacatures', 'c')).voorJou, 'Je regelt graag. Je bent sociaal')
  })

  test('bolletjes in het tekstvak: typen, Enter, plakken en wissen', () => {
    const na = (t, gewist = false) => { const plek = t.indexOf('|'); const u = metBollen(t.replace('|', ''), plek, gewist); return u.tekst.slice(0, u.plek) + '|' + u.tekst.slice(u.plek) }
    for (const [in_, uit, gewist] of [
      ['W|', '• W|'], ['• Een\n|', '• Een\n• |'], ['• Een\n|twee', '• Een\n• |twee'], ['- Een\r\n* Twee|', '• Een\n• Twee|'], ['• Half-uur - pauze|', '• Half-uur - pauze|'],
      ['• |', '|', true], ['•|', '|', true], ['• Een\n•|', '• Een|', true], ['• Een\n•|twee', '• Een|twee', true], ['• Een|• Twee', '• Een| Twee', true], ['|', '|', true],
    ]) assert.equal(na(in_, gewist), uit, JSON.stringify(in_))
    assert.deepEqual(puntenVan('• Een\n• \n•'), ['Een'])
  })

  test('verwijderen: alleen een concept; nooit gepubliceerd is helemaal weg', async () => {
    const { id } = await bewaar(club, {}, 'club')
    await assertFails(deleteDoc(ver(club, id, 1)))
    await assertFails(deleteDoc(vac(club, id)))
    await verwijderConcept(club, CLUB, id, 1)
    assert.equal(await lees('vacatures', id), null)
    const v = (await bewaar(club, { publiceren: true }, 'club')).id
    await bewaar(club, { id: v, vanaf: 1 }, 'club')
    await verwijderConcept(club, CLUB, v, 2)
    assert.equal((await lees('vacatures', v)).nummer, 1)
    assert.equal((await fout(verwijderConcept(club, CLUB, v, 1))).code, 'intussen-gewijzigd')
    await assertFails(deleteDoc(ver(baas, v, 1)))
    await assertFails(deleteDoc(vac(baas, v)))
    const b = writeBatch(baas); b.delete(ver(baas, v, 1)); b.delete(vac(baas, v))
    await assertFails(b.commit())
  })

  test('ongeldige gegevens en een andere maker worden geweigerd', async () => {
    const rauw = (fs, inhoud, extra = {}, v = {}) => {
      const b = writeBatch(fs)
      b.set(vac(fs, 'r'), { ...inhoud, nummer: 1, status: 'concept', ...v })
      b.set(ver(fs, 'r', 1), { ...inhoud, nummer: 1, status: 'concept', gemaaktDoor: 'club@test.nl', gemaaktOp: vandaag, gepubliceerdOp: '', ...extra })
      return b.commit()
    }
    for (const x of [{ titel: '' }, { titel: 'x'.repeat(81) }, { titel: ' x' }, { domeinId: 'weg' }, { commissieId: '' }, { commissieId: 'weg' }, { beschrijving: '' }, { beschrijving: 'x'.repeat(501) },
      { doen: 'tekst' }, { doen: [1] }, { doen: [''] }, { doen: ['a\nb'] }, { doen: ['x'.repeat(121)] }, { doen: Array(9).fill('x') }, { voorJou: [' x'] }, { voorJou: ' x' }, { voorJou: 'x'.repeat(301) }, { voorJou: 1 }, { tijd: 'x'.repeat(301) }, { naam: 'extra' }]) {
      await assertFails(rauw(club, V(x)), JSON.stringify(x))
    }
    await assertFails(rauw(club, V(), { gemaaktDoor: 'iemand@test.nl' }))
    await assertFails(rauw(club, V(), { gemaaktOp: '' }))
    await assertFails(rauw(club, V(), {}, { status: 'open' }))
    const af = { status: 'gepubliceerd', gepubliceerdOp: vandaag }
    for (const x of [{ doen: [] }, { voorJou: '' }, { tijd: '' }]) await assertFails(rauw(club, V(x), af, { status: 'open' }), JSON.stringify(x))
    await assertFails(setDoc(vac(club, 'los'), { ...V(), nummer: 1, status: 'concept' }))
    await assertSucceeds(rauw(club, V()))
  })

  test('tellen, velden, fouten en ordenen op domein', async () => {
    const { id } = await bewaar(baas, { publiceren: true })
    await bewaar(baas, { id, vanaf: 1, velden: V({ domeinId: 'leden', commissieId: 'c2' }) })
    assert.deepEqual(await Promise.all([['domeinId', 'vrijw'], ['domeinId', 'leden'], ['domeinId', 'fin'], ['commissieId', 'c2']].map(a => telVacaturesVan(baas, CLUB, ...a))), [1, 1, 0, 1])
    assert.deepEqual(puntenVan('- Een\n\n • Twee  punten\r\nDrie-vier'), ['Een', 'Twee punten', 'Drie-vier'])
    const commissies = [{ id: 'c1', email: 'c1@test.nl' }, { id: 'c2', email: '' }]
    assert.deepEqual(vacatureFouten(vacatureVelden(V()), { compleet: true, commissies }), {})
    assert.deepEqual(Object.keys(vacatureFouten(vacatureVelden({}))), ['titel', 'domeinId', 'commissieId', 'beschrijving'])
    assert.deepEqual(Object.keys(vacatureFouten(vacatureVelden(V({ commissieId: 'c2', doen: '', tijd: '' })), { compleet: true, commissies })), ['commissieId', 'doen', 'tijd'])
    assert.ok(vacatureFouten(V({ doen: ['a'] }), { was: V() }).doen)
    const l = [['b', 'leden'], ['a', 'vrijw'], ['c', 'weg'], ['d', 'vrijw']].map(([x, domeinId]) => ({ id: x, titel: x, domeinId }))
    assert.deepEqual(vacaturesPerDomein(l, [{ id: 'vrijw' }, { id: 'fin' }, { id: 'leden' }]).map(g => [g.domein?.id, g.items.map(v => v.id)]), [['vrijw', ['a', 'd']], ['leden', ['b']], [undefined, ['c']]])
    const t = toegangVan({ rol: 'coordinator', onderdelen: ['vacatures', 'activiteiten'], commissies: ['c1'] })
    assert.deepEqual(['c1', 'c2', ''].map(c => magVacatureVan(t, c)), [true, false, false])
    assert.equal(toegangTekst(t, [{ id: 'c1', naam: 'Jeugd' }]), 'Coördinator: Activiteiten en Vacatures van Jeugd')
  })
})
