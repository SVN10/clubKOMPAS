// Venster voor toevoegen en bewerken op de beheerschermen (CK-176).
// Een <dialog> met showModal(): grijze achtergrond, Esc en een focus die in het venster blijft.
// Sluiten (Annuleren, ✕, Esc) slaat niets op, vraagt bij niet-opgeslagen invoer eerst of dat mag (CK-229), en zet de focus terug op de knop die het venster opende.
// Een klik op de achtergrond sluit niet, en tijdens het opslaan kan het venster niet dicht.

let teller = 0

// Focus zetten zonder zichtbare focusring (26-11-2026, Paul): na het sluiten van het venster of na opslaan
// staat de focus weer op de knop, maar zonder oranje rand. Zodra je een toets indrukt of de knop verlaat,
// werkt de gewone focusring weer, zodat je met het toetsenbord blijft zien waar je bent.
export function stilFocus(el) {
  if (!el?.focus) return
  el.classList.add('focus-stil')
  el.focus()
  const weg = () => {
    el.classList.remove('focus-stil')
    el.removeEventListener('blur', weg)
    document.removeEventListener('keydown', weg, true)
  }
  el.addEventListener('blur', weg)
  document.addEventListener('keydown', weg, true)
}

// CK-208: alle meldingen van een venster op één plek (Paul, 13-12-2026). De fout van een veld blijft in de pagina
// staan (verborgen, voor de schermlezer via aria-describedby en voor de bestaande code), maar is zichtbaar
// in de vaste balk onderin het venster, boven de knoppen (CK-289), met de naam van het veld ervoor: "Datum mijlpaal 3: …".
// Het veld zelf krijgt de rode rand. Werkt voor elke tekst in een .form-fout, hoe die er ook in komt.
const schoon = t => t.replace(/\s+/g, ' ').replace(/\s*\(optioneel\)/i, '').trim()
function veldNaam(fout) {
  const veld = document.querySelector(`[aria-describedby~="${CSS.escape(fout.id)}"]`)
    || (fout.id.endsWith('-fout') ? document.getElementById(fout.id.slice(0, -5)) : null)
  let label = ''
  if (veld?.id) label = document.querySelector(`label[for="${CSS.escape(veld.id)}"]`)?.textContent || ''
  if (!label && veld) label = veld.getAttribute('aria-label') || ''
  if (!label) {
    const groep = fout.closest('.form-groep, .uv-veld, .form-rij, [role="radiogroup"]')
    label = groep?.querySelector('.form-label, .uv-label, label')?.textContent || ''
  }
  return schoon(label)
}
function verzamelVeldfouten(lijf, vlak) {
  let vorige = ''
  // De balk met fouten kan net over het veld met de focus vallen, en een andere foutmelding staat onderaan de inhoud
  const inBeeld = el => el?.scrollIntoView({ block: 'nearest' })
  function werkBij() {
    const fouten = [...lijf.querySelectorAll('.form-fout')]
      .filter(f => !f.querySelector('button') && f.textContent.trim())
      .map(f => { const naam = veldNaam(f); const tekst = schoon(f.textContent); return naam ? `${naam}: ${tekst}` : tekst })
    const sleutel = fouten.join('\n')
    if (sleutel === vorige) return
    vorige = sleutel
    if (fouten.length > 1) {
      const ul = document.createElement('ul')
      ul.className = 'venster-veldfouten-lijst'
      for (const f of fouten) { const li = document.createElement('li'); li.textContent = f; ul.append(li) }
      vlak.replaceChildren(ul)
    } else vlak.replaceChildren(...fouten)
    if (fouten.length && lijf.contains(document.activeElement)) inBeeld(document.activeElement)
  }
  // Zelf weggeklikt (CK-245) en daarna weer Opslaan: dezelfde fouten opnieuw tonen
  lijf.closest('dialog').addEventListener('click', e => {
    if (e.target.closest('[data-venster]') && !vlak.hasChildNodes()) vorige = ''
  }, true)
  let gepland = false
  new MutationObserver(lijst => {
    const nieuw = lijst.find(m => m.type === 'childList' && m.target.matches?.('.melding-fout') && m.target.textContent.trim()
      && [...m.addedNodes].some(k => !k.matches?.('.melding-sluit')))
    if (nieuw) inBeeld(nieuw.target)
    if (gepland) return
    gepland = true
    queueMicrotask(() => { gepland = false; werkBij() })
  }).observe(lijf, { subtree: true, childList: true, characterData: true })
}

