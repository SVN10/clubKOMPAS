// Clubprofiel veilig opslaan (CK-019): twee beheerders kunnen het tegelijk open hebben. Alleen de velden die in het venster
// echt gewijzigd zijn, worden geschreven, op de versie die nu op de server staat. Wijzigde iemand anders intussen hetzelfde
// veld, dan wordt er niets opgeslagen: { code: 'profiel-intussen-gewijzigd' }.
import { doc, runTransaction } from 'firebase/firestore'

// Logo en logo voor donkere modus samen; zelfde grens als logosPassen in firestore.rules (CK-235)
const LOGOS_MAX_TEKENS = 1000000
const LOGO_VELDEN = ['logo', 'logoDonker']

const gelijk = (a, b) => (a || '') === (b || '')

// was: het profiel zoals het venster het toonde. velden: de waarden uit het venster; logo of logoDonker '' = weghalen.
// Geeft het nieuwe profiel, dus ook met wat een ander intussen wijzigde.
export async function bewaarClubprofiel(db, clubId, { was, velden }) {
  const ref = doc(db, 'clubs', clubId, 'instellingen', 'profiel')
  const anders = Object.keys(velden).filter(k => !gelijk(velden[k], was?.[k]))
  return runTransaction(db, async t => {
    const s = await t.get(ref)
    const nu = s.exists() ? s.data() : {}
    if (anders.some(k => !gelijk(nu[k], was?.[k]) && !gelijk(nu[k], velden[k]))) throw { code: 'profiel-intussen-gewijzigd' }
    const { seizoen, ...nieuw } = nu   // het oude veld seizoen kennen de regels niet meer (Paul, 18-12-2026)
    for (const k of anders) {
      if (LOGO_VELDEN.includes(k) && !velden[k]) delete nieuw[k]
      else nieuw[k] = velden[k]
    }
    if (LOGO_VELDEN.some(k => anders.includes(k))
      && (nieuw.logo || '').length + (nieuw.logoDonker || '').length > LOGOS_MAX_TEKENS) throw { code: 'logos-te-groot' }
    if (anders.length) t.set(ref, nieuw)
    return nieuw
  })
}
