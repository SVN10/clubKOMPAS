// Gebruikers en hun toegang (CK-226). Per gebruiker één document clubs/{clubId}/leden/{uid} met rol, email en toegevoegdOp, en bij
// een coördinator onderdelen: wat hij of zij mag aanpassen. Een beheerder wijzigt de rol of trekt de toegang in, nooit van
// zichzelf: zo blijft er een beheerder over. Een beheerder voegt ook gebruikers toe (CK-227). Intrekken zet de rol op 'geen': het
// document blijft staan, zodat een beheerder de toegang kan teruggeven. Account en gegevens echt weghalen doet SVN10 (README).
// De app verbergt knoppen voor het gemak; firestore.rules (magOnderdeel) bewaakt de rechten.
import { collection, doc, getDocsFromServer, updateDoc, deleteField, serverTimestamp, runTransaction } from 'firebase/firestore'

export const ROLLEN = [['beheerder', 'Beheerder'], ['coordinator', 'Coördinator'], ['lezer', 'Lezer']]
// Zelfde sleutels als geldigeToegang in firestore.rules
export const TOEGANG_ONDERDELEN = [['activiteiten', 'Activiteiten'], ['projecten', 'Projecten'], ['samenwerkingen', 'Samenwerkingen'], ['bibliotheek', 'Bibliotheek']]

const ROL_LABEL = { ...Object.fromEntries(ROLLEN), geen: 'Geen toegang' }   // 'geen' kies je niet; dat doet Toegang intrekken
const SLEUTELS = TOEGANG_ONDERDELEN.map(([k]) => k)

// Rechten uit het ledendocument. Niet trimmen: de regels vergelijken letterlijk (P0d). Een onbekende of lege rol is lezer.
export function toegangVan(data) {
  const rol = typeof data?.rol === 'string' && Object.hasOwn(ROL_LABEL, data.rol) ? data.rol : 'lezer'
  const lijst = rol === 'coordinator' && Array.isArray(data.onderdelen) ? data.onderdelen : []
  return { rol, onderdelen: SLEUTELS.filter(k => lijst.includes(k)) }
}

export const magOnderdeel = (toegang, onderdeel) =>
  toegang?.rol === 'beheerder' || (toegang?.rol === 'coordinator' && toegang.onderdelen.includes(onderdeel))

export function toegangTekst({ rol, onderdelen }) {
  if (rol !== 'coordinator') return ROL_LABEL[rol]
  return `${ROL_LABEL[rol]}: ${TOEGANG_ONDERDELEN.filter(([k]) => onderdelen.includes(k)).map(([, n]) => n).join(', ') || 'geen onderdelen'}`
}

export function toegangFouten({ rol, onderdelen }) {
  return {
    ...(ROLLEN.some(([k]) => k === rol) ? {} : { rol: 'Kies een rol.' }),
    ...(rol === 'coordinator' && !onderdelen.length ? { onderdelen: 'Kies minimaal één onderdeel, of kies de rol Lezer.' } : {}),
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

// Bestaat de gebruiker niet meer, dan geeft Firestore { code: 'not-found' } of weigeren de regels
export async function bewaarToegang(db, clubId, uid, { rol, onderdelen }) {
  await updateDoc(doc(db, 'clubs', clubId, 'leden', uid), {
    rol, onderdelen: rol === 'coordinator' ? SLEUTELS.filter(k => onderdelen.includes(k)) : deleteField(),
  })
}

export const trekToegangIn = (db, clubId, uid) => bewaarToegang(db, clubId, uid, { rol: 'geen', onderdelen: [] })

// Nieuwe gebruiker: eerst het account (maakAccount uit firebase.js), dan beide documenten in één keer. Lukt dat niet, dan gaat het
// account weer weg, zodat het adres niet bezet blijft. Daarna de e-mail om een wachtwoord te kiezen; mislukt die, dan blijft de
// gebruiker staan en kan de beheerder hem opnieuw sturen. Geeft { uid, gemaild }.
export async function voegGebruikerToe(db, clubId, { email, rol, onderdelen }, { maakAccount, stuurMail }) {
  const account = await maakAccount(email)
  try {
    // Een transactie en geen batch: zonder verbinding mislukt die, in plaats van later alsnog door te gaan
    const koppel = () => runTransaction(db, async t => {
      t.set(doc(db, 'clubs', clubId, 'leden', account.uid), {
        rol, email, toegevoegdOp: serverTimestamp(),
        ...(rol === 'coordinator' ? { onderdelen: SLEUTELS.filter(k => onderdelen.includes(k)) } : {}),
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