// Niet-opgeslagen invoer (CK-229): Annuleren, ✕ en Esc vragen eerst of de invoer weg mag. Alleen als de gebruiker zelf iets
// heeft veranderd én de velden daarna echt anders zijn dan bij het openen: terugzetten of alleen kijken geeft geen vraag.
const vensters = new Set()
export const heeftOnopgeslagen = () => [...vensters].some(v => v.gewijzigd())
const VRAAG_WEG = ['Je hebt iets gewijzigd dat nog niet is opgeslagen. Wil je sluiten zonder op te slaan?', { titel: 'Niet opgeslagen', ja: 'Niet opslaan' }]
export const vraagOnopgeslagen = async () => !heeftOnopgeslagen() || await bevestig(...VRAAG_WEG)
// Venster dicht zonder vraag en zonder focus terug: bij een paginawissel, na vraagOnopgeslagen
export const sluitVensters = () => { for (const v of [...vensters]) v.sluit() }
// Verversen of het tabblad sluiten: de browser stelt dan zelf de vraag
window.addEventListener('beforeunload', e => { if (heeftOnopgeslagen()) e.preventDefault() })
// Ook wat geen invoerveld is: de volgorde van de regels (data-sleutel) en een gekozen of weggehaald logo (data-beeld).
// Het zoekveld van een keuzelijst telt niet mee. (CK-244)
const beeldVan = lijf => JSON.stringify([...lijf.querySelectorAll('input:not(.eigen-zoek), select, textarea, [data-sleutel], [data-beeld]')]
  .map(x => (x.dataset.beeld ?? x.dataset.sleutel ?? (x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.type === 'file' ? x.files.length : x.value))))

