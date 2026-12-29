// Herstellen uit een back-up (CK-248). Vergelijkt een back-upbestand met de gegevens van nu en zet alleen terug wat de
// beheerder aanvinkt. Uitgangspunten:
// - Herstellen verwijdert nooit iets: wat na de back-up is toegevoegd (ook een nieuw veld), blijft staan.
// - Wat bij elkaar hoort is één eenheid en gaat samen terug: project met mijlpalen, commissie met rollen, samenwerking met
//   thema's, activiteit met uitvoeringen, document met versies, vermogen met zijn naamdocument.
// - Verwijst iets naar een onderdeel dat ook weg is, dan gaat dat mee (nodig). Kan iets niet terug, dan staat er een reden bij.
// - Een vacature (CK-273) die er nog is, krijgt alleen haar teksten of een verdwenen concept terug; sluiten, openen en
//   publiceren is vooruitgang. De inhoud van het document en van de versie die leden zien, gaan altijd samen.
// - De volgorde telt niet als verschil. Gebruikers, de visie en de oude collecties doen niet mee.
// - De Firestore-regels controleren alles wat wordt teruggezet; elke eenheid is alles of niets.
// Een stand is { pad → gegevens }, zoals documenten in een back-up.

import { doc, runTransaction } from 'firebase/firestore'
import { naamSleutel, normaliseerNaam } from './vermogens.js'
import { STATUS_LABEL, SOORT_ONDERDEEL } from './onderdelen.js'
import { SOORTLIJSTEN, MAX_SOORTEN, optiesVan, soortlijstVelden } from './soortlijsten.js'
import { identiteitVelden } from './identiteit.js'
import { LAAG_LABEL, KOERS_STATUS_LABEL, MAX_AMBITIES, BOVEN } from './koers.js'
import {
  seizoenNaam, seizoenVelden, seizoenFouten, overlapFout, datumsUitKoppeling, buitenSeizoenFout, koppelingTekst, bewaarSeizoen,
} from './seizoenen.js'

export const MAX_BACKUP_BYTES = 20 * 1024 * 1024

// Volgorde van terugzetten: waar naar verwezen wordt, komt eerst
const SOORTEN = [
  ['instellingen', 'Club'], ['keuzelijsten', 'Keuzelijst'], ['commissierollen', 'Clubrol'], ['structuurelementen', 'Domein'],
  ['vermogens', 'Vermogen'], ['commissies', 'Commissie'], ['samenwerkingen', 'Samenwerking'], ['projecten', 'Project'],
  ['seizoenen', 'Seizoen'], ['activiteiten', 'Activiteit'], ['koers', ''], ['identiteit', ''], ['documenten', 'Document'], ['kaders', 'Kader'], ['vacatures', 'Vacature'],
]
const SOORT_NAAM = Object.fromEntries(SOORTEN)
// De onderdelen die bij een eenheid horen: [collectie, veld met het id van de eenheid, naam]
const KINDEREN = {
  commissies: ['rolkoppelingen', 'commissieId', 'rol'], samenwerkingen: ['themas', 'samenwerkingId', 'thema'],
  projecten: ['mijlpalen', 'projectId', 'mijlpaal'], activiteiten: ['uitvoeringen', 'activiteitId', 'uitvoering'],
}
const MET_FUNCTIE = ['structuurelementen', ...Object.keys(SOORT_ONDERDEEL)]
const UNIEKE_NAAM = new Set(['commissierollen', 'structuurelementen', 'vermogens', 'commissies', 'samenwerkingen', 'projecten', 'activiteiten'])
const OUDE_VELDEN = ['omschrijving', 'aantalVermogens', 'laatsteVermogenId', 'seizoen', 'eigenaar']   // die kennen de regels of de app niet meer
const LIJST_NAAM = { activiteitsoorten: 'Soorten activiteiten', documentsoorten: 'Soorten documenten' }

const canon = w => JSON.stringify(w, (k, v) => (v && typeof v === 'object' && !Array.isArray(v)
  ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v))
const gelijk = (a, b) => canon(a ?? null) === canon(b ?? null)
const zonder = (d, velden) => Object.fromEntries(Object.entries(d).filter(([k]) => !velden.includes(k)))
const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v)

