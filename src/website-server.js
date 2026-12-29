// De kern van de twee programma's op Vercel (CK-274), los van Vercel zodat de tests hem kunnen draaien.
// Bijwerken: leest de database met het inlogbewijs van de gebruiker, dus binnen de Firestore-regels, en bewaart alle openbare
// pagina's samen in één bestand. Tonen: geeft een pagina uit dat bestand en komt nooit bij de database.
// opslag: { lees({ vers }) → tekst of null, kenmerk() → string of null, schrijf(tekst, kenmerk) }; schrijf gooit { code: 'intussen-gewijzigd' }
// als het bestand niet meer bij het kenmerk hoort.

import { maakWebsite } from './website-html.js'

const FIRESTORE = 'https://firestore.googleapis.com/v1'
const ID = /^[A-Za-z0-9_-]{1,128}$/
const POGINGEN = 3
const stop = (status, code) => { throw { status, code } }

// Een waarde uit de webdienst van Firestore → gewone waarde
function waarde(w) {
  if ('arrayValue' in w) return (w.arrayValue.values || []).map(waarde)
  if ('mapValue' in w) return velden(w.mapValue.fields)
  if ('integerValue' in w || 'doubleValue' in w) return Number(w.integerValue ?? w.doubleValue)
  return w.stringValue ?? w.booleanValue ?? null
}
const velden = (f = {}) => Object.fromEntries(Object.entries(f).map(([k, w]) => [k, waarde(w)]))

// Wie is dit? Alleen om het juiste ledendocument op te vragen: Google controleert het bewijs zelf bij het lezen.
function uidUit(bewijs) {
  try {
    const { sub } = JSON.parse(Buffer.from(bewijs.split('.')[1], 'base64url').toString())
    return typeof sub === 'string' && ID.test(sub) ? sub : null
  } catch { return null }
}

// Geeft { controleer(), lees() }; controleer kost één keer lezen en gooit { status, code } als deze gebruiker niet mag bijwerken
function database({ bewijs, projectId, clubId, basis = FIRESTORE }) {
  const club = `${basis}/projects/${projectId}/databases/(default)/documents/clubs/${clubId}`
  const vraag = async (url, body) => {
    const r = await fetch(url, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${bewijs}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(8000) })
    if (r.status === 401) stop(401, 'niet-ingelogd')
    if ([403, 404].includes(r.status)) stop(403, 'geen-toegang')
    if (!r.ok) stop(502, 'database')
    return r.json()
  }
  const lijst = async (collectionId, filters = []) => {
    const rijen = await vraag(`${club}:runQuery`, { structuredQuery: { from: [{ collectionId }],
      ...(filters.length && { where: { compositeFilter: { op: 'AND', filters: filters.map(([fieldPath, value]) => ({ fieldFilter: { field: { fieldPath }, op: 'EQUAL', value } })) } } }) } })
    // Een fout halverwege staat tussen de rijen: dan niets bijwerken, nooit een halve lijst
    if (!Array.isArray(rijen) || rijen.some(r => r.error)) stop(502, 'database')
    return rijen.filter(r => r.document).map(({ document: d }) => ({ id: d.name.split('/').at(-1), ...velden(d.fields) }))
  }

  async function controleer() {
    const uid = uidUit(bewijs) || stop(401, 'niet-ingelogd')
    const lid = velden((await vraag(`${club}/leden/${uid}`)).fields)
    const mag = lid.rol === 'beheerder' || (lid.rol === 'coordinator' && Array.isArray(lid.onderdelen) && lid.onderdelen.includes('vacatures'))
    if (!mag) stop(403, 'geen-toegang')
  }

  async function lees() {
    const [vacatures, domeinen, commissies, profiel] = await Promise.all([
      lijst('vacatures', [['status', { stringValue: 'open' }], ['website', { booleanValue: true }]]),
      lijst('structuurelementen'), lijst('commissies'),
      lijst('instellingen'),
    ])
    const v = d => (typeof d.volgorde === 'number' ? d.volgorde : Infinity)
    domeinen.sort((a, b) => v(a) - v(b) || String(a.naam).localeCompare(String(b.naam), 'nl'))
    const { naam, logo } = profiel.find(p => p.id === 'profiel') || {}
    return { vacatures, domeinen, commissies, club: naam || '', logo: logo || '' }
  }

  return { controleer, lees }
}

/**
 * Maakt alle pagina's opnieuw. Geeft { gewijzigd } of gooit { status, code }.
 * Het kenmerk wordt vóór de database gelezen: schrijft iemand anders intussen, dan is dat te zien en beginnen we opnieuw.
 */
export async function werkWebsiteBij({ bewijs, projectId, clubId, opslag, basis, adres = '' }) {
  if (!projectId || !ID.test(clubId || '')) stop(503, 'niet-ingesteld')
  if (!bewijs || bewijs.length > 8192) stop(401, 'niet-ingelogd')
  const db = database({ bewijs, projectId, clubId, basis })
  await db.controleer()   // zonder toegang raakt niemand de opslag aan
  for (let poging = 1; ; poging++) {
    const kenmerk = await opslag.kenmerk()
    const nieuw = JSON.stringify(maakWebsite({ ...await db.lees(), adres }))
    if (kenmerk && await opslag.lees({ vers: true }) === nieuw) return { gewijzigd: false }
    try {
      await opslag.schrijf(nieuw, kenmerk)
      return { gewijzigd: true }
    } catch (e) {
      if (e?.code !== 'intussen-gewijzigd') throw e
      if (poging === POGINGEN) stop(409, 'intussen-gewijzigd')
    }
  }
}

/** Een openbare pagina: { status, html }. Zonder id de lijst; een onbekend id geeft altijd dezelfde pagina. */
// De openbare gegevens voor de pdf van één vacature: { club, logo, v }, of null als ze niet (meer) op de website staat
export async function pdfGegevens({ id, opslag }) {
  const inhoud = await opslag.lees()
  if (!inhoud) stop(503, 'nog-leeg')
  const { pdf } = JSON.parse(inhoud)
  return pdf && Object.hasOwn(pdf.vacatures, id) ? { club: pdf.club, logo: pdf.logo, v: pdf.vacatures[id] } : null
}

export async function toonWebsite({ id, opslag }) {
  const inhoud = await opslag.lees()
  if (!inhoud) stop(503, 'nog-leeg')
  const { lijst, weg, vacatures } = JSON.parse(inhoud)
  if (id === null) return { status: 200, html: lijst }
  return Object.hasOwn(vacatures, id) ? { status: 200, html: vacatures[id] } : { status: 404, html: weg }
}
