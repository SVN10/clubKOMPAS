// Gebruikers en hun toegang (CK-226). Per gebruiker één document clubs/{clubId}/leden/{uid} met rol, email en toegevoegdOp, en bij
// een coördinator onderdelen: wat hij of zij mag aanpassen. Een beheerder wijzigt de rol of trekt de toegang in, nooit van
// zichzelf: zo blijft er een beheerder over. Een account aanmaken gaat nog in de Firebase-console (README).
// De app verbergt knoppen voor het gemak; firestore.rules (magOnderdeel) bewaakt de rechten.
import { collection, doc, getDocsFromServer, updateDoc, deleteDoc, deleteField } from 'firebase/firestore'

export const ROLLEN = [['beheerder', 'Beheerder'], ['coordinator', 'Coördinator'], ['lezer', 'Lezer']]
// Zelfde sleutels als geldigeToegang in firestore.rules
export const TOEGANG_ONDERDELEN = [['activiteiten', 'Activiteiten'], ['projecten', 'Projecten'], ['samenwerkingen', 'Samenwerkingen'], ['bibliotheek', 'Bibliotheek']]

const ROL_LABEL = Object.fromEntries(ROLLEN)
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
    ...(Object.hasOwn(ROL_LABEL, rol) ? {} : { rol: 'Kies een rol.' }),
    ...(rol === 'coordinator' && !onderdelen.length ? { onderdelen: 'Kies minimaal één onderdeel, of kies de rol Lezer.' } : {}),
  }
}

// Gesorteerd: beheerders, coördinatoren, lezers; daarbinnen op e-mailadres
export async function laadGebruikers(db, clubId) {
  const snap = await getDocsFromServer(collection(db, 'clubs', clubId, 'leden'))
  const plek = r => ROLLEN.findIndex(([k]) => k === r)
  return snap.docs.map(d => ({ uid: d.id, email: typeof d.data().email === 'string' ? d.data().email : '', ...toegangVan(d.data()) }))
    .sort((a, b) => plek(a.rol) - plek(b.rol) || a.email.localeCompare(b.email, 'nl'))
}

// Bestaat de gebruiker niet meer, dan geeft Firestore { code: 'not-found' } of weigeren de regels
export async function bewaarToegang(db, clubId, uid, { rol, onderdelen }) {
  await updateDoc(doc(db, 'clubs', clubId, 'leden', uid), {
    rol, onderdelen: rol === 'coordinator' ? SLEUTELS.filter(k => onderdelen.includes(k)) : deleteField(),
  })
}

export async function trekToegangIn(db, clubId, uid) {
  await deleteDoc(doc(db, 'clubs', clubId, 'leden', uid))
}