// ── Het bestand ──
// Geeft { gemaaktOp, documenten } of gooit { code }: 'geen-backup', 'andere-omgeving', 'andere-club' of 'nieuwere-versie'
export function leesBackup(tekst, { projectId, clubId }) {
  let b
  try { b = JSON.parse(tekst) } catch { throw { code: 'geen-backup' } }
  if (!isObject(b) || b.soort !== 'clubkompas-back-up' || !isObject(b.documenten) || Number.isNaN(Date.parse(b.gemaaktOp))) throw { code: 'geen-backup' }
  if (b.versie !== 1) throw { code: 'nieuwere-versie' }
  if (b.projectId !== projectId) throw { code: 'andere-omgeving' }
  if (b.clubId !== clubId) throw { code: 'andere-club' }
  const begin = `clubs/${clubId}`
  for (const [pad, d] of Object.entries(b.documenten)) {
    const delen = pad.split('/')
    if (!isObject(d) || !(pad === begin || pad.startsWith(`${begin}/`)) || delen.length % 2 || delen.some(x => !x || x === '.' || x === '..')) throw { code: 'geen-backup' }
  }
  return { gemaaktOp: b.gemaaktOp, documenten: b.documenten }
}

// Stand → per collectie een Map van id naar gegevens; versies van kaders onder 'versies' en die van vacatures onder
// 'vacatureversies', met het hele pad als id
function perCollectie(stand, clubId) {
  const uit = new Map()
  const begin = `clubs/${clubId}/`.length
  for (const [pad, d] of Object.entries(stand)) {
    const [naam, id, sub, subId] = pad.slice(begin).split('/')
    if (!id) continue
    const sleutel = sub && naam === 'vacatures' ? 'vacatureversies' : sub || naam
    if (!uit.has(sleutel)) uit.set(sleutel, new Map())
    uit.get(sleutel).set(sub ? `${id}/${subId}` : id, d)
  }
  return naam => uit.get(naam) || new Map()
}

// ── Tekst ──
const datum = v => (/^\d{4}-\d\d-\d\d$/.test(v) ? v.split('-').reverse().join('-') : v)
const VELDNAAM = {
  naam: 'Naam', korteNaam: 'Korte naam', afkorting: 'Afkorting', slogan: 'Slogan', maildomein: 'Maildomein', oprichtingsdatum: 'Oprichtingsdatum', logo: 'Logo',
  logoDonker: 'Logo donkere modus', bestuursfunctie: 'Bestuursfunctie', type: 'Soort', hashtag: 'Hashtag', icoon: 'Pictogram', bevat: 'Bevat',
  domeinId: 'Domein', email: 'E-mailadres', rolId: 'Eerste aanspreekpunt', commissierolId: 'Rol', status: 'Status', begindatum: 'Begindatum',
  einddatum: 'Einddatum', soort: 'Soort', datum: 'Datum', beschrijving: 'Beschrijving', vermogenIds: 'Vermogen', commissieId: 'Commissie',
  onderdelen: 'Doelen en tactieken', titel: 'Titel', koppeling: 'Wanneer', link: 'Link', openbaar: 'Openbaar', resultaat: 'Meetbaar resultaat', bovenId: 'Hoort bij',
  domeinen: 'Domeinen', vanaf: 'Vanaf', tot: 'Tot', tekst: 'Tekst', uitleg: 'Uitleg', waarden: 'Waarden', geldigVanaf: 'Geldig vanaf', vastgesteldDoor: 'Vastgesteld door',
  besluitdatum: 'Besluitdatum', reden: 'Reden', vastgesteldOp: 'Vastgesteld op', herzienOp: 'Herzien op', namen: 'Lijst', periodes: 'Datums',
  doen: 'Wat ga je doen', voorJou: 'Iets voor jou', tijd: 'Hoeveel tijd', betaald: 'Betaalde functie',
}
const FUNCTIE_NAAM = { structuurelementen: 'Eindverantwoordelijke', commissies: 'Bestuursfunctie' }
const veldnaam = (soort, k) => (k === 'bestuursfunctieId' ? FUNCTIE_NAAM[soort] || 'Eerste aanspreekpunt' : VELDNAAM[k] || k)
const WIJST_NAAR = { bestuursfunctieId: 'commissierollen', rolId: 'commissierollen', commissierolId: 'commissierollen', domeinId: 'structuurelementen', commissieId: 'commissies', vermogenIds: 'vermogens', domeinen: 'structuurelementen', bovenId: 'koers' }
const VASTE_TEKST = {
  ...STATUS_LABEL, ...KOERS_STATUS_LABEL, pijler: 'Pijler', domein: 'Ondersteunend domein', overkoepelend: 'Overkoepelend domein',
  alv: 'ALV', bestuur: 'Bestuur', commissie: 'Commissie', tussenresultaat: 'Tussenresultaat', eindresultaat: 'Eindresultaat',
}

/**
 * Wat er weg of gewijzigd is sinds de back-up. Geeft een lijst van eenheden in de volgorde van terugzetten:
 * { sleutel, soort, titel, weg, wijzigingen: [{ pad, nu, doel, titel, weg, verschillen, reden }], nodig: [sleutel], reden }
 * reden: waarom (dit deel van) de eenheid niet terug kan. Zonder verschillen: een lege lijst.
 */
