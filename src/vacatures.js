// Vacatures van de club (CK-273), modellaag. Twee lagen:
// 1. clubs/{clubId}/vacatures/{id}: status (concept | open | gesloten), nummer, openSinds, website en de inhoud. Dit is wat leden zien, zonder maker.
//    De inhoud is altijd gelijk aan die van versie `nummer`: de gepubliceerde, of versie 1 zolang er niets is gepubliceerd.
//    betaald (CK-287): true = een betaalde functie; hoort bij de inhoud, en het veld staat er alleen als het zo is.
//    website (CK-274): true = ook op de clubwebsite; het veld staat er alleen als het zo is, en alleen bij een open vacature.
// 2. clubs/{clubId}/vacatures/{id}/versies/{nummer}: dezelfde inhoud plus nummer, status (concept | gepubliceerd | vervallen),
//    gemaaktDoor (naam uit Mijn account, anders het e-mailadres), gemaaktOp en gepubliceerdOp. Alleen te lezen voor wie vacatures beheert.
// Verandert de inhoud, dan komt er een nieuwe versie; een typefout herstel je in de gepubliceerde versie zelf.
// Pure functies met db en clubId als parameter, zonder DOM. firestore.rules bewaakt dezelfde afspraken.

import { collection, doc, getDocsFromServer, query, runTransaction, where } from 'firebase/firestore'
import { perDomein } from './domeingroepen.js'
import { normaliseerRegel } from './onderdelen.js'

export const MAX_TITEL = 80
export const MAX_BESCHRIJVING = 500
export const MAX_PUNTEN = 8
export const MAX_PUNT = 120
export const MAX_VOOR_JOU = 300
export const MAX_TIJD = 300
export const VERSIE_LABEL = { concept: 'Concept', gepubliceerd: 'Gepubliceerd', vervallen: 'Vervallen' }

// De vaste vragen van het sjabloon: pictogram en kop; gelijk op de pagina's, in het venster en in de pdf
export const VRAGEN = { doen: ['lijst', 'Wat ga je doen?'], voorJou: ['persoon', 'Iets voor jou?'], tijd: ['klok', 'Hoeveel tijd kost het?'], betaald: ['euro', 'Wat krijg je ervoor?'], contact: ['envelop', 'Interesse of eerst even sparren?'] }

// Bij een betaalde functie overal dezelfde tekst, zonder bedrag (CK-287; Paul, 29-12-2026)
export const BETAALD_LABEL = 'Betaalde functie'
export const BETAALD_TEKST = 'Met deze functie verdien je iets bij en help je meteen de club. Hoeveel je verdient, vertellen we je als we elkaar spreken.'

export const INHOUD = ['titel', 'domeinId', 'commissieId', 'beschrijving', 'doen', 'voorJou', 'tijd', 'betaald']
const TEKSTEN = ['titel', 'beschrijving', 'doen', 'voorJou', 'tijd']   // wat bij een typefout nog mag veranderen

const kies = (d, velden) => Object.fromEntries(velden.map(k => [k, d[k]]))
const gelijk = (a, b, velden) => velden.every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]))
export const zelfdeInhoud = (a, b) => gelijk(vacatureVelden(a), vacatureVelden(b), INHOUD)

// Een tekstvak met één punt per regel → lijst; een streepje of bolletje ervoor en lege regels vallen weg
export const puntenVan = tekst => String(tekst ?? '').split(/\r\n|\r|\n/).map(r => normaliseerRegel(r).replace(/^[-–—•*](\s+|$)/, '')).filter(Boolean)

// Het tekstvak zet zelf een bolletje voor elke regel (Paul, 29-12-2026). gewist: de laatste toets haalde iets weg; is dat de
// spatie na een bolletje of het regeleinde ervoor, dan komt de regel achter de vorige. Geeft { tekst, plek } (plek: de cursor).
export function metBollen(tekst, plek = tekst.length, gewist = false) {
  const zet = t => {
    const regels = []
    for (const r of (gewist ? t.replace(/([^\n])• /g, '$1 ') : t).split(/\r\n|\r|\n/)) {
      if (gewist && regels.length && /^•(?! )/.test(r)) regels[regels.length - 1] += r.slice(1)
      else regels.push(r.replace(/^\s*•?\s*/, '').replace(/^[-–—*]\s+/, ''))
    }
    return regels.map(r => `• ${r}`).join('\n')
  }
  const uit = zet(tekst)
  return uit === '• ' ? { tekst: '', plek: 0 } : { tekst: uit, plek: Math.min(zet(tekst.slice(0, plek)).length, uit.length) }
}

export function vacatureVelden(v = {}) {
  return {
    titel: normaliseerRegel(v.titel), domeinId: v.domeinId || '', commissieId: v.commissieId || '', beschrijving: normaliseerRegel(v.beschrijving),
    doen: Array.isArray(v.doen) ? v.doen : puntenVan(v.doen),
    // Was op 29-12-2026 kort een lijst met punten; zo'n vacature leest als één tekst
    voorJou: normaliseerRegel(Array.isArray(v.voorJou) ? v.voorJou.join('. ') : v.voorJou), tijd: normaliseerRegel(v.tijd),
    ...(v.betaald === true && { betaald: true }),
  }
}

