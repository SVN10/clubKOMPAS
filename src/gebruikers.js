// Gebruikers en hun toegang (CK-226). Per gebruiker één document clubs/{clubId}/leden/{uid} met rol, email en toegevoegdOp, en bij
// een coördinator onderdelen: wat hij of zij mag aanpassen. Een beheerder wijzigt de rol of trekt de toegang in, nooit van
// zichzelf: zo blijft er een beheerder over. Een beheerder voegt ook gebruikers toe (CK-227). Intrekken zet de rol op 'geen': het
// document blijft staan, zodat een beheerder de toegang kan teruggeven. Account en gegevens echt weghalen doet SVN10 (README).
// commissies (CK-228): staat dat veld er, dan mag een coördinator alleen activiteiten en vacatures (CK-273) van die commissies aanpassen; anders geldt de
// toegang voor de hele club.
// De app verbergt knoppen voor het gemak; firestore.rules (magOnderdeel) bewaakt de rechten.
import { collection, doc, getDocsFromServer, updateDoc, deleteField, serverTimestamp, runTransaction } from 'firebase/firestore'

export const ROLLEN = [['beheerder', 'Beheerder'], ['coordinator', 'Coördinator'], ['lezer', 'Lezer']]
// Zelfde sleutels als geldigeToegang in firestore.rules
export const TOEGANG_ONDERDELEN = [['activiteiten', 'Activiteiten'], ['projecten', 'Projecten'], ['samenwerkingen', 'Samenwerkingen'], ['bibliotheek', 'Bibliotheek'], ['vacatures', 'Vacatures']]
// Wat ook voor alleen bepaalde commissies kan (CK-228, CK-273); zelfde lijst als geldigeCommissiekeuze in firestore.rules
export const PER_COMMISSIE = ['activiteiten', 'vacatures']

const ROL_LABEL = { ...Object.fromEntries(ROLLEN), geen: 'Geen toegang' }   // 'geen' kies je niet; dat doet Toegang intrekken
const MAX_COMMISSIES = 30   // zelfde grens als geldigeCommissiekeuze in firestore.rules
const SLEUTELS = TOEGANG_ONDERDELEN.map(([k]) => k)

// Rechten uit het ledendocument. Niet trimmen: de regels vergelijken letterlijk (P0d). Een onbekende of lege rol is lezer.
export function toegangVan(data) {
  const rol = typeof data?.rol === 'string' && Object.hasOwn(ROL_LABEL, data.rol) ? data.rol : 'lezer'
  const lijst = rol === 'coordinator' && Array.isArray(data.onderdelen) ? data.onderdelen : []
  const onderdelen = SLEUTELS.filter(k => lijst.includes(k))
  if (rol !== 'coordinator' || !Object.hasOwn(data, 'commissies')) return { rol, onderdelen }
  return { rol, onderdelen: onderdelen.filter(k => PER_COMMISSIE.includes(k)), commissies: Array.isArray(data.commissies) ? data.commissies.filter(c => typeof c === 'string') : [] }
}

export const magOnderdeel = (toegang, onderdeel) =>
  toegang?.rol === 'beheerder' || (toegang?.rol === 'coordinator' && toegang.onderdelen.includes(onderdeel))

// Mag deze activiteit (en haar uitvoeringen) of deze vacature aangepast worden? Zelfde uitkomst als vanEigenCommissie en
// magVacature in firestore.rules
export const magActiviteitVan = (toegang, commissieId) =>
  magVanCommissie(toegang, 'activiteiten', commissieId)
export const magVacatureVan = (toegang, commissieId) => magVanCommissie(toegang, 'vacatures', commissieId)
const magVanCommissie = (toegang, onderdeel, commissieId) =>
  magOnderdeel(toegang, onderdeel) && (!toegang.commissies || (!!commissieId && toegang.commissies.includes(commissieId)))