export function maakPlan(stand, standNu, { clubId, vandaag }) {
  const was = perCollectie(stand, clubId)
  const nu = perCollectie(standNu, clubId)
  const pad = (naam, id) => `clubs/${clubId}/${naam}/${['kaders', 'vacatures'].includes(naam) && id.includes('/') ? id.replace('/', '/versies/') : id}`
  const lijstNu = id => optiesVan(id, nu('keuzelijsten').get(id))
  const jaren = kaart => [...kaart].filter(([id]) => /^20\d\d$/.test(id)).map(([id, d]) => ({ jaar: Number(id), ...seizoenVelden(d) }))
  const seizoenenNu = jaren(nu('seizoenen'))
  const seizoenenWeg = jaren(was('seizoenen')).filter(z => !seizoenenNu.some(x => x.jaar === z.jaar))
  const laatsteVisie = [...nu('visie').values()].sort((a, b) => b.nummer - a.nummer)[0]
  // Sinds CK-260 zit alles van een ambitie in haar versies; de oude collectie koers telt dan niet meer mee
  const inBlokken = [...nu('identiteit').values()].some(v => v.soort === 'ambitie' && v.onderdelen)
  const plan = new Map()

  const ding = (naam, id) => nu(naam).get(id) || was(naam).get(id)
  const naamVan = (naam, id) => { const d = ding(naam, id); return d?.naam || d?.titel || 'iets dat niet meer bestaat' }
  function waarde(k, v) {
    if (v === undefined || v === '' || v === null) return 'leeg'
    if (typeof v === 'boolean') return v ? 'ja' : 'nee'
    if (k === 'koppeling') return koppelingTekst(v) || 'een periode'
    if (WIJST_NAAR[k]) return (Array.isArray(v) ? v : [v]).map(x => naamVan(WIJST_NAAR[k], x)).join(', ') || 'leeg'
    if (['status', 'type', 'vastgesteldDoor'].includes(k) && Object.hasOwn(VASTE_TEKST, v)) return VASTE_TEKST[v]
    if (k === 'soort') return VASTE_TEKST[v] || [...lijstNu('activiteitsoorten'), ...lijstNu('documentsoorten')].find(([s]) => s === v)?.[1] || v
    return typeof v === 'string' ? datum(v) : null   // null: alleen melden dat het anders is
  }
  // De verschillen als tekst: { veld, nu, wordt }; zonder nu en wordt bij een logo of een lijst
  function verschilTekst(soort, nuD, doel) {
    return [...new Set([...Object.keys(nuD), ...Object.keys(doel)])].filter(k => !gelijk(nuD[k], doel[k]) && !OUDE_VELDEN.includes(k)).map(k => {
      const a = waarde(k, nuD[k]), b = waarde(k, doel[k])
      return k.startsWith('logo') || a === null || b === null ? { veld: veldnaam(soort, k) } : { veld: veldnaam(soort, k), nu: a, wordt: b }
    })
  }

  // ── Wat er wordt teruggezet ──
  // Velden die na de back-up zijn bijgekomen en de plaats in de volgorde blijven zoals ze nu zijn
  function doelVan(naam, d, n) {
    const doel = zonder(d, OUDE_VELDEN)
    if (!n) return doel
    for (const [k, v] of Object.entries(n)) if (!(k in doel) && !OUDE_VELDEN.includes(k) && !(naam === 'uitvoeringen' && k === 'koppeling')) doel[k] = v
    if ('volgorde' in n) doel.volgorde = n.volgorde
    return doel
  }
  function koersDoel(d, n, id) {
    const doel = doelVan('koers', d, n)
    if (!n && doel.status === 'vervallen') doel.status = 'concept'
    if (doel.laag !== 'ambitie') return doel
    // Sinds CK-254 staat de tekst in versies: die bepalen of de ambitie is vastgesteld, en de tekst komt daaruit terug
    const eigen = [...nu('identiteit').values()].filter(v => v.soort === 'ambitie' && v.ambitieId === id)
    if (n && eigen.length) {
      const status = doel.status === 'vervallen' ? 'vervallen' : eigen.some(v => v.status === 'vastgesteld') ? 'vastgesteld' : 'concept'
      return { ...doel, titel: n.titel, beschrijving: n.beschrijving, status }
    }
    // Nog niet omgezet: alleen vastgesteld als hij zo in de laatste visie staat
    const inVisie = !!laatsteVisie?.ambities?.some(a => a.titel === doel.titel && a.beschrijving === doel.beschrijving)
    if (!n) doel.status = 'concept'
    else if (doel.status !== 'vervallen') doel.status = n.status !== 'vervallen' && n.titel === doel.titel && n.beschrijving === doel.beschrijving ? n.status : inVisie ? 'vastgesteld' : 'concept'
    return doel
  }
  function uitvoeringDoel(d, n) {
    const doel = doelVan('uitvoeringen', d, n)
    const z = seizoenenNu.find(x => x.jaar === doel.koppeling?.seizoen)
    // Komende uitvoeringen volgen de datums die het seizoen nu heeft
    const volgt = z && (doel.einddatum || doel.begindatum) >= vandaag && datumsUitKoppeling(doel.koppeling, z, doel)
    return volgt ? { ...doel, ...volgt } : doel
  }
  // Versies en vastgestelde stukken: wat intussen is vastgesteld of vervallen, is vooruitgang en geen verlies
  const zelfdeStand = (d, n) => !n || (d.status === n.status && d.status !== 'vervallen')

  // ── Controles die de regels niet doen; geeft een reden of '' ──
  const dubbeleNaam = (naam, id, doel, n) => {
    const sleutel = naamSleutel(normaliseerNaam(doel.naam))
    if (n && naamSleutel(normaliseerNaam(n.naam)) === sleutel) return ''
    return [...nu(naam)].some(([x, d]) => x !== id && naamSleutel(normaliseerNaam(d.naam)) === sleutel)
      ? `Er is nu een ander onderdeel met de naam ${doel.naam}. Wijzig die naam eerst.` : ''
  }
  // Een verwijzing: bestaat hij nu en voldoet hij, dan is het goed; anders moet hij uit de back-up mee
  function verwijs(e, naam, id, wat, voldoet = () => true) {
    if (!id) return ''
    const n = nu(naam).get(id)
    if (n && voldoet(n)) return ''
    const ander = plan.get(`${naam}/${id}`)
    const hoofd = ander?.wijzigingen.find(w => w.hoofd)
    if (ander && !ander.reden && hoofd && voldoet(hoofd.doel)) {
      if (!e.nodig.includes(ander.sleutel)) e.nodig.push(ander.sleutel)
      return ''
    }
    return `${wat} bestaat niet meer.`
  }
  const functie = d => d.bestuursfunctie === true
  const kanVermogens = d => ['pijler', 'domein'].includes(d.type)
  function soortKan(e, lijst, soort) {
    if (lijstNu(lijst).some(([k]) => k === soort)) return ''
    const ander = plan.get(`keuzelijsten/${lijst}`)
    if (!ander || ander.reden || !ander.wijzigingen[0].doel.sleutels.includes(soort)) return 'Deze soort staat niet meer in de keuzelijst.'
    if (!e.nodig.includes(ander.sleutel)) e.nodig.push(ander.sleutel)
    return ''
  }
  // Alleen wat er door het herstellen bij komt of verandert, hoeft te kloppen
  function redenVan(e, naam, id, doel, n) {
    const anders = k => !n || !gelijk(n[k], doel[k])
    const redenen = [() => (UNIEKE_NAAM.has(naam) ? dubbeleNaam(naam, id, doel, n) : '')]
    if (MET_FUNCTIE.includes(naam) && anders('bestuursfunctieId')) redenen.push(() => verwijs(e, 'commissierollen', doel.bestuursfunctieId, 'De gekozen functie', functie))
    if (naam === 'commissierollen' && n && functie(n) && !functie(doel)) redenen.push(() => (MET_FUNCTIE.some(c => [...nu(c).values()].some(d => d.bestuursfunctieId === id)) ? 'Deze rol is nu ergens als bestuursfunctie gekozen.' : ''))
    if (naam === 'structuurelementen' && n && kanVermogens(n) && !kanVermogens(doel)) redenen.push(() => ([...nu('vermogens').values()].some(v => v.domeinId === id) ? 'Dit domein heeft nu vermogens en kan niet overkoepelend worden.' : ''))
    if (naam === 'vermogens' && anders('domeinId')) redenen.push(() => verwijs(e, 'structuurelementen', doel.domeinId, 'Het domein', kanVermogens))
    if (naam === 'activiteiten') {
      if (anders('vermogenIds')) for (const v of doel.vermogenIds || []) redenen.push(() => verwijs(e, 'vermogens', v, 'Het vermogen'))
      if (anders('commissieId')) redenen.push(() => verwijs(e, 'commissies', doel.commissieId, 'De commissie'))
      redenen.push(() => soortKan(e, 'activiteitsoorten', doel.soort))
    }
    if (['kaders', 'projecten'].includes(naam) && anders('domeinId')) redenen.push(() => verwijs(e, 'structuurelementen', doel.domeinId, 'Het domein'))
    if (naam === 'documenten') redenen.push(() => (anders('domeinId') ? verwijs(e, 'structuurelementen', doel.domeinId, 'Het domein') : ''), () => soortKan(e, 'documentsoorten', doel.soort))
    if (naam === 'koers') {
      if (anders('bovenId')) redenen.push(() => verwijs(e, 'koers', doel.bovenId, 'Het onderdeel erboven', d => d.laag === BOVEN[doel.laag]))
      if (anders('domeinen')) for (const d of doel.domeinen || []) redenen.push(() => verwijs(e, 'structuurelementen', d, 'Een gekozen domein'))
      if (doel.laag === 'ambitie' && doel.status !== 'vervallen' && (!n || n.status === 'vervallen')) {
        redenen.push(() => ([...nu('koers').values()].filter(d => d.laag === 'ambitie' && d.status !== 'vervallen').length >= MAX_AMBITIES ? `De visie heeft al ${MAX_AMBITIES} ambities.` : ''))
      }
    }
    if (naam === 'identiteit' && !n && doel.soort === 'ambitie' && !doel.onderdelen) redenen.push(() => verwijs(e, 'koers', doel.ambitieId, 'De ambitie'))
    if (naam === 'identiteit' && !n && doel.status === 'concept') redenen.push(() => ([...nu('identiteit').values()].some(d => d.soort === doel.soort && (d.waardeId || d.ambitieId || '') === (doel.waardeId || doel.ambitieId || '') && d.status === 'concept') ? 'Er is nu al een ander concept.' : ''))
    for (const r of redenen) { const tekst = r(); if (tekst) return tekst }
    return ''
  }
  // Onderdelen binnen een eenheid
  function kindReden(e, naam, id, doel, n, ouderId) {
    const broers = [...nu(naam)].filter(([x, d]) => x !== id && d[KINDEREN[e.naam]?.[1]] === ouderId).map(([, d]) => d)
    if (naam === 'rolkoppelingen') return (broers.some(d => d.commissierolId === doel.commissierolId) ? 'Deze commissie heeft deze rol nu al.' : '') || verwijs(e, 'commissierollen', doel.commissierolId, 'De rol')
    if (naam === 'themas') return (broers.some(d => naamSleutel(d.naam) === naamSleutel(doel.naam)) ? 'Er is nu al een thema met deze naam.' : '') || verwijs(e, 'commissierollen', doel.rolId, 'Het aanspreekpunt')
    if (naam === 'mijlpalen') return doel.soort === 'eindresultaat' && broers.some(d => d.soort === 'eindresultaat') ? 'Dit project heeft nu al een eindresultaat.' : ''
    // Uitvoeringen
    if (broers.some(d => d.begindatum === doel.begindatum)) return 'Deze activiteit heeft nu al een uitvoering op deze datum.'
    if ((doel.einddatum || doel.begindatum) < vandaag) return doel.koppeling ? verwijs(e, 'seizoenen', String(doel.koppeling.seizoen), 'Het seizoen') : ''
    if (!Object.keys(buitenSeizoenFout(seizoenenNu, doel)).length && (!doel.koppeling || seizoenenNu.some(z => z.jaar === doel.koppeling.seizoen))) return ''
    const z = seizoenenWeg.find(x => (doel.koppeling ? x.jaar === doel.koppeling.seizoen : !Object.keys(buitenSeizoenFout([...seizoenenNu, x], doel)).length))
    return z ? verwijs(e, 'seizoenen', String(z.jaar), 'Het seizoen') : 'De datum valt buiten het seizoen.'
  }
  function kindTitel(naam, d) {
    if (naam === 'rolkoppelingen') return `Rol ${naamVan('commissierollen', d.commissierolId)}`
    if (naam === 'themas') return `Thema ${d.naam}`
    if (naam === 'mijlpalen') return `Mijlpaal ${d.beschrijving} (${datum(d.datum)})`
    if (['versies', 'vacatureversies'].includes(naam)) return `Versie ${d.nummer}`
    return `Uitvoering ${d.titel ? `${d.titel}, ` : ''}${datum(d.begindatum)}`
  }

  // ── Het plan ──
  const zet = (e, w) => e.wijzigingen.push(w)
  for (const [naam] of SOORTEN) {
    if (naam === 'koers' && inBlokken) continue
    const rijen = [...was(naam)]
    if (naam === 'koers') rijen.sort(([, a], [, b]) => Object.keys(LAAG_LABEL).indexOf(a.laag) - Object.keys(LAAG_LABEL).indexOf(b.laag))
    for (const [id, d] of rijen) {
      const n = nu(naam).get(id)
      const e = { sleutel: `${naam}/${id}`, naam, id, soort: SOORT_NAAM[naam], titel: d.naam || d.titel || '', weg: !n, wijzigingen: [], nodig: [], reden: '' }
      if (naam === 'instellingen') { if (id !== 'profiel') continue; e.titel = 'Clubprofiel' }
      if (naam === 'koers') e.soort = LAAG_LABEL[d.laag] || 'Visie en strategie'
      if (naam === 'identiteit') { e.soort = { missie: 'Missie', waarde: 'Waarde', ambitie: 'Ambitie' }[d.soort] || 'Waarden'; e.titel = `${d.naam || d.titel ? `${d.naam || d.titel}: ` : ''}${d.status === 'concept' ? 'Concept' : `Vastgesteld, geldig vanaf ${datum(d.geldigVanaf)}`}` }

      if (naam === 'seizoenen') {
        if (!/^20\d\d$/.test(id)) continue
        const jaar = Number(id)
        const z = seizoenenNu.find(x => x.jaar === jaar)
        const oud = seizoenVelden(d)
        const doel = seizoenVelden({ periodes: { ...z?.periodes, ...oud.periodes } })
        e.titel = seizoenNaam(jaar)
        if (z && gelijk(seizoenVelden(z), doel)) continue
        const klopt = !Object.keys(seizoenFouten(jaar, doel)).length && !Object.keys(overlapFout(seizoenenNu, jaar, doel)).length
        zet(e, { hoofd: true, pad: pad(naam, id), nu: n, doel, titel: '', weg: !z, verschillen: z ? [{ veld: 'Datums' }] : [], reden: klopt ? '' : 'De datums passen niet bij de seizoenen van nu.' })
      } else if (naam === 'keuzelijsten') {
        if (!Object.hasOwn(SOORTLIJSTEN, id)) continue
        e.titel = LIJST_NAAM[id]
        e.weg = false
        const oud = optiesVan(id, d), huidig = lijstNu(id)
        const opties = [...oud, ...huidig.filter(([k]) => !oud.some(([x]) => x === k))]   // nieuwe soorten blijven staan
        const doel = soortlijstVelden(opties)
        if (gelijk(doel.namen, Object.fromEntries(huidig))) continue
        const dubbel = new Set(opties.map(([, t]) => naamSleutel(t))).size !== opties.length
        zet(e, { hoofd: true, pad: pad(naam, id), nu: n, doel, titel: '', weg: false,
          verschillen: oud.filter(([k, t]) => huidig.find(([x]) => x === k)?.[1] !== t).map(([k, t]) => ({ veld: t, nu: huidig.find(([x]) => x === k)?.[1] || 'weg', wordt: t })),
          reden: dubbel ? 'Er zouden twee soorten met dezelfde naam zijn.' : opties.length > MAX_SOORTEN ? `De lijst zou meer dan ${MAX_SOORTEN} soorten krijgen.` : '' })
      } else if (naam === 'vacatures') {
        const { website: _, ...kern } = d   // CK-274: een back-up zet nooit iets op de clubwebsite; wat er nu staat, blijft
        const versiesVan = kaart => new Map([...kaart('vacatureversies')].filter(([k]) => k.startsWith(`${id}/`)).map(([, x]) => [x.nummer, x]))
        const toen = versiesVan(was), nuV = versiesVan(nu)
        const bestaat = x => ['domeinId', 'commissieId'].map(k => (x.status === 'vervallen' ? '' : verwijs(e, WIJST_NAAR[k], x[k], k === 'domeinId' ? 'Het domein' : 'De commissie'))).find(Boolean) || ''
        const versie = (x, extra) => zet(e, { pad: pad(naam, `${id}/${x.nummer}`), nu: nuV.get(x.nummer), doel: x, titel: kindTitel('vacatureversies', x), weg: !nuV.has(x.nummer), verschillen: [], reden: '', ...extra })
        const zelfde = x => { const y = nuV.get(x.nummer); return !!y && ['status', 'gemaaktDoor', 'gemaaktOp', 'gepubliceerdOp'].every(k => x[k] === y[k]) }
        if (!n) {
          const reden = toen.has(d.nummer) ? [...toen.values()].map(bestaat).find(Boolean) || '' : 'De back-up van deze vacature is niet compleet.'
          zet(e, { hoofd: true, pad: pad(naam, id), nu: n, doel: kern, titel: '', weg: true, verschillen: [], reden })
          e.reden = reden
          for (const x of [...toen.values()].sort((a, b) => a.nummer - b.nummer)) versie(x)
        } else {
          for (const x of toen.values()) {
            if (x.status === 'vervallen') continue
            const y = nuV.get(x.nummer)
            if (y ? !zelfde(x) || gelijk(x, y) : x.status !== 'concept' || n.status === 'concept' || x.nummer !== n.nummer + 1) continue
            const reden = bestaat(x)
            const verschillen = y ? verschilTekst(naam, y, x) : []
            // Wat leden zien (of het eerste concept): het document gaat mee
            if (x.nummer === n.nummer) {
              zet(e, { hoofd: true, pad: pad(naam, id), nu: n, doel: { ...kern, status: n.status, openSinds: n.openSinds || '', ...(n.website ? { website: true } : {}) }, titel: '', weg: false, verschillen, reden })
              versie(x, { reden })
            } else versie(x, { verschillen, reden })
          }
        }
      } else {
        const isAmbitie = naam === 'identiteit' && d.soort === 'ambitie'
        const zonderOud = x => (isAmbitie ? identiteitVelden('ambitie', x) : x)   // periode en domeinen zijn weg (CK-261)
        const doel = naam === 'koers' ? koersDoel(d, n, id) : zonderOud(doelVan(naam, d, n))
        // Een versie uit een back-up van vóór het omzetten, die nu weg is: terug als blok zonder doelen en tactieken
        if (isAmbitie && inBlokken && !doel.onderdelen) Object.assign(doel, { volgorde: MAX_AMBITIES, onderdelen: [] })
        const telt = naam !== 'identiteit' || zelfdeStand(d, n)
        const verschillen = n && telt ? verschilTekst(naam, zonderOud(n), doel) : []
        if (!n || verschillen.length) zet(e, { hoofd: true, pad: pad(naam, id), nu: n, doel, titel: '', weg: !n, verschillen, reden: redenVan(e, naam, id, doel, n) })
        e.reden = n ? '' : e.wijzigingen[0].reden   // de eenheid zelf kan niet terug: de onderdelen ook niet
        if (KINDEREN[naam]) {
          const [kind, veld] = KINDEREN[naam]
          for (const [kId, kd] of was(kind)) {
            if (kd[veld] !== id) continue
            const kn = nu(kind).get(kId)
            const kDoel = kind === 'uitvoeringen' ? uitvoeringDoel(kd, kn) : doelVan(kind, kd, kn)
            const v = kn ? verschilTekst(kind, kn, kDoel) : []
            if (!kn || v.length) zet(e, { pad: pad(kind, kId), nu: kn, doel: kDoel, titel: kindTitel(kind, kd), weg: !kn, verschillen: v, reden: e.reden ? '' : kindReden(e, kind, kId, kDoel, kn, id) })
          }
        }
        if (naam === 'kaders') {
          const versiesNu = [...nu('versies')].filter(([k]) => k.startsWith(`${id}/`)).map(([, x]) => x)
          for (const [kId, kd] of [...was('versies')].filter(([k]) => k.startsWith(`${id}/`)).sort(([, a], [, b]) => a.nummer - b.nummer)) {
            const kn = nu('versies').get(kId)
            if (kn && !zelfdeStand(kd, kn)) continue
            const v = kn ? verschilTekst('versies', kn, kd) : []
            if (kn && !v.length) continue
            const past = !n || (kd.status === 'concept' && !versiesNu.some(x => x.status === 'concept') && versiesNu.length === kd.nummer - 1)
            zet(e, { pad: pad('kaders', kId), nu: kn, doel: kd, titel: kindTitel('versies', kd), weg: !kn, verschillen: v, reden: kn || past ? '' : 'Er is nu al een ander concept of een nieuwere versie.' })
          }
        }
      }
      if (!e.wijzigingen.length) continue
      if (!e.reden && e.wijzigingen.every(w => w.reden)) e.reden = e.wijzigingen[0].reden
      plan.set(e.sleutel, e)
    }
  }
  // Een ambitie die weg is, komt samen met zijn versies terug: zonder tekst heb je er niets aan
  for (const e of plan.values()) {
    const ambitie = e.naam === 'identiteit' && e.weg && plan.get(`koers/${e.wijzigingen[0].doel.ambitieId}`)
    if (ambitie && ambitie.weg) ambitie.nodig.push(e.sleutel)
  }
  return [...plan.values()]
}

