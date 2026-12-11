// Projecten en samenwerkingen (CK-046) en commissies (CK-041), modellaag.
// Projecten en samenwerkingen vullen de overkoepelende domeinen op de plaat; commissies staan alleen in Beheer.
// Pure functies met db en clubId als parameter: gedeeld door de app, het inrichtscript en de regeltests.

import { collection, doc, getDoc, getDocs, addDoc, updateDoc, deleteDoc, deleteField } from 'firebase/firestore'
import { maakNaamregels, normaliseerNaam, naamSleutel } from './vermogens.js'

export const SOORT_ONDERDEEL = {
  commissies: {
    enkel: 'commissie', meer: 'commissies', Enkel: 'Commissie', Meer: 'Commissies', status: false, opPlaat: false,
    email: true, rollen: true,   // primair e-mailadres en blok Rollen (CK-182), alleen bij commissies
    dubbelCode: 'dubbele-commissie', wegCode: 'commissie-weg', voorbeeld: 'Bijv. Kascommissie',
    uitleg: 'Een commissie is een vaste groep vrijwilligers die een taak voor de club uitvoert, zoals de kascommissie of de activiteitencommissie.',
  },
  projecten: {
    enkel: 'project', meer: 'projecten', Enkel: 'Project', Meer: 'Projecten', status: true, opPlaat: true,
    mijlpalen: true,   // blok Mijlpalen (CK-191), alleen bij projecten
    dubbelCode: 'dubbel-project', wegCode: 'project-weg', voorbeeld: 'Bijv. LED-scorebord',
    uitleg: 'Een project is een tijdelijk traject van de club, zoals een verbouwing, een nieuw scorebord of een sponsortraject.',
  },
  samenwerkingen: {
    enkel: 'samenwerking', meer: 'samenwerkingen', Enkel: 'Samenwerking', Meer: 'Samenwerkingen', status: false, opPlaat: true,
    themas: true,   // blok Thema's (CK-190), alleen bij samenwerkingen
    dubbelCode: 'dubbele-samenwerking', wegCode: 'samenwerking-weg', voorbeeld: 'Bijv. KNHB',
    uitleg: 'Een samenwerking is een vaste partner buiten de club, zoals de bond, de gemeente of scholen.',
  },
}
// Soorten met kaartjes op het Vermogensoverzicht (commissies niet: CK-041, besluit 7)
export const PLAAT_SOORTEN = Object.keys(SOORT_ONDERDEEL).filter(s => SOORT_ONDERDEEL[s].opPlaat)
export const STATUSSEN = [['in-voorbereiding', 'In voorbereiding'], ['lopend', 'Lopend'], ['afgerond', 'Afgerond']]
export const STATUS_LABEL = Object.fromEntries(STATUSSEN)
export const OP_PLAAT = new Set(['in-voorbereiding', 'lopend'])

const NAAMREGELS = maakNaamregels("&'.,()+/")
export { normaliseerNaam, naamSleutel }

export function onderdeelnaamFout(naam) {
  return NAAMREGELS.fout(naam)
}

export function geldigeOnderdeelnaam(naam) {
  return typeof naam === 'string' && NAAMREGELS.geldig(naam) && normaliseerNaam(naam) === naam
}

// E-mailadres (CK-182): leeg of één adres in kleine letters; zelfde patroon als geldigEmail in firestore.rules
const EMAIL = /^[a-z0-9][a-z0-9._%+-]*@([a-z0-9]([a-z0-9-]*[a-z0-9])?[.])+[a-z]{2,63}$/
export const normaliseerEmail = v => String(v ?? '').trim().toLowerCase()
export const geldigEmail = v => v === '' || (typeof v === 'string' && v.length <= 254 && EMAIL.test(v))
// Maildomein van de club (CK-184): leeg = geen controle. Alleen de app controleert het, de regels niet.
const DOMEIN = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?[.])+[a-z]{2,63}$/
export const normaliseerMaildomein = v => String(v ?? '').trim().toLowerCase().replace(/^@/, '')
export const geldigMaildomein = v => v === '' || (typeof v === 'string' && v.length <= 253 && DOMEIN.test(v))
export const maildomeinFout = v => (geldigMaildomein(v) ? '' : 'Dit is geen geldig domein. Vul alleen het deel na de @ in, zoals voorbeeld.nl, of laat het veld leeg.')
export function emailFout(v, domein = '') {
  if (!geldigEmail(v)) return 'Dit is geen geldig e-mailadres. Vul één adres in, zoals naam@voorbeeld.nl.'
  if (v && domein && !v.endsWith(`@${domein}`)) return `Gebruik een adres van de club dat eindigt op @${domein}.`
  return ''
}

const DATUM = /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/
const MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']

export const geldigeDatum = d => d === '' || (typeof d === 'string' && DATUM.test(d))

// Alleen splitsen, nooit new Date(): een tijdzone kan de dag verschuiven
function maandJaar(datum) {
  const [jaar, maand] = datum.split('-')
  return `${MAANDEN[Number(maand) - 1] || maand} ${jaar}`
}