// commissieLijst: de commissies van de club met id en naam; null = (nog) niet geladen, dan alleen het aantal
export function toegangTekst({ rol, onderdelen, commissies }, commissieLijst = null) {
  if (rol !== 'coordinator') return ROL_LABEL[rol]
  if (commissies) {
    const namen = commissieLijst?.filter(c => commissies.includes(c.id)).map(c => c.naam)
    const weg = commissieLijst ? commissies.length - namen.length : 0
    const tekst = namen ? [...namen, ...(weg ? [weg === 1 ? '1 verwijderde commissie' : `${weg} verwijderde commissies`] : [])].join(', ')
      : commissies.length === 1 ? '1 commissie' : `${commissies.length} commissies`
    return `${ROL_LABEL[rol]}: ${TOEGANG_ONDERDELEN.filter(([k]) => onderdelen.includes(k)).map(([, n]) => n).join(' en ') || 'niets'} van ${tekst || 'geen commissie'}`
  }
  return `${ROL_LABEL[rol]}: ${TOEGANG_ONDERDELEN.filter(([k]) => onderdelen.includes(k)).map(([, n]) => n).join(', ') || 'geen onderdelen'}`
}

export function toegangFouten({ rol, onderdelen, commissies }) {
  return {
    ...(ROLLEN.some(([k]) => k === rol) ? {} : { rol: 'Kies een rol.' }),
    ...(rol === 'coordinator' && commissies && !commissies.length ? { commissies: 'Kies minimaal één commissie.' } : {}),
    ...(rol === 'coordinator' && commissies?.length > MAX_COMMISSIES ? { commissies: `Kies hooguit ${MAX_COMMISSIES} commissies, of kies Hele club.` } : {}),
    ...(rol === 'coordinator' && !onderdelen.some(k => !commissies || PER_COMMISSIE.includes(k)) ? { onderdelen: 'Kies minimaal één onderdeel, of kies de rol Lezer.' } : {}),
  }
}

// Gesorteerd: beheerders, coördinatoren, lezers, zonder toegang; daarbinnen op e-mailadres
export async function laadGebruikers(db, clubId) {
  const snap = await getDocsFromServer(collection(db, 'clubs', clubId, 'leden'))
  const volgorde = Object.keys(ROL_LABEL)
  const plek = r => volgorde.indexOf(r)
  return snap.docs.map(d => ({ uid: d.id, email: typeof d.data().email === 'string' ? d.data().email : '', ...toegangVan(d.data()) }))
    .sort((a, b) => plek(a.rol) - plek(b.rol) || a.email.localeCompare(b.email, 'nl'))
}

// De velden bij een rol; bij commissies horen alleen Activiteiten en Vacatures
function toegangVelden({ rol, onderdelen, commissies }) {
  if (rol !== 'coordinator') return { rol }
  const mag = SLEUTELS.filter(k => onderdelen.includes(k) && (!commissies || PER_COMMISSIE.includes(k)))
  return commissies ? { rol, onderdelen: mag, commissies: [...new Set(commissies)] } : { rol, onderdelen: mag }
}

// Bestaat de gebruiker niet meer, dan geeft Firestore { code: 'not-found' } of weigeren de regels
export async function bewaarToegang(db, clubId, uid, toegang) {
  await updateDoc(doc(db, 'clubs', clubId, 'leden', uid), { onderdelen: deleteField(), commissies: deleteField(), ...toegangVelden(toegang) })
}

export const trekToegangIn = (db, clubId, uid) => bewaarToegang(db, clubId, uid, { rol: 'geen', onderdelen: [] })

// Nieuwe gebruiker: eerst het account (maakAccount uit firebase.js), dan beide documenten in één keer. Lukt dat niet, dan gaat het
// account weer weg, zodat het adres niet bezet blijft. Daarna de e-mail om een wachtwoord te kiezen; mislukt die, dan blijft de
// gebruiker staan en kan de beheerder hem opnieuw sturen. Geeft { uid, gemaild }.
export async function voegGebruikerToe(db, clubId, { email, ...toegang }, { maakAccount, stuurMail }) {
  const account = await maakAccount(email)
  try {
    // Een transactie en geen batch: zonder verbinding mislukt die, in plaats van later alsnog door te gaan
    const koppel = () => runTransaction(db, async t => {
      t.set(doc(db, 'clubs', clubId, 'leden', account.uid), {
        ...toegangVelden(toegang), email, toegevoegdOp: serverTimestamp(),
      })
      t.set(doc(db, 'gebruikers', account.uid), { clubId })
    })
    try {
      await koppel()
    } catch (e) {
      await account.ongedaan().catch(() => {})
      throw e
    }
  } finally {
    await account.klaar()
  }
  const gemaild = await stuurMail(email).then(() => true, () => false)
  return { uid: account.uid, gemaild }
}