// Fouten per veld, v genormaliseerd. compleet: alles wat voor publiceren nodig is. commissies: de commissies van de club.
// was: de gepubliceerde versie bij een typefout; dan blijven het evenveel punten.
export function vacatureFouten(v, { compleet = false, domeinIds = null, commissies = null, was = null } = {}) {
  const f = {}
  const teLang = (k, max) => { if (!f[k] && v[k].length > max) f[k] = `Gebruik maximaal ${max} tekens (nu ${v[k].length}).` }
  if (!v.titel) f.titel = 'Vul de naam van de rol in.'
  teLang('titel', MAX_TITEL)
  if (!v.domeinId) f.domeinId = 'Kies een domein.'
  else if (domeinIds && !domeinIds.has(v.domeinId)) f.domeinId = 'Dit domein bestaat niet meer. Kies een ander domein.'
  const commissie = commissies?.find(c => c.id === v.commissieId)
  if (!v.commissieId) f.commissieId = 'Kies een commissie.'
  else if (commissies && !commissie) f.commissieId = 'Deze commissie bestaat niet meer. Kies een andere commissie.'
  else if (compleet && commissies && !commissie.email) f.commissieId = 'Deze commissie heeft nog geen e-mailadres. Vul dat eerst in bij de commissie.'
  if (!v.beschrijving) f.beschrijving = 'Vul een beschrijving in.'
  teLang('beschrijving', MAX_BESCHRIJVING)
  const { doen } = v
  const lang = doen.findIndex(p => p.length > MAX_PUNT)
  if (compleet && !doen.length) f.doen = 'Vul minimaal één punt in.'
  else if (doen.length > MAX_PUNTEN) f.doen = `Gebruik maximaal ${MAX_PUNTEN} punten (nu ${doen.length}).`
  else if (lang >= 0) f.doen = `Punt ${lang + 1} heeft meer dan ${MAX_PUNT} tekens (nu ${doen[lang].length}).`
  else if (was && doen.length !== was.doen.length) f.doen = `Houd ${was.doen.length === 1 ? '1 punt' : `${was.doen.length} punten`}. Een punt erbij of eraf kan alleen in een nieuwe versie.`
  if (compleet && !v.voorJou) f.voorJou = 'Vul in voor wie deze rol iets is.'
  teLang('voorJou', MAX_VOOR_JOU)
  if (compleet && !v.tijd) f.tijd = 'Vul in hoeveel tijd het kost.'
  teLang('tijd', MAX_TIJD)
  return f
}

export const conceptVan = v => (v.versies || []).find(x => x.status === 'concept') || null
export const gepubliceerdeVan = v => (v.versies || []).find(x => x.status === 'gepubliceerd') || null
export const vervallenVan = v => (v.versies || []).filter(x => x.status === 'vervallen')

const opTitel = (a, b) => a.titel.localeCompare(b.titel, 'nl') || a.id.localeCompare(b.id)
// Per domein de vacatures op titel: { domein, items }
export const vacaturesPerDomein = (lijst, domeinen) => perDomein([...lijst].sort(opTitel), domeinen)

const kolom = (db, clubId) => collection(db, 'clubs', clubId, 'vacatures')
const versieRef = (ref, nummer) => doc(ref, 'versies', String(nummer))
const metVelden = d => ({ ...d.data(), ...vacatureVelden(d.data()) })
const metId = d => ({ id: d.id, ...metVelden(d) })

// Voor elk lid: alleen wat open staat
export const laadOpenVacatures = async (db, clubId) =>
  (await getDocsFromServer(query(kolom(db, clubId), where('status', '==', 'open')))).docs.map(metId)

// Voor wie vacatures beheert: alles, elk met versies (nieuwste eerst)
export async function laadVacatures(db, clubId) {
  const docs = (await getDocsFromServer(kolom(db, clubId))).docs
  const versies = await Promise.all(docs.map(d => getDocsFromServer(collection(d.ref, 'versies'))))
  return docs.map((d, i) => ({ ...metId(d), versies: versies[i].docs.map(metVelden).sort((a, b) => b.nummer - a.nummer) }))
}

// Hoeveel vacatures horen bij dit domein of deze commissie (veld 'domeinId' of 'commissieId')? Ook een concept telt mee.
export async function telVacaturesVan(db, clubId, veld, id) {
  return (await laadVacatures(db, clubId)).filter(v => v[veld] === id || conceptVan(v)?.[veld] === id).length
}

const metWebsite = aan => (aan ? { website: true } : {})

async function leesVacature(tx, ref) {
  const s = await tx.get(ref)
  if (!s.exists()) throw { code: 'not-found' }
  return s.data()
}

