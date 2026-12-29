// Seintje van de app (CK-274): maak de openbare vacaturepagina's opnieuw. De app stuurt alleen het inlogbewijs mee, nooit tekst.
import { werkWebsiteBij } from '../src/website-server.js'
import { opslag } from './_opslag.js'

export async function POST(request) {
  const antwoord = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
  try {
    return antwoord(200, await werkWebsiteBij({
      bewijs: /^Bearer (\S+)$/.exec(request.headers.get('authorization') || '')?.[1],
      projectId: (process.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
      clubId: (process.env.WEBSITE_CLUB_ID || '').trim(),
      opslag,
      // De links om te delen: live altijd het vaste adres, op tst dat van de testomgeving zelf
      adres: process.env.VERCEL_ENV === 'production' ? 'https://clubkompas.svn10.nl' : new URL(request.url).origin,
    }))
  } catch (e) {
    console.error('Website bijwerken mislukt:', e?.code || e?.name)   // nooit het inlogbewijs of de tekst
    return antwoord(e?.status || 502, { code: typeof e?.code === 'string' && e.status ? e.code : 'mislukt' })
  }
}
