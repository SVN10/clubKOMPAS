// Schermen van Vacatures (CK-273): de module Vrijwilligers met het tabblad Vacatures, en het beheer daarvan.
// main.js geeft de gedeelde bouwstenen mee (app), zodat dit bestand main.js niet hoeft te importeren.
// Alles staat per domein, in de volgorde van het Verenigingsmodel (CK-275; Paul, 29-12-2026).

import {
  MAX_TITEL, MAX_BESCHRIJVING, MAX_PUNTEN, MAX_PUNT, MAX_VOOR_JOU, MAX_TIJD, VERSIE_LABEL, VRAGEN, BETAALD_LABEL, BETAALD_TEKST, metBollen, vacatureVelden, vacatureFouten,
  conceptVan, gepubliceerdeVan, vervallenVan, vacaturesPerDomein, laadOpenVacatures, laadVacatures,
  bewaarVacature, herstelTypefout, zetOpen, zetWebsite, verwijderConcept,
} from './vacatures.js'
import { vacaturePdf, downloadBestand } from './vacature-pdf.js'
import { leesVenster } from './venster.js'
import { deelVenster } from './vacature-delen.js'
import { werkWebsiteBij, openbaarAdres } from './website.js'

const REGELS_PUNTEN = `Wat ga je doen: met Enter begin je een nieuw punt, het bolletje komt er vanzelf voor. Hoogstens ${MAX_PUNTEN} punten van ${MAX_PUNT} tekens.`
const UITLEG = ['Een concept zien leden niet. Na Publiceren staat de vacature bij Vrijwilligers en in de Bibliotheek.',
  REGELS_PUNTEN,
  'Betaalde functie: de vaste tekst komt dan vanzelf in de vacature. Aan- of uitzetten kan na het publiceren alleen in een nieuwe versie.',
  'Bij het publiceren kies je of de vacature ook op de clubwebsite komt. Dat kun je later wijzigen met de wereldbol.',
  'Gebruik geen namen van personen. Als contact staat vanzelf het algemene e-mailadres van de commissie erbij.',
  'Bij een versie staat wie hem maakte: je naam uit Mijn account, of anders je e-mailadres. Alleen wie vacatures beheert, ziet dat.',
  'Is de vacature al gepubliceerd, dan zien leden de oude versie tot je de nieuwe publiceert. Dat geldt ook voor het domein en de commissie.']
const UITLEG_TYPEFOUT = ['Deze versie is gepubliceerd. Herstel hier alleen een typefout; leden zien dat meteen. Verandert de inhoud, kies dan het potlood (Wijzigen).']
const FOUT = {
  'concept-bestaat': 'Iemand anders is intussen al een nieuwe versie begonnen. Sluit dit venster en herlaad de pagina.',
  'intussen-gewijzigd': 'Iemand anders heeft deze vacature intussen gewijzigd. Kopieer je eigen tekst, herlaad de pagina en probeer het opnieuw.',
}