// Een concept opslaan of publiceren; geeft { id, nummer }.
// id leeg: nieuwe vacature. id zonder concept: een nieuwe versie na `vanaf` (het nummer dat nu is gepubliceerd).
// concept: de versie zoals de gebruiker hem zag. door: naam of e-mailadres van de gebruiker, zoals in het inlogbewijs.
// website: ook op de clubwebsite; undefined = zoals het was. Telt alleen bij publiceren.
// Fouten: not-found, concept-bestaat (iemand anders begon al) en intussen-gewijzigd.
export async function bewaarVacature(db, clubId, { id = null, concept = null, vanaf = 0, velden, publiceren = false, website, door, vandaag }) {
  const inhoud = vacatureVelden(velden)
  const ref = id ? doc(kolom(db, clubId), id) : doc(kolom(db, clubId))
  const nummer = concept?.nummer || (id ? vanaf + 1 : 1)
  await runTransaction(db, async tx => {
    const nu = id ? await leesVacature(tx, ref) : null
    const versie = id ? await tx.get(versieRef(ref, nummer)) : null
    const vorige = nummer > 1 ? await tx.get(versieRef(ref, nummer - 1)) : null
    if (concept) {
      if (!versie.exists()) throw { code: 'not-found' }
      if (versie.data().status !== 'concept' || versie.data().gemaaktDoor !== concept.gemaaktDoor || !zelfdeInhoud(versie.data(), concept)) throw { code: 'intussen-gewijzigd' }
    } else if (id) {
      if (nu.nummer !== vanaf || nu.status === 'concept') throw { code: 'intussen-gewijzigd' }
      if (versie.exists()) throw { code: 'concept-bestaat' }
    }
    tx.set(versieRef(ref, nummer), {
      ...inhoud, nummer, status: publiceren ? 'gepubliceerd' : 'concept',
      gemaaktDoor: concept?.gemaaktDoor || door, gemaaktOp: concept?.gemaaktOp || vandaag, gepubliceerdOp: publiceren ? vandaag : '',
    })
    if (publiceren && vorige) tx.set(vorige.ref, { ...vorige.data(), status: 'vervallen' })
    // Een later concept verandert niets aan wat leden zien. Een nieuwe versie van een open vacature houdt de datum (CK-276).
    const openSinds = !publiceren ? '' : nu?.status === 'open' ? nu.openSinds || vorige.data().gepubliceerdOp : vandaag
    if (publiceren || nummer === 1) tx.set(ref, { ...inhoud, nummer, status: publiceren ? 'open' : 'concept', openSinds, ...metWebsite(publiceren && (website ?? nu?.website)) })
  })
  return { id: ref.id, nummer }
}

// Alleen de teksten van de gepubliceerde versie; versie, datum, maker, domein en commissie blijven gelijk
export async function herstelTypefout(db, clubId, id, was, velden) {
  const ref = doc(kolom(db, clubId), id)
  await runTransaction(db, async tx => {
    const nu = await leesVacature(tx, ref)
    const versie = await tx.get(versieRef(ref, was.nummer))
    if (nu.nummer !== was.nummer || !versie.exists() || !zelfdeInhoud(versie.data(), was)) throw { code: 'intussen-gewijzigd' }
    const teksten = kies(vacatureVelden(velden), TEKSTEN)
    tx.set(versie.ref, { ...versie.data(), ...teksten })
    tx.set(ref, { ...nu, ...teksten })
  })
}

// Een gepubliceerde vacature sluiten of opnieuw openen; bij heropenen begint Open sinds opnieuw (Paul, 29-12-2026).
// Sluiten haalt haar ook van de clubwebsite; bij heropenen kies je opnieuw (CK-274).
export async function zetOpen(db, clubId, id, open, vandaag, website = false) {
  const ref = doc(kolom(db, clubId), id)
  await runTransaction(db, async tx => {
    const { website: _, ...nu } = await leesVacature(tx, ref)
    if (nu.status === 'concept') throw { code: 'intussen-gewijzigd' }
    tx.set(ref, { ...nu, status: open ? 'open' : 'gesloten', openSinds: open ? vandaag : '', ...metWebsite(open && website) })
  })
}

// Een open vacature op de clubwebsite zetten of eraf halen, zonder nieuwe versie (CK-274)
export async function zetWebsite(db, clubId, id, aan) {
  const ref = doc(kolom(db, clubId), id)
  await runTransaction(db, async tx => {
    const { website: _, ...nu } = await leesVacature(tx, ref)
    if (nu.status !== 'open') throw { code: 'intussen-gewijzigd' }
    tx.set(ref, { ...nu, ...metWebsite(aan) })
  })
}

// Een concept weg. Is er nooit iets gepubliceerd, dan gaat de hele vacature weg.
export async function verwijderConcept(db, clubId, id, nummer) {
  const ref = doc(kolom(db, clubId), id)
  await runTransaction(db, async tx => {
    const nu = await leesVacature(tx, ref)
    const versie = await tx.get(versieRef(ref, nummer))
    if (!versie.exists()) throw { code: 'not-found' }
    if (versie.data().status !== 'concept') throw { code: 'intussen-gewijzigd' }
    tx.delete(versie.ref)
    if (nu.status === 'concept') tx.delete(ref)
  })
}
