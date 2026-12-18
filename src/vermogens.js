// Vermogens (CK-020), modellaag: naamregels en het schrijfprotocol dat de Firestore-regels verwachten.
// Gedeeld door de app, de scripts (inrichten/controleren) en de regeltests met de emulator.
// Sinds CK-185 beheer je vermogens in het formulier van het domein: bewaarDomein schrijft het domein en al zijn
// vermogens (met hun naamdocumenten) in één batch. Er is geen teller op het domein meer.

import { collection, doc, getDoc, getDocsFromServer, getCountFromServer, query, where, runTransaction, writeBatch, deleteField } from 'firebase/firestore'

export const NAAM_MIN = 2
export const NAAM_MAX = 100
export const KAN_VERMOGENS = new Set(['pijler', 'domein'])

const LETTER = 'a-zA-Z0-9À-ÖØ-öø-ÿ'
const EERSTE_TEKEN = new RegExp(`^[${LETTER}]`)
const ONZICHTBAAR = /[\p{Extended_Pictographic}\p{Cf}\p{Cc}]/u

export function normaliseerVermogensnaam(naam) {
  return String(naam ?? '').normalize('NFC').trim().replace(/\s+/g, ' ')
}
export const normaliseerNaam = normaliseerVermogensnaam

export function naamSleutel(naam) {
  return naam.toLowerCase()
}

function opsomming(delen) {
  return delen.length < 2 ? delen.join('') : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`
}

// Naamregels met een eigen tekenset: extra = tekens bovenop letters, cijfers en spatie (het '-' blijft achteraan)
export function maakNaamregels(extra) {
  const geldigeNaam = new RegExp(`^[${LETTER}][${LETTER} ${extra}-]*$`)
  const geldigTeken = new RegExp(`[${LETTER} ${extra}-]`)
  const toonbaar = [...extra].filter(t => t !== '&' && t !== "'")
  const staart = `Gebruik letters (ook met accent, zoals é, ë of ç), cijfers, spaties en & ' - ${toonbaar.join(' ')}`
  const geldig = naam => {
    const n = [...naam].length
    return n >= NAAM_MIN && n <= NAAM_MAX && geldigeNaam.test(naam)
  }
  // Veldfout voor een (al genormaliseerde) naam, of '' als hij voldoet. Volgorde: tekens, eerste teken, lengte.
  const fout = naam => {
    if (!naam) return 'Vul een naam in.'
    const tekens = [...naam]
    if (tekens.some(t => ONZICHTBAAR.test(t))) {
      return `Er staat een teken in de naam dat niet kan, bijvoorbeeld een emoji. ${staart}`
    }
    const fouteTekens = [...new Set(tekens.filter(t => !geldigTeken.test(t)))]
    if (fouteTekens.length === 1) return `Het teken ${fouteTekens[0]} kan niet in een naam. ${staart}`
    if (fouteTekens.length > 1) return `De tekens ${opsomming(fouteTekens.slice(0, 3))} kunnen niet in een naam. ${staart}`
    if (!EERSTE_TEKEN.test(naam)) return 'Begin de naam met een letter of cijfer.'
    if (tekens.length < NAAM_MIN) return `Een naam heeft minimaal ${NAAM_MIN} tekens.`
    if (tekens.length > NAAM_MAX) return `Een naam heeft maximaal ${NAAM_MAX} tekens. Nu zijn het er ${tekens.length}.`
    return ''
  }
  return { geldig, fout }
}

const VERMOGENSNAAM = maakNaamregels("&'.,()+")

export function geldigeVermogensnaam(naam) {
  return VERMOGENSNAAM.geldig(naam)
}

export function vermogensnaamFout(naam) {
  return VERMOGENSNAAM.fout(naam)
}

// Een id dat als documentnaam kan (oude of beschadigde data kan iets anders bevatten)
export function bruikbaarId(id) {
  return typeof id === 'string' && id.length > 0 && id.length <= 1500 && !id.includes('/') && id !== '.' && id !== '..' && !/^__.*__$/.test(id)
}

const refs = (db, clubId) => ({
  vermogens: collection(db, 'clubs', clubId, 'vermogens'),
  vermogen: id => doc(db, 'clubs', clubId, 'vermogens', id),
  naam: naam => doc(db, 'clubs', clubId, 'vermogensnamen', naamSleutel(naam)),
  domein: id => doc(db, 'clubs', clubId, 'structuurelementen', id),
})

