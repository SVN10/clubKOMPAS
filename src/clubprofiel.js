// Clubprofiel veilig opslaan (CK-019): twee beheerders kunnen het tegelijk open hebben. Alleen de velden die in het venster
// echt gewijzigd zijn, worden geschreven, op de versie die nu op de server staat. Wijzigde iemand anders intussen hetzelfde
// veld, dan wordt er niets opgeslagen: { code: 'profiel-intussen-gewijzigd' }.
import { doc, runTransaction } from 'firebase/firestore'

const gelijk = (a, b) => (a || '') === (b || '')

// was: het profiel zoals het venster het toonde. velden: de waarden uit het venster; logo '' = weghalen.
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
      if (k === 'logo' && !velden.logo) delete nieuw.logo
      else nieuw[k] = velden[k]
    }
    if (anders.length) t.set(ref, nieuw)
    return nieuw
  })
}