export function beheerVenster(houder) {
  const id = `beheer-venster-${++teller}`
  const dialoog = document.createElement('dialog')
  dialoog.className = 'beheer-venster'
  dialoog.tabIndex = -1
  dialoog.setAttribute('aria-labelledby', `${id}-titel`)
  dialoog.innerHTML = `
    <div class="venster-kaart">
      <div class="venster-kop">
        <h2 class="venster-titel form-label" id="${id}-titel"></h2>
        <button class="venster-sluit" type="button" aria-label="Sluiten" data-venster="sluit"><span aria-hidden="true">✕</span></button>
      </div>
      <div class="venster-lijf"></div>
      <div class="venster-voet">
      <div class="venster-uitleg" id="${id}-uitleg" hidden></div>
      <div class="melding melding-fout venster-veldfouten"></div>
      <div class="form-rij venster-knoppen">
        <button class="btn venster-uitleg-knop" type="button" aria-label="Uitleg" aria-expanded="false" aria-controls="${id}-uitleg" hidden><span aria-hidden="true">?</span></button>
        <button class="btn" type="button" data-venster="sluit">Annuleren</button>
        <button class="btn opslaan" type="button" data-venster="opslaan">Opslaan</button>
      </div>
      </div>
    </div>`
  houder.append(dialoog)
  const titel = dialoog.querySelector('.venster-titel')
  const lijf = dialoog.querySelector('.venster-lijf')
  const opslaanKnop = dialoog.querySelector('[data-venster="opslaan"]')
  const sluitKnoppen = dialoog.querySelectorAll('[data-venster="sluit"]')
  const knoppenBalk = dialoog.querySelector('.venster-knoppen')
  const uitlegBlok = dialoog.querySelector('.venster-uitleg')
  const uitlegKnop = dialoog.querySelector('.venster-uitleg-knop')
  verzamelVeldfouten(lijf, dialoog.querySelector('.venster-veldfouten'))

  // Uitleg (CK-192): de tips en gebruiksteksten van een venster staan achter de knop "?" linksonder,
  // in een blok dat boven de knoppenbalk openklapt. Bij elk nieuw venster staat de uitleg dicht.
  function zetUitleg(open) {
    uitlegBlok.hidden = !open
    uitlegKnop.setAttribute('aria-expanded', open ? 'true' : 'false')
    if (open) uitlegBlok.scrollTop = 0
  }
  uitlegKnop.addEventListener('click', () => zetUitleg(uitlegBlok.hidden))

  let huidig = null       // { opslaan, terug, opSluiten }
  let bezig = false
  let begin = ''          // de velden zoals ze waren voordat de gebruiker iets deed
  let geraakt = false
  let opslaanVast = false // opslaanUit: Opslaan kan in dit venster helemaal niet
  let wachtOpWijziging = false
  const zelf = { gewijzigd: () => !!huidig && geraakt && beeldVan(lijf) !== begin, sluit: () => sluit() }
  // Tot de eerste wijziging telt ook wat de app er later zelf in zet (geladen gegevens) als beginstand
  const vastleggen = () => { if (huidig && !geraakt) begin = beeldVan(lijf) }
  for (const soort of ['pointerdown', 'keydown', 'focusin']) lijf.addEventListener(soort, vastleggen, true)
  for (const soort of ['input', 'change', 'click']) lijf.addEventListener(soort, () => { geraakt = true }, true)

  // Opslaan is inactief zolang er niets is gewijzigd (CK-244). Pas bijwerken als de eigen code van het venster klaar is.
  function werkOpslaanBij() {
    vastleggen()
    if (huidig && !bezig) opslaanKnop.disabled = opslaanVast || (wachtOpWijziging && !zelf.gewijzigd())
  }
  const straksBijwerken = () => setTimeout(werkOpslaanBij)
  for (const soort of ['input', 'change', 'click']) dialoog.addEventListener(soort, straksBijwerken)
  new MutationObserver(straksBijwerken).observe(lijf, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-beeld'] })

  async function vraagSluit() {
    if (zelf.gewijzigd() && !(await bevestig(...VRAAG_WEG))) return
    if (!bezig) sluit({ terug: true })
  }

  function zetBezig(aan) {
    bezig = aan
    sluitKnoppen.forEach(k => { if (aan) k.setAttribute('aria-disabled', 'true'); else k.removeAttribute('aria-disabled') })
  }

  // Inhoud tonen; staat het venster al open, dan alleen de inhoud vervangen
  // alleenBijWijziging: Opslaan wordt pas actief als er iets is gewijzigd. Voor bewerken; niet voor toevoegen of vaststellen (CK-244).
  // uitleg: HTML met de tips voor dit venster (alleen vaste, eigen tekst; geen invoer van gebruikers). Leeg: geen knop "?".
  function open({ titel: tekst, inhoud, klasse = 'pijler-form', opslaan, terug, opSluiten = null, opslaanUit = false, alleenBijWijziging = false, uitleg = '' }) {
    titel.textContent = tekst
    uitlegBlok.innerHTML = uitleg
    uitlegKnop.hidden = !uitleg
    knoppenBalk.classList.toggle('met-uitleg', !!uitleg)
    zetUitleg(false)
    lijf.className = `venster-lijf ${klasse}`
    lijf.innerHTML = inhoud
    huidig = { opslaan, terug: huidig && dialoog.open ? huidig.terug : terug, opSluiten }
    geraakt = false
    begin = beeldVan(lijf)
    opslaanVast = opslaanUit
    wachtOpWijziging = alleenBijWijziging
    werkOpslaanBij()
    vensters.add(zelf)
    if (!dialoog.open) {
      dialoog.showModal()
      dialoog.scrollTop = 0
      // Geen veld vooraf kiezen of selecteren: de focus staat op het venster zelf, de gebruiker kiest een veld
      // (Paul, 26-11-2026). Tab gaat daarna naar het eerste element in het venster.
      dialoog.focus()
    }
    return lijf
  }

  // Sluiten; terug = true: de focus naar de knop die het venster opende (zonder opslaan)
  function sluit({ terug = false } = {}) {
    if (!huidig) return
    const { terug: terugNaar, opSluiten } = huidig
    huidig = null
    vensters.delete(zelf)
    zetBezig(false)
    if (dialoog.open) dialoog.close()
    lijf.innerHTML = ''
    uitlegBlok.innerHTML = ''
    zetUitleg(false)
    opSluiten?.()
    if (terug) stilFocus(terugNaar?.())
  }

  dialoog.addEventListener('click', async e => {
    const knop = e.target.closest('[data-venster]')
    if (!knop || !huidig) return
    if (knop.dataset.venster === 'sluit') {
      if (!bezig) await vraagSluit()
      return
    }
    if (bezig || knop.disabled || knop.getAttribute('aria-disabled') === 'true') return
    const { opslaan } = huidig
    zetBezig(true)
    try {
      await opslaan(knop)
    } finally {
      if (bezig) zetBezig(false)
    }
  })

  // Esc: hetzelfde als Annuleren, maar niet tijdens het opslaan
  // Staat de uitleg open, dan sluit Esc eerst de uitleg en staat de focus weer op de knop "?" (zonder focusring, CK-177)
  dialoog.addEventListener('cancel', e => {
    if (e.target !== dialoog) return   // een geannuleerde bestandskiezer geeft ook 'cancel' door (CK-241)
    e.preventDefault()
    if (!uitlegBlok.hidden) {
      zetUitleg(false)
      stilFocus(uitlegKnop)
      return
    }
    if (!bezig) vraagSluit()
  })
  // Sommige browsers sluiten bij een tweede Esc toch; dan alsnog opruimen, of tijdens het opslaan weer openen
  dialoog.addEventListener('close', () => {
    if (!huidig || dialoog.open) return
    if (bezig) dialoog.showModal()
    else if (zelf.gewijzigd()) { dialoog.showModal(); vraagSluit() }
    else sluit({ terug: true })
  })

  return {
    el: dialoog,
    lijf,
    opslaanKnop,
    open,
    sluit,
    get isOpen() { return !!huidig },
  }
}

// Eigen bevestigvraag (CK-194) in plaats van confirm() van de browser: een klein venster in de huisstijl met
// Annuleren en een knop voor de actie (standaard Verwijderen). Geeft een belofte: true = doorgaan, false = niet.
// Esc en ✕ zijn Annuleren; een klik op de achtergrond sluit niet. De focus staat eerst op Annuleren (veilig bij Enter),
// zonder zichtbare focusring tot je een toets gebruikt, en gaat daarna zonder ring terug naar waar hij was (CK-177).
let vraag = null
// vinkje: { label, uitleg, aan } zet een extra keuze onder de vraag; het antwoord is dan { vinkje: true of false }, of false bij Annuleren
export function bevestig(tekst, { titel = 'Weet je het zeker?', ja = 'Verwijderen', vinkje = null } = {}) {
  if (!vraag) {
    const d = document.createElement('dialog')
    d.className = 'beheer-venster bevestig-venster'
    d.setAttribute('role', 'alertdialog')
    d.setAttribute('aria-labelledby', 'bevestig-titel')
    d.setAttribute('aria-describedby', 'bevestig-tekst')
    d.innerHTML = `
    <div class="venster-kaart">
      <div class="venster-kop">
        <h2 class="venster-titel form-label" id="bevestig-titel"></h2>
        <button class="venster-sluit" type="button" aria-label="Sluiten" data-antwoord="nee"><span aria-hidden="true">✕</span></button>
      </div>
      <div class="venster-lijf"><p id="bevestig-tekst"></p>
        <div class="bevestig-keuze" hidden><label class="soort-optie"><input type="checkbox" id="bevestig-vinkje" aria-describedby="bevestig-uitleg"> <span id="bevestig-label"></span></label><p id="bevestig-uitleg"></p></div></div>
      <div class="form-rij venster-knoppen">
        <button class="btn" type="button" data-antwoord="nee">Annuleren</button>
        <button class="btn gevaar bevestig-ja" type="button" data-antwoord="ja"></button>
      </div>
    </div>`
    document.body.append(d)
    vraag = { d, klaar: null }
    d.addEventListener('click', e => {
      const knop = e.target.closest('[data-antwoord]')
      if (knop) vraag.klaar?.(knop.dataset.antwoord === 'ja')
    })
    d.addEventListener('cancel', e => { e.preventDefault(); vraag.klaar?.(false) })
    // Alleen als de browser het venster zelf sloot: het close-event komt later, en dan staat er misschien al een nieuwe vraag open
    d.addEventListener('close', () => { if (!d.open) vraag.klaar?.(false) })
  }
  vraag.klaar?.(false)   // een vraag die nog openstond telt als nee
  const { d } = vraag
  d.querySelector('#bevestig-titel').textContent = titel
  d.querySelector('#bevestig-tekst').textContent = tekst
  d.querySelector('.bevestig-ja').textContent = ja
  d.querySelector('.bevestig-keuze').hidden = !vinkje
  d.querySelector('#bevestig-vinkje').checked = !!vinkje?.aan
  d.querySelector('#bevestig-label').textContent = vinkje?.label || ''
  d.querySelector('#bevestig-uitleg').textContent = vinkje?.uitleg || ''
  const terug = document.activeElement
  return new Promise(resolve => {
    vraag.klaar = antwoord => {
      vraag.klaar = null
      if (d.open) d.close()
      if (terug?.isConnected && terug !== document.body) stilFocus(terug)
      resolve(antwoord && vinkje ? { vinkje: d.querySelector('#bevestig-vinkje').checked } : antwoord)
    }
    d.showModal()
    // Focus op Annuleren zonder zichtbare rand (CK-177); bij een toets (Tab, Enter) komt de rand terug
    stilFocus(d.querySelector('.venster-knoppen [data-antwoord="nee"]'))
  })
}

// Leesvenster (CK-278; Paul, 29-12-2026): tekst lezen zonder de pagina te verlaten. inhoud: HTML, al veilig gemaakt door de
// aanroeper. Esc, ✕ en Sluiten sluiten het; de focus gaat daarna zonder ring terug naar de knop die het opende (CK-177).
let lees = null
export function leesVenster(titel, inhoud) {
  if (!lees) {
    const d = document.createElement('dialog')
    d.className = 'beheer-venster lees-venster'
    d.setAttribute('aria-labelledby', 'lees-titel')
    d.innerHTML = `
    <div class="venster-kaart">
      <div class="venster-kop">
        <h2 class="venster-titel form-label" id="lees-titel"></h2>
        <button class="venster-sluit" type="button" aria-label="Sluiten" data-sluit><span aria-hidden="true">✕</span></button>
      </div>
      <div class="venster-lijf"></div>
      <div class="form-rij venster-knoppen"><button class="btn" type="button" data-sluit>Sluiten</button></div>
    </div>`
    document.body.append(d)
    lees = { d, terug: null }
    d.addEventListener('click', e => { if (e.target.closest('[data-sluit]')) d.close() })
    d.addEventListener('close', () => { d.querySelector('.venster-lijf').replaceChildren(); const t = lees.terug; lees.terug = null; if (t?.isConnected) stilFocus(t) })
  }
  const { d } = lees
  d.querySelector('#lees-titel').textContent = titel
  d.querySelector('.venster-lijf').innerHTML = inhoud
  lees.terug = document.activeElement
  if (!d.open) d.showModal()
  d.scrollTop = 0
  stilFocus(d.querySelector('.venster-sluit'))   // bovenaan, zodat een lange tekst bij het begin opent
}

// Klein venster met alleen informatie (Seizoensplanner, Paul 11-12-2026): titel, een lijst met gegevens en Sluiten.
// Esc, ✕ en Sluiten sluiten het; de focus gaat daarna zonder ring terug naar de balk die het opende (CK-177).
let info = null
// Een regel is [label, waarde] of [label, kort, volledig]: kort in beeld, volledig voor de schermlezer en bij muisover (CK-224).
export function infoVenster(titel, regels) {
  if (!info) {
    const d = document.createElement('dialog')
    d.className = 'beheer-venster bevestig-venster info-venster'
    d.setAttribute('aria-labelledby', 'info-titel')
    d.innerHTML = `
    <div class="venster-kaart">
      <div class="venster-kop">
        <h2 class="venster-titel form-label" id="info-titel"></h2>
        <button class="venster-sluit" type="button" aria-label="Sluiten" data-sluit><span aria-hidden="true">✕</span></button>
      </div>
      <div class="venster-lijf"><dl class="info-lijst"></dl></div>
      <div class="form-rij venster-knoppen"><button class="btn" type="button" data-sluit>Sluiten</button></div>
    </div>`
    document.body.append(d)
    info = { d, terug: null }
    d.addEventListener('click', e => { if (e.target.closest('[data-sluit]')) d.close() })
    d.addEventListener('close', () => { const t = info.terug; info.terug = null; if (t?.isConnected) stilFocus(t) })
  }
  const { d } = info
  d.querySelector('#info-titel').textContent = titel
  const dl = d.querySelector('.info-lijst')
  dl.replaceChildren()
  for (const [k, w, volledig] of regels) {
    const dt = document.createElement('dt'); dt.textContent = k
    const dd = document.createElement('dd')
    if (volledig && volledig !== w) {
      const deel = (klasse, tekst, verborgen) => { const s = document.createElement('span'); s.className = klasse; s.textContent = tekst; if (verborgen) s.setAttribute('aria-hidden', 'true'); return s }
      const naam = deel('kort-naam', '')
      naam.append(deel('kort', w, true), deel('vol', volledig), deel('tip', volledig, true))
      dd.append(naam)
    } else dd.textContent = w
    dl.append(dt, dd)
  }
  info.terug = document.activeElement
  if (!d.open) d.showModal()
  stilFocus(d.querySelector('.venster-knoppen [data-sluit]'))
}