// De keuze met alles wat daarvoor ook terug moet, in de volgorde van terugzetten
export function metNodig(plan, sleutels) {
  const per = new Map(plan.map(e => [e.sleutel, e]))
  const mee = new Set()
  const voeg = s => { const e = per.get(s); if (!e || e.reden || mee.has(s)) return; mee.add(s); e.nodig.forEach(voeg) }
  sleutels.forEach(voeg)
  return plan.filter(e => mee.has(e.sleutel))
}

// Is een gekozen eenheid nog precies zoals de beheerder hem zag?
export const planGelijk = (oud, nieuw) => oud.length === nieuw.length && oud.every((e, i) => gelijk(e, nieuw[i]))

const REDEN = {
  'intussen-gewijzigd': 'Iemand anders heeft dit intussen gewijzigd.', 'seizoen-intussen-gewijzigd': 'Iemand anders heeft dit intussen gewijzigd.', 'seizoen-bestaat': 'Iemand anders heeft dit intussen gewijzigd.',
  'uitvoeringen-buiten-seizoen': 'Met deze datums vallen uitvoeringen van nu buiten het seizoen.', 'periode-in-gebruik': 'Een periode zonder datum is nu in gebruik.',
  'permission-denied': 'De gegevens in de back-up passen niet bij de regels van nu.',
  unavailable: 'Er was geen verbinding.', 'deadline-exceeded': 'Er was geen verbinding.',
}

