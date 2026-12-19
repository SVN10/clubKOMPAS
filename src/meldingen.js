// Meldingen sluiten (CK-245; Paul, 19-12-2026). Elke gevulde .melding krijgt rechts een kruisje, en een groene melding
// verdwijnt na 8 seconden vanzelf. De rest van de app zet alleen tekst in een melding; dit bestand doet de rest.
// Een groene melding blijft staan zolang de muis of de focus erop staat, en met data-blijft (er is nog iets te doen).
import { stilFocus } from './venster.js'

const WEG_NA = 8000
const klokken = new WeakMap()
const stopKlok = el => { clearTimeout(klokken.get(el)); klokken.delete(el) }

// Leegmaken: vervagen terwijl de inhoud eronder omhoog schuift. Zonder beweging als de gebruiker dat zo heeft ingesteld.
function sluitMelding(el) {
  stopKlok(el)
  const knop = el.querySelector('.melding-sluit')
  if (!knop) return
  if (el.contains(document.activeElement)) stilFocus(el.closest('dialog') || document.getElementById('inhoud'))
  const blok = el.closest('.meldingen')
  let volgende = blok?.nextElementSibling   // het eerste blok eronder dat ruimte inneemt (niet de verborgen tekst voor de schermlezer)
  while (volgende && (!volgende.offsetHeight || getComputedStyle(volgende).position === 'absolute')) volgende = volgende.nextElementSibling
  if (!volgende || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.replaceChildren(); return }
  // Hoeveel schuift de inhoud op als de melding weg is? Even leegmaken, meten en terugzetten (dat is niet te zien)
  const inhoud = [...el.childNodes]
  const was = volgende.getBoundingClientRect().top
  el.replaceChildren()
  const op = was - volgende.getBoundingClientRect().top
  el.replaceChildren(...inhoud)
  // Staan er nog andere meldingen, dan schuiven die mee; anders schuift het hele blok dicht
  const schuift = [...blok.querySelectorAll('.melding:not(:empty):not([hidden])')].some(m => m !== el) ? el : blok
  const marge = parseFloat(getComputedStyle(schuift).marginBottom) || 0
  const tijd = { duration: 250, easing: 'ease-out', fill: 'forwards' }
  const bewegingen = [el.animate({ opacity: [1, 0] }, tijd), schuift.animate({ marginBottom: [`${marge}px`, `${marge - op}px`] }, tijd)]
  // Staat er intussen een nieuwe melding, dan is het oude kruisje weg en blijft die nieuwe staan
  bewegingen[0].onfinish = () => {
    if (knop.parentNode === el) el.replaceChildren()
    bewegingen.forEach(b => b.cancel())
  }
}

function startKlok(el) {
  stopKlok(el)
  if (!el.classList.contains('melding-ok') || el.hasAttribute('data-blijft')) return
  klokken.set(el, setTimeout(() => {
    if (!el.isConnected) return
    if (document.hidden || el.matches(':hover, :focus-within')) startKlok(el)
    else sluitMelding(el)
  }, WEG_NA))
}

function werkBij() {
  for (const el of document.querySelectorAll('.melding:not(:empty)')) {
    if (el.querySelector('.melding-sluit') || !el.textContent.trim()) continue
    const knop = document.createElement('button')
    knop.type = 'button'
    knop.className = 'melding-sluit'
    knop.setAttribute('aria-label', 'Melding sluiten')   // het kruisje zelf staat in de stijl: zo blijft de tekst van de melding schoon
    el.append(knop)
    startKlok(el)
    // Gelukt of fout op een pagina die naar beneden is gescrold: breng de melding in beeld (CK-246)
    if (el.matches('.tab-kop ~ .meldingen > :is(.melding-ok, .melding-fout)') && el.getBoundingClientRect().height) {
      const { top, bottom } = el.getBoundingClientRect()
      const vak = document.getElementById('inhoud').getBoundingClientRect()
      if (top < Math.max(vak.top, 0) || bottom > Math.min(vak.bottom, innerHeight)) el.scrollIntoView({ block: 'center' })
    }
  }
}

export function startMeldingen() {
  document.addEventListener('click', e => {
    const knop = e.target.closest?.('.melding-sluit')
    if (knop) sluitMelding(knop.parentElement)
  })
  new MutationObserver(werkBij).observe(document.body, { subtree: true, childList: true })
  werkBij()
}
