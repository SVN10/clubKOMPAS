// Eén bestand in de afgeschermde opslag (Vercel Blob) van deze omgeving. De toegang regelt Vercel zelf; er is geen sleutel.
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from '@vercel/blob'

const NAAM = 'vacatures.json'

export const opslag = {
  // vers: niet uit de tussenopslag van Vercel, maar de laatste stand
  async lees({ vers = false } = {}) {
    const r = await get(NAAM, { access: 'private', useCache: !vers })
    return r?.stream ? await new Response(r.stream).text() : null
  },
  async kenmerk() {
    try { return (await head(NAAM)).etag } catch (e) {
      if (e instanceof BlobNotFoundError) return null
      throw e
    }
  },
  // Zonder kenmerk is het bestand er nog niet; is dat intussen veranderd, dan weigert de opslag
  async schrijf(tekst, kenmerk) {
    try {
      await put(NAAM, tekst, { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: !!kenmerk, ...(kenmerk && { ifMatch: kenmerk }) })
    } catch (e) {
      if (e instanceof BlobPreconditionFailedError || (!kenmerk && await this.kenmerk())) throw { code: 'intussen-gewijzigd' }
      throw e
    }
  },
}