export function vacatureSchermen(app) {
  const { db, esc, menuIcoon, uitlegTekst, alineaHTML, valideerVelden, metOpslaan, bevestig, stilFocus, toonOk, meldingInBeeld } = app

  const lijstHTML = punten => `<ul class="vac-punten">${punten.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`
  const vraag = (k, tekst = VRAGEN[k][1]) => `<span class="vac-vraag">${menuIcoon(VRAGEN[k][0])}${tekst}</span>`
  const deel = (k, inhoud, niveau) => `<h${niveau} class="vac-kop">${vraag(k)}</h${niveau}>${inhoud || '<p class="id-besluit-tekst">Nog niet ingevuld</p>'}`
  // De vaste onderdelen van het sjabloon; niveau = het kopniveau van de vragen
  function inhoudHTML(v, commissie, niveau, metBeschrijving = false) {
    const email = commissie?.email || ''
    return `${metBeschrijving ? `<p>${esc(v.beschrijving)}</p>` : ''}${
      deel('doen', v.doen.length ? lijstHTML(v.doen) : '', niveau)}${
      deel('voorJou', v.voorJou ? `<p>${esc(v.voorJou)}</p>` : '', niveau)}${
      deel('tijd', v.tijd ? `<p>${esc(v.tijd)}</p>` : '', niveau)}${
      v.betaald ? deel('betaald', `<p>${esc(BETAALD_TEKST)}</p>`, niveau) : ''}${
      deel('contact', email ? `<p>Mail naar <a class="tussen-link" href="mailto:${esc(encodeURIComponent(email).replace('%40', '@'))}?subject=${encodeURIComponent(`Vacature ${v.titel}`)}">${esc(email)}</a></p>` : '<p class="id-besluit-tekst">De commissie heeft nog geen e-mailadres</p>', niveau)}`
  }
  const sindsTekst = v => (v.openSinds ? `Open sinds ${app.datumVoluit(v.openSinds)}` : '')
  const groepHTML = (domein, inhoud) => `
          <div class="vermogen-groep vac-groep">
            ${app.domeinKopHTML(domein)}
            <div>${inhoud}
            </div>
          </div>`
  const shell = (doel, knop, kruimels, inhoud) => app.appShellHTML({ actief: 'vacatures', kruimels: [['Home', 'home'], ['Vrijwilligers', 'vacatures'], ...kruimels], inhoud: `
${app.enkelTabKop('Vrijwilligers', 'Vrijwilligers', doel, 'Vacatures', knop)}${inhoud}` })

  // ── Vacatures: voor elk lid ──
  // open: het id van de vacature die meteen uitgeklapt staat (vanuit een gedeelde link)
  async function renderVacatures(gebruiker, { open = '' } = {}) {
    document.querySelector('#app').innerHTML = shell('vacatures', app.beherenKnop('vacaturesbeheer', 'Vacatures'), [['Vacatures']], `
        <div class="sectie" role="region" aria-labelledby="vac-kop">
          <div class="sectie-kop"><h2 id="vac-kop">Vacatures</h2></div>
          <div class="sectie-lijf" id="vac-lijst"><p class="lijst-laden">De vacatures worden geladen...</p></div>
        </div>`)
    app.bindAppShell(gebruiker)
    const lijstEl = document.getElementById('vac-lijst')
    const clubId = app.clubId()

    async function laad() {
      let lijst, domeinen, commissies
      try {
        ;[lijst, domeinen, commissies] = await Promise.all([laadOpenVacatures(db, clubId), app.laadDomeinen(), app.laadCommissies()])
      } catch (e) {
        console.error('Vacatures laden mislukt:', e?.code)
        if (lijstEl.isConnected) lijstEl.innerHTML = app.laadfoutHTML('De vacatures konden niet worden geladen.', 'vac-herlaad', e, 'de vacatures')
        return false
      }
      if (!lijstEl.isConnected) return false
      const weg = open && !lijst.some(v => v.id === open) ? '<div class="melding melding-info vac-weg" role="status">Deze vacature staat niet meer open.</div>' : ''
      lijstEl.innerHTML = weg + (lijst.length ? `<div class="bib-groepen">${vacaturesPerDomein(lijst, domeinen).map(({ domein, items }) => groepHTML(domein, items.map(v => {
        const c = commissies.find(x => x.id === v.commissieId)
        return `
              <section class="waarde-blok" aria-labelledby="vac-${esc(v.id)}">
                <details class="ambitie-klap" data-vacature="${esc(v.id)}"${v.id === open ? ' open' : ''}>
                  <summary>${menuIcoon('chevron')}<span class="waarde-tekst"><h4 id="vac-${esc(v.id)}">${esc(v.titel)}</h4><span class="id-besluit-tekst">${esc([c?.naam, v.betaald && BETAALD_LABEL, sindsTekst(v)].filter(Boolean).join('. '))}</span><span class="missie-nu">${esc(v.beschrijving)}</span></span></summary>
                  <div class="ambitie-klap-lijf vac-inhoud">${inhoudHTML(v, c, 5)}</div>
                </details>
              </section>`
      }).join(''))).join('')}</div>` : app.leegBlok('Er zijn nu geen open vacatures.', { ander: '', doel: 'vacaturesbeheer', link: 'Vacature toevoegen' }))
      return true
    }
    app.bindHerlaad(lijstEl, 'vac-herlaad', laad, () => document.getElementById('inhoud'))
    await laad()
  }

  // Vanuit een gedeelde link naar één vacature: uitgeklapt, in beeld en met de focus erop
  async function naarVacature(id, gebruiker, wijze = 'push') {
    await app.navigeer('vacatures', gebruiker, { open: id }, wijze)
    const kop = document.querySelector(`#vac-lijst details[data-vacature="${CSS.escape(id)}"] > summary`)
    kop?.focus({ preventScroll: true })
    kop?.scrollIntoView({ block: 'start' })
  }

  // Pdf en delen (CK-276): v is een open vacature, domeinen de lijst van de club
  async function maakPdf(v, domeinen) {
    const commissies = await app.laadCommissies()
    const { naam, logo } = app.club()
    return vacaturePdf(v, { domein: domeinen.find(d => d.id === v.domeinId), commissie: commissies.find(c => c.id === v.commissieId), clubnaam: naam, logo,
      icoon: menuIcoon, sinds: v.openSinds ? app.datumVoluit(v.openSinds) : '', gemaakt: app.datumVoluit(app.vandaagTekst()) })
  }
  const downloadVacature = async (v, domeinen) => downloadBestand(await maakPdf(v, domeinen))
  const deelVacature = (v, domeinen) => deelVenster(v.titel, v.website ? openbaarAdres(v.id) : `${location.origin}${location.pathname}#/vacatures/${encodeURIComponent(v.id)}`, () => maakPdf(v, domeinen), !!v.website)

  // Lezen in de Bibliotheek zelf (CK-278)
  async function leesVacature(v, domeinen) {
    const c = (await app.laadCommissies()).find(x => x.id === v.commissieId)
    leesVenster(v.titel, `<div class="vac-inhoud"><p class="id-besluit-tekst">${esc([domeinen.find(d => d.id === v.domeinId)?.naam, c?.naam, v.betaald && BETAALD_LABEL, sindsTekst(v)].filter(Boolean).join('. '))}</p>${inhoudHTML(v, c, 3, true)}</div>`)
  }

  // ── Vacatures beheren ──
  async function renderVacaturesBeheer(gebruiker) {
    if (app.geenBeheer(gebruiker, 'vacatures')) return
    document.querySelector('#app').innerHTML = shell('vacaturesbeheer', app.terugKnop('vacatures', 'Vacatures'), [['Vacatures', 'vacatures'], ['Beheren']], `
        ${app.meldingenHTML('vac-ok', 'vac-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="vac-kop">
          <div class="sectie-kop"><h2 id="vac-kop">Vacatures beheren</h2></div>
          <div class="sectie-lijf">
            <div id="vac-lijst"><p class="lijst-laden">De vacatures worden geladen...</p></div>
            ${app.toevoegRegelHTML('vac-plus', 'Vacature toevoegen')}
            <button class="btn" type="button" id="vac-website">Website bijwerken</button>
          </div>
        </div>`)
    app.bindAppShell(gebruiker)
    app.bindMeldblokken()

    const clubId = app.clubId()
    const el = id => document.getElementById(id)
    const lijstEl = el('vac-lijst')
    const venster = app.maakVenster(lijstEl.closest('.sectie').parentElement)
    const ok = el('vac-ok')
    const fout = el('vac-fout')
    const plus = () => el('vac-plus')
    const mag = v => app.magVacatureVan(v.commissieId)
    let lijst = []
    let domeinen = []
    let commissies = []
    let rollen = []
    const uitgeklapt = new Set()

    const knopVan = (actie, id) => lijstEl.querySelector(`[data-actie="${actie}"]:not(:disabled)[data-id="${CSS.escape(id)}"]`)
    const eersteKnop = id => ['bewerk', 'wijzigen', 'heropenen'].map(a => knopVan(a, id)).find(Boolean) || plus()
    const commissieVan = id => commissies.find(c => c.id === id)
    const foutenVan = (v, opties = {}) => vacatureFouten(v, { domeinIds: new Set(domeinen.map(d => d.id)), commissies, ...opties })
    const datum = app.datumVoluit

    // ── Lijst ──
    const actieKnop = (actie, soort, v, reden = '') => app.actieKnopHTML(actie, v.id, soort, v.titel, '', mag(v) ? reden : 'Hoort bij een commissie die je niet beheert')
    function versieHTML(v, x) {
      const sleutel = `${v.id}/${x.nummer}`
      const anders = [x.titel !== v.titel ? x.titel : '', x.domeinId !== v.domeinId ? domeinen.find(d => d.id === x.domeinId)?.naam : '', x.commissieId !== v.commissieId ? commissieVan(x.commissieId)?.naam : ''].filter(Boolean).join(', ')
      let knoppen = ''
      if (x.status === 'concept') {
        const mist = Object.values(foutenVan(x, { compleet: true }))
        knoppen = actieKnop('bewerk', 'schrijven', v) + actieKnop('publiceren', 'publiceren', v, mist.length ? 'Nog niet compleet. Open het concept en kies Publiceren om te zien wat er mist' : '')
          + actieKnop('verwijder', v.status === 'concept' ? 'verwijder' : 'versieweg', v)
      } else if (x.status === 'gepubliceerd') {
        knoppen = actieKnop('typefout', 'typefout', v) + actieKnop('wijzigen', 'wijzigen', v, conceptVan(v) ? 'Er is al een concept van een nieuwe versie' : '')
          + (v.status === 'open' ? (v.website ? actieKnop('websiteweg', 'websiteweg', v) : actieKnop('website', 'website', v)) + actieKnop('sluiten', 'sluiten', v) : actieKnop('heropenen', 'heropenen', v))
      }
      return `
                <li class="ambitie-versie${x.status === 'concept' ? ' nieuw' : ''}"><div class="ambitie-rij">
                  <details class="vac-versie" data-versie="${esc(sleutel)}"${uitgeklapt.has(sleutel) ? ' open' : ''}>
                    <summary>${menuIcoon('chevron')}<span>Versie ${x.nummer}: ${VERSIE_LABEL[x.status].toLowerCase()}${x.gepubliceerdOp ? ` op ${esc(datum(x.gepubliceerdOp))}` : ''}. Gemaakt op ${esc(datum(x.gemaaktOp))} door ${esc(x.gemaaktDoor)}${anders ? `. ${x.status === 'concept' ? 'Wordt' : 'Was'}: ${esc(anders)}` : ''}</span></summary>
                    <div class="vac-inhoud">${inhoudHTML(x, commissieVan(x.commissieId), 5, true)}</div>
                  </details>${knoppen ? `<div class="cel-acties id-acties">${knoppen}</div>` : ''}</div></li>`
    }
    function vacatureHTML(v) {
      const oud = vervallenVan(v)
      const stand = { concept: 'Nog niet gepubliceerd', open: `${sindsTekst(v) || 'Open'}. ${v.website ? 'Op de clubwebsite' : 'Alleen voor leden'}`, gesloten: 'Gesloten' }[v.status]
      return `
              <section class="waarde-blok" aria-labelledby="vac-${esc(v.id)}">
                <div class="waarde-kop"><h4 id="vac-${esc(v.id)}">${esc(v.titel)}</h4><p class="id-besluit-tekst">${esc([commissieVan(v.commissieId)?.naam, v.betaald && BETAALD_LABEL, stand].filter(Boolean).join('. '))}</p></div>
                <ul class="waarde-versies">${[gepubliceerdeVan(v), conceptVan(v)].filter(Boolean).map(x => versieHTML(v, x)).join('')}
                </ul>${oud.length ? `
                <details class="waarde-eerder" data-versie="${esc(v.id)}"${uitgeklapt.has(v.id) ? ' open' : ''}>
                  <summary>${menuIcoon('chevron')}${oud.length === 1 ? '1 eerdere versie' : `${oud.length} eerdere versies`}<span class="sr-only"> van ${esc(v.titel)}</span></summary>
                  <ul class="waarde-versies">${oud.map(x => versieHTML(v, x)).join('')}
                  </ul>
                </details>` : ''}
              </section>`
    }
    async function laadEnRender() {
      try {
        ;[lijst, domeinen, commissies, rollen] = await Promise.all([laadVacatures(db, clubId), app.laadDomeinen(), app.laadCommissies(), app.laadRollen().catch(() => [])])
      } catch (e) {
        console.error('Vacatures laden mislukt:', e?.code)
        if (lijstEl.isConnected) {
          venster.sluit()
          lijstEl.innerHTML = app.laadfoutHTML('De vacatures konden niet worden geladen.', 'vac-herlaad', e, 'de vacatures')
        }
        return false
      }
      if (!lijstEl.isConnected) return false
      lijstEl.innerHTML = lijst.length ? `<div class="bib-groepen">${vacaturesPerDomein(lijst, domeinen).map(g => groepHTML(g.domein, g.items.map(vacatureHTML).join(''))).join('')}</div>`
        : '<div class="leeg-blok"><p>Er zijn nog geen vacatures.</p></div>'
      return true
    }

    // ── Venster ──
    const veld = (id, label, invoer, breed = true) => `
              <div class="form-groep${breed ? ' form-breed' : ''}">
                <label class="form-label" for="${id}">${label}</label>
                ${invoer}
                <span class="form-fout" id="${id}-fout"></span>
              </div>`
    const opties = (rijen, gekozen) => rijen.map(x => `<option value="${esc(x.id)}"${x.id === gekozen ? ' selected' : ''}>${esc(x.naam)}</option>`).join('')
    const contactTekst = id => (id ? commissieVan(id)?.email || 'Deze commissie heeft nog geen e-mailadres' : 'Kies eerst een commissie')

    const VELDEN = [['titel'], ['domein', 'domeinId'], ['commissie', 'commissieId'], ['beschrijving'], ['doen'], ['voorJou'], ['tijd']]
    // Wat er in het venster staat; een veld dat er niet is (typefout), komt uit basis
    const lees = basis => vacatureVelden({ ...Object.fromEntries(VELDEN.map(([id, k = id]) => [k, el(`vac-${id}`)?.value ?? basis[k]])), betaald: el('vac-betaald')?.checked ?? basis.betaald })
    const toonFouten = f => valideerVelden(VELDEN.filter(([id]) => el(`vac-${id}`)).map(([id, k = id]) => [`vac-${id}`, `vac-${id}-fout`, f[k] || '']))

    function veldenHTML(w, typefout) {
      // Een coördinator voor bepaalde commissies kiest alleen uit de eigen
      const keuze = commissies.filter(c => app.magVacatureVan(c.id))
      return `${veld('vac-titel', 'Naam van de rol', `<input class="form-input" id="vac-titel" type="text" value="${esc(w.titel)}" maxlength="${MAX_TITEL}" autocomplete="off" list="vac-rollen" placeholder="Bijv. Teammanager jeugd" aria-describedby="vac-titel-fout"><datalist id="vac-rollen">${rollen.map(r => `<option value="${esc(r.naam)}"></option>`).join('')}</datalist>`)}${typefout ? '' : `${
        veld('vac-domein', 'Domein', `<select class="form-input" id="vac-domein" aria-describedby="vac-domein-fout">${app.domeinOptiesHTML(domeinen, w.domeinId)}</select>`, false)}${
        veld('vac-commissie', 'Commissie', `<select class="form-input" id="vac-commissie" aria-describedby="vac-commissie-fout"><option value="">Kies een commissie</option>${opties(keuze, w.commissieId)}</select>`, false)}`}${
        alineaHTML('vac-beschrijving', 'Beschrijving van de rol', w.beschrijving, MAX_BESCHRIJVING, 3, 'Bijv. Jij bent het vaste aanspreekpunt voor een jeugdteam.')}${
        veld('vac-doen', vraag('doen'), `<textarea class="form-input id-tekst-veld" id="vac-doen" data-punten rows="4" placeholder="• Bijv. Wedstrijden en rijschema regelen" aria-describedby="vac-doen-fout">${esc(metBollen(w.doen.join('\n')).tekst)}</textarea>`)}${
        alineaHTML('vac-voorJou', vraag('voorJou'), w.voorJou, MAX_VOOR_JOU, 2, 'Bijv. Je vindt organiseren leuk en houdt graag overzicht.')}${
        alineaHTML('vac-tijd', vraag('tijd'), w.tijd, MAX_TIJD, 2, 'Bijv. Ongeveer 2 uur per week, in het seizoen vooral op zaterdag.')}${typefout ? '' : `
              <div class="form-groep form-breed">
                <span class="form-label">${vraag('betaald', 'Vergoeding')}</span>
                <div class="vink-veld">
                  <label class="soort-optie"><input type="checkbox" id="vac-betaald"${w.betaald ? ' checked' : ''} aria-describedby="vac-betaald-tekst"> Dit is een betaalde functie</label>
                </div>
                <p class="id-besluit-tekst" id="vac-betaald-tekst"${w.betaald ? '' : ' hidden'}>In de vacature staat dan: ${esc(BETAALD_TEKST)}</p>
              </div>
              <div class="form-groep form-breed">
                <label class="form-label" for="vac-contact">${vraag('contact', 'Contact')}</label>
                <input class="form-input veld-vast" id="vac-contact" type="text" readonly value="${esc(contactTekst(w.commissieId))}">
              </div>`}`
    }

    // ── Clubwebsite (CK-274) ──
    const WEBSITE_UITLEG = 'Iedereen kan de vacature dan lezen, ook zonder account. Gebruik geen namen van personen.'
    const vraagMetWebsite = (tekst, titel, aan) => bevestig(tekst, { titel, ja: titel, vinkje: { label: 'Ook op de clubwebsite', uitleg: WEBSITE_UITLEG, aan } })
    // Na een geslaagde actie, zonder erop te wachten; de vacature zelf is dan al opgeslagen
    async function seinWebsite() {
      const tekst = await werkWebsiteBij()
      if (tekst && fout.isConnected) { fout.textContent = tekst; meldingInBeeld(fout) }
    }
    const volgt = ' Op de clubwebsite zie je het binnen enkele minuten.'

    // Een actie vanuit het venster; melding(uitkomst) is de tekst als het is gelukt
    async function voerUit(knop, actie, terug, melding, bestaat, website = false) {
      const formFout = el('tekst-vfout')
      const wegMelding = document.createElement('div')
      let code = ''
      let uit = null
      const uitkomst = await metOpslaan(knop, async () => {
        try { uit = await actie() } catch (e) { code = e?.code || ''; throw e }
      }, { fout: formFout, weg: bestaat ? wegMelding : formFout })
      if (!lijstEl.isConnected) return
      if (uitkomst === 'fout' || (uitkomst === 'weg' && !bestaat)) {
        if (Object.hasOwn(FOUT, code)) formFout.textContent = FOUT[code]
        return
      }
      venster.sluit()
      await laadEnRender()
      stilFocus(uitkomst === 'weg' ? plus() : terug(uit))
      if (uitkomst === 'weg') return app.zetNaVenster(fout, wegMelding)
      toonOk(ok, melding)
      meldingInBeeld(ok)
      if (website) seinWebsite()
    }
    const PUBLICEER_VRAAG = v => `${v.titel} publiceren? Alle leden zien de vacature dan, ook in de Bibliotheek.`

    // v leeg: nieuwe vacature. Heeft v een concept, dan schrijf je daaraan verder; anders wordt het een nieuwe versie.
    function schrijf(v = null) {
      const concept = v && conceptVan(v)
      const basis = concept || (v && gepubliceerdeVan(v)) || vacatureVelden()
      const nummer = concept?.nummer || (v ? v.nummer + 1 : 1)
      async function bewaar(knop, publiceren) {
        const w = lees(basis)
        if (!toonFouten(foutenVan(w, { compleet: publiceren }))) return
        const keuze = publiceren && await vraagMetWebsite(PUBLICEER_VRAAG(w), 'Publiceren', !!v?.website)
        if (publiceren && !keuze) return
        const website = keuze ? keuze.vinkje : undefined
        await voerUit(knop, async () => bewaarVacature(db, clubId, { id: v?.id || null, concept, vanaf: v?.nummer || 0, velden: w, publiceren, website, door: await app.maker(), vandaag: app.vandaagTekst() }),
          uit => eersteKnop(uit.id), publiceren ? `${w.titel} gepubliceerd.${website ? volgt : ''}` : `Concept van ${w.titel} opgeslagen.`, !!v, publiceren && (website || v?.website))
      }
      app.openTekstVenster(venster, {
        titel: v ? `${v.titel}, versie ${nummer}` : 'Vacature toevoegen', knop: 'Concept opslaan', uitleg: uitlegTekst(...UITLEG), alleenBijWijziging: !!v,
        inhoud: veldenHTML(basis, false), terug: () => (v ? knopVan(concept ? 'bewerk' : 'wijzigen', v.id) : null) || plus(), opslaan: k => bewaar(k, false),
      })
      const knop = document.createElement('button')
      knop.type = 'button'
      knop.className = 'btn id-extra vac-publiceer'
      knop.textContent = 'Publiceren'
      knop.addEventListener('click', () => { if (knop.getAttribute('aria-disabled') !== 'true') bewaar(knop, true) })
      venster.opslaanKnop.before(knop)
      el('vac-commissie').addEventListener('change', e => { el('vac-contact').value = contactTekst(e.target.value) })
      el('vac-betaald').addEventListener('change', e => { el('vac-betaald-tekst').hidden = !e.target.checked })
    }

    function typefout(v) {
      const was = gepubliceerdeVan(v)
      app.openTekstVenster(venster, {
        titel: 'Typefout herstellen', knop: 'Opslaan', uitleg: uitlegTekst(...UITLEG_TYPEFOUT), alleenBijWijziging: true,
        inhoud: veldenHTML(was, true), terug: () => knopVan('typefout', v.id) || plus(),
        opslaan: k => {
          const w = lees(was)
          // Alleen de tekstvelden staan in dit venster; een fout bij domein of commissie hoort hier niet
          const { domeinId, commissieId, ...f } = vacatureFouten(w, { compleet: true, was })
          if (toonFouten(f)) return voerUit(k, () => herstelTypefout(db, clubId, v.id, was, w), () => knopVan('typefout', v.id) || plus(), `${w.titel} opgeslagen.`, true, v.website)
        },
      })
    }

    // ── Acties in de lijst ──
    // website: de openbare pagina's moeten mee
    async function lijstActie(knop, actie, tekst, terug, website = false) {
      let gelukt = false
      await app.verwijderUitLijst(knop, async () => { await actie(); gelukt = true }, { lijstEl, ok, fout, tekst, laad: laadEnRender, terug, foutTeksten: {
      'intussen-gewijzigd': 'Iemand anders heeft deze vacature intussen gewijzigd. De lijst is bijgewerkt; kijk of je actie nog nodig is.' } })
      if (gelukt && website) seinWebsite()
    }
    const acties = {
      bewerk: schrijf, wijzigen: schrijf, typefout,
      async publiceren(v, knop) {
        const x = conceptVan(v)
        const keuze = await vraagMetWebsite(PUBLICEER_VRAAG(x), 'Publiceren', !!v.website)
        if (!keuze) return
        await lijstActie(knop, () => bewaarVacature(db, clubId, { id: v.id, concept: x, velden: x, publiceren: true, website: keuze.vinkje, vandaag: app.vandaagTekst() }), `${x.titel} gepubliceerd.${keuze.vinkje ? volgt : ''}`, () => eersteKnop(v.id), keuze.vinkje || v.website)
      },
      async sluiten(v, knop) {
        if (!(await bevestig(`${v.titel} sluiten? Leden zien de vacature dan niet meer${v.website ? ', en ze gaat van de clubwebsite' : ''}. Alles blijft bewaard en je kunt haar later opnieuw openen.`, { titel: 'Vacature sluiten', ja: 'Vacature sluiten' }))) return
        await lijstActie(knop, () => zetOpen(db, clubId, v.id, false), `${v.titel} gesloten.`, () => knopVan('heropenen', v.id) || plus(), v.website)
      },
      async heropenen(v, knop) {
        const keuze = await vraagMetWebsite(`${v.titel} opnieuw openen? Leden zien dan weer versie ${v.nummer}.`, 'Opnieuw openen', false)
        if (!keuze) return
        await lijstActie(knop, () => zetOpen(db, clubId, v.id, true, app.vandaagTekst(), keuze.vinkje), `${v.titel} staat weer open.${keuze.vinkje ? volgt : ''}`, () => knopVan('sluiten', v.id) || plus(), keuze.vinkje)
      },
      async website(v, knop) {
        if (!(await bevestig(`${v.titel} op de clubwebsite zetten? ${WEBSITE_UITLEG}`, { titel: 'Op de clubwebsite zetten', ja: 'Op de clubwebsite' }))) return
        await lijstActie(knop, () => zetWebsite(db, clubId, v.id, true), `${v.titel} komt op de clubwebsite.${volgt}`, () => knopVan('websiteweg', v.id) || plus(), true)
      },
      async websiteweg(v, knop) {
        await lijstActie(knop, () => zetWebsite(db, clubId, v.id, false), `${v.titel} gaat van de clubwebsite.${volgt}`, () => knopVan('website', v.id) || plus(), true)
      },
      async verwijder(v, knop) {
        const x = conceptVan(v)
        const heel = v.status === 'concept'
        if (!(await app.bevestigVerwijderen(heel ? 'Vacature' : `Concept van versie ${x.nummer} van`, x.titel, heel ? '' : 'De gepubliceerde versie blijft staan.'))) return
        await lijstActie(knop, () => verwijderConcept(db, clubId, v.id, x.nummer), heel ? `Vacature ${x.titel} verwijderd.` : `Concept van ${x.titel} verwijderd.`, () => (heel ? plus() : eersteKnop(v.id)))
      },
    }
    app.bindAlinea(venster)
    // Wat ga je doen?: elke regel krijgt vanzelf een bolletje
    venster.el.addEventListener('input', e => {
      const t = e.target
      if (!('punten' in t.dataset) || e.isComposing) return
      const { tekst, plek } = metBollen(t.value, t.selectionStart, !!e.inputType?.startsWith('delete'))
      if (tekst === t.value) return
      t.value = tekst
      t.setSelectionRange(plek, plek)
    })
    plus().addEventListener('click', () => schrijf())
    el('vac-website').addEventListener('click', async e => {
      const knop = e.currentTarget
      if (knop.getAttribute('aria-disabled') === 'true') return
      knop.setAttribute('aria-disabled', 'true')
      knop.textContent = 'Bezig...'
      ok.textContent = fout.textContent = ''
      const tekst = await werkWebsiteBij({ zelf: true })
      if (!knop.isConnected) return
      knop.removeAttribute('aria-disabled')
      knop.textContent = 'Website bijwerken'
      if (tekst) fout.textContent = tekst
      else toonOk(ok, 'De clubwebsite is bijgewerkt. Je ziet het binnen enkele minuten.')
      meldingInBeeld(tekst ? fout : ok)
    })
    lijstEl.addEventListener('click', e => {
      const knop = e.target.closest('[data-actie]')
      if (!knop || knop.getAttribute('aria-disabled') === 'true' || lijstEl.getAttribute('aria-busy') === 'true') return
      const v = lijst.find(x => x.id === knop.dataset.id)
      if (v) acties[knop.dataset.actie]?.(v, knop)
    })
    lijstEl.addEventListener('toggle', e => {
      const s = e.target.dataset?.versie
      if (s && e.target.isConnected) uitgeklapt[e.target.open ? 'add' : 'delete'](s)
    }, true)
    app.bindHerlaad(lijstEl, 'vac-herlaad', laadEnRender, plus)
    await laadEnRender()
  }

  return { renderVacatures, renderVacaturesBeheer, naarVacature, downloadVacature, deelVacature, leesVacature }
}