export async function laadVermogens(db, clubId) {
  const snap = await getDocsFromServer(collection(db, 'clubs', clubId, 'vermogens'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function hoogsteVolgorde(db, clubId, domeinId) {
  const snap = await getDocsFromServer(query(collection(db, 'clubs', clubId, 'vermogens'), where('domeinId', '==', domeinId)))
  return snap.docs.reduce((m, d) => (Number.isInteger(d.data().volgorde) ? Math.max(m, d.data().volgorde) : m), 0)
}


// Gooit dubbel-vermogen (met domeinnaam) of naam-bezet (naamdocument zonder vermogen). lees = tx.get of getDoc.
async function gooiDubbel(lees, r, naamSnap, doelDomeinId, extra = {}) {
  const bestaandId = naamSnap.data()?.vermogenId
  let vermogen = null
  let domein = null
  if (bruikbaarId(bestaandId)) {
    const v = await lees(r.vermogen(bestaandId))
    if (v.exists()) {
      vermogen = v.data()
      if (bruikbaarId(vermogen.domeinId)) {
        const d = await lees(r.domein(vermogen.domeinId))
        domein = d.exists() ? d.data() : null
      }
    }
  }
  if (!vermogen) throw { code: 'naam-bezet', ...extra }
  throw {
    code: 'dubbel-vermogen', ...extra,
    domeinNaam: typeof domein?.naam === 'string' ? domein.naam : '', zelfdeDomein: vermogen.domeinId === doelDomeinId,
  }
}

function controleerDoeldomein(snap) {
  if (!snap.exists()) throw { code: 'domein-weg' }
  if (!KAN_VERMOGENS.has(snap.data().type)) throw { code: 'domein-overkoepelend', domeinNaam: snap.data().naam || '' }
}

// Een transactie die na herhaalde pogingen opgeeft, kan in de web-SDK ook failed-precondition of
// already-exists geven. Dat is hier altijd "iemand anders wijzigde dit tegelijk", nooit "bestaat niet meer".
async function transactie(db, functie) {
  try {
    return await runTransaction(db, functie)
  } catch (e) {
    if (e?.code === 'failed-precondition' || e?.code === 'already-exists') throw { code: 'aborted', oorzaak: e }
    throw e
  }
}

// Eén vermogen toevoegen (inrichtscript en tests): vermogen en naamdocument in één transactie
export async function voegVermogenToe(db, clubId, { naam, domeinId }) {
  const r = refs(db, clubId)
  const vRef = doc(r.vermogens)
  const dRef = r.domein(domeinId)
  const nRef = r.naam(naam)
  const volgorde = (await hoogsteVolgorde(db, clubId, domeinId)) + 1
  await transactie(db, async tx => {
    const [dSnap, nSnap] = [await tx.get(dRef), await tx.get(nRef)]
    if (nSnap.exists()) await gooiDubbel(ref => tx.get(ref), r, nSnap, domeinId)
    controleerDoeldomein(dSnap)
    tx.set(vRef, { naam, domeinId, volgorde })
    tx.set(nRef, { vermogenId: vRef.id })
  })
  return { id: vRef.id, volgorde }
}

// ── Het blok Vermogens in het formulier van het domein (CK-185) ──
// Een regel: { sleutel, id ('' = nieuw), naam, domeinId ('' = dit domein, anders het domein waar hij heen gaat) }.

export const NAAM_DUBBEL = 'Deze naam staat al op regel'

export function sorteerVermogens(lijst) {
  const v = x => (Number.isInteger(x.volgorde) ? x.volgorde : Infinity)
  return lijst.sort((a, b) => (v(a) === v(b) ? 0 : v(a) - v(b)) || String(a.naam).localeCompare(String(b.naam), 'nl'))
}

// Fouten per regel, in de volgorde van het formulier: [{ naam? }]. De namen zijn al genormaliseerd.
export function vermogenRegelFouten(regels) {
  const eerste = new Map()
  return regels.map((r, i) => {
    const fout = vermogensnaamFout(r.naam)
    if (fout) return { naam: fout }
    const s = naamSleutel(r.naam)
    if (eerste.has(s)) return { naam: `${NAAM_DUBBEL} ${eerste.get(s)}.` }
    eerste.set(s, i + 1)
    return {}
  })
}

// Verschil tussen de vermogens bij het openen (oud, op volgorde) en de regels bij opslaan.
// gewijzigd: andere naam en/of ander domein. volgordeAnders: wat blijft staat onderling anders.
export function vermogenWijzigingen(oud, regels) {
  const perId = new Map(oud.map(v => [v.id, v]))
  const gezien = new Set()
  const nieuw = []
  const gewijzigd = []
  for (const r of regels) {
    const o = r.id ? perId.get(r.id) : null
    if (!o || gezien.has(r.id)) { nieuw.push({ ...r, id: '' }); continue }
    gezien.add(r.id)
    if (o.naam !== r.naam || r.domeinId) gewijzigd.push(r)
  }
  const blijftHier = regels.filter(r => r.id && perId.has(r.id) && !r.domeinId).map(r => r.id)
  const oudeVolgorde = oud.map(v => v.id).filter(id => blijftHier.includes(id))
  return {
    nieuw, gewijzigd,
    verplaatst: gewijzigd.filter(r => r.domeinId).length + nieuw.filter(r => r.domeinId).length,
    weg: [...perId.keys()].filter(id => !gezien.has(id)),
    volgordeAnders: blijftHier.some((id, i) => id !== oudeVolgorde[i]),
  }
}

export const heeftVermogenWijzigingen = w => !!(w.nieuw.length || w.gewijzigd.length || w.weg.length || w.volgordeAnders)

// "2 vermogens toegevoegd, 1 verplaatst, 1 verwijderd"; alleen een andere volgorde heeft een eigen tekst; '' als er niets is
export function vermogenWijzigingTekst({ toegevoegd = 0, gewijzigd = 0, verplaatst = 0, verwijderd = 0, volgordeAnders = false }) {
  const tekst = [[toegevoegd, 'toegevoegd'], [gewijzigd, 'gewijzigd'], [verplaatst, 'verplaatst'], [verwijderd, 'verwijderd']]
    .filter(([n]) => n > 0)
    .map(([n, woord], i) => `${i === 0 ? (n === 1 ? '1 vermogen' : `${n} vermogens`) : n} ${woord}`)
    .join(', ')
  return tekst || (volgordeAnders ? 'volgorde van de vermogens gewijzigd' : '')
}

// Altijd van de server: zonder verbinding geeft getDocs een lege lijst, en dan lijkt een domein leeg
const vanDomein = (db, clubId, domeinId) => query(collection(db, 'clubs', clubId, 'vermogens'), where('domeinId', '==', domeinId))
export async function laadVermogensVanDomein(db, clubId, domeinId) {
  return sorteerVermogens((await getDocsFromServer(vanDomein(db, clubId, domeinId))).docs.map(d => ({ id: d.id, ...d.data() })))
}

async function telActiviteiten(db, clubId, vermogenId) {
  const q = query(collection(db, 'clubs', clubId, 'activiteiten'), where('vermogenIds', 'array-contains', vermogenId))
  return (await getCountFromServer(q)).data().count
}

// Welke van deze vermogens hebben nog activiteiten? Geeft [{ id, naam, aantal }], vers van de server.
export async function vermogensMetActiviteiten(db, clubId, vermogens) {
  const aantallen = await Promise.all(vermogens.map(v => telActiviteiten(db, clubId, v.id)))
  return vermogens.map((v, i) => ({ id: v.id, naam: v.naam, aantal: aantallen[i] })).filter(x => x.aantal > 0)
}

const MAX_SCHRIJF = 500
const CONFLICTEN = [
  'not-found', 'domein-heeft-vermogens', 'vermogen-intussen-weg', 'vermogen-heeft-activiteiten', 'domein-weg',
  'domein-overkoepelend', 'dubbel-vermogen', 'naam-bezet', 'naam-nog-bezet',
]
const OUDE_TELLER = ['aantalVermogens', 'laatsteVermogenId']

// Het domein en alle wijzigingen aan zijn vermogens in één batch: alles of niets.
// id = null: nieuw domein. velden: { type, naam, hashtag, bestuursfunctieId, icoon }.
// was: het domein bij het openen (bij een id). Alleen velden die daarvan afwijken worden geschreven. Een oude
// omschrijving (CK-179), bevat bij een ander type dan overkoepelend (CK-057) en de oude tellervelden gaan weg.
// oud: de vermogens bij het openen, op volgorde; null = niet geladen, dan blijven de vermogens zoals ze zijn.
// Geeft { id, naam, toegevoegd, gewijzigd, verplaatst, verwijderd, volgordeAnders }.
export async function bewaarDomein(db, clubId, { id = null, was = {}, velden, oud = [], regels = [] }) {
  const r = refs(db, clubId)
  const ref = id ? r.domein(id) : doc(collection(db, 'clubs', clubId, 'structuurelementen'))
  const metVermogens = oud !== null && KAN_VERMOGENS.has(velden.type)
  const wijzigingen = vermogenWijzigingen((id && oud) || [], metVermogens ? regels : [])
  const naarOverkoepelend = id && velden.type === 'overkoepelend' && was.type !== 'overkoepelend'

  async function controleer() {
    const bestaand = id ? await getDoc(ref) : null
    if (bestaand && !bestaand.exists()) throw { code: 'not-found' }
    if (naarOverkoepelend) {
      const aantal = (await laadVermogensVanDomein(db, clubId, id)).length
      if (aantal) throw { code: 'domein-heeft-vermogens', aantal }
    }
    const leeg = { bestaand: bestaand?.data(), vers: [], weg: [], verplaatst: [], namen: [], oudeNamen: [] }
    if (!metVermogens || !heeftVermogenWijzigingen(wijzigingen)) return leeg
    const vers = id ? await laadVermogensVanDomein(db, clubId, id) : []
    const versPerId = new Map(vers.map(v => [v.id, v]))

    const intussenWeg = wijzigingen.gewijzigd.filter(g => !versPerId.has(g.id)).map(g => g.sleutel)
    if (intussenWeg.length) throw { code: 'vermogen-intussen-weg', sleutels: intussenWeg }

    // Weghalen kan niet zolang een vermogen activiteiten heeft (CK-170)
    const weg = wijzigingen.weg.filter(v => versPerId.has(v)).map(v => versPerId.get(v))
    const bezet = await vermogensMetActiviteiten(db, clubId, weg)
    if (bezet.length) throw { code: 'vermogen-heeft-activiteiten', vermogens: bezet }

    // Doeldomeinen van verplaatste en nieuwe regels met een ander domein
    const verplaatst = [...wijzigingen.nieuw, ...wijzigingen.gewijzigd].filter(x => x.domeinId)
    const doelen = new Map()
    for (const doelId of new Set(verplaatst.map(x => x.domeinId))) {
      const snap = bruikbaarId(doelId) && doelId !== ref.id ? await getDoc(r.domein(doelId)) : null
      const sleutels = verplaatst.filter(x => x.domeinId === doelId).map(x => x.sleutel)
      try {
        if (!snap) throw { code: 'domein-weg' }
        controleerDoeldomein(snap)
      } catch (e) { throw { ...e, sleutels } }
      doelen.set(doelId, (await laadVermogensVanDomein(db, clubId, doelId)).reduce((m, v) => (Number.isInteger(v.volgorde) ? Math.max(m, v.volgorde) : m), 0))
    }

    // Naamdocumenten: een nieuwe sleutel moet vrij zijn; een naam die in deze batch pas vrijkomt kan nog niet
    const regelsMetNaam = [...wijzigingen.nieuw, ...wijzigingen.gewijzigd]
    const vrijgegeven = new Set([
      ...weg.map(v => v.id),
      ...wijzigingen.gewijzigd.filter(g => naamSleutel(g.naam) !== naamSleutel(String(versPerId.get(g.id).naam))).map(g => g.id),
    ])
    const namen = []
    for (const x of regelsMetNaam) {
      const oudeNaam = x.id ? String(versPerId.get(x.id).naam ?? '') : ''
      if (x.id && naamSleutel(oudeNaam) === naamSleutel(x.naam)) continue
      const snap = await getDoc(r.naam(x.naam))
      const eigenaar = snap.exists() ? snap.data()?.vermogenId : null
      if (snap.exists() && eigenaar !== x.id) {
        if (vrijgegeven.has(eigenaar)) throw { code: 'naam-nog-bezet', sleutels: [x.sleutel] }
        await gooiDubbel(getDoc, r, snap, x.domeinId || ref.id, { sleutels: [x.sleutel] })
      }
      if (!snap.exists()) namen.push({ naam: x.naam, id: x.id, sleutel: x.sleutel })
    }
    // Oude naamdocumenten die bij Opslaan vrijkomen: alleen weghalen als ze nog bij dit vermogen horen
    const oudeNamen = []
    for (const vid of vrijgegeven) {
      const naam = versPerId.get(vid).naam
      if (typeof naam !== 'string' || !bruikbaarId(naamSleutel(naam))) continue
      const snap = await getDoc(r.naam(naam))
      if (snap.exists() && snap.data()?.vermogenId === vid) oudeNamen.push(naam)
    }
    return { bestaand: bestaand?.data(), vers, weg, verplaatst, doelen, namen, oudeNamen }
  }

  const { bestaand, vers, weg, doelen, namen, oudeNamen } = await controleer()
  const batch = writeBatch(db)
  let schrijf = 0
  const zet = (functie, ...args) => { schrijf++; batch[functie](...args) }

  // Het domein
  let naam = velden.naam
  if (!id) {
    const domeinen = await getDocsFromServer(collection(db, 'clubs', clubId, 'structuurelementen'))
    const hoogste = domeinen.docs.reduce((m, d) => (typeof d.data().volgorde === 'number' ? Math.max(m, d.data().volgorde) : m), 0)
    zet('set', ref, { ...velden, volgorde: hoogste + 1 })
  } else {
    const data = Object.fromEntries(Object.entries(velden).filter(([k, v]) => v !== (was[k] ?? '')))
    naam = data.naam ?? bestaand.naam
    if ('omschrijving' in bestaand) data.omschrijving = deleteField()
    if ('bevat' in bestaand && velden.type !== 'overkoepelend') data.bevat = deleteField()
    for (const k of OUDE_TELLER) if (k in bestaand) data[k] = deleteField()
    if (Object.keys(data).length) zet('update', ref, data)
  }

  // De vermogens die in dit domein blijven, in de volgorde van het formulier; wat een ander intussen toevoegde onderaan
  if (metVermogens && heeftVermogenWijzigingen(wijzigingen)) {
    const versPerId = new Map(vers.map(v => [v.id, v]))
    const nieuwIds = new Map()
    const nieuwId = x => {
      if (!nieuwIds.has(x.sleutel)) nieuwIds.set(x.sleutel, doc(r.vermogens).id)
      return nieuwIds.get(x.sleutel)
    }
    const eigen = new Map([...wijzigingen.nieuw, ...wijzigingen.gewijzigd].map(x => [x.sleutel, x]))
    const wegIds = new Set(weg.map(v => v.id))
    const hier = regels.filter(x => !x.domeinId && (eigen.has(x.sleutel) || versPerId.has(x.id)))
    const inFormulier = new Set(hier.map(x => x.id).filter(Boolean))
    const rijen = [
      ...hier.map(x => ({ ...x, eigen: eigen.has(x.sleutel) })),
      ...vers.filter(v => !inFormulier.has(v.id) && !wegIds.has(v.id) && !regels.some(x => x.id === v.id)).map(v => ({ ...v, eigen: false })),
    ]
    rijen.forEach((x, i) => {
      const volgorde = i + 1
      if (!x.id || wijzigingen.nieuw.some(n => n.sleutel === x.sleutel)) {
        zet('set', r.vermogen(nieuwId(x)), { naam: x.naam, domeinId: ref.id, volgorde })
      } else if (x.eigen) {
        zet('update', r.vermogen(x.id), { naam: x.naam, volgorde })
      } else if (versPerId.get(x.id)?.volgorde !== volgorde) {
        zet('update', r.vermogen(x.id), { volgorde })
      }
    })
    // Naar een ander domein: onderaan daar, met hetzelfde id (de activiteiten blijven gekoppeld)
    const teller = new Map(doelen)
    for (const x of [...wijzigingen.nieuw, ...wijzigingen.gewijzigd].filter(y => y.domeinId)) {
      const volgorde = teller.get(x.domeinId) + 1
      teller.set(x.domeinId, volgorde)
      if (!x.id) zet('set', r.vermogen(nieuwId(x)), { naam: x.naam, domeinId: x.domeinId, volgorde })
      else zet('update', r.vermogen(x.id), { naam: x.naam, domeinId: x.domeinId, volgorde })
    }
    for (const v of weg) zet('delete', r.vermogen(v.id))
    for (const n of oudeNamen) zet('delete', r.naam(n))
    for (const n of namen) zet('set', r.naam(n.naam), { vermogenId: n.id || nieuwId(n) })
  }
  if (schrijf > MAX_SCHRIJF) throw { code: 'te-veel-vermogens' }

  try {
    await batch.commit()
  } catch (e) {
    // Iets veranderde tussen het lezen en de commit: opnieuw controleren geeft de juiste code
    if (e?.code === 'not-found' || e?.code === 'permission-denied') {
      let opnieuw = null
      try { await controleer() } catch (c) { opnieuw = c }
      if (CONFLICTEN.includes(opnieuw?.code)) throw opnieuw
    }
    throw e
  }
  return {
    id: ref.id, naam,
    toegevoegd: wijzigingen.nieuw.length,
    gewijzigd: wijzigingen.gewijzigd.filter(g => !g.domeinId).length,
    verplaatst: wijzigingen.verplaatst,
    verwijderd: weg.length,
    volgordeAnders: wijzigingen.volgordeAnders,
  }
}

// Vóór de bevestigingsvraag bij het verwijderen van een domein: zijn vermogens en welke daarvan nog activiteiten hebben
export async function bekijkDomeinVoorVerwijderen(db, clubId, id) {
  const vermogens = await laadVermogensVanDomein(db, clubId, id)
  return { vermogens, metActiviteiten: await vermogensMetActiviteiten(db, clubId, vermogens) }
}

// Haalt vermogens weg die een ander toevoegde terwijl het domein werd verwijderd. Daarna weigeren de regels nieuwe
// (het domein bestaat niet meer). Mislukken is geen fout van het verwijderen: geeft dan false.
async function ruimVermogensNa(db, clubId, domeinId) {
  try {
    const rest = await laadVermogensVanDomein(db, clubId, domeinId)
    if (!rest.length) return true
    await schrijfVerwijderen(db, clubId, rest)
    return true
  } catch (e) {
    console.error('Nacontrole van de vermogens mislukt:', e?.code)
    return false
  }
}

// Vermogens met hun naamdocumenten (als die nog bij hen horen) en eventueel het domein in één batch
async function schrijfVerwijderen(db, clubId, vermogens, domeinRef = null) {
  const r = refs(db, clubId)
  const batch = writeBatch(db)
  for (const v of vermogens) {
    batch.delete(r.vermogen(v.id))
    if (typeof v.naam === 'string' && bruikbaarId(naamSleutel(v.naam))) {
      const snap = await getDoc(r.naam(v.naam))
      if (snap.exists() && snap.data()?.vermogenId === v.id) batch.delete(r.naam(v.naam))
    }
  }
  if (domeinRef) batch.delete(domeinRef)
  await batch.commit()
}

// Verwijdert het domein met al zijn vermogens en hun naamdocumenten in één batch; geeft { aantal, nacontrole }.
// Telt de activiteiten vlak ervoor opnieuw. nacontrole is een belofte waar de app niet op wacht.
export async function verwijderDomein(db, clubId, id) {
  const ref = refs(db, clubId).domein(id)
  if (!(await getDoc(ref)).exists()) throw { code: 'not-found' }
  const { vermogens, metActiviteiten } = await bekijkDomeinVoorVerwijderen(db, clubId, id)
  if (metActiviteiten.length) throw { code: 'vermogen-heeft-activiteiten', vermogens: metActiviteiten }
  if (vermogens.length * 2 + 1 > MAX_SCHRIJF) throw { code: 'te-veel-vermogens' }
  await schrijfVerwijderen(db, clubId, vermogens, ref)
  return { aantal: vermogens.length, nacontrole: ruimVermogensNa(db, clubId, id) }
}