export function periodeTekst(begin, eind) {
  const b = geldigeDatum(begin) && begin ? maandJaar(begin) : ''
  const e = geldigeDatum(eind) && eind ? maandJaar(eind) : ''
  if (b && e) return b === e ? b : `${b} – ${e}`
  if (b) return `vanaf ${b}`
  if (e) return `t/m ${e}`
  return ''
}

// Veldfouten voor de periode: { begin?, eind? }. Een onvolledige datum in de kiezer (badInput) controleert de app zelf.
export function datumFout(begin, eind) {
  const fout = {}
  const half = 'Vul een hele datum in, of maak het veld leeg.'
  if (!geldigeDatum(begin)) fout.begin = half
  if (!geldigeDatum(eind)) fout.eind = half
  if (!fout.begin && !fout.eind && begin && eind && eind < begin) fout.eind = 'De einddatum ligt vóór de startdatum.'
  return fout
}

// Alle velden die de regels verwachten, ook als lege tekst. Geen omschrijving meer (CK-179: alleen vaste velden)
export function onderdeelVelden(soort, { naam, bestuursfunctieId = '', status, begindatum = '', einddatum = '', email, volgorde }) {
  const velden = { naam, bestuursfunctieId }
  if (SOORT_ONDERDEEL[soort].email && email !== undefined) velden.email = email
  if (SOORT_ONDERDEEL[soort].status) Object.assign(velden, { status, begindatum, einddatum })
  if (volgorde !== undefined) velden.volgorde = volgorde
  return velden
}

const tekstTot = (v, max) => typeof v === 'string' && v.length <= max

// Spiegel van de Firestore-regels (voor script en tests)
export function geldigOnderdeel(soort, d) {
  const cfg = SOORT_ONDERDEEL[soort]
  if (!cfg || !d || typeof d !== 'object') return false
  const sleutels = ['naam', 'bestuursfunctieId', 'volgorde', ...(cfg.status ? ['status', 'begindatum', 'einddatum'] : [])]
  // email mag bij een commissie ontbreken (CK-182)
  const eigen = Object.keys(d).filter(k => k !== 'id' && !(cfg.email && k === 'email'))
  return eigen.length === sleutels.length && sleutels.every(k => eigen.includes(k))
    && geldigeOnderdeelnaam(d.naam)
    && tekstTot(d.bestuursfunctieId, 100)
    && (!cfg.email || !('email' in d) || geldigEmail(d.email))
    && Number.isInteger(d.volgorde) && d.volgorde >= 1 && d.volgorde <= 100000
    && (!cfg.status || (Object.hasOwn(STATUS_LABEL, d.status) && geldigeDatum(d.begindatum) && geldigeDatum(d.einddatum)
      && (!d.begindatum || !d.einddatum || d.einddatum >= d.begindatum)))
}

export function sorteerOnderdelen(lijst) {
  const v = x => (typeof x.volgorde === 'number' ? x.volgorde : Infinity)
  return lijst.sort((a, b) => v(a) - v(b) || String(a.naam).localeCompare(String(b.naam), 'nl'))
}

export function hoogsteVolgorde(lijst) {
  return lijst.reduce((m, x) => (Number.isInteger(x.volgorde) ? Math.max(m, x.volgorde) : m), 0)
}

// Zelfde naam (hoofdletters en spaties tellen niet) bij een ander item in dezelfde lijst
export function naamBezet(lijst, naam, eigenId = null) {
  const sleutel = naamSleutel(normaliseerNaam(naam))
  return lijst.some(x => x.id !== eigenId && typeof x.naam === 'string' && naamSleutel(normaliseerNaam(x.naam)) === sleutel)
}

const kolom = (db, clubId, soort) => collection(db, 'clubs', clubId, soort)

export async function laadOnderdelen(db, clubId, soort) {
  const snap = await getDocs(kolom(db, clubId, soort))
  return sorteerOnderdelen(snap.docs.map(d => ({ id: d.id, ...d.data() })))
}

export async function voegOnderdeelToe(db, clubId, soort, data) {
  const volgorde = hoogsteVolgorde(await laadOnderdelen(db, clubId, soort)) + 1
  const ref = await addDoc(kolom(db, clubId, soort), onderdeelVelden(soort, { ...data, volgorde }))
  return { id: ref.id, volgorde }
}

// Eerst lezen: op een verdwenen document geven de regels permission-denied (alleen de nieuwe velden), niet not-found
export async function bewerkOnderdeel(db, clubId, soort, id, data) {
  const ref = doc(db, 'clubs', clubId, soort, id)
  if (!(await getDoc(ref)).exists()) throw { code: SOORT_ONDERDEEL[soort].wegCode }
  try {
    // Een oude omschrijving gaat bij opslaan weg (CK-179)
    await updateDoc(ref, { ...onderdeelVelden(soort, data), omschrijving: deleteField() })
  } catch (e) {
    if (e?.code === 'not-found') throw { code: SOORT_ONDERDEEL[soort].wegCode }
    throw e
  }
}

export async function verwijderOnderdeel(db, clubId, soort, id) {
  const ref = doc(db, 'clubs', clubId, soort, id)
  if (!(await getDoc(ref)).exists()) throw { code: SOORT_ONDERDEEL[soort].wegCode }
  await deleteDoc(ref)
}