async function zetTerug(db, clubId, e, vandaag) {
  const delen = e.wijzigingen.filter(w => !w.reden)
  if (e.naam === 'seizoenen') {
    const [w] = delen
    await bewaarSeizoen(db, clubId, Number(e.id), { oud: w.nu ? seizoenVelden(w.nu) : null, velden: w.doel, vandaag })
    return
  }
  await runTransaction(db, async t => {
    const snaps = await Promise.all(delen.map(w => t.get(doc(db, w.pad))))
    snaps.forEach((s, i) => { if (!gelijk(s.exists() ? s.data() : null, delen[i].nu)) throw { code: 'intussen-gewijzigd' } })
    if (e.naam === 'vermogens') {
      // Het naamdocument hoort bij het vermogen; de regels controleren dat ze samen kloppen
      const [{ nu, doel }] = delen
      const naamRef = naam => doc(db, 'clubs', clubId, 'vermogensnamen', naamSleutel(naam))
      const nieuw = await t.get(naamRef(doel.naam))
      if (nieuw.exists() && nieuw.data().vermogenId !== e.id) throw { code: 'intussen-gewijzigd' }
      if (nu && naamSleutel(nu.naam) !== naamSleutel(doel.naam)) t.delete(naamRef(nu.naam))
      if (!nieuw.exists()) t.set(naamRef(doel.naam), { vermogenId: e.id })
    }
    // Komt een vastgestelde tekst terug bij een ambitie die concept is, dan is die ambitie weer vastgesteld (CK-255)
    const { soort, status, ambitieId, titel, beschrijving, onderdelen } = delen[0].doel
    if (e.naam === 'identiteit' && soort === 'ambitie' && status === 'vastgesteld' && !onderdelen) {
      const ref = doc(db, 'clubs', clubId, 'koers', ambitieId)
      const s = await t.get(ref)
      if (s.exists() && s.data().status === 'concept') t.update(ref, { titel, beschrijving, status })
    }
    delen.forEach(w => t.set(doc(db, w.pad), w.doel))
  })
}

