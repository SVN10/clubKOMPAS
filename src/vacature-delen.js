// Een vacature delen (CK-276; Paul, 29-12-2026): de pdf versturen via het deelmenu van het apparaat, of de link kopiëren.
// De pdf werkt voor iedereen. De link ook als de vacature op de clubwebsite staat (CK-274), anders alleen voor wie kan inloggen.

import { stilFocus } from './venster.js'
import { downloadBestand } from './vacature-pdf.js'

let d = null
let nu = null   // { terug, bestand }

const kanDelen = bestand => !!navigator.canShare?.({ files: [bestand] })

// De pdf staat klaar vóór de klik: een browser opent het deelmenu alleen meteen na een klik
async function zetPdf(voor) {
  const knop = d.querySelector('[data-deel="pdf"]')
  const uitleg = d.querySelector('#deel-uitleg')
  knop.disabled = true
  knop.textContent = 'Pdf wordt gemaakt...'
  uitleg.textContent = 'De pdf kun je naar iedereen sturen, ook naar mensen zonder account.'
  try {
    const bestand = await voor.maakPdf()
    if (nu !== voor) return
    voor.bestand = bestand
    knop.textContent = kanDelen(bestand) ? 'Pdf versturen' : 'Pdf downloaden'
    if (!kanDelen(bestand)) uitleg.textContent += ' Deze browser kan hem niet zelf versturen: download de pdf en voeg hem toe aan je bericht.'
  } catch (e) {
    console.error('Pdf maken mislukt:', e?.code || e?.name)
    if (nu !== voor) return
    knop.textContent = 'Opnieuw proberen'
    d.querySelector('#deel-status').textContent = 'De pdf kon niet worden gemaakt. Controleer je internet.'
  }
  knop.disabled = false
}

// iedereen: de link is openbaar
export function deelVenster(titel, link, maakPdf, iedereen = false) {
  if (!d) {
    d = document.createElement('dialog')
    d.className = 'beheer-venster bevestig-venster deel-venster'
    d.setAttribute('aria-labelledby', 'deel-titel')
    d.innerHTML = `
    <div class="venster-kaart">
      <div class="venster-kop">
        <h2 class="venster-titel form-label" id="deel-titel"></h2>
        <button class="venster-sluit" type="button" aria-label="Sluiten" data-deel="sluit"><span aria-hidden="true">✕</span></button>
      </div>
      <div class="venster-lijf">
        <p id="deel-uitleg"></p>
        <button class="btn opslaan" type="button" data-deel="pdf" aria-describedby="deel-uitleg"></button>
        <div class="form-groep">
          <label class="form-label" for="deel-link" id="deel-label"></label>
          <input class="form-input veld-vast" id="deel-link" type="text" readonly>
        </div>
        <button class="btn" type="button" data-deel="link">Link kopiëren</button>
        <p class="deel-status" id="deel-status" role="status"></p>
      </div>
      <div class="form-rij venster-knoppen"><button class="btn" type="button" data-deel="sluit">Sluiten</button></div>
    </div>`
    document.body.append(d)
    const status = t => { d.querySelector('#deel-status').textContent = t }
    d.addEventListener('close', () => { const t = nu?.terug; nu = null; if (t?.isConnected) stilFocus(t) })
    d.addEventListener('click', async e => {
      const knop = e.target.closest('[data-deel]')
      if (!knop || knop.disabled) return
      if (knop.dataset.deel === 'sluit') return d.close()
      status('')
      if (knop.dataset.deel === 'link') {
        const veld = d.querySelector('#deel-link')
        try { await navigator.clipboard.writeText(veld.value); status('De link is gekopieerd.') } catch { veld.select(); status('Kopiëren lukte niet. De link is geselecteerd; kopieer hem zelf.') }
        return
      }
      if (!nu?.bestand) return zetPdf(nu)   // maken was mislukt: opnieuw proberen
      if (!kanDelen(nu.bestand)) { downloadBestand(nu.bestand); return status('De pdf is gedownload.') }
      try { await navigator.share({ files: [nu.bestand], title: nu.bestand.name.replace(/\.pdf$/, '') }) } catch (e2) {
        if (e2?.name !== 'AbortError') { downloadBestand(nu.bestand); status('Versturen lukte niet. De pdf is gedownload, zodat je hem zelf kunt versturen.') }
      }
    })
  }
  d.querySelector('#deel-titel').textContent = `${titel} delen`
  d.querySelector('#deel-label').textContent = iedereen ? 'Link voor iedereen' : 'Link voor leden met een account'
  d.querySelector('#deel-link').value = link
  d.querySelector('#deel-status').textContent = ''
  nu = { terug: document.activeElement, bestand: null, maakPdf }
  d.showModal()
  stilFocus(d.querySelector('.venster-knoppen button'))
  zetPdf(nu)
}
