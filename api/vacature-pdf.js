// De pdf van een openbare vacature (CK-285): /vacatures/{id}/pdf. Leest net als de pagina's alleen het ene bestand uit de
// opslag, nooit de database. De pictogrammen in _pdf zijn dezelfde als in src/icoon.js, als png van 192 pixels.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pdfGegevens } from '../src/website-server.js'
import { tekenVacature, pdfNaam } from '../src/vacature-pdf.js'
import { datumVoluit } from '../src/identiteit.js'
import { opslag } from './_opslag.js'

const base64 = async (...pad) => (await readFile(join(process.cwd(), ...pad))).toString('base64')
const hulp = {
  lettertype: dikte => base64('public', 'fonts', 'barlow-semi-condensed', `barlow-semi-condensed-latin-${dikte}-normal.ttf`),
  pictogram: async naam => `data:image/png;base64,${await base64('api', '_pdf', `${naam}.png`)}`,
}

// De laatste pdf's (CK-288): met iets achter het adres (?x=1) slaat iemand de tussenopslag van Vercel over. Dezelfde gegevens op
// dezelfde dag geven daarom dezelfde pdf terug, zonder hem opnieuw te maken.
const klaar = new Map()
const MAX_KLAAR = 20

// { status, pdf, naam }; los van Vercel, zodat de tests hem kunnen draaien
export async function maakPdf({ id, opslag }) {
  const g = await pdfGegevens({ id, opslag })
  if (!g) return { status: 404 }
  const { v, club, logo } = g
  const gemaakt = datumVoluit(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' }))
  const stand = JSON.stringify([g, gemaakt])
  if (klaar.get(id)?.stand === stand) return klaar.get(id).uit
  const pdf = await tekenVacature(v, {
    domein: { naam: v.domein }, commissie: { naam: v.commissie, email: v.email }, clubnaam: club, logo: await logoVorm(logo), sinds: v.sinds, gemaakt,
  }, hulp)
  const uit = { status: 200, pdf: Buffer.from(pdf.output('arraybuffer')), naam: pdfNaam(v.titel) }
  klaar.delete(id)
  if (klaar.size >= MAX_KLAAR) klaar.delete(klaar.keys().next().value)   // de oudste eruit
  klaar.set(id, { stand, uit })
  return uit
}

// Een logo dat niet te lezen is, houdt de pdf niet tegen
async function logoVorm(logo) {
  if (!logo) return null
  try {
    const { jsPDF } = await import('jspdf')
    const { width, height } = new jsPDF().getImageProperties(logo)
    return width > 0 && height > 0 ? { data: logo, vorm: width / height } : null
  } catch { return null }
}

export async function GET(request) {
  try {
    const { status, pdf, naam } = await maakPdf({ id: new URL(request.url).searchParams.get('id'), opslag })
    if (status === 404) return new Response('Deze vacature staat niet meer open.', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=60' } })
    return new Response(pdf, { headers: {
      'Content-Type': 'application/pdf', 'Cache-Control': 'public, max-age=0, s-maxage=60',
      'Content-Disposition': `attachment; filename="vacature.pdf"; filename*=UTF-8''${encodeURIComponent(naam).replace(/['()]/g, c => `%${c.charCodeAt(0).toString(16)}`)}`,
    } })
  } catch (e) {
    console.error('Pdf maken mislukt:', e?.code || e?.name)
    return new Response('De pdf kon nu niet worden gemaakt. Probeer het later opnieuw.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })
  }
}