// Zet de gekozen eenheden één voor één terug. keuze: uit metNodig. Mislukt er een, dan gaat de rest door, behalve wat die
// nodig heeft. herlees: nieuwe stand van de server; nodig na een seizoen, want dan schuiven datums mee.
// Geeft { gelukt: [eenheid], mislukt: [{ eenheid, reden }] }.
export async function herstel(db, clubId, { stand, keuze, vandaag, herlees }) {
  const gelukt = []
  const mislukt = []
  let vers = null
  const over = [...keuze]
  while (over.length) {
    let e = over.shift()
    if (vers) {
      const opnieuw = vers.find(x => x.sleutel === e.sleutel)
      if (!opnieuw) { gelukt.push(e); continue }   // na het seizoen al gelijk
      e = opnieuw
    }
    const mist = e.nodig.find(s => mislukt.some(m => m.eenheid.sleutel === s))
    if (e.reden || mist) { mislukt.push({ eenheid: e, reden: e.reden || 'Iets dat hierbij hoort, kon niet worden teruggezet.' }); continue }
    try {
      await zetTerug(db, clubId, e, vandaag)
      gelukt.push(e)
    } catch (fout) {
      console.error('Herstellen mislukt:', e.sleutel, fout?.code || fout?.message)
      mislukt.push({ eenheid: e, reden: REDEN[fout?.code] || 'Er ging iets mis.' })
      continue
    }
    if (e.naam === 'seizoenen' && over.length) vers = maakPlan(stand, await herlees(), { clubId, vandaag })
  }
  return { gelukt, mislukt }
}
