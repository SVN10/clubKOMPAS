// Seintje aan het programma dat de openbare vacaturepagina's maakt (CK-274, api/website.js). Er gaat alleen het inlogbewijs
// mee; het programma leest de tekst zelf uit de database, met de rechten van deze gebruiker.

import { auth } from './firebase.js'

export const WEBSITE_FOUT = 'De clubwebsite is nog niet bijgewerkt. Klik bij Vacatures beheren op Website bijwerken.'
export const WEBSITE_NIET_INGESTELD = 'In deze omgeving is de koppeling met de clubwebsite nog niet ingesteld.'

// Het openbare adres van een vacature; zonder id de hele lijst
export const openbaarAdres = (id = '') => `${location.origin}/vacatures${id ? `/${encodeURIComponent(id)}` : ''}`

// Geeft '' als het is gelukt, anders de melding. Lokaal draait het programma niet: dan is er ook niets misgegaan.
export async function werkWebsiteBij({ zelf = false } = {}) {
  if (import.meta.env.DEV) return zelf ? 'Lokaal kan de clubwebsite niet worden bijgewerkt. Dat kan alleen op de testomgeving en live.' : ''
  try {
    const bewijs = await auth.currentUser.getIdToken()
    const r = await fetch('/api/website', { method: 'POST', headers: { Authorization: `Bearer ${bewijs}` }, signal: AbortSignal.timeout(30_000) })
    if (r.ok) return ''
    const { code } = await r.json().catch(() => ({}))
    console.error('Website bijwerken mislukt:', r.status, code)
    return code === 'niet-ingesteld' ? WEBSITE_NIET_INGESTELD : WEBSITE_FOUT
  } catch (e) {
    console.error('Website bijwerken mislukt:', e?.name)
    return WEBSITE_FOUT
  }
}
