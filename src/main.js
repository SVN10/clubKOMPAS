import './style.css'
import { startEigenVelden, werkDatumLabelBij } from './keuzelijst.js'
import { startMeldingen } from './meldingen.js'
import { maakBackup, backupTekst } from './backup.js'
import { MAX_BACKUP_BYTES, leesBackup, maakPlan, metNodig, planGelijk, herstel } from './herstel.js'
import { beheerVenster, stilFocus, bevestig, infoVenster, vraagOnopgeslagen, sluitVensters } from './venster.js'
import { auth, db, maakAccount, stuurWachtwoordmail, projectId, PRODUCTIE_PROJECT_ID, configFout, SOORT, OMGEVING_LABEL, VERCEL_ENV } from './firebase.js'
import { version } from '../package.json'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged, updateProfile, verifyBeforeUpdateEmail, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth'
import { collection, getDocsFromServer, doc, getDoc, writeBatch } from 'firebase/firestore'
import {
  KAN_VERMOGENS, normaliseerVermogensnaam, laadVermogens, laadVermogensVanDomein, NAAM_DUBBEL, vermogenRegelFouten,
  vermogenWijzigingTekst, bewaarDomein, bekijkDomeinVoorVerwijderen, verwijderDomein,
} from './vermogens.js'
import {
  SOORT_ONDERDEEL, PLAAT_SOORTEN, STATUSSEN, STATUS_LABEL, OP_PLAAT, normaliseerNaam, onderdeelnaamFout,
  periodeTekst, datumFout, geldigeDatum, naamBezet, laadOnderdelen,
  verwijderOnderdeel, normaliseerEmail, emailFout, normaliseerMaildomein, maildomeinFout,
  MAX_KORTE_NAAM, korteNaamFout, naamKort, normaliseerRegel,
} from './onderdelen.js'
import {
  ROL_WEG, ROL_DUBBEL, koppelingenPerCommissie, telRolGebruik, rolRegelFouten, koppelingWijzigingen, heeftKoppelingWijzigingen,
  koppelingWijzigingTekst, laadCommissierollen, bewaarRollen,
  FUNCTIE_BRONNEN, gebruikVan, alsBestuursfunctie,
  laadRolkoppelingen, telRollenVanCommissie, bewaarCommissie, verwijderCommissie,
} from './commissierollen.js'
import {
  activiteitSoort, activiteitSoortLabel, datumTekst,
  sorteerActiviteiten, activiteitBezet, laadActiviteiten, telActiviteitenVanCommissie,
  verwijderActiviteit, bewaarActiviteit,
  vandaagTekst, uitvoeringStand, sorteerUitvoeringen, uitvoeringenPerActiviteit, eerstvolgendeUitvoering,
  laadUitvoeringen, telUitvoeringenVanActiviteit,
  uitvoeringRegelFouten, uitvoeringWijzigingen, uitvoeringWijzigingTekst,
  MAX_UITVOERING_TITEL, uitvoeringNaam, heeftVervallenVelden,
} from './activiteiten.js'
import {
  ANKERGROEPEN, PERIODES, VAKANTIES, AANTAL_ANKERS, ankerNaam, isPeildag, peildagNaam, peildagen, peildagenVan, deelVan, seizoenNaam, seizoenOp, leegSeizoen, ankerDatums, aantalIngevuld, seizoenFouten,
  geldigeKoppeling, hoeWaarde, vanHoe, hoeOpties, koppelingTekst, datumsUitKoppeling, binnenPeriode, koppelingGelijk,
  seizoenenBereik, seizoenVanUitvoering, buitenSeizoenFout, wekenBinnenSeizoen, seizoenTijdvak, seizoenInPlan, overlapFout, seizoenGaten, PAD_SEIZOENEN,
  laadSeizoenen, bewaarSeizoen, telSeizoenGebruik, verwijderSeizoen,
} from './seizoenen.js'
import {
  MAX_TITEL, MAX_LINK, soortLabel, geldigeLink, normaliseerTitel, documentVelden, documentFouten,
  documentenPerDomein, zoekDocumenten, laadDocumenten, bewaarDocument, verwijderDocument,
} from './documenten.js'
import { perDomein, heeftDomein, domeinFout, telBijDomein } from './domeingroepen.js'
import { bewaarClubprofiel } from './clubprofiel.js'
import { laadOpenVacatures, telVacaturesVan } from './vacatures.js'
import { vacatureSchermen } from './vacatures-scherm.js'
import { menuIcoon } from './icoon.js'
import { werkWebsiteBij } from './website.js'
import './afkappen.js'
import { ROLLEN, TOEGANG_ONDERDELEN, PER_COMMISSIE, toegangVan, magOnderdeel, magActiviteitVan, magVacatureVan, toegangTekst, toegangFouten, laadGebruikers, bewaarToegang, trekToegangIn, voegGebruikerToe } from './gebruikers.js'
import { SOORTLIJSTEN, MAX_SOORTEN, soorten, kentSoort, soortNaam, laadSoortlijst, telSoortGebruik, bewaarSoortlijst } from './soortlijsten.js'
import { inSeizoen, seizoen, seizoenMaanden, plek, plekVandaag, lijstMaand, plannerGroepen, regelNaam } from './planner.js'
import {
  MAX_THEMAS_MEE, themasTekst, themasPerSamenwerking, THEMA_DUBBEL, THEMA_ROL_WEG, themaRegelFouten, themaWijzigingen,
  heeftThemaWijzigingen, themaWijzigingTekst, laadThemas, telThemasVanSamenwerking, bewaarSamenwerking, verwijderSamenwerking,
} from './themas.js'
import {
  MAX_MIJLPALEN_MEE, MAX_BESCHRIJVING, MIJLPAAL_SOORTEN, mijlpalenTekst, mijlpaalSoortLabel, normaliseerBeschrijving, mijlpalenPerProject,
  eerstvolgendeMijlpaal, mijlpaalTekst, EINDRESULTAAT_DUBBEL, mijlpaalRegelFouten, mijlpaalWijzigingen, heeftMijlpaalWijzigingen,
  mijlpaalWijzigingTekst, laadMijlpalen, telMijlpalenVanProject, bewaarProject, verwijderProject,
} from './mijlpalen.js'
import {
  MAX_TEKST, MAX_WAARDEN, MAX_NAAM, MAX_UITLEG, MAX_REDEN, normaliseerTekst, datumVoluit, doorLabel, besluitTekst,
  geldendeVersie, eerdereVersies, versieStand, conceptVan, MAX_ONDERDELEN, onderdeelFouten,
  identiteitFouten, versieNummer, nieuwsteVast, alvDatumFout, waardenNu, waardenPerStuk, waardenArchief, archiveerWaarde, setNaarStuks, zelfdeNaam, zetSetOm, schrijfWaardeVolgorde, laadIdentiteit, bewaarIdentiteit, verwijderIdentiteit, naVerwijderen,
} from './identiteit.js'
import {
  KADER_SOORTEN, MAX_TITEL as MAX_KADER_TITEL, kaderSoortLabel, VERSIE_STATUS_LABEL, kaderVelden, versieVelden,
  kaderFouten, versieFouten, herzienVoorbij, geldendeKaderversie, conceptKaderversie, laatsteKaderversie,
  kadersPerDomein, kaderKanWeg, laadKaders, bewaarKader, bewaarVersie, laatVersieVervallen,
  verwijderVersie, verwijderKader,
} from './kaders.js'
import {
  MAX_TITEL as MAX_KOERS_TITEL, MAX_BESCHRIJVING as MAX_KOERS_TEKST, MAX_AMBITIES, LAAG_LABEL, visieDoorZin,
  onderdelenPlat, metOnderdeel, zonderOnderdeel, schuifOnderdeel, omTeZetten, visieNaarBlokken, ambitieversies, zetVisieOm, laadKoers, laadVisie,
} from './koers.js'

let huidigClubId = null
let huidigProfiel = null
let huidigGebruiker = null
let huidigeToegang = null   // { rol, onderdelen } (CK-226)
let toegangMislukt = false  // rechten niet geladen: melding bovenaan elke pagina (CK-229)

let laadTimer = null
let foutPogingen = 0

// Algemeen SVN10-supportadres (PO-besluit 2). Leeg = zin zonder adres, nooit een lege link.
const SUPPORT_EMAIL = 'support@svn10.nl'

// Alleen PNG, JPG en WebP; geen SVG (CK-052). De app slaat zelf altijd PNG op.
const LOGO_SOORTEN = ['image/png', 'image/jpeg', 'image/webp']
// Zelfde grens en patroon als geldigLogo in firestore.rules (P0d)
const LOGO_MAX_TEKENS = 700000
function veiligLogo(waarde) {
  return typeof waarde === 'string' && waarde.length <= LOGO_MAX_TEKENS
    && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(waarde) ? waarde : ''
}

// Zet het clublogo als favicon, of zet het standaard kompas-icoon terug als er geen logo is.
// Het type moet meeveranderen: met type="image/svg+xml" negeren browsers een PNG/JPEG-logo.
// Het <link>-element wordt vervangen in plaats van aangepast: Safari pikt een gewijzigde href
// na het laden van de pagina niet op, een nieuw element wel.
function setFavicon(base64) {
  const oud = document.getElementById('favicon')
  if (!oud) return
  const logo = veiligLogo(base64)
  const nieuw = document.createElement('link')
  nieuw.id = 'favicon'
  nieuw.rel = 'icon'
  nieuw.type = logo ? logo.slice(5, logo.indexOf(';')) : 'image/svg+xml'
  nieuw.href = logo || '/favicon.svg'
  oud.replaceWith(nieuw)
}

async function resizeAfbeelding(file, maxPx = 300) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxPx / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        canvas.getContext('2d').drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = reject
      img.src = e.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function uitloggen() {
  history.replaceState(null, '', location.pathname + location.search)   // zelf uitgelogd: de volgende begint op Home
  signOut(auth).catch(e => console.error('Uitloggen mislukt:', e?.code))
}

// ── Automatisch uitloggen na 8 uur zonder gebruik (CK-052) ──
// Klikken en typen tellen als gebruik. Het tijdstip staat in localStorage, zodat alle tabbladen het delen
// en een herladen pagina na 8 uur ook uitlogt. Zonder localStorage telt alleen dit tabblad.
const STIL_MAX_MS = 8 * 60 * 60 * 1000
const STIL_SLEUTEL = 'clubkompas-laatst-actief'
const STIL_MELDING = 'Je bent uitgelogd omdat je 8 uur niets in clubKOMPAS hebt gedaan. Log opnieuw in.'
let stilUitgelogd = false
const leesLaatstActief = () => { try { return Number(localStorage.getItem(STIL_SLEUTEL)) || 0 } catch { return 0 } }
let laatstActief = leesLaatstActief() || Date.now()
function markeerActief(altijd = false) {
  const nu = Date.now()
  if (!altijd && nu - laatstActief < 60_000) return
  laatstActief = nu
  try { localStorage.setItem(STIL_SLEUTEL, String(nu)) } catch {}
}
const teLangStil = () => Date.now() - Math.max(laatstActief, leesLaatstActief()) > STIL_MAX_MS
function stilUitloggen() {
  stilUitgelogd = true
  signOut(auth).catch(e => { stilUitgelogd = false; console.error('Uitloggen mislukt:', e?.code) })
}
function startStilteBewaking() {
  for (const soort of ['pointerdown', 'keydown', 'click']) document.addEventListener(soort, () => markeerActief(), { capture: true, passive: true })
  setInterval(() => { if (huidigGebruiker && teLangStil()) stilUitloggen() }, 60_000)
}

function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
}

// ── Domeinen (structuurelementen) ────────────────────────────────────────────
// Eén begrip "domein" met twee soorten. In de database blijft het veld `type`
// 'pijler' (strategisch domein) of 'domein' (ondersteunend domein); alleen de
// weergave gebruikt de nieuwe woorden.
// Soorten domein. 'overkoepelend' (Projecten, Samenwerkingen) loopt dwars door de andere domeinen.
const SOORTEN = [['pijler', 'Pijler'], ['domein', 'Ondersteunend domein'], ['overkoepelend', 'Overkoepelend domein']]
const SOORT_LABEL = { pijler: 'Pijler', domein: 'Ondersteunend', overkoepelend: 'Overkoepelend' }
const SOORT_SUB = { pijler: 'Pijler', domein: 'Ondersteunend domein', overkoepelend: 'Overkoepelend domein' }

// Optionele #hashtag per domein (bijv. #HCASpeelt): begint met #, geen spaties, max. 50 tekens
function hashtagFout(waarde) {
  if (!waarde) return ''
  if (!/^#[^\s#]{1,49}$/.test(waarde)) return 'Begin met # en gebruik geen spaties (max. 50 tekens)'
  return ''
}

function soortKeuzeHTML(naam, huidig) {
  return SOORTEN.map(([k, label]) => `
    <label class="soort-optie">
      <input type="radio" name="${esc(naam)}" value="${k}"${k === huidig ? ' checked' : ''}> ${label}
    </label>`).join('')
}

// Vaste lijnpictogrammen uit de huisstijl (public/pictogrammen/<sleutel>.svg, petrol).
// Een domein bewaart alleen de sleutel in het veld `icoon`.
const PICTOGRAMMEN = [
  ['hcaspeelt', 'Hockeystick met bal'],
  ['hcagroeit', 'Kiemplantje'],
  ['hcadoet', 'Ster'],
  ['bestuur', 'Kompas'],
  ['leden', 'Persoon'],
  ['vrijwilligers', 'Hart'],
  ['relaties', 'Twee cirkels'],
  ['communicatie', 'Spraakwolk'],
  ['financien', 'Euroteken'],
  ['accommodatie', 'Clubhuis'],
  ['hospitality', 'Kop koffie'],
  ['materiaal', 'Doos'],
  ['digitaal', 'Beeldscherm'],
  ['projecten', 'Klembord met vinkje'],
  ['samenwerkingen', 'Schakel'],
]
const PICTOGRAM_SLEUTELS = new Set(PICTOGRAMMEN.map(([k]) => k))

function pictogramHTML(item, klasse) {
  if (!PICTOGRAM_SLEUTELS.has(item?.icoon)) return ''
  return `<img src="/pictogrammen/${item.icoon}.svg" class="${klasse}" alt="" aria-hidden="true">`
}

function pictogramKeuzeHTML(id, huidig) {
  const opties = PICTOGRAMMEN.map(([k, label]) =>
    `<option value="${k}"${k === huidig ? ' selected' : ''}>${esc(label)}</option>`).join('')
  return `<select class="form-input" id="${esc(id)}"><option value="">Geen pictogram</option>${opties}</select>`
}

// Domeinen staan in een vaste volgorde (veld `volgorde`, 1 t/m n); zonder volgorde achteraan, op naam.
function sorteerDomeinen(items) {
  const v = x => (typeof x.volgorde === 'number' ? x.volgorde : Infinity)
  return items.sort((a, b) => v(a) - v(b) || String(a.naam).localeCompare(String(b.naam), 'nl'))
}

async function laadStructuurelementen() {
  // getDocsFromServer (CK-230): zonder verbinding een foutmelding in plaats van een lege lijst
  const snap = await getDocsFromServer(collection(db, 'clubs', huidigClubId, 'structuurelementen'))
  return sorteerDomeinen(snap.docs.map(d => ({ id: d.id, ...d.data() })))
}

// ── Bestuursfuncties (CK-183) ─────────────────────────────────────────────────
// Een bestuursfunctie is een rol met het vinkje; domeinen, commissies, projecten en samenwerkingen verwijzen ernaar met
// `bestuursfunctieId`. Geeft alle rollen, zodat een gemaakte keuze altijd een naam houdt; de keuzelijst filtert zelf.
const laadBestuursfuncties = () => laadCommissierollen(db, huidigClubId)
// CK-221: de soortlijst van de club laden (soorten activiteit of document). Lukt dat niet, dan blijft de laatst geladen
// lijst (of de standaardlijst) staan; de regels controleren bij opslaan toch de lijst van de club.
const laadSoorten = lijstId => laadSoortlijst(db, huidigClubId, lijstId).catch(e => { console.error('Soortlijst laden mislukt:', e?.code); return null })
const soortOptiesHTML = (lijstId, gekozen) => soorten(lijstId).map(([k, label]) => `<option value="${esc(k)}"${k === gekozen ? ' selected' : ''}>${esc(label)}</option>`).join('')

// Hernummer 1 t/m n in één batch: alles of niets, nooit een half geschreven volgorde
async function schrijfVolgorde(subcollectie, items, clubId = huidigClubId) {
  const batch = writeBatch(db)
  items.forEach((x, k) => {
    if (x.volgorde !== k + 1) batch.update(doc(db, 'clubs', clubId, subcollectie, x.id), { volgorde: k + 1 })
  })
  await batch.commit()
}

// Keuzelijst Vermogen (CK-170): per domein een groep (eerst de pijlers, dan de ondersteunende domeinen). Zonder domeinen: plat op naam.
function vermogenOptiesHTML(vermogens, domeinen, gekozen) {
  const optie = v => `<option value="${esc(v.id)}"${v.id === gekozen ? ' selected' : ''}>${esc(v.naam)}</option>`
  const eerste = `<option value=""${vermogens.some(v => v.id === gekozen) ? '' : ' selected'}>Kies een vermogen</option>`
  if (!domeinen) return eerste + [...vermogens].sort((a, b) => String(a.naam).localeCompare(String(b.naam), 'nl')).map(optie).join('')
  const groep = (label, lijst) => (lijst.length ? `<optgroup label="${esc(label)}">${sorteerDomeinen([...lijst]).map(optie).join('')}</optgroup>` : '')
  const metVermogens = [...domeinen.filter(d => d.type === 'pijler'), ...domeinen.filter(d => d.type === 'domein')]
  const bekend = new Set(metVermogens.map(d => d.id))
  return eerste + metVermogens.map(d => groep(d.naam, vermogens.filter(v => v.domeinId === d.id))).join('')
    + groep('Zonder domein', vermogens.filter(v => !bekend.has(v.domeinId)))
}

const vermogensTekst = n => (n === 1 ? '1 vermogen' : `${n} vermogens`)
const activiteitenTekst = n => (n === 1 ? '1 activiteit' : `${n} activiteiten`)
const uitvoeringenTekst = n => (n === 1 ? '1 uitvoering' : `${n} uitvoeringen`)
const rollenTekst = n => (n === 1 ? '1 rol' : `${n} rollen`)
const commissiesTekst = n => (n === 1 ? '1 commissie' : `${n} commissies`)

// Naam van een commissie waar weinig ruimte is (CK-224): de korte naam in beeld, de volledige naam voor de schermlezer en
// bij muisover. Zonder korte naam gewoon de volledige. smal = true: de korte naam alleen op de telefoon.
function korteNaamHTML(x, { smal = false } = {}) {
  const kort = naamKort(x)
  if (kort === x.naam) return esc(x.naam)
  return `<span class="kort-naam${smal ? ' smal' : ''}"><span class="kort" aria-hidden="true">${esc(kort)}</span><span class="vol">${esc(x.naam)}</span><span class="tip" aria-hidden="true">${esc(x.naam)}</span></span>`
}

function bestuursfunctieKeuzeHTML(id, huidig, functies, leeg = 'Kies een bestuursfunctie') {
  const opties = functies.filter(f => f.bestuursfunctie === true || f.id === huidig).map(f =>
    `<option value="${esc(f.id)}"${f.id === huidig ? ' selected' : ''}>${esc(f.naam)}</option>`).join('')
  return `<select class="form-input" id="${esc(id)}"><option value="">${esc(leeg)}</option>${opties}</select>`
}

// ── Profiel ───────────────────────────────────────────────────────────────────

async function laadProfiel() {
  const snap = await getDoc(doc(db, 'clubs', huidigClubId, 'instellingen', 'profiel'))
  return snap.exists() ? snap.data() : null
}

// Legt club en gebruiker vast bij de start. Een (late) uitkomst werkt huidigProfiel alleen bij
// als dezelfde gebruiker nog in dezelfde club zit, ook na een time-out of opnieuw inloggen.
function profielSessie() {
  const clubId = huidigClubId
  const uid = huidigGebruiker?.uid
  const geldig = () => clubId !== null && huidigClubId === clubId && huidigGebruiker?.uid === uid
  return {
    geldig,
    async schrijf(was, velden) {
      const nieuw = await bewaarClubprofiel(db, clubId, { was, velden })
      if (geldig()) huidigProfiel = nieuw
    },
  }
}

const LOGO_MAX_BYTES = 10 * 1024 * 1024

// Weigert een bestand vóór het inlezen als het geen afbeelding is of groter dan 10 MB
async function leesLogoBestand(file, lees = resizeAfbeelding) {
  if (typeof file?.type !== 'string' || !LOGO_SOORTEN.includes(file.type)) throw { code: 'bestand-onleesbaar' }
  if (!(file.size <= LOGO_MAX_BYTES)) throw { code: 'bestand-te-groot' }
  let logo
  try { logo = await lees(file) } catch { throw { code: 'bestand-onleesbaar' } }
  if (logo.length > LOGO_MAX_TEKENS) throw { code: 'logo-te-groot' }
  return logo
}

// ── Club bepalen ──────────────────────────────────────────────────────────────

async function bepaalClubId(gebruiker) {
  const snap = await getDoc(doc(db, 'gebruikers', gebruiker.uid))
  const clubId = snap.exists() ? snap.data().clubId : null
  return typeof clubId === 'string' && clubId.trim() ? clubId : null
}

// Rol en onderdelen van de gebruiker (clubs/{clubId}/leden/{uid}). Mag de app niet blokkeren: lukt het niet, dan null en staat
// er op elke pagina een melding met "Opnieuw laden" (CK-229), zodat een beheerder weet waarom de knoppen weg zijn.
async function laadToegang(gebruiker) {
  try {
    const snap = await getDoc(doc(db, 'clubs', huidigClubId, 'leden', gebruiker.uid))
    return toegangVan(snap.data())
  } catch (e) {
    console.error('Rechten laden mislukt:', e?.code)
    return null
  }
}

const isBeheerder = () => huidigeToegang?.rol === 'beheerder'
// Wie geen beheerder is, mag geen concepten lezen (CK-233, firestore.rules): dan alleen vragen om wat is vastgesteld
const leesbaar = () => ({ alleenVast: !isBeheerder() })

// Guard bovenaan elke beheer-render (P0d): geen beheerder, dan Home in plaats van de beheerpagina.
// onderdeel: een coördinator met dat onderdeel mag er ook in (CK-226)
function geenBeheer(gebruiker, onderdeel = '') {
  if (magOnderdeel(huidigeToegang, onderdeel)) return false
  renderHome(gebruiker)
  document.title = paginaTitel(navNaam('home'))
  return true
}

async function laadClub(gebruiker) {
  huidigClubId = null
  huidigProfiel = null
  huidigeToegang = null
  try {
    const clubId = await bepaalClubId(gebruiker)
    if (huidigGebruiker?.uid !== gebruiker.uid) return { status: 'afgebroken' }
    if (!clubId) return { status: 'geen-club' }
    huidigClubId = clubId
    const [profiel, toegang] = await Promise.all([laadProfiel(), laadToegang(gebruiker)])
    if (huidigGebruiker?.uid !== gebruiker.uid) return { status: 'afgebroken' }
    huidigProfiel = profiel
    huidigeToegang = toegang
    toegangMislukt = !toegang
    return { status: 'ok' }
  } catch (e) {
    if (huidigGebruiker?.uid === gebruiker.uid) {
      huidigClubId = null
      huidigProfiel = null
    }
    return { status: e?.code === 'permission-denied' ? 'geen-club' : 'fout' }
  }
}

// ── Gedeelde UI-helpers ───────────────────────────────────────────────────────

function supportMailto(accountEmail, onderwerp = 'Toegang clubKOMPAS') {
  const o = encodeURIComponent(onderwerp)
  const tekst = encodeURIComponent(`Mijn account: ${accountEmail || ''}\n\n`)
  return `mailto:${SUPPORT_EMAIL}?subject=${o}&body=${tekst}`
}

function supportLinkHTML(accountEmail, onderwerp = 'Toegang clubKOMPAS') {
  return `<a class="tussen-link" href="${esc(supportMailto(accountEmail, onderwerp))}">${esc(SUPPORT_EMAIL)}</a>`
}

// ── Meldingen bij opslaan (CK-023/CK-025) ─────────────────────────────────────

const OPSLAAN_TIJDSLIMIET = 15000
const INLOG_CODES = new Set(['unauthenticated', 'auth/user-token-expired', 'auth/requires-recent-login'])
const WEG_CODES = new Set(['not-found', 'failed-precondition', 'project-weg', 'samenwerking-weg', 'commissie-weg', 'activiteit-weg'])
const VERBINDING_CODES = new Set(['unavailable', 'deadline-exceeded', 'auth/network-request-failed'])
const STAART_INVOER = ' Wat je hebt ingevuld, staat er nog.'
const STAART_LIJST = ' De lijst is niet gewijzigd.'
const UITGELOGD = 'Je bent automatisch uitgelogd. Log opnieuw in en probeer het daarna nog een keer.'
const BESTAAT_NIET = 'Dit item bestaat niet meer, misschien is het net door iemand anders verwijderd. De lijst is bijgewerkt.'
const WW_KLOPT_NIET = 'Wachtwoord klopt niet.'
const FOUTTEKSTEN = {
  'permission-denied': 'Je hebt geen toestemming om dit op te slaan. Herlaad de pagina. Lukt het dan nog niet, neem contact op met SVN10.',
  'resource-exhausted': 'Het is op dit moment erg druk op de server. Probeer het over een paar minuten opnieuw.',
  unauthenticated: UITGELOGD,
  'auth/user-token-expired': UITGELOGD,
  'auth/requires-recent-login': 'Voor deze wijziging moet je eerst opnieuw inloggen. Dat is een extra beveiliging.',
  'auth/too-many-requests': 'Te veel pogingen achter elkaar. Wacht een paar minuten en probeer het opnieuw.',
  'not-found': BESTAAT_NIET,
  'failed-precondition': BESTAAT_NIET,
  'bestand-onleesbaar': 'Dit bestand kan niet als logo worden gebruikt. Kies een PNG-, JPG- of WebP-bestand.',
  'bestand-te-groot': 'Dit bestand is te groot (maximaal 10 MB).',
  'logo-te-groot': 'Dit logo is na het verkleinen nog te groot om op te slaan. Kies een eenvoudiger afbeelding.',
  'logos-te-groot': 'De twee logo\'s zijn samen te groot om op te slaan. Kies voor een van de twee een eenvoudiger afbeelding.',
  'auth/email-already-in-use': 'Dit e-mailadres wordt al gebruikt door een ander account. Kies een ander adres.',
  'auth/invalid-email': 'Dit is geen geldig e-mailadres. Controleer of er een @ en een punt in staan.',
  'auth/weak-password': 'Dit wachtwoord is te zwak. Gebruik minimaal 8 tekens, liefst met cijfers of leestekens.',
  'auth/wrong-password': WW_KLOPT_NIET,
  'auth/invalid-credential': WW_KLOPT_NIET,
  'auth/operation-not-allowed': 'E-mailwijziging niet toegestaan in dit project.',
  aborted: 'Iemand anders wijzigde dit tegelijk. De lijst is bijgewerkt. Kijk of je wijziging nodig is en probeer het zo nodig opnieuw.',
  'dubbel-project': 'Er is al een project met deze naam.',
  'dubbele-samenwerking': 'Er is al een samenwerking met deze naam.',
  'project-weg': 'Dit project bestaat niet meer.',
  'samenwerking-weg': 'Deze samenwerking bestaat niet meer.',
  'dubbele-commissie': 'Er is al een commissie met deze naam.',
  'commissie-weg': 'Deze commissie bestaat niet meer.',
  'dubbele-commissierol': 'Er is al een rol met deze naam.',
  'rol-intussen-weg': `Er is niets opgeslagen. Een rol is intussen door iemand anders verwijderd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'rol-dubbel-vers': `Er is niets opgeslagen. Iemand anders heeft intussen een rol met dezelfde naam toegevoegd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'rol-functie-in-gebruik': `Er is niets opgeslagen. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'rol-weg-in-gebruik': 'Er is niets opgeslagen. Een rol die je weghaalde, is intussen in gebruik genomen en kan niet weg. Klik op Annuleren en open de lijst opnieuw.',
  'soort-weg-in-gebruik': 'Er is niets opgeslagen. Een soort die je weghaalde, is intussen in gebruik genomen en kan niet weg. Klik op Annuleren en open de lijst opnieuw.',
  'uitvoering-intussen-gewijzigd': 'Er is niets opgeslagen. Een uitvoering is intussen gewijzigd.',
  'seizoen-intussen-gewijzigd': 'Er is niets opgeslagen. Iemand anders heeft dit seizoen intussen gewijzigd. Klik op Annuleren en open het seizoen opnieuw.',
  'seizoen-bestaat': 'Er is niets opgeslagen. Iemand anders heeft dit seizoen intussen toegevoegd. Klik op Annuleren en open het seizoen in de lijst.',
  'seizoen-in-gebruik': 'Er is niets verwijderd. Er horen nog uitvoeringen bij dit seizoen.',
  'uitvoeringen-buiten-seizoen': 'Er is niets opgeslagen. Met deze datums vallen uitvoeringen buiten het seizoen.',
  'periode-in-gebruik': 'Er is niets opgeslagen. Er zijn nog komende uitvoeringen gekoppeld aan een periode zonder datums. Vul de datum weer in, of koppel die uitvoeringen eerst los.',
  'profiel-intussen-gewijzigd': 'Er is niets opgeslagen. Iemand anders heeft hetzelfde gegeven intussen gewijzigd. Herlaad de pagina en kijk of je wijziging nog nodig is.',
  'lijst-intussen-gewijzigd': 'Er is niets opgeslagen. Iemand anders heeft deze lijst intussen gewijzigd. Klik op Annuleren en open de lijst opnieuw.',
  'te-veel-rollen': `Er is niets opgeslagen. Dit zijn te veel wijzigingen aan de rollen om in één keer op te slaan. Sla ze in delen op.${STAART_INVOER}`,
  'commissierol-intussen-weg': `Er is niets opgeslagen. Een rol is intussen door iemand anders uit de lijst verwijderd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'rolkoppeling-intussen-weg': `Er is niets opgeslagen. Een rol is intussen door iemand anders weggehaald. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'dubbele-rol-vers': `Er is niets opgeslagen. Iemand anders heeft intussen dezelfde rol toegevoegd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'thema-rol-intussen-weg': `Er is niets opgeslagen. Een rol is intussen door iemand anders uit de lijst verwijderd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'thema-intussen-weg': `Er is niets opgeslagen. Een thema is intussen door iemand anders weggehaald. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'dubbel-thema-vers': `Er is niets opgeslagen. Iemand anders heeft intussen een thema met dezelfde naam toegevoegd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'te-veel-themas': `Er is niets opgeslagen. Dit zijn te veel wijzigingen aan de thema's om in één keer op te slaan (meer dan ${MAX_THEMAS_MEE}). Sla ze in delen op.${STAART_INVOER}`,
  'mijlpaal-intussen-weg': `Er is niets opgeslagen. Een mijlpaal is intussen door iemand anders weggehaald. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'eindresultaat-vers': `Er is niets opgeslagen. Iemand anders heeft intussen een Eindresultaat bij dit project gezet. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'te-veel-mijlpalen': `Er is niets opgeslagen. Dit zijn te veel wijzigingen aan de mijlpalen om in één keer op te slaan (meer dan ${MAX_MIJLPALEN_MEE}). Sla ze in delen op.${STAART_INVOER}`,
  'dubbele-activiteit': 'Er is al een activiteit met deze naam.',
  'activiteit-weg': 'Deze activiteit bestaat niet meer.',
  'uitvoering-intussen-weg': `Er is niets opgeslagen. Een uitvoering is intussen door iemand anders verwijderd. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'dubbele-uitvoering-vers': `Er is niets opgeslagen. Deze activiteit heeft intussen al een uitvoering op een van deze datums.${STAART_INVOER}`,
  'vermogen-intussen-weg': `Er is niets opgeslagen. Een vermogen is intussen door iemand anders verwijderd of verplaatst. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'vermogen-heeft-activiteiten': `Er is niets opgeslagen. Een vermogen hoort nog bij activiteiten. Koppel die eerst aan een ander vermogen via Verenigingsmodel → Seizoensplan → Beheren.${STAART_INVOER}`,
  'domein-weg': `Er is niets opgeslagen. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'domein-overkoepelend': `Er is niets opgeslagen. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'dubbel-vermogen': `Er is niets opgeslagen. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'naam-bezet': `Er is niets opgeslagen. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'naam-nog-bezet': `Er is niets opgeslagen. Kijk bij de regel met de melding.${STAART_INVOER}`,
  'domein-heeft-vermogens': `Er is niets opgeslagen. Een overkoepelend domein heeft geen vermogens.${STAART_INVOER}`,
  'te-veel-vermogens': `Er is niets opgeslagen. Dit zijn te veel wijzigingen aan de vermogens om in één keer op te slaan (meer dan 500). Sla ze in delen op.${STAART_INVOER}`,
  'te-veel-uitvoeringen': `Er is niets opgeslagen. Dit zijn te veel wijzigingen aan de uitvoeringen om in één keer op te slaan (meer dan 499). Sla ze in delen op.${STAART_INVOER}`,
}

const TIJD_OP_ACCOUNT = {
  'account-wachtwoord': 'Het opslaan duurt te lang. Je wachtwoord is misschien toch gewijzigd: log uit en probeer in te loggen met je nieuwe wachtwoord.',
  'account-email': 'Het opslaan duurt te lang. Misschien is de bevestigingsmail toch verstuurd: kijk in je mailbox voordat je het opnieuw probeert.',
}

// soort: 'formulier-lijst' | 'lijstactie' | 'formulier' | 'account-email' | 'account-wachtwoord' | 'logo'
function foutTekst(e, soort = 'formulier-lijst') {
  const code = e?.code
  const lijstVariant = soort === 'formulier-lijst' || soort === 'lijstactie'
  const staart = soort === 'lijstactie' ? STAART_LIJST : soort === 'logo' ? '' : STAART_INVOER
  if (code === 'offline') return `Je bent niet verbonden met internet. Controleer je verbinding en probeer het opnieuw.${staart}`
  if (VERBINDING_CODES.has(code)) return `Geen verbinding met de server. Controleer je internet en probeer het opnieuw.${staart}`
  if (code === 'tijd-op') {
    if (TIJD_OP_ACCOUNT[soort]) return TIJD_OP_ACCOUNT[soort]
    return lijstVariant
      ? 'Opslaan duurt te lang. Controleer je verbinding en kijk daarna of je wijziging in de lijst staat, voordat je het opnieuw probeert.'
      : 'Opslaan duurt te lang. Controleer je verbinding en herlaad daarna de pagina om te zien of je wijziging is opgeslagen, voordat je het opnieuw probeert.'
  }
  if (code === 'invalid-argument' && soort === 'logo') return 'Dit logo is te groot om op te slaan. Kies een kleiner bestand.'
  if (typeof code === 'string' && Object.hasOwn(FOUTTEKSTEN, code)) return FOUTTEKSTEN[code]
  return 'Opslaan is niet gelukt. Probeer het opnieuw. Blijft dit gebeuren, neem dan contact op met SVN10.'
}

// De meldingen van een pagina staan tussen de tabbladen en de inhoud (CK-246), dus buiten het blok zelf
function wisMeldingen(blok) {
  if (!blok) return
  for (const el of [...blok.querySelectorAll('.melding'), ...document.querySelectorAll('.tab-kop ~ .meldingen:not([data-vast]) > .melding')]) el.textContent = ''
}

// blijft: er is nog iets te doen of te weten, dus niet vanzelf laten verdwijnen (CK-245)
function toonOk(el, tekst, { blijft = false } = {}) {
  if (!el) return
  el.toggleAttribute('data-blijft', blijft)
  el.textContent = tekst   // het vinkje is het pictogram van .melding-ok (CK-242)
}

const SUPPORT_STAART = 'contact op met SVN10.'

function toonFout(el, e, soort) {
  if (!el) return
  const tekst = foutTekst(e, soort)
  if (SUPPORT_EMAIL && tekst.endsWith(SUPPORT_STAART)) {
    const link = document.createElement('a')
    link.className = 'tussen-link'
    link.href = supportMailto(huidigGebruiker?.email, 'Opslaan lukt niet in clubKOMPAS')
    link.textContent = SUPPORT_EMAIL
    el.replaceChildren(`${tekst.slice(0, -1)}: `, link, '.')
  } else {
    el.replaceChildren(tekst)
  }
  if (!INLOG_CODES.has(e?.code)) return
  const knop = document.createElement('button')
  knop.type = 'button'
  knop.className = 'btn melding-actie'
  knop.textContent = 'Opnieuw inloggen'
  knop.addEventListener('click', uitloggen)
  el.append(' ', knop)
}

// Een klik op een knop in een blok wist de meldingen van dat blok (niet: bezige knoppen en knoppen in een melding)
function bindMeldblokken() {
  document.querySelectorAll('[data-meldblok]').forEach(blok => {
    if (blok.dataset.meldGebonden) return
    blok.dataset.meldGebonden = '1'
    blok.addEventListener('click', e => {
      const knop = e.target.closest('button')
      if (!knop || !blok.contains(knop)) return
      if (knop.getAttribute('aria-disabled') === 'true') return
      if (knop.closest('.melding')) return
      if (knop.closest('[data-meldblok]') !== blok) return
      wisMeldingen(blok)
    }, true)
  })
}

function metTijdslimiet(belofte, ms = OPSLAAN_TIJDSLIMIET) {
  let timer
  const tijdOp = new Promise((_, reject) => { timer = setTimeout(() => reject({ code: 'tijd-op' }), ms) })
  return Promise.race([belofte, tijdOp]).finally(() => clearTimeout(timer))
}

function zetBezig(knop, lijst, bezig) {
  const rij = knop.closest('.form-rij')
  const knoppen = new Set([knop, ...(rij ? rij.querySelectorAll('button') : []), ...(lijst ? lijst.querySelectorAll('button[data-actie]') : [])])
  const oudeTekst = knop.textContent
  knoppen.forEach(k => k.setAttribute('aria-disabled', 'true'))
  if (bezig) knop.textContent = bezig
  if (lijst) lijst.setAttribute('aria-busy', 'true')
  return () => {
    knoppen.forEach(k => { if (k.isConnected) k.removeAttribute('aria-disabled') })
    if (bezig && knop.isConnected) knop.textContent = oudeTekst
    if (lijst?.isConnected) lijst.removeAttribute('aria-busy')
  }
}

// Veldfout: tekst onder het veld, rode rand, aria-invalid en (standaard) focus op het veld
function zetVeldFout(inputId, foutId, tekst, focus = true) {
  const input = document.getElementById(inputId)
  const fout = document.getElementById(foutId)
  if (fout) fout.textContent = tekst
  if (!input) return
  input.classList.add('fout')
  input.setAttribute('aria-invalid', 'true')
  if (!input.getAttribute('aria-describedby')) input.setAttribute('aria-describedby', foutId)
  if (focus) input.focus()
}

function wisVeldFout(inputId, foutId) {
  const input = document.getElementById(inputId)
  const fout = document.getElementById(foutId)
  if (fout) fout.textContent = ''
  if (input) { input.classList.remove('fout'); input.removeAttribute('aria-invalid') }
}

// Clientvalidatie: [inputId, foutId, foutTekst of ''] per veld. Wist alles, zet de fouten, focus op de eerste.
function valideerVelden(regels) {
  regels.forEach(([inputId, foutId]) => wisVeldFout(inputId, foutId))
  const fouten = regels.filter(([, , tekst]) => tekst)
  fouten.forEach(([inputId, foutId, tekst], i) => zetVeldFout(inputId, foutId, tekst, i === 0))
  return fouten.length === 0
}

// ── Gelijke teksten en gedrag in alle beheertabellen (CK-050) ──
// Zelfde zinnen als de naamregels van vermogens en onderdelen (vermogens.js)
// Onzichtbare stuur-, nul-breedte- en bidi-tekens: de regels weigeren ze (CK-056)
const ONZICHTBARE_TEKENS = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u   // gelijk aan geenStuurtekens in firestore.rules (CK-057)
const ONZICHTBAAR_FOUT = 'Er staat een onzichtbaar teken in de naam, bijvoorbeeld uit een gekopieerde tekst of een samengestelde emoji (zoals een gezin of een beroep). Typ de naam opnieuw, zonder zo\'n emoji.'
function naamFout(naam, max = 100) {
  if (!naam) return 'Vul een naam in.'
  if (ONZICHTBARE_TEKENS.test(naam)) return ONZICHTBAAR_FOUT
  const n = [...naam].length
  if (n < 2) return 'Een naam heeft minimaal 2 tekens.'
  if (n > max) return `Een naam heeft maximaal ${max} tekens. Nu zijn het er ${n}.`
  return ''
}
const KIES_FUNCTIE = 'Kies een bestuursfunctie.'
// Eén vaste tekst bij verwijderen (besluit 41); meer = een extra zin over wat er gebeurt (CK-230)
async function bevestigVerwijderen(wat, naam, meer = '') {
  return await bevestig(`${wat}${naam ? ` ${naam}` : ''} verwijderen?${meer ? ` ${meer}` : ''} Dit kan niet ongedaan worden gemaakt.`)
}
// Verwijderen met de prullenbak in de rij (CK-230), na de bevestiging: opslaan, lijst opnieuw laden, melding en focus.
// foutTeksten: eigen melding per foutcode.
async function verwijderUitLijst(knop, actie, { lijstEl, ok, fout, tekst, laad, terug, foutTeksten = {} }) {
  let code = ''
  const uitkomst = await metOpslaan(knop, async () => {
    try { await actie() } catch (e) { code = e?.code || ''; throw e }
  }, { soort: 'lijstactie', lijst: lijstEl, fout, bezig: null })
  if (!lijstEl.isConnected) return
  if (Object.hasOwn(foutTeksten, code)) fout.textContent = foutTeksten[code]
  await laad()
  if (uitkomst === 'ok') {
    stilFocus(terug())
    toonOk(ok, tekst)
    meldingInBeeld(ok)
  } else {
    focusInLijst(lijstEl, 'verwijder', knop.dataset.id, terug())
    meldingInBeeld(fout)
  }
}
// Prullenbak in de rij. Elke rij heeft dezelfde knoppen; wat niet kan is inactief, met de reden in de tooltip (Paul, 19-12-2026)
const wegKnopHTML = (kan, id, naam, reden) => actieKnopHTML('verwijder', id, 'verwijder', naam, '', kan ? '' : reden)
// Nog niets om te tonen (CK-230): één vak met wat er komt; wie mag beheren krijgt een link, anderen lezen wie het doet.
// tekst en extra zijn vaste, eigen HTML; doel = de beheerpagina
const leegBlok = (tekst, { doel = '', link = '', ander = 'Een beheerder voegt ze toe.' } = {}) => `
          <div class="leeg-blok">
            <p>${tekst}${doel && !magNaar(doel) ? ` ${ander}` : ''}</p>${doel && magNaar(doel) ? `
            <a href="#/${doel}" class="tussen-link" data-nav="${doel}">${link}</a>` : ''}
          </div>`
// Enter in een tekstveld van een formulier = op Opslaan klikken. Niet in een tekstvak, keuze of datumveld.
function enterSlaatOp(container, opslaanKnop) {
  container.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing) return
    if (!e.target.matches?.('input.form-input[type="text"]:not(.eigen-datum-tekst), input.form-input:not([type])')) return
    const knop = opslaanKnop(e.target)
    if (!knop) return
    e.preventDefault()
    knop.click()
  })
}

function minFout(waarde, min, leeg = 'Vul dit veld in.') {
  if (!waarde) return leeg
  return waarde.length < min ? `Gebruik minimaal ${min} tekens.` : ''
}
// Zelfde grenzen als geldigProfiel in firestore.rules (P0d)
function maxFout(waarde, max) {
  const n = [...waarde].length
  return n > max ? `Gebruik maximaal ${max} tekens. Nu zijn het er ${n}.` : ''
}

// "Weg"-melding uit een venster: eerst in een los blok, en pas na het sluiten in de sectie.
// In de inerte pagina achter een open venster leest de schermlezer een melding niet voor (CK-176).
function zetNaVenster(el, buffer) {
  if (!el?.isConnected) return
  el.replaceChildren(...buffer.childNodes)
  meldingInBeeld(el)
}

// Venster voor toevoegen en bewerken (CK-176), met Enter = Opslaan
function maakVenster(houder) {
  const venster = beheerVenster(houder)
  enterSlaatOp(venster.el, () => venster.opslaanKnop)
  return venster
}

// Retourneert 'ok' | 'fout' | 'weg'. Toont zelf alleen fouten; succes doet de aanroeper.
async function metOpslaan(knop, actie, {
  soort = 'formulier-lijst',
  fout,
  weg = fout,
  lijst = null,
  bezig = 'Bezig...',
  veldFouten = {},
  limiet = OPSLAAN_TIJDSLIMIET,
} = {}) {
  wisMeldingen(knop.closest('[data-meldblok]'))
  Object.values(veldFouten).forEach(([foutId, inputId]) => wisVeldFout(inputId, foutId))
  const herstel = zetBezig(knop, lijst, bezig)
  try {
    if (navigator.onLine === false) throw { code: 'offline' }
    await metTijdslimiet(actie(), limiet)
    return 'ok'
  } catch (e) {
    if (import.meta.env.DEV) console.error('Opslaan mislukt:', e?.code, e?.name, e)
    else console.error('Opslaan mislukt:', e?.code, e?.name)
    const veld = veldFouten[e?.code]
    if (veld) {
      const [foutId, inputId, tekst] = veld
      zetVeldFout(inputId, foutId, tekst || e?.tekst || foutTekst(e, soort))
      return 'fout'
    }
    if (WEG_CODES.has(e?.code)) { toonFout(weg, e, soort); return 'weg' }
    toonFout(fout, e, soort)
    return 'fout'
  } finally {
    herstel()
  }
}

// Focus na verversen: dezelfde knop, anders Bewerken van dat item, anders de terugval
function focusInLijst(lijstEl, actie, id, terugval) {
  const zoek = a => lijstEl?.querySelector(`[data-actie="${a}"][data-id="${CSS.escape(id)}"]`)
  const knop = zoek(actie)
  const doel = knop && !knop.disabled && !knop.classList.contains('onzichtbaar') ? knop : (zoek('bewerk') || terugval)
  stilFocus(doel)
}

// Sectiemelding staat boven de lijst: na een rijactie verder op de pagina in beeld scrollen (ná het focussen)
function meldingInBeeld(el) {
  if (!el?.isConnected || !el.textContent) return
  const r = el.getBoundingClientRect()
  if (r.bottom < 0 || r.top > innerHeight) el.scrollIntoView({ block: 'nearest' })
}

// Pictogramknop in een beheerrij (besluit 19): naam per rij voor de schermlezer. Tooltip alleen als het pictogram niet genoeg
// zegt (CK-237): de reden bij een inactieve knop, of een afwijkende actie (4e waarde in ACTIEKNOP)
const ACTIEKNOP = { bewerk: ['Bewerken', 'potlood', ''], verwijder: ['Verwijderen', 'prullenbak', ' gevaar'], versieweg: ['Deze versie verwijderen', 'prullenbak', ' gevaar', true], intrekken: ['Toegang intrekken', 'prullenbak', ' gevaar', true],
  // Missie en waarden beheren (CK-251)
  typefout: ['Typefout herstellen', 'typefout', '', true], schrijven: ['Verder schrijven', 'potlood', '', true], wijzigen: ['Wijzigen', 'potlood', '', true],
  vaststellen: ['Vaststellen', 'vinkje', '', true], besluit: ['Besluit wijzigen', 'vinkje', '', true],
  toevoegen: ['Doel of tactiek toevoegen', 'plus', '', true],
  publiceren: ['Publiceren', 'vinkje', '', true], sluiten: ['Vacature sluiten', 'archief', '', true], heropenen: ['Opnieuw openen', 'terugzetten', '', true],   // CK-273
  website: ['Op de clubwebsite zetten', 'wereld', '', true], websiteweg: ['Van de clubwebsite halen', 'wereldweg', '', true],   // CK-274
  downloaden: ['Downloaden als pdf', 'download', '', true], delen: ['Delen', 'delen', '', true], openen: ['Openen', 'oog', '', true],   // CK-276, CK-277
  archiveren: ['Archiveren', 'archief', '', true], terugzetten: ['Terugzetten', 'terugzetten', '', true],   // hele waarde (CK-257) of ambitie
}
// Op de telefoon is er geen muis om aan te wijzen: daar staat de betekenis als tekst in de knop (CK-289). Kort, en altijd een
// deel van de naam voor de schermlezer; zonder korte tekst de hele naam
const KNOP_KORT = { typefout: 'Typefout', versieweg: 'Verwijderen', intrekken: 'Intrekken', toevoegen: 'Toevoegen', sluiten: 'Sluiten',
  website: 'Op de clubwebsite', websiteweg: 'Van de clubwebsite', downloaden: 'Pdf' }
const knopTekstHTML = tekst => `<span class="knop-tekst" aria-hidden="true">${esc(tekst)}</span>`
// reden: waarom deze knop in deze rij niet kan; de knop is dan inactief
function actieKnopHTML(actie, id, soort, naam, extra = '', reden = '') {
  const [label, ico, klasse, metTip] = ACTIEKNOP[soort]
  const tip = reden || (metTip ? label : '')
  return `<button class="btn-kaart-actie btn-icoon${klasse}" type="button" data-actie="${esc(actie)}" data-id="${esc(id)}" aria-label="${label}: ${esc(naam)}${reden ? ` (${esc(reden)})` : ''}"${reden ? ' disabled' : ''}${extra}>${menuIcoon(ico)}${metTip ? knopTekstHTML(KNOP_KORT[soort] || label) : ''}${tip ? `<span class="tip" aria-hidden="true">${esc(tip)}</span>` : ''}</button>`
}

// Toevoegbalk onder een lijst of tabel, overal gelijk (CK-267; Paul, 20-12-2026): los van de tabel, zonder lijnen, met links
// de tekst en rechts de plus, op de plek van de prullenbak. De hele balk werkt als knop (CK-289; was alleen de plus, CK-268). In een beheerscherm staat de
// balk buiten de lijst, zodat de knop (en zijn listeners) blijft bestaan als de lijst opnieuw wordt getekend.
// extra: attributen van de knop. reden: waarom toevoegen nu niet kan; de knop is dan inactief, met de reden als tooltip.
function toevoegRegelHTML(id, label, extra = '', reden = '') {
  return `<div class="toevoeg-regel"><span aria-hidden="true">${esc(label)}</span><button class="btn-kaart-actie btn-icoon btn-plus" type="button"${id ? ` id="${esc(id)}"` : ''} aria-label="${esc(label)}"${extra}${reden ? ' disabled' : ''}>${menuIcoon('plus')}<span class="tip" aria-hidden="true">${esc(reden)}</span></button></div>`
}

// Statusregel voor de schermlezer: eerst leeg, na 100 ms gevuld
function zetStatus(el, tekst) {
  if (!el) return
  el.textContent = ''
  setTimeout(() => { if (el.isConnected) el.textContent = tekst }, 100)
}

// Een domein of commissie staat ook bij de openbare vacatures (CK-274): na een wijziging een seintje, zonder erop te wachten.
// Lukt dat niet, dan komt dat bij de foutmelding van het scherm te staan; de wijziging zelf is wel opgeslagen.
const seinWebsite = foutEl => werkWebsiteBij().then(tekst => { if (tekst && foutEl?.isConnected) foutEl.textContent = tekst })

// Na een nieuwe uitrol van de app kan de opmaak van de openbare pagina's anders zijn: de eerste die vacatures beheert en de app
// opent, laat ze opnieuw maken (CK-283). Eén keer per apparaat; verandert er niets, dan schrijft het programma niet. Mislukt
// het, dan blijft het stil en volgt bij de volgende keer openen een nieuwe poging.
async function werkWebsiteBijNaUitrol() {
  const sleutel = 'website-bijgewerkt-voor'
  if (!magOnderdeel(huidigeToegang, 'vacatures') || leesKeuze(sleutel, '') === __APP_BUILD__) return
  if (!await werkWebsiteBij()) bewaarKeuze(sleutel, __APP_BUILD__)
}

// Laadfout: één melding met "Opnieuw laden", op elke pagina gelijk (CK-048).
// regelsVoor: in test/ontwikkel bij permission-denied een hint over de Firestore-regels.
function laadfoutHTML(tekst, knopId, e, regelsVoor = '') {
  const testHint = regelsVoor && e?.code === 'permission-denied' && (SOORT === 'test' || SOORT === 'ontwikkel')
    ? `<p class="tussen-hint">Testomgeving: zijn de Firestore-regels voor ${esc(regelsVoor)} al gepubliceerd?</p>` : ''
  return `<div class="meldingen"><div class="melding melding-fout" role="alert">${esc(tekst)} Controleer je verbinding en probeer het opnieuw.<button type="button" class="btn melding-actie" id="${esc(knopId)}">Opnieuw laden</button></div></div>${testHint}`
}

// Klik op "Opnieuw laden": knop op bezig, dan opnieuw() (geeft true als het gelukt is) en de focus terugzetten
function bindHerlaad(container, knopId, opnieuw, focusNaGelukt) {
  container.addEventListener('click', async e => {
    const knop = e.target.closest(`#${knopId}`)
    if (!knop || knop.getAttribute('aria-disabled') === 'true') return
    knop.textContent = 'Bezig...'
    knop.setAttribute('aria-disabled', 'true')
    const gelukt = await opnieuw()
    if (gelukt) stilFocus(focusNaGelukt?.())
    else {
      const weer = document.getElementById(knopId)
      if (weer === knop) { knop.textContent = 'Opnieuw laden'; knop.removeAttribute('aria-disabled') }   // de melding is niet opnieuw getekend
      weer?.focus()
    }
  })
}

// Zoekveld bij een beheerlijst (CK-232), vanaf 8 regels. Verbergt regels die niet passen; bij elke keer tekenen opnieuw.
// balk: de filterbalk waar het veld in komt; zonder balk staat het boven de lijst.
const platteTekst = t => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
function zoekInLijst(lijstEl, wat, balk = null) {
  const vak = document.createElement('div')
  vak.className = 'beheer-zoek'
  vak.hidden = true
  vak.innerHTML = `<label class="sr-only" for="${lijstEl.id}-zoek">Zoeken in ${esc(wat)}</label>
    <input class="form-input" id="${lijstEl.id}-zoek" type="search" placeholder="Zoeken" autocomplete="off"><p class="sr-only" role="status"></p>`
  if (balk) balk.append(vak)
  else lijstEl.before(vak)
  const niets = document.createElement('p')
  niets.className = 'lijst-leeg'
  niets.textContent = 'Niets gevonden.'
  niets.hidden = true
  lijstEl.after(niets)
  const veld = vak.querySelector('input')
  const pasToe = () => {
    const rijen = [...lijstEl.querySelectorAll('.structuur-rij')]
    vak.hidden = !veld.value && rijen.length < 8
    const zoek = platteTekst(veld.value)
    let n = 0
    for (const rij of rijen) {
      const past = !zoek || platteTekst([...rij.children].filter(x => !x.classList.contains('cel-acties')).map(x => x.textContent).join(' ')).includes(zoek)
      rij.hidden = !past
      if (past) n++
    }
    for (const g of lijstEl.querySelectorAll('.dom-groep')) g.hidden = !g.querySelector('.structuur-rij:not([hidden])')
    lijstEl.classList.toggle('wordt-gezocht', !!zoek)
    niets.hidden = !zoek || !rijen.length || n > 0
    return zoek ? (n === 1 ? '1 gevonden.' : `${n} gevonden.`) : ''
  }
  veld.addEventListener('input', () => zetStatus(vak.querySelector('[role="status"]'), pasToe()))
  new MutationObserver(pasToe).observe(lijstEl, { childList: true })
}

// Live regions staan er vanaf het tekenen, leeg en zonder witruimte (anders werkt :empty niet)
// CK-206: alle meldingen van een scherm in één vlak, onder de filterbalk en boven de tabel.
// extra: meldingHTML(...) voor let op en info; die staan onder gelukt en fout.
function meldingenHTML(okId, foutId, extra = '') {
  const okEl = okId ? `<div class="melding melding-ok" id="${esc(okId)}" role="status"></div>` : ''
  return `<div class="meldingen">${okEl}<div class="melding melding-fout" id="${esc(foutId)}" role="alert"></div>${extra}</div>`
}
// Eén melding: soort 'letop' of 'info'; zonder tekst neemt hij geen ruimte in
function meldingHTML(id, soort, { tekst = '', verborgen = false, rol = 'status' } = {}) {
  return `<div class="melding melding-${soort}" id="${esc(id)}"${rol ? ` role="${rol}"` : ''}${verborgen ? ' hidden' : ''}>${esc(tekst)}</div>`
}

// Melding op een leespagina bijwerken bij opnieuw tekenen. Dezelfde tekst blijft met rust: een gesloten melding komt dan niet terug.
function zetMelding(id, tekst) {
  const el = document.getElementById(id)
  if (!el || (el.dataset.tekst || '') === tekst) return
  el.dataset.tekst = tekst
  el.textContent = tekst
}

function kompasIconSVG() {
  return `<svg class="app-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.5"/>
    <line x1="12" y1="2.5" x2="12" y2="3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="12" y1="20.5" x2="12" y2="21.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="2.5" y1="12" x2="3.5" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="20.5" y1="12" x2="21.5" y2="12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <g transform="rotate(-45 12 12)">
      <path d="M12 5L10 12L12 10.5L14 12Z"/>
      <path d="M12 19L14 12L12 13.5L10 12Z" opacity="0.35"/>
      <circle cx="12" cy="12" r="1.5"/>
    </g>
  </svg>`
}

// Naam van de ingelogde gebruiker; zonder weergavenaam het deel vóór de @
function gebruikersNaam() {
  return huidigGebruiker ? huidigGebruiker.displayName || (huidigGebruiker.email || '').split('@')[0] : ''
}
// Accountregel onderaan het zijmenu: alleen de naam (rol weggelaten, besluit Paul 23-11-2026)
function sessieLabel() {
  return gebruikersNaam()
}

// Onderaan het scherm; op de telefoon onderaan de inhoud, zodat hij meescrolt (CK-289). klasse: 'voet-telefoon' voor die tweede
function footerHTML(klasse = '') {
  // Links het product, rechts OMGEVING · VERSIE (bouwdatum als tooltip)
  const gebouwd = new Date(__APP_BUILD__).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short' })
  const toonProject = SOORT !== 'productie'
  const label = SOORT === 'productie-lokaal'
    ? `<span class="omgeving-label--waarschuwing">${esc(OMGEVING_LABEL)}</span>`
    : esc(OMGEVING_LABEL)
  return `
    <footer${klasse ? ` class="${klasse}"` : ''}>
      <span>clubKOMPAS · een product van SVN10</span>
      <span class="voet-versie">${label} · Versie ${version}<span class="tip voet-tip">${toonProject ? `Project ${esc(projectId)} · ` : ''}Gebouwd op ${esc(gebouwd)}</span></span>
    </footer>`
}

// ── Schermen ──────────────────────────────────────────────────────────────────

function renderInlogscherm() {
  document.querySelector('#app').innerHTML = `
    <div class="inlog-wrap">
      <div class="inlog-kaart">
        <div class="inlog-logo">
          ${kompasIconSVG()}
          <span class="app-title">club<b>KOMPAS</b></span>
        </div>
        <h1 class="inlog-titel">Inloggen</h1>
        <div class="form-groep">
          <label class="form-label" for="inlog-email">E-mailadres</label>
          <input class="form-input" id="inlog-email" type="email" placeholder="Bijv. naam@voorbeeld.nl" autocomplete="email" aria-describedby="inlog-email-fout inlog-algemeen-fout">
          <span class="form-fout" id="inlog-email-fout"></span>
        </div>
        <div class="form-groep">
          <label class="form-label" for="inlog-wachtwoord">Wachtwoord</label>
          <input class="form-input" id="inlog-wachtwoord" type="password" autocomplete="current-password" aria-describedby="inlog-wachtwoord-fout inlog-algemeen-fout">
          <span class="form-fout" id="inlog-wachtwoord-fout"></span>
        </div>
        <div class="form-fout" id="inlog-algemeen-fout" role="alert"></div>
        <div class="melding melding-ok" id="inlog-ok" role="status" data-blijft></div>
        <button class="btn primary inlog-knop" id="inlog-knop">Inloggen</button>
        <button class="btn inlog-knop" id="inlog-vergeten" type="button">Wachtwoord vergeten</button>
      </div>
    </div>
  `

  // Fouten via zetVeldFout (aria-invalid, beschrijving, focus); de algemene fout is een live-region (CK-048)
  document.getElementById('inlog-knop').addEventListener('click', async () => {
    const knop = document.getElementById('inlog-knop')
    if (knop.getAttribute('aria-disabled') === 'true') return
    const email = document.getElementById('inlog-email').value.trim()
    const wachtwoord = document.getElementById('inlog-wachtwoord').value
    const algFout = document.getElementById('inlog-algemeen-fout')

    algFout.textContent = ''
    document.getElementById('inlog-ok').textContent = ''
    if (!valideerVelden([
      ['inlog-email', 'inlog-email-fout', email ? '' : 'Vul je e-mailadres in.'],
      ['inlog-wachtwoord', 'inlog-wachtwoord-fout', wachtwoord ? '' : 'Vul je wachtwoord in.'],
    ])) return

    knop.textContent = 'Bezig...'
    knop.setAttribute('aria-disabled', 'true')

    try {
      await signInWithEmailAndPassword(auth, email, wachtwoord)
    } catch (e) {
      knop.textContent = 'Inloggen'
      knop.removeAttribute('aria-disabled')
      // Fout bij één veld: daar tonen. Combinatie klopt niet: beide velden ongeldig, tekst in de algemene melding.
      // CK-180 (beveiliging L2): onbekend e-mailadres en fout wachtwoord krijgen dezelfde melding, zodat niemand
      // kan nagaan of een e-mailadres een account heeft (e-mailenumeratie).
      const veldfouten = {
        'auth/invalid-email': ['inlog-email', 'inlog-email-fout', 'Ongeldig e-mailadres.'],
      }
      const combinatieFout = ['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password']
      const foutcodes = {
        'auth/too-many-requests': 'Te veel pogingen. Probeer het later opnieuw.',
      }
      for (const code of combinatieFout) foutcodes[code] = 'E-mailadres of wachtwoord klopt niet.'
      const testProject = SOORT === 'test' || SOORT === 'ontwikkel'
      if (e.code === 'auth/unauthorized-domain' || e.code === 'auth/unauthorized-continue-uri' || String(e.code).startsWith('auth/requests-from-referer')) {
        toonAdresNietToegestaan(algFout, testProject)
        return
      }
      if (veldfouten[e.code]) {
        zetVeldFout(...veldfouten[e.code])
      } else {
        algFout.textContent = foutcodes[e.code] || 'Inloggen is niet gelukt. Probeer het opnieuw.'
        if (combinatieFout.includes(e.code)) {
          zetVeldFout('inlog-wachtwoord', 'inlog-wachtwoord-fout', '', false)
          zetVeldFout('inlog-email', 'inlog-email-fout', '', true)
        }
      }
      if (testProject && combinatieFout.includes(e.code)) {
        const hint = document.createElement('span')
        hint.className = 'inlog-test-hint'
        hint.append('Let op: je zit in de ')
        const sterk = document.createElement('strong')
        sterk.textContent = SOORT === 'ontwikkel' ? 'ontwikkelomgeving' : 'testomgeving'
        hint.append(sterk, '. Gebruik je testaccount, niet je gewone clubKOMPAS-account.')
        algFout.append(' ', hint)
      }
    }
  })

  // Wachtwoord vergeten (CK-229): Firebase mailt een link om een nieuw wachtwoord te kiezen. De melding is altijd gelijk, ook
  // als het adres geen account heeft: zo kan niemand nagaan wie er een account heeft (zoals bij inloggen, CK-180).
  document.getElementById('inlog-vergeten').addEventListener('click', async () => {
    const knop = document.getElementById('inlog-vergeten')
    if (knop.getAttribute('aria-disabled') === 'true') return
    const email = document.getElementById('inlog-email').value.trim()
    const algFout = document.getElementById('inlog-algemeen-fout')
    const ok = document.getElementById('inlog-ok')
    algFout.textContent = ''
    ok.textContent = ''
    if (!valideerVelden([
      ['inlog-email', 'inlog-email-fout', !email ? 'Vul je e-mailadres in en klik daarna op Wachtwoord vergeten.' : emailFout(email) ? 'Ongeldig e-mailadres.' : ''],
      ['inlog-wachtwoord', 'inlog-wachtwoord-fout', ''],
    ])) return
    knop.textContent = 'Bezig...'
    knop.setAttribute('aria-disabled', 'true')
    let code = ''
    try { await metTijdslimiet(stuurWachtwoordmail(email)) } catch (e) { code = e?.code || 'onbekend' }
    if (!knop.isConnected) return
    knop.textContent = 'Wachtwoord vergeten'
    knop.removeAttribute('aria-disabled')
    if (!code || code === 'auth/user-not-found') ok.textContent = `Heeft ${email} een account? Dan krijg je binnen een paar minuten een e-mail met een link om een nieuw wachtwoord te kiezen. Kijk ook in je map met ongewenste e-mail.`
    else if (code === 'auth/invalid-email') zetVeldFout('inlog-email', 'inlog-email-fout', 'Ongeldig e-mailadres.')
    else algFout.textContent = code === 'auth/too-many-requests' ? 'Te veel pogingen. Probeer het later opnieuw.'
      : code === 'auth/network-request-failed' || code === 'tijd-op' ? 'Geen verbinding met de server. Controleer je internet en probeer het opnieuw.'
        : 'De e-mail is niet verstuurd. Probeer het opnieuw.'
  })

  if (stilUitgelogd) {
    stilUitgelogd = false
    // Pas na het tekenen vullen: een live-region die al gevuld verschijnt, wordt vaak niet voorgelezen (CK-056)
    setTimeout(() => { const el = document.getElementById('inlog-algemeen-fout'); if (el) el.textContent = STIL_MELDING }, 150)
  }

  document.getElementById('inlog-email').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('inlog-wachtwoord').focus()
  })
  document.getElementById('inlog-wachtwoord').addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('inlog-knop').click()
  })
}

function toonAdresNietToegestaan(algFout, testProject) {
  const adres = location.host
  const metTag = (tag, tekst) => {
    const el = document.createElement(tag)
    el.textContent = tekst
    return el
  }
  algFout.replaceChildren('Inloggen is op dit adres (', metTag('strong', adres), ') nog niet toegestaan.')
  const gerust = metTag('span', 'Dit ligt niet aan je e-mailadres of wachtwoord; er is niets gewijzigd. Probeer het later opnieuw of meld het aan de beheerder.')
  gerust.className = 'inlog-test-hint'
  algFout.append(' ', gerust)
  if (!testProject) return
  const hint = document.createElement('span')
  hint.className = 'inlog-test-hint'
  hint.append('Voeg ', metTag('code', adres), ' toe in de Firebase-console van ', metTag('strong', projectId),
    ' (Authentication → Settings → Authorized domains) en, als die er is, aan de websitebeperking van de API-key in Google Cloud Console.')
  algFout.append(' ', hint)
}

function toonTussenkaart(inhoudHTML, { laden = false, gestopt = false } = {}) {
  document.querySelector('#app').innerHTML = `
    <div class="inlog-wrap">
      <div class="inlog-kaart${gestopt ? ' kaart-gestopt' : ''}">
        <div class="inlog-logo${laden ? ' laadt' : ''}">
          ${kompasIconSVG()}
          <span class="app-title">club<b>KOMPAS</b></span>
        </div>
        ${inhoudHTML}
      </div>
    </div>`
  document.getElementById('tussen-titel')?.focus()
}

function renderConfigFout(fout) {
  const bestand = import.meta.env.MODE === 'productie' ? '.env.productie.local' : '.env.test.local'
  let titel, alinea, gerust = 'Er is niets gelezen of opgeslagen.', stappen = [], hint = ''
  if (fout === 'productie-lokaal') {
    titel = 'Gestopt: deze lokale app wijst naar de echte clubdata'
    alinea = `Het project in de configuratie is <code>${esc(projectId)}</code> (productie). Lokaal mag dat alleen bewust, met <code>npm run dev:productie</code>.`
    stappen = [
      'Verwijder het oude bestand <code>.env</code> uit de projectmap, als dat er nog staat.',
      'Controleer dat <code>.env.test.local</code> de waarden van het testproject bevat, niet die van productie.',
      'Stop de app (Ctrl+C) en start opnieuw met <code>npm run dev</code>.',
    ]
    hint = 'Bewust op productie werken? Gebruik <code>npm run dev:productie</code>.'
  } else if (fout === 'test-met-productie' && VERCEL_ENV) {
    titel = 'Gestopt: deze testomgeving wijst naar de echte clubdata'
    alinea = `Het project in de configuratie is <code>${esc(projectId)}</code> (productie). Waarschijnlijk staan bij Vercel onder <strong>Preview</strong> nog de productiewaarden.`
    stappen = [
      'Open in Vercel: Settings → Environment Variables.',
      'Zorg dat elke <code>VITE_FIREBASE_*</code> onder Preview de waarden van <code>svn10-clubkompas-test</code> heeft.',
      'Doe daarna een Redeploy van de branch <code>test</code>.',
    ]
    hint = 'Je wilde de echte clubdata? Ga naar <a class="tussen-link" href="https://clubkompas.svn10.nl">clubkompas.svn10.nl</a>.'
  } else if (fout === 'test-met-productie') {
    titel = 'Gestopt: deze testbuild wijst naar de echte clubdata'
    alinea = `Het project in de configuratie is <code>${esc(projectId)}</code> (productie). Een lokale build mag dat alleen bewust, met <code>--mode productie</code>.`
    stappen = [
      `Controleer dat <code>.env.${esc(import.meta.env.MODE)}.local</code> de waarden van het testproject bevat.`,
      'Bouw opnieuw (<code>npx vite build --mode test</code>) en laad deze pagina opnieuw.',
    ]
    hint = 'Bewust een build tegen de echte clubdata? Gebruik <code>npx vite build --mode productie</code>.'
  } else if (fout === 'gemengde-config' && import.meta.env.DEV) {
    titel = 'Gestopt: de configuratie is onvolledig of gemengd'
    alinea = `In <code>${bestand}</code> ontbreekt een van de zes Firebase-waarden, of de waarden horen niet bij hetzelfde project (<code>${esc(projectId)}</code>). Een ontbrekende waarde vult Vite aan uit het oude bestand <code>.env</code> (productie).`
    stappen = [
      `Zet alle zes Firebase-waarden van het testproject in <code>${bestand}</code>, met dezelfde project-ID in <code>VITE_FIREBASE_PROJECT_ID</code> en <code>VITE_FIREBASE_AUTH_DOMAIN</code>, en met hetzelfde projectnummer in <code>VITE_FIREBASE_APP_ID</code> en <code>VITE_FIREBASE_MESSAGING_SENDER_ID</code> (zie README, “Omgevingen”).`,
      'Stop de app (Ctrl+C) en start opnieuw met <code>npm run dev</code>.',
    ]
  } else if (fout === 'gemengde-config' && VERCEL_ENV) {
    titel = 'Gestopt: de instellingen van deze testomgeving zijn onvolledig of passen niet bij elkaar'
    alinea = `Een van de zes Firebase-waarden ontbreekt, of de waarden horen niet bij hetzelfde project (<code>${esc(projectId)}</code>).`
    stappen = [
      'Controleer in Vercel (Settings → Environment Variables, Preview) of alle zes <code>VITE_FIREBASE_*</code> gevuld zijn en bij hetzelfde project horen; <code>VITE_FIREBASE_AUTH_DOMAIN</code> begint met de project-ID en het getal na de eerste dubbele punt in <code>VITE_FIREBASE_APP_ID</code> is gelijk aan <code>VITE_FIREBASE_MESSAGING_SENDER_ID</code>.',
      'Doe daarna een Redeploy van de branch <code>test</code>.',
    ]
  } else if (fout === 'gemengde-config') {
    const modusBestand = `.env.${esc(import.meta.env.MODE)}.local`
    titel = 'Gestopt: de configuratie is onvolledig of gemengd'
    alinea = `In <code>${modusBestand}</code> ontbreekt een van de zes Firebase-waarden, of de waarden horen niet bij hetzelfde project (<code>${esc(projectId)}</code>).`
    stappen = [
      `Controleer in <code>${modusBestand}</code> of alle zes <code>VITE_FIREBASE_*</code> gevuld zijn en bij hetzelfde project horen; <code>VITE_FIREBASE_AUTH_DOMAIN</code> begint met de project-ID en het getal na de eerste dubbele punt in <code>VITE_FIREBASE_APP_ID</code> is gelijk aan <code>VITE_FIREBASE_MESSAGING_SENDER_ID</code>.`,
      'Bouw opnieuw en laad deze pagina opnieuw.',
    ]
  } else if (import.meta.env.DEV) {
    titel = 'Geen verbinding ingesteld'
    alinea = `De app weet niet met welke database hij moet praten: het bestand <code>${bestand}</code> ontbreekt of is leeg.`
    stappen = [
      `Zet de zes Firebase-waarden van het testproject in <code>${bestand}</code> (zie README, “Omgevingen”).`,
      'Stop de app in de terminal (Ctrl+C) en start opnieuw met <code>npm run dev</code>.',
      'Laad deze pagina daarna opnieuw.',
    ]
  } else {
    titel = 'clubKOMPAS is tijdelijk niet beschikbaar'
    alinea = 'De verbinding met de database is niet ingesteld. Probeer het later opnieuw.'
    gerust = ''
    hint = `Blijft dit zo? Mail naar ${supportLinkHTML('', 'Storing clubKOMPAS')}`
  }
  toonTussenkaart(`
    <div role="alert">
      <h1 class="inlog-titel" id="tussen-titel" tabindex="-1" aria-describedby="config-uitleg">${titel}</h1>
      <p class="tussen-tekst" id="config-uitleg">${alinea}</p>
    </div>
    ${gerust ? `<p class="tussen-tekst config-gerust">${gerust}</p>` : ''}
    ${stappen.length ? `<p class="form-label">Wat nu?</p>
    <ol class="config-stappen">${stappen.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}
    ${hint ? `<p class="tussen-hint">${hint}</p>` : ''}
    <button class="btn inlog-knop" id="config-herlaad">Opnieuw laden</button>`, { gestopt: fout !== 'geen-config' })
  document.getElementById('config-herlaad').addEventListener('click', () => location.reload())
  document.title = 'Gestopt · clubKOMPAS'
  const tekst = html => html.replace(/<[^>]+>/g, '')
  console.error(`${titel}. ${tekst(alinea)}`)
}

// Omgevingsbalk: test grijs, ontwikkel oranje, productie lokaal met waarschuwing. In productie geen balk (Paul, 23-11-2026: overbodig)
const OMGEVINGS_BALK = {
  productie: { klasse: 'productie', titel: '', tekst: () => '' },
  ontwikkel: { klasse: 'ontwikkel', titel: 'ONTWIKKEL', tekst: () => `<strong>Ontwikkelomgeving</strong> · op deze computer · project ${esc(projectId)} · fictieve data` },
  test: { klasse: 'test', titel: 'TEST', tekst: () => `<strong>Testomgeving</strong> · online · project ${esc(projectId)} · fictieve data` },
  'productie-lokaal': { klasse: 'productie-lokaal', titel: 'PRODUCTIE LOKAAL', tekst: () => `<strong>Let op: echte clubdata</strong> · lokaal tegen ${esc(projectId)}` },
}

// "<pagina> · clubKOMPAS", met het omgevingsvoorvoegsel (P0e/P0f) als dat er is
function paginaTitel(pagina) {
  return [OMGEVINGS_BALK[SOORT]?.titel, pagina, 'clubKOMPAS'].filter(Boolean).join(' · ')
}

// De omgevingsbalk staat onderaan, boven de footer (Paul, 23-11-2026). In de app-shell tekent
// appShellHTML hem zelf; voor inlog- en laadschermen staat er één los onderaan de body.
function omgevingsBalkHTML() {
  const variant = OMGEVINGS_BALK[SOORT]
  if (!variant) return ''
  const tekst = variant.tekst()
  if (!tekst) return ''   // productie: geen balk
  return `<div class="omgeving-balk omgeving-balk--${variant.klasse}" data-soort="${esc(SOORT)}" role="note" aria-label="Omgeving">${tekst}</div>`
}

function toonOmgevingsBalk() {
  if (!OMGEVINGS_BALK[SOORT]) return
  if (document.querySelector('body > .omgeving-balk')) return
  document.body.insertAdjacentHTML('beforeend', omgevingsBalkHTML())
  document.body.classList.add('met-omgeving-balk')
  document.title = paginaTitel()
}

function renderLaadkaart() {
  toonTussenkaart(`
    <h1 class="inlog-titel tussen-laad-titel" id="tussen-titel" tabindex="-1">Je club wordt geladen...</h1>`, { laden: true })
}

function renderGeenClub(gebruiker) {
  const email = gebruiker?.email || ''
  const alinea1 = email
    ? `Je bent ingelogd als <strong>${esc(email)}</strong>, maar je account heeft geen toegang tot een club.`
    : 'Je bent ingelogd, maar je account heeft geen toegang tot een club.'
  const alinea2 = SUPPORT_EMAIL
    ? `Neem contact op met SVN10 om toegang te krijgen: ${supportLinkHTML(email)}`
    : 'Neem contact op met SVN10 om toegang te krijgen.'
  toonTussenkaart(`
    <h1 class="inlog-titel" id="tussen-titel" tabindex="-1">Geen club gekoppeld</h1>
    <p class="tussen-tekst">${alinea1}</p>
    <p class="tussen-tekst">${alinea2}</p>
    ${SOORT === 'test' || SOORT === 'ontwikkel' ? `<p class="tussen-hint">
      <strong>${SOORT === 'ontwikkel' ? 'Ontwikkelomgeving' : 'Testomgeving'}:</strong> controleer in de testconsole (project <code>${esc(projectId)}</code>)
      of <code>gebruikers/${esc(gebruiker?.uid || 'UID')}</code> bestaat met het veld <code>clubId</code>,
      en of <code>clubs/&lt;clubId&gt;/leden/${esc(gebruiker?.uid || 'UID')}</code> bestaat met <code>rol</code> = <code>beheerder</code>.
    </p>` : ''}
    <button class="btn primary inlog-knop" id="geen-club-uitlog">Uitloggen</button>`)
  document.getElementById('geen-club-uitlog').addEventListener('click', uitloggen)
}

function renderFoutkaart(gebruiker) {
  toonTussenkaart(`
    <h1 class="inlog-titel" id="tussen-titel" tabindex="-1">Club laden lukt niet</h1>
    <p class="tussen-tekst">We konden je clubgegevens niet ophalen. Controleer je internetverbinding en probeer het opnieuw.</p>
    <div class="form-rij">
      <button class="btn primary" id="fout-opnieuw">Opnieuw proberen</button>
      <button class="btn" id="fout-uitlog">Uitloggen</button>
    </div>
    <p class="tussen-hint" id="fout-hint" role="status"></p>`)

  document.getElementById('fout-uitlog').addEventListener('click', uitloggen)

  const knop = document.getElementById('fout-opnieuw')
  const hint = document.getElementById('fout-hint')
  knop.addEventListener('click', async () => {
    if (knop.getAttribute('aria-disabled') === 'true') return
    knop.textContent = 'Bezig...'
    knop.setAttribute('aria-disabled', 'true')
    hint.textContent = 'Bezig met laden...'
    const { status } = await laadClub(gebruiker)
    if (huidigGebruiker?.uid !== gebruiker.uid || status === 'afgebroken') return
    if (status !== 'fout') { toonUitkomst(gebruiker, status); return }
    foutPogingen++
    if (!knop.isConnected) return
    knop.textContent = 'Opnieuw proberen'
    knop.removeAttribute('aria-disabled')
    knop.focus()
    hint.textContent = ''
    if (foutPogingen >= 2) {
      const hintHTML = SUPPORT_EMAIL
        ? `Lukt het na een paar pogingen nog steeds niet? Mail naar ${supportLinkHTML(gebruiker?.email, 'Storing clubKOMPAS')}.`
        : 'Lukt het na een paar pogingen nog steeds niet? Neem contact op met SVN10.'
      setTimeout(() => { if (hint.isConnected) hint.innerHTML = hintHTML }, 100)
    }
  })
}

function toonUitkomst(gebruiker, status) {
  if (status === 'ok') {
    foutPogingen = 0
    setFavicon(huidigProfiel?.logo)
    naarAdres(gebruiker)   // de pagina uit het adres (CK-231), anders Home
  } else if (status === 'geen-club') {
    foutPogingen = 0
    renderGeenClub(gebruiker)
  } else {
    foutPogingen = 1
    renderFoutkaart(gebruiker)
  }
}

// Home (CK-232): wat er binnenkort is, en voor wie iets mag beheren wat er nog moet gebeuren.
const HOME_MAX = 8
const HOME_MAX_VACATURES = 5
async function renderHome(gebruiker) {
  document.querySelector('#app').innerHTML = appShellHTML({ actief: 'home', kruimels: [[navNaam('home')]], inhoud: `
${enkelTabKop(`Welkom, ${esc(gebruikersNaam())}`, 'Home', 'home', 'Overzicht')}
        <div class="meldingen">${meldingHTML('home-melding', 'info')}</div>
        <div id="home-binnenkort"><p class="lijst-laden">De agenda wordt geladen...</p></div>
        <div id="home-vacatures"></div>
        <div id="home-taken"></div>
` })
  bindAppShell(gebruiker)
  const clubId = huidigClubId
  const el = document.getElementById('home-binnenkort')
  const takenEl = document.getElementById('home-taken')
  const vacEl = document.getElementById('home-vacatures')
  let vacatures = []
  let domeinen = []
  let items = []
  let g = null

  const blok = (id, titel, inhoud) => `
        <div class="sectie" role="region" aria-labelledby="${id}">
          <div class="sectie-kop"><h2 id="${id}">${titel}</h2></div>
          <div class="sectie-lijf">${inhoud}
          </div>
        </div>`

  function tekenBinnenkort() {
    const vandaag = vandaagTekst()
    const projectVan = new Map(g.projecten.filter(p => OP_PLAAT.has(p.status)).map(p => [p.id, p]))
    items = [
      ...g.uitvoeringen.filter(u => g.activiteitVan.has(u.activiteitId) && (u.einddatum || u.begindatum) >= vandaag).map(u => {
        const a = g.activiteitVan.get(u.activiteitId)
        const c = g.commissieVan?.get(a.commissieId)
        return { van: u.begindatum, datum: datumTekst(u.begindatum, u.einddatum), naam: uitvoeringNaam(a, u), bij: c ? korteNaamHTML(c, { smal: true }) : '', open: () => toonUitvoering(u, g) }
      }),
      ...g.mijlpalen.filter(m => m.datum >= vandaag && projectVan.has(m.projectId)).map(m => {
        const p = projectVan.get(m.projectId)
        return { van: m.datum, datum: datumTekst(m.datum), naam: `${p.naam} – ${mijlpaalSoortLabel(m.soort)}`, bij: 'Project', open: () => toonMijlpaal(p, m) }
      }),
    ].map(x => ({ ...x, van: x.van < vandaag ? vandaag : x.van }))   // loopt al: staat bij vandaag
      .sort((x, y) => x.van.localeCompare(y.van) || x.naam.localeCompare(y.naam, 'nl')).slice(0, HOME_MAX)
    el.innerHTML = blok('home-kop', 'Binnenkort', items.length ? `
            <ul class="pl-lijst home-lijst" role="list">${items.map((x, i) => `
              <li class="pl-lijstregel"><span class="pl-datum">${esc(x.datum)}</span><span class="pl-lnaam">${detailKnop('home', String(i), esc(x.naam))}</span><span class="pl-ldom">${x.bij}</span></li>`).join('')}
            </ul>
            <p class="home-verder"><a href="#/seizoensplanner" class="tussen-link" data-nav="seizoensplanner">Naar het Seizoensplan</a></p>`
      : leegBlok('Er staan geen activiteiten of mijlpalen gepland.', { doel: 'seizoensplannerbeheer', link: 'Activiteit toevoegen', ander: '' }))
  }

  // Open vacatures (CK-289), de nieuwste eerst; de naam opent het leesvenster, zoals in de Bibliotheek. Zijn er geen, dan geen blok
  function tekenVacatures() {
    const getoond = vacatures.slice(0, HOME_MAX_VACATURES)
    vacEl.innerHTML = !getoond.length ? '' : blok('home-vac-kop', 'Open vacatures', `
            <ul class="pl-lijst home-lijst" role="list">${getoond.map(v => {
              const c = g.commissieVan?.get(v.commissieId)
              return `
              <li class="pl-lijstregel home-vacature"><span class="pl-lnaam">${detailKnop('vacature', v.id, esc(v.titel))}</span><span>${esc(v.tijd || '')}</span><span class="pl-ldom">${c ? korteNaamHTML(c, { smal: true }) : ''}</span></li>`
            }).join('')}
            </ul>
            <p class="home-verder"><a href="#/vacatures" class="tussen-link" data-nav="vacatures">${vacatures.length > getoond.length ? `Alle ${vacatures.length} vacatures` : 'Naar Vrijwilligers'}</a></p>`)
  }

  async function laad() {
    const nietFataal = (wat, belofte) => belofte.catch(e => { console.error(`${wat} laden mislukt:`, e?.code); return null })
    const vacBelofte = nietFataal('Vacatures', Promise.all([laadOpenVacatures(db, clubId), laadStructuurelementen()]))
    try {
      const [activiteiten, uitvoeringen, vermogens, commissies, projecten, mijlpalen] = await Promise.all([
        laadActiviteiten(db, clubId), laadUitvoeringen(db, clubId), laadVermogens(db, clubId),
        nietFataal('Commissies', laadOnderdelen(db, clubId, 'commissies')),
        laadOnderdelen(db, clubId, 'projecten'), laadMijlpalen(db, clubId), laadSoorten('activiteitsoorten')])
      g = { activiteiten, uitvoeringen, vermogens, commissies, projecten, mijlpalen,
        activiteitVan: new Map(activiteiten.map(a => [a.id, a])), vermogenNaam: new Map(vermogens.map(v => [v.id, v.naam])),
        commissieVan: commissies && new Map(commissies.map(c => [c.id, c])) }
    } catch (e) {
      console.error('Home laden mislukt:', e?.code)
      if (el.isConnected) el.innerHTML = laadfoutHTML('De agenda kon niet worden geladen.', 'home-herlaad', e, 'activiteiten en projecten')
      return false
    }
    if (!el.isConnected) return false
    tekenBinnenkort()
    const vac = await vacBelofte
    if (!vacEl.isConnected) return false
    vacatures = (vac?.[0] || []).sort((a, b) => String(b.openSinds || '').localeCompare(String(a.openSinds || '')) || a.titel.localeCompare(b.titel, 'nl'))
    domeinen = vac?.[1] || []
    tekenVacatures()
    const taken = await homeTaken(g)
    if (!takenEl.isConnected) return false
    takenEl.innerHTML = !taken ? '' : blok('home-taken-kop', 'Nog te doen', `${taken.mislukt ? `
            <div class="meldingen">${meldingHTML('home-taken-fout', 'letop', { tekst: 'Niet alles kon worden geladen; deze lijst is misschien niet compleet. Herlaad de pagina om het opnieuw te proberen.' })}</div>` : ''}${taken.lijst.length ? `
            <ul class="pl-lijst home-lijst" role="list">${taken.lijst.map(([waar, tekst, doel, ids = []]) => `
              <li class="pl-lijstregel"><span class="pl-datum">${waar}</span><span class="pl-lnaam">${esc(tekst)}</span><span class="pl-ldom"><a href="#/${doel}" class="tussen-link" data-nav="${doel}"${ids.length ? ` data-items="${esc(ids.join(' '))}"` : ''} aria-label="Openen: ${waar}, ${esc(tekst)}">Openen</a></span></li>`).join('')}
            </ul>` : taken.mislukt ? '' : leegBlok('Alles is ingevuld en bijgewerkt.')}`)
    return true
  }
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-home]')
    if (k) items[+k.dataset.home]?.open()
  })
  vacEl.addEventListener('click', e => {
    const v = vacatures.find(x => x.id === e.target.closest('[data-vacature]')?.dataset.vacature)
    if (v) leesVacature(v, domeinen).catch(e2 => { console.error('Vacature openen mislukt:', e2?.code); navigeer('vacatures', gebruiker, { open: v.id }) })
  })
  bindHerlaad(el, 'home-herlaad', laad, () => document.getElementById('inhoud'))
  await laad()
}

// Wat nog ingevuld, vastgesteld of herzien moet worden, alleen voor onderdelen die deze gebruiker mag beheren (CK-232).
// Geeft null als de gebruiker niets beheert, anders { lijst: [[waar, tekst, beheerpagina, ids]], mislukt }; ids: waar het om gaat
async function homeTaken(g) {
  const clubId = huidigClubId
  const mag = { kaders: 'identiteit-kadersbeheer', missie: 'identiteitbeheer', waarden: 'identiteit-waardenbeheer', koers: 'koers-visiebeheer', projecten: 'projectenbeheer',
    domeinen: 'domeinenoverzichtbeheer', commissies: 'organogrambeheer', activiteiten: 'seizoensplannerbeheer', seizoenen: 'instellingen-seizoenen', samenwerkingen: 'samenwerkingenbeheer', bibliotheek: 'bibliotheekbeheer' }
  if (!Object.values(mag).some(magNaar)) return null
  const vandaag = vandaagTekst()
  let mislukt = false
  const haal = (onderdeel, f) => (magNaar(mag[onderdeel]) ? f().catch(e => { console.error(`${onderdeel} laden mislukt:`, e?.code); mislukt = true; return null }) : null)
  const [kaders, identiteit, koers, domeinen, samenwerkingen, documenten, seizoenen] = await Promise.all([
    haal('kaders', () => laadKaders(db, clubId)), haal('missie', () => laadIdentiteit(db, clubId)), haal('koers', () => laadKoers(db, clubId)),
    haal('domeinen', () => laadStructuurelementen()), haal('samenwerkingen', () => laadOnderdelen(db, clubId, 'samenwerkingen')),
    haal('bibliotheek', () => laadDocumenten(db, clubId)), haal('seizoenen', () => laadSeizoenen(db, clubId))])
  const lijst = []
  // Eén ding: bij naam; meer: het aantal met de eerste drie namen
  const meld = (waar, doel, gevonden, een, meer) => {
    if (!gevonden?.length || !magNaar(doel)) return
    const namen = gevonden.map(x => x.naam || x.titel)
    lijst.push([waar, gevonden.length === 1 ? `${namen[0]} ${een}` : `${gevonden.length} ${meer}: ${namen.slice(0, 3).join(', ')}${namen.length > 3 ? ' en meer' : ''}`, doel, gevonden.map(x => x.id).filter(Boolean)])
  }
  const los = (waar, doel, tekst) => lijst.push([waar, tekst, doel])
  if (domeinen) {
    if (kaders) meld('Kaders', mag.kaders, kaders.filter(k => !heeftDomein(k, domeinen)), 'heeft nog geen domein', 'kaders hebben nog geen domein')
    meld('Projecten', mag.projecten, g.projecten.filter(p => !heeftDomein(p, domeinen)), 'heeft nog geen domein', 'projecten hebben nog geen domein')
  }
  if (kaders) {
    meld('Kaders', mag.kaders, kaders.filter(k => herzienVoorbij(geldendeKaderversie(k), vandaag)), 'moet herzien worden', 'kaders moeten herzien worden')
    meld('Kaders', mag.kaders, kaders.filter(conceptKaderversie), 'heeft een concept dat nog niet is vastgesteld', 'kaders hebben een concept dat nog niet is vastgesteld')
  }
  if (identiteit) {
    if (!geldendeVersie(identiteit, 'missie', vandaag)) los('Missie', mag.missie, 'Er is nog geen missie vastgesteld')
    if (!waardenNu(identiteit, vandaag).waarden.length) los('Waarden', mag.waarden, 'Er zijn nog geen waarden vastgesteld')
  }
  if (koers && identiteit) {
    const ambities = waardenPerStuk(ambitieversies(koers, [], identiteit, vandaag), vandaag, 'ambitie')
    if (!ambities.length) los('Visie en strategie', mag.koers, 'Er zijn nog geen ambities')
    else if (omTeZetten(koers, identiteit)) los('Visie en strategie', mag.koers, 'De ambities moeten nog worden omgezet naar blokken')
    else meld('Visie en strategie', mag.koers, ambities.filter(w => w.concept).map(w => w.concept), 'heeft een concept dat nog niet is vastgesteld', 'ambities hebben een concept dat nog niet is vastgesteld')
  }
  if (domeinen) {
    meld('Domeinen', mag.domeinen, domeinen.filter(d => !d.bestuursfunctieId), 'heeft geen eindverantwoordelijke', 'domeinen hebben geen eindverantwoordelijke')
    const met = new Set(g.vermogens.map(v => v.domeinId))
    meld('Domeinen', mag.domeinen, domeinen.filter(d => KAN_VERMOGENS.has(d.type) && !met.has(d.id)), 'heeft nog geen vermogens', 'domeinen hebben nog geen vermogens')
  }
  meld('Commissies', mag.commissies, g.commissies?.filter(c => !c.bestuursfunctieId || !c.email), 'mist een bestuursfunctie of e-mailadres', 'commissies missen een bestuursfunctie of e-mailadres')
  const lopend = g.projecten.filter(p => OP_PLAAT.has(p.status))
  meld('Projecten', mag.projecten, lopend.filter(p => !p.bestuursfunctieId), 'heeft geen eerste aanspreekpunt', 'projecten hebben geen eerste aanspreekpunt')
  meld('Projecten', mag.projecten, lopend.filter(p => p.einddatum && p.einddatum < vandaag), 'is voorbij de einddatum', 'projecten zijn voorbij de einddatum')
  meld('Samenwerkingen', mag.samenwerkingen, samenwerkingen?.filter(x => !x.bestuursfunctieId), 'heeft geen eerste aanspreekpunt', 'samenwerkingen hebben geen eerste aanspreekpunt')
  const per = uitvoeringenPerActiviteit(g.uitvoeringen)
  meld('Activiteiten', mag.activiteiten, g.activiteiten.filter(a => magActiviteitVan(huidigeToegang, a.commissieId) && !(per.get(a.id) || []).some(u => (u.einddatum || u.begindatum) >= vandaag)),
    'heeft geen komende datum', 'activiteiten hebben geen komende datum')
  if (seizoenen && !seizoenen.some(s => s.jaar === seizoenOp(seizoenen, vandaag))) los('Seizoenen', mag.seizoenen, 'Het huidige seizoen is nog niet ingevuld')
  meld('Bibliotheek', mag.bibliotheek, documenten?.filter(d => !d.link), 'heeft nog geen link', 'documenten hebben nog geen link')
  return { lijst, mislukt }
}

// Kerncijfer als link naar een pagina; mag je daar niet heen (Beheer zonder rol beheerder), dan een vak zonder link
// Kerncijfer: getal met label, zonder link naar Beheer (Paul, 11-12-2026)
function cijferHTML(getal, label) {
  return `<div class="cijfer">${getal}<span class="l">${label}</span></div>`
}
// Kerncijfer met enkelvoud bij 1 (1 Project, 2 Projecten), overal gelijk (CK-214, Paul 13-12-2026).
// n mag ook HTML zijn (streepje als iets niet geladen is); dan het meervoud.
const kerncijferHTML = (n, enkel, meer = enkel) => cijferHTML(`<span class="n">${n}</span>`, n === 1 ? enkel : meer)
const NIET_GELADEN = '<span aria-hidden="true">–</span><span class="sr-only">niet geladen</span>'

// CK-211a: Onze identiteit met tabbladen Missie, Waarden en Kaders (CK-219, was Afspraken), elk met een eigen adres (zoals Verenigingsmodel).
// Leden zien alleen de geldende versie; eerdere vastgestelde versies staan onder Beheren (CK-272).
// CK-215: eerste tabblad Club (het clubprofiel, was Beheer → Club) op het adres 'identiteit'; Missie heeft nu een eigen
// adres 'identiteit-missie'. Het oude adres 'club' opent het tabblad Club (Paul, 13-12-2026).
const ID_TABBLADEN = [['identiteit', 'Club'], ['identiteit-missie', 'Missie'], ['identiteit-waarden', 'Waarden'], ['identiteit-kaders', 'Kaders']]
const ID_TAB_SOORT = { 'identiteit-missie': 'missie', 'identiteit-waarden': 'waarden' }
// CK-212: elk tabblad een eigen beheerscherm (besluit Paul, 13-12-2026); Kaders sinds CK-219 (was Afspraken, CK-211c), Club sinds CK-215
const ID_BEHEER = { identiteit: 'clubbeheer', 'identiteit-missie': 'identiteitbeheer', 'identiteit-waarden': 'identiteit-waardenbeheer', 'identiteit-kaders': 'identiteit-kadersbeheer' }
// CK-212: knop Beheren rechts in de paginakop, alleen voor wie dat onderdeel mag beheren (CK-226); opent het beheerscherm van deze pagina
const beherenKnop = (doel, pagina) => magNaar(doel)
  ? `<a href="#/${doel}" class="pagina-actie" data-nav="${doel}" aria-label="Beheren: ${pagina}">${menuIcoon('potlood')}Beheren</a>` : ''
// In het beheerblok blijven titel en tabbladen staan; Terug gaat naar de gewone pagina (Paul, 13-12-2026)
const terugKnop = (doel, pagina) => `<a href="#/${doel}" class="pagina-actie" data-nav="${doel}" aria-label="Terug naar ${pagina}">${menuIcoon('pijl-links')}Terug</a>`
// Knop Oude visies in het beheer (CK-272): pictogram met tekst, zoals Beheren en Terug
const versiesKnop = (attr, label) => `<button class="pagina-actie versies-knop" type="button" aria-haspopup="dialog" ${attr}>${menuIcoon('eerder')}${label}</button>`
// Elke pagina heeft minstens één tabblad (Paul, 19-12-2026): de kop van een pagina die er maar één heeft
const enkelTabKop = (titelHTML, pagina, doel, tab, knop = '') => `
        <div class="tab-kop">
          <h1 class="pagina-titel">${titelHTML}</h1>
          <nav class="tabbladen" aria-label="${pagina}"><a href="#/${doel}" class="tabblad" data-nav="${doel}" aria-current="page">${tab}</a></nav>${knop}
        </div>`

// beheer: true = het beheerblok van dit tabblad; de tabbladen leiden dan naar het beheer van dat tabblad (als dat er is)
const idShell = (tab, inhoud, beheer = false) => {
  const naam = ID_TABBLADEN.find(([id]) => id === tab)[1]
  const knop = beheer ? terugKnop(tab, naam) : ID_BEHEER[tab] ? beherenKnop(ID_BEHEER[tab], naam) : ''
  return appShellHTML({
    actief: 'identiteit',
    kruimels: [['Home', 'home'], ['Onze identiteit', 'identiteit'], ...(beheer ? [[naam, tab], ['Beheren']] : [[naam]])],
    inhoud: `
        <div class="tab-kop">
          <h1 class="pagina-titel">Onze identiteit</h1>
        <nav class="tabbladen" aria-label="Onze identiteit">${ID_TABBLADEN.map(([id, t]) =>
          `<a href="#/${beheer && ID_BEHEER[id] ? ID_BEHEER[id] : id}" class="tabblad" data-nav="${beheer && ID_BEHEER[id] ? ID_BEHEER[id] : id}"${id === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${knop}
        </div>
${inhoud}`,
  })
}

const idWaardeHTML = (w, kop) => `
            <li class="id-waarde"><${kop} class="id-waarde-naam">${esc(w?.naam ?? '')}</${kop}><p class="id-waarde-uitleg">${esc(w?.uitleg ?? '')}</p></li>`
const idWaardenHTML = (waarden, kop = 'h3') => `<ol class="id-waarden">${(Array.isArray(waarden) ? waarden : []).map(w => idWaardeHTML(w, kop)).join('')}
          </ol>`
// Waarden en missie (CK-257, CK-258; Paul, 20-12-2026): pagina en beheer hebben dezelfde opzet, een wit blok per waarde en
// één blok voor de missie. versies: alle versies, voor het nummer.
// Eén versie: de tekst met daaronder het versienummer en het besluit. Had deze versie een andere naam dan die boven het blok
// (naam), dan staat die erbij. nieuw: nog niet geldig, met een oranje lijn links
const besluitRegel = (x, versies) => `Versie ${versieNummer(x, versies)}, ${x.status !== 'vastgesteld' ? 'concept'
  : `vastgesteld: ${esc(datumVoluit(x.besluitdatum))}${x.geldigVanaf > vandaagTekst() ? `. Gaat in op ${esc(datumVoluit(x.geldigVanaf))}` : ''}${x.reden ? `. Reden: ${esc(x.reden)}` : ''}`}`
function versieRijHTML(x, naam, versies, { knoppen = '', nieuw = false } = {}) {
  return `
                <li class="waarde-versie${nieuw ? ' nieuw' : ''}"><div class="waarde-tekst">${x.naam === naam ? '' : `<p class="waarde-naam">${esc(x.naam)}</p>`}<p class="missie-nu">${esc(x.uitleg ?? x.tekst ?? '')}</p><p class="id-besluit-tekst">${besluitRegel(x, versies)}</p></div>${knoppen ? `
                  <div class="cel-acties id-acties">${knoppen}</div>` : ''}</li>`
}
// De eerdere versies, ingeklapt. De missie heeft geen naam
const eerderHTML = (w, naam, open = false, rij = x => versieRijHTML(x, naam, w.versies)) => (w.eerdere.length ? `
              <details class="waarde-eerder" data-waarde="${esc(w.waardeId)}"${open ? ' open' : ''}>
                <summary>${menuIcoon('chevron')}${w.eerdere.length === 1 ? '1 eerdere versie' : `${w.eerdere.length} eerdere versies`}<span class="sr-only"> van ${esc(naam ?? 'de missie')}</span></summary>
                <ul class="waarde-versies">${w.eerdere.map(rij).join('')}
                </ul>
              </details>` : '')
// Op de pagina: alleen wat nu geldt; eerdere versies staan onder Beheren (CK-272; Paul, 20-12-2026)
const idWaardeStuksHTML = stuks => `<div>${stuks.map(w => `
            <section class="waarde-blok" aria-labelledby="waarde-${esc(w.waardeId)}">
              <div class="waarde-kop"><h3 id="waarde-${esc(w.waardeId)}">${esc(w.geldend.naam)}</h3></div>
              <ul class="waarde-versies">${versieRijHTML(w.geldend, w.geldend.naam, w.versies)}
              </ul>
            </section>`).join('')}
          </div>`
// De missie als { versies, geldend, eerdere, komend, concept, waardeId }, zodat dezelfde bouwstenen werken
const missieStuk = (lijst, vandaag) => ({
  waardeId: 'missie', versies: lijst.filter(x => x.soort === 'missie'), geldend: geldendeVersie(lijst, 'missie', vandaag),
  eerdere: eerdereVersies(lijst, 'missie', vandaag), concept: conceptVan(lijst, 'missie'),
  komend: lijst.filter(x => x.soort === 'missie' && versieStand(x, lijst, vandaag) === 'komend').sort((a, b) => a.geldigVanaf.localeCompare(b.geldigVanaf)),
})
const missieBlokHTML = (w, rijen, open = false) => `
            <section class="waarde-blok zonder-kop" aria-label="Missie">
              <ul class="waarde-versies">${rijen}
              </ul>${eerderHTML(w, undefined, open)}
            </section>`

async function renderIdentiteit(gebruiker, tab = 'identiteit') {
  if (tab === 'identiteit') return renderClub(gebruiker)
  if (tab === 'identiteit-kaders') return renderKaders(gebruiker)
  const soort = ID_TAB_SOORT[tab]
  const kop = soort === 'missie' ? 'Onze missie' : 'Onze waarden'
  document.querySelector('#app').innerHTML = idShell(tab, `
        <div class="sectie" role="region" aria-labelledby="id-kop">
          <div class="sectie-kop">
            <h2 id="id-kop">${kop}</h2>
          </div>
          <div class="sectie-lijf" id="id-lijf">
            <p class="lijst-laden">${soort === 'missie' ? 'De missie wordt' : 'De waarden worden'} geladen...</p>
          </div>
        </div>
`)
  bindAppShell(gebruiker)

  const lijf = document.getElementById('id-lijf')
  function teken(lijst) {
    const vandaag = vandaagTekst()
    const w = soort === 'waarden' ? waardenNu(lijst, vandaag) : null
    const missie = w ? null : missieStuk(lijst, vandaag)
    const besluit = w?.set
    const stuks = w ? w.stuks : []
    if (missie ? missie.geldend : w.waarden.length) {
      lijf.innerHTML = `
          ${missie ? missieBlokHTML({ ...missie, eerdere: [] }, versieRijHTML(missie.geldend, undefined, lijst)) : stuks.length ? idWaardeStuksHTML(stuks) : idWaardenHTML(w.waarden)}${besluit ? `
          <div class="id-besluit"><p class="id-besluit-tekst">${esc(besluitTekst(besluit))}</p></div>` : ''}`
      return
    }
    const komend = w ? w.komend : missie.komend[0]?.geldigVanaf
    lijf.innerHTML = leegBlok(`${soort === 'missie' ? 'Er is nog geen missie vastgesteld.' : 'Er zijn nog geen waarden vastgesteld.'}${komend ? ` Gaat in op ${esc(datumVoluit(komend))}.` : ''}`,
      { doel: ID_BEHEER[tab], link: `${soort === 'missie' ? 'Missie' : 'Waarden'} toevoegen`, ander: '' })
  }
  async function laad() {
    let lijst
    try {
      lijst = await laadIdentiteit(db, huidigClubId, leesbaar())
    } catch (e) {
      console.error('Identiteit laden mislukt:', e?.code)
      if (lijf.isConnected) lijf.innerHTML = laadfoutHTML(`${soort === 'missie' ? 'De missie kon' : 'De waarden konden'} niet worden geladen.`, 'id-herlaad', e, 'de identiteit')
      return false
    }
    if (!lijf.isConnected) return false
    teken(lijst)
    return true
  }
  bindHerlaad(lijf, 'id-herlaad', laad, () => document.getElementById('inhoud'))
  await laad()
}

// ── Bibliotheek (CK-211b) ─────────────────────────────────────────────────────
// Sinds CK-289 staan ook de kaders met een vastgestelde versie ertussen (de Bibliotheek als totaalplaatje).
// Sinds CK-273 staan de open vacatures ertussen, bij hun domein; Openen toont de vacature in een leesvenster (CK-278).
// Documenten van de club als link, per domein in de volgorde van het Verenigingsmodel
// (besluit Paul, 13-12-2026). Per domein een kleine tabel: titel, soort en Openen (nieuw tabblad). Zonder link: "Link volgt".
// Openen als pictogram (CK-277; Paul, 29-12-2026): vierkant met pijl = nieuw tabblad, oog = in de app zelf
const openLinkHTML = (link, naam) => `<a class="btn-kaart-actie btn-icoon" href="${esc(link)}" target="_blank" rel="noopener noreferrer" aria-label="Openen: ${esc(naam)} (opent in een nieuw tabblad)">${menuIcoon('extern')}${knopTekstHTML('Openen')}<span class="tip" aria-hidden="true">Openen</span></a>`
const bibOpenHTML = x => (x.kader ? kaderOpenHTML(x.titel, x.kader) : x.vacature
  ? `<span class="cel-acties">${['downloaden', 'delen', 'openen'].map(a => actieKnopHTML(a, x.id, a, x.titel)).join('')}</span>`
  : x.link && geldigeLink(x.link) ? `<span class="cel-acties">${openLinkHTML(x.link, x.titel)}</span>` : '<span class="bib-volgt">Link volgt</span>')

// Kop van een groep per domein, overal gelijk (CK-275): pictogram en naam
const domeinKopHTML = domein => `<h3 class="groep-kop"><span class="groep-picto">${domein ? pictogramHTML(domein, 'picto-klein') : ''}</span><span class="groep-naam">${esc(domein?.naam || 'Zonder domein')}</span></h3>`

// Een lijst als groepen per domein, elk met een eigen tabel (CK-275). De kolommen lopen in alle groepen gelijk: het raster staat op
// .dom-groepen. groepen: { domein, items } uit perDomein; kop: de kopregel; rij(x, i): een rij; zonderKop: één lijst, geen domeinen bekend
const domeinTabellenHTML = (groepen, wat, kop, rij, { klasse = '', zonderKop = false } = {}) => `
          <div class="dom-groepen${klasse ? ` ${klasse}` : ''}">${groepen.map(({ domein, items }) => `
            <div class="dom-groep">
              ${zonderKop ? '' : domeinKopHTML(domein)}
              <div role="table" aria-label="${esc(zonderKop ? wat : domein ? `${wat} van ${domein.naam}` : `${wat} zonder domein`)}">
                ${kop}${items.map(rij).join('')}
              </div>
            </div>`).join('')}
          </div>`

// Elk item met zijn nummer in de groep; toon(x) = staat hij in beeld (filter)? Groepen zonder items in beeld vallen weg
const metNummers = (groepen, toon) => groepen
  .map(g => ({ ...g, items: g.items.map((x, i) => ({ x, nr: i + 1, van: g.items.length })).filter(({ x }) => toon(x)) })).filter(g => g.items.length)

// Keuzelijst Domein in een venster: alle domeinen, per soort (Paul, 29-12-2026)
function domeinOptiesHTML(domeinen, gekozen) {
  const groep = (label, type) => {
    const l = domeinen.filter(d => d.type === type)
    return l.length ? `<optgroup label="${label}">${l.map(d => `<option value="${esc(d.id)}"${d.id === gekozen ? ' selected' : ''}>${esc(d.naam)}</option>`).join('')}</optgroup>` : ''
  }
  return `<option value="">Kies een domein</option>${groep('Pijlers', 'pijler')}${groep('Ondersteunende domeinen', 'domein')}${groep('Overkoepelende domeinen', 'overkoepelend')}`
}

function bibGroepHTML({ domein, items }) {
  const naam = domein?.naam || 'Zonder domein'
  return `
          <div class="vermogen-groep bib-groep">
            ${domeinKopHTML(domein)}
            <div role="table" aria-label="Documenten, kaders en vacatures van ${esc(naam)}">
              <div class="beheer-rij beheer-kop bib-rij" role="row"><span role="columnheader">Titel</span><span role="columnheader">Soort</span><span role="columnheader"><span class="sr-only">Document</span></span></div>${items.map(x => `
              <div class="structuur-rij beheer-rij bib-rij" role="row">
                <span class="cel-naam" role="cell">${esc(x.titel)}</span>
                <span class="cel-functie" role="cell">${x.vacature ? 'Vacature' : esc(x.kader ? kaderSoortLabel(x.soort) : soortLabel(x.soort))}</span>
                <span class="cel-open" role="cell">${bibOpenHTML(x)}</span>
              </div>`).join('')}
            </div>
          </div>`
}

// ── CK-219: tabblad Kaders (was Afspraken, CK-211c) ───────────────────────────────────────────────────────────────────
// Alleen documenten met een vastgestelde versie, per domein (CK-275) een kleine tabel: titel, soort, versie, vastgesteld op,
// herzien op (met een ruit als die datum voorbij is) en een knop naar het stuk zelf.
// Leeg veld in een tabel: overal hetzelfde korte streepje, met uitleg voor de schermlezer (CK-230)
const leeg = label => `<span class="leeg-streep"><span aria-hidden="true">–</span><span class="sr-only">${label}</span></span>`
function afsHerzienHTML(x, vandaag) {
  if (!x?.herzienOp) return leeg('geen datum')
  return herzienVoorbij(x, vandaag)
    ? `<span class="afs-herzien voorbij"><span class="afs-ruit" aria-hidden="true"></span>${esc(datumVoluit(x.herzienOp))}<span class="sr-only"> (herzien is aan de beurt)</span></span>`
    : esc(datumVoluit(x.herzienOp))
}
// Knop naar het stuk van deze versie; zonder (geldige) link: "Link volgt"
const kaderOpenHTML = (titel, v) => (v?.link && geldigeLink(v.link)
  ? `<span class="cel-acties">${openLinkHTML(v.link, `${titel}, versie ${v.nummer}`)}</span>`
  : '<span class="bib-volgt">Link volgt</span>')

async function renderKaders(gebruiker) {
  const tab = 'identiteit-kaders'
  document.querySelector('#app').innerHTML = idShell(tab, `
        <div class="sectie" role="region" aria-labelledby="id-kop">
          <div class="sectie-kop">
            <h2 id="id-kop">Onze kaders</h2>
          </div>
          <div class="sectie-lijf" id="id-lijf">
            <p class="lijst-laden">De kaders worden geladen...</p>
          </div>
        </div>
`)
  bindAppShell(gebruiker)
  const lijf = document.getElementById('id-lijf')

  function teken(kaders, domeinen) {
    const vandaag = vandaagTekst()
    const groepen = kadersPerDomein(kaders.filter(geldendeKaderversie), domeinen)
    if (!groepen.length) {
      lijf.innerHTML = leegBlok('Er zijn nog geen kaders vastgesteld.', { doel: ID_BEHEER[tab], link: 'Kader toevoegen' })
      return
    }
    const cel = (label, inhoud, klasse) => `
                <span class="${klasse}" role="cell"><span class="cel-label" aria-hidden="true">${label}: </span>${inhoud}</span>`
    let ruit = false
    const tabellen = domeinTabellenHTML(groepen, 'Kaders', `<div class="beheer-rij beheer-kop afs-rij" role="row"><span role="columnheader">Titel</span><span role="columnheader">Soort</span><span role="columnheader">Versie</span><span role="columnheader">Vastgesteld op</span><span role="columnheader">Herzien op</span><span role="columnheader"><span class="sr-only">Document</span></span></div>`, k => {
                const v = geldendeKaderversie(k)
                if (herzienVoorbij(v, vandaag)) ruit = true
                return `
              <div class="structuur-rij beheer-rij afs-rij" role="row">
                <span class="cel-naam" role="cell">${esc(k.titel)}</span>${cel('Soort', esc(kaderSoortLabel(k.soort)), 'cel-kort')}${cel('Versie', String(v.nummer), 'cel-versie cel-kort')}${cel('Vastgesteld op', esc(datumVoluit(v.vastgesteldOp)), 'cel-datum cel-kort')}${cel('Herzien op', afsHerzienHTML(v, vandaag), 'cel-datum cel-kort')}
                <span class="cel-open" role="cell">${kaderOpenHTML(k.titel, v)}</span>
              </div>`
    }, { klasse: 'afs-groepen' })
    lijf.innerHTML = `<div class="dom-lijst">${tabellen}${ruit ? `
          <p class="afs-legenda"><span class="afs-ruit" aria-hidden="true"></span>Herzien is aan de beurt</p>` : ''}</div>`
  }
  async function laad() {
    let data, domeinen
    try {
      [data, domeinen] = await Promise.all([laadKaders(db, huidigClubId, leesbaar()), laadStructuurelementen()])
    } catch (e) {
      console.error('Kaders laden mislukt:', e?.code)
      if (lijf.isConnected) lijf.innerHTML = laadfoutHTML('De kaders konden niet worden geladen.', 'afs-herlaad', e, 'de kaders')
      return false
    }
    if (!lijf.isConnected) return false
    teken(data, domeinen)
    return true
  }
  bindHerlaad(lijf, 'afs-herlaad', laad, () => document.getElementById('inhoud'))
  await laad()
}

async function renderBibliotheek(gebruiker) {
  document.querySelector('#app').innerHTML = appShellHTML({ actief: 'bibliotheek', kruimels: [['Home', 'home'], ['Bibliotheek', 'bibliotheek'], ['Documenten']], inhoud: `
${enkelTabKop('Bibliotheek', 'Bibliotheek', 'bibliotheek', 'Documenten', beherenKnop('bibliotheekbeheer', 'Documenten'))}
        ${meldingenHTML(null, 'bib-actiefout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="bib-kop">
          <div class="sectie-kop">
            <h2 id="bib-kop">Documenten</h2>
          </div>
          <div class="sectie-lijf">
            <div class="form-groep bib-zoek">
              <label class="form-label" for="bib-zoek">Zoeken op titel</label>
              <input class="form-input" id="bib-zoek" type="search" autocomplete="off" aria-describedby="bib-aantal">
            </div>
            <p class="sr-only" id="bib-aantal" role="status"></p>
            <div id="bib-lijst"><p class="lijst-laden">De documenten worden geladen...</p></div>
          </div>
        </div>
` })
  bindAppShell(gebruiker)

  const lijstEl = document.getElementById('bib-lijst')
  const zoekEl = document.getElementById('bib-zoek')
  const aantalEl = document.getElementById('bib-aantal')
  let lijst = null
  let domeinen = []
  const gevondenTekst = n => (n === 1 ? '1 titel gevonden.' : `${n} titels gevonden.`)

  function teken() {
    if (!lijstEl.isConnected || !lijst) return
    if (!lijst.length) {
      lijstEl.innerHTML = leegBlok('Er staan nog geen documenten in de Bibliotheek.', { doel: 'bibliotheekbeheer', link: 'Document toevoegen' })
      aantalEl.textContent = ''
      return
    }
    const zoek = zoekEl.value
    const gevonden = zoekDocumenten(lijst, zoek)
    lijstEl.innerHTML = gevonden.length
      ? `<div class="bib-groepen">${documentenPerDomein(gevonden, domeinen).map(bibGroepHTML).join('')}</div>`
      : '<p class="lijst-leeg">Niets gevonden.</p>'
    zetStatus(aantalEl, normaliseerTitel(zoek) ? gevondenTekst(gevonden.length) : '')
  }

  async function laad() {
    try {
      const [documenten, vacatures, alleDomeinen, kaders] = await Promise.all([laadDocumenten(db, huidigClubId), laadOpenVacatures(db, huidigClubId), laadStructuurelementen(), laadKaders(db, huidigClubId, leesbaar()), laadSoorten('documentsoorten')])
      lijst = [...documenten, ...vacatures.map(v => ({ ...v, vacature: true })),
        ...kaders.filter(geldendeKaderversie).map(k => ({ ...k, kader: geldendeKaderversie(k) }))]
      domeinen = alleDomeinen
    } catch (e) {
      console.error('Bibliotheek laden mislukt:', e?.code)
      if (lijstEl.isConnected) lijstEl.innerHTML = laadfoutHTML('De documenten konden niet worden geladen.', 'bib-herlaad', e, 'de documenten')
      return false
    }
    teken()
    return lijstEl.isConnected
  }
  zoekEl.addEventListener('input', teken)
  lijstEl.addEventListener('click', e => {
    const actie = e.target.closest('[data-actie]')
    const v = actie && lijst.find(x => x.vacature && x.id === actie.dataset.id)
    if (!v) return
    if (actie.dataset.actie === 'delen') return deelVacature(v, domeinen)
    if (actie.getAttribute('aria-busy') === 'true') return
    const openen = actie.dataset.actie === 'openen'
    const foutEl = document.getElementById('bib-actiefout')
    foutEl.textContent = ''
    actie.setAttribute('aria-busy', 'true')
    ;(openen ? leesVacature : downloadVacature)(v, domeinen).catch(e2 => {
      console.error(openen ? 'Vacature openen mislukt:' : 'Pdf maken mislukt:', e2?.code || e2?.name)
      if (!foutEl.isConnected) return
      foutEl.textContent = `${openen ? 'De vacature kon niet worden geopend' : 'De pdf kon niet worden gemaakt'}. Controleer je internet en probeer het opnieuw.`
      meldingInBeeld(foutEl)
    }).finally(() => actie.removeAttribute('aria-busy'))
  })
  bindHerlaad(lijstEl, 'bib-herlaad', laad, () => zoekEl)
  await laad()
}

// CK-195: Domeinen, Organogram en Seizoensplan zijn tabbladen van één pagina Verenigingsmodel (het clubKOMPAS, Paul 11-12-2026).
// Elk tabblad houdt zijn eigen adres. CK-214: Vermogens is opgegaan in Domeinen; het adres 'vermogens' opent Domeinen
// met de vermogens aan (Paul, 13-12-2026).
// CK-216: vierde tabblad Samenwerkingen (was Beheer → Samenwerkingen); het oude adres 'samenwerkingen' opent het tabblad.
const VM_TABBLADEN = [['domeinenoverzicht', 'Domeinoverzicht'], ['organogram', 'Organogram'], ['seizoensplanner', 'Seizoensplan'], ['samenwerkingen', 'Samenwerkingen']]
// CK-213: elk tabblad een eigen beheerscherm binnen de pagina, zoals Onze identiteit (Paul, 13-12-2026).
// Vermogens beheer je in het venster van een domein, dus via Beheren op het tabblad Domeinoverzicht.
// Het menu Beheer is sinds CK-217 vervallen.
const VM_BEHEER = { domeinenoverzicht: 'domeinenoverzichtbeheer', organogram: 'organogrambeheer', seizoensplanner: 'seizoensplannerbeheer', samenwerkingen: 'samenwerkingenbeheer' }
const VM_BEHEER_TITEL = { domeinenoverzicht: 'Domeinen beheren', organogram: 'Commissies beheren', seizoensplanner: 'Activiteiten beheren', samenwerkingen: 'Samenwerkingen beheren' }

// CK-216: KOERS2030 met tabbladen. Projecten (was Beheer → Projecten) op het adres 'koers2030'; het oude adres 'projecten'
// opent dat tabblad. CK-222a: Visie en strategie met ambities, strategische doelen en tactieken (Paul, 14-12-2026).
// Visie en strategie eerst (Paul, 14-12-2026); het menu-item KOERS2030 opent dat tabblad, Projecten heeft een eigen adres
const KOERS_TABBLADEN = [['koers-visie', 'Visie en strategie'], ['koers-projecten', 'Projecten']]
const KOERS_BEHEER = { 'koers-projecten': 'projectenbeheer', 'koers-visie': 'koers-visiebeheer' }
const KOERS_BEHEER_TITEL = { 'koers-projecten': 'Projecten beheren', 'koers-visie': 'Visie en strategie beheren' }
const koersShell = (tab, inhoud, beheer = false) => {
  const naam = KOERS_TABBLADEN.find(([id]) => id === tab)[1]
  const knop = beheer ? terugKnop(tab, naam) : KOERS_BEHEER[tab] ? beherenKnop(KOERS_BEHEER[tab], naam) : ''
  return appShellHTML({
    actief: 'koers2030',
    kruimels: [['Home', 'home'], ['KOERS2030', 'koers2030'], ...(beheer ? [[naam, tab], ['Beheren']] : [[naam]])],
    inhoud: `
        <div class="tab-kop">
          <h1 class="pagina-titel">KOERS2030</h1>
        <nav class="tabbladen" aria-label="KOERS2030">${KOERS_TABBLADEN.map(([id, t]) =>
          `<a href="#/${beheer && KOERS_BEHEER[id] && magNaar(KOERS_BEHEER[id]) ? KOERS_BEHEER[id] : id}" class="tabblad" data-nav="${beheer && KOERS_BEHEER[id] && magNaar(KOERS_BEHEER[id]) ? KOERS_BEHEER[id] : id}"${id === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${knop}
        </div>
${inhoud}`,
  })
}
// beheer: true = het beheerblok van dit tabblad; de tabbladen leiden dan naar het beheer van dat tabblad
const vmShell = (tab, inhoud, beheer = false) => {
  const naam = VM_TABBLADEN.find(([id]) => id === tab)[1]
  const knop = beheer ? terugKnop(tab, naam) : beherenKnop(VM_BEHEER[tab], naam)
  return appShellHTML({
    actief: 'verenigingsmodel',
    kruimels: [['Home', 'home'], ['Verenigingsmodel', 'verenigingsmodel'], ...(beheer ? [[naam, tab], ['Beheren']] : [[naam]])],
    inhoud: `
        <div class="tab-kop">
          <h1 class="pagina-titel">Verenigingsmodel</h1>
        <nav class="tabbladen" aria-label="Verenigingsmodel">${VM_TABBLADEN.map(([id, t]) =>
          `<a href="#/${beheer && magNaar(VM_BEHEER[id]) ? VM_BEHEER[id] : id}" class="tabblad" data-nav="${beheer && magNaar(VM_BEHEER[id]) ? VM_BEHEER[id] : id}"${id === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${knop}
        </div>
${inhoud}`,
  })
}
// Beheerscherm in het Verenigingsmodel (vm = tabblad) of via het menu Beheer (vm leeg): andere schil, zelfde beheer
// vm kan ook een tabblad van KOERS2030 zijn (CK-216)
const beheerSchil = ({ vm, actief, kopId, kop, inhoud }) => {
  const koers = Object.hasOwn(KOERS_BEHEER, vm || '')
  const sectie = inhoud.replace('%KOP%', vm
    ? `<h2 id="${kopId}">${(koers ? KOERS_BEHEER_TITEL : VM_BEHEER_TITEL)[vm]}</h2>`
    : `<h1 id="${kopId}">${kop}</h1>`)
  if (koers) return koersShell(vm, sectie, true)
  return vm ? vmShell(vm, sectie, true)
    : appShellHTML({ actief, kruimels: [['Home', 'home'], ['Beheer', 'beheer'], [navNaam(actief)]], inhoud: sectie })
}

// ── Domeinen: kaartjes of de plaat (CK-021, CK-214) ──────────────────────────
// CK-214: de tabbladen Domeinen en Vermogens zijn één tabblad Domeinoverzicht (Paul, 13-12-2026). Met drie vinkjes
// kies je wat je ziet. Alles uit: alleen de koppen van de plaatvakken (pictogram, naam, #hashtag). Alles aan: de plaat.
// De keuze staat per apparaat in localStorage. Later kan de openbare plaat (P4) dezelfde weergave met een vaste keuze tonen.
const WEERGAVE_SLEUTEL = 'clubkompas-domeinen-weergave'
const WEERGAVE_KEUZES = [['vermogens', 'Vermogens'], ['aanspreekpunt', 'Eindverantwoordelijke'], ['onderdelen', 'Projecten en samenwerkingen']]
const ALLES_AAN = { vermogens: true, aanspreekpunt: true, onderdelen: true }
function leesWeergave() {
  try {
    const w = JSON.parse(localStorage.getItem(WEERGAVE_SLEUTEL))
    if (w && typeof w === 'object') return Object.fromEntries(WEERGAVE_KEUZES.map(([k]) => [k, w[k] === true]))
  } catch {}
  return { ...ALLES_AAN }
}
// Keuzes op een pagina onthouden (CK-231): op dit apparaat, of met plek = sessionStorage alleen in dit tabblad
const leesKeuze = (sleutel, anders, plek = 'localStorage') => { try { return window[plek].getItem(sleutel) ?? anders } catch { return anders } }
const bewaarKeuze = (sleutel, waarde, plek = 'localStorage') => { try { window[plek].setItem(sleutel, waarde) } catch {} }
const bewaarWeergave = w => { try { localStorage.setItem(WEERGAVE_SLEUTEL, JSON.stringify(w)) } catch {} }

// Groep binnen het ene blok Domeinen (CK-214): groepskop zoals in de Bibliotheek, daaronder de kaarten
function domeinGroepHTML(kop, lijstHTML) {
  return `
            <div class="dm-groep">
              <h3 class="groep-kop"><span class="groep-naam">${kop}</span></h3>${lijstHTML}
            </div>`
}

// Kaartjes van projecten of samenwerkingen in het overkoepelende blok met bevat (CK-046, besluiten 11, 12 en 18)
function plaatOnderdelenHTML(d, { soort, items }) {
  if (!items.length) return `<p class="plaat-leeg">Er zijn geen ${SOORT_ONDERDEEL[soort].meer}.</p>`
  // Alleen de namen; periode, status en aanspreekpunt staan niet op Vermogens (Paul, 11-12-2026)
  const kaartje = x => `<li class="plaat-onderdeel">${esc(x.naam)}</li>`
  return `<ul class="plaat-onderdelen" role="list" aria-label="${esc(d.naam)}">${items.map(kaartje).join('')}</ul>`
}

function plaatKaartHTML(d, lijst, functieNaam, onderdelen = null, w = ALLES_AAN) {
  const soort = d.type === 'pijler' ? 'pijler' : d.type === 'domein' ? 'steun' : 'over'
  // #hashtag rechts in de titelregel (Paul, 12-12-2026; stond eronder)
  const tag = d.type !== 'overkoepelend' && d.hashtag && d.hashtag !== d.naam ? `<span class="plaat-kop-tag">${esc(d.hashtag)}</span>` : ''
  // Eindverantwoordelijke als voetregel onderaan het vak, alleen de functie (Paul, 13-12-2026; eerder met "Eerste aanspreekpunt:")
  const verantw = w.aanspreekpunt && functieNaam && d.type !== 'overkoepelend'
    ? `<p class="plaat-voet"><span class="sr-only">Eindverantwoordelijke: </span>${esc(functieNaam.get(d.bestuursfunctieId) || 'nog niet gekozen')}</p>`
    : ''
  let rest
  if (d.type === 'overkoepelend' && onderdelen && w.onderdelen) {
    rest = plaatOnderdelenHTML(d, onderdelen)
  } else if (d.type === 'overkoepelend' || !w.vermogens) {
    rest = ''
  } else if (lijst.length) {
    rest = `<ul class="plaat-vermogens" role="list">${lijst.map(v => `<li class="plaat-vermogen">${esc(v.naam)}</li>`).join('')}</ul>`
  } else {
    rest = '<p class="plaat-leeg">Nog geen vermogens</p>'
  }
  return `
                <li class="plaat-domein ${soort}">
                  <h4 class="plaat-kop"><span class="plaat-kop-naam">${pictogramHTML(d, 'picto-klein')}<span>${esc(d.naam)}</span></span>${tag}</h4>
                  ${rest}${verantw}
                </li>`
}

// opties.vermogens: het oude adres 'vermogens' opent Domeinen met de vermogens aan
async function renderDomeinen(gebruiker, opties = {}) {
  const clubId = huidigClubId
  const w = leesWeergave()
  if (opties.vermogens && !w.vermogens) { w.vermogens = true; bewaarWeergave(w) }
  let laatste = null   // gegevens van de laatste keer laden, om bij een ander vinkje opnieuw te tekenen
  document.querySelector('#app').innerHTML = vmShell('domeinenoverzicht', `
        <div class="meldingen">${meldingHTML('plaat-hint', 'letop')}${meldingHTML('plaat-wees', 'letop')}</div>
        <div id="plaat"><p class="lijst-laden">De domeinen worden geladen...</p></div>
`)
  bindAppShell(gebruiker)
  const plaatEl = document.getElementById('plaat')

  function toonLaadfout(e) {
    if (!plaatEl.isConnected) return
    plaatEl.innerHTML = laadfoutHTML('De domeinen konden niet worden geladen.', 'plaat-herlaad', e, 'domeinen en vermogens')
  }

  // onderdelen: { projecten: lijst | null, samenwerkingen: lijst | null }; null = laden mislukt
  function teken(domeinen, vermogens, functies, onderdelen) {
    laatste = [domeinen, vermogens, functies, onderdelen]
    const functieNaam = functies ? new Map(functies.map(f => [f.id, f.naam])) : null
    const blokVan = new Map()
    let onderdelenMislukt = false
    for (const soort of PLAAT_SOORTEN) {
      const blok = domeinen.find(d => d.type === 'overkoepelend' && d.bevat === soort)
      if (!blok) continue
      const lijst = onderdelen[soort]
      if (!lijst) { onderdelenMislukt = true; continue }
      const items = soort === 'projecten' ? lijst.filter(x => OP_PLAAT.has(x.status)) : lijst
      blokVan.set(blok.id, { soort, items })
    }
    zetMelding('plaat-hint', [
      functies || !w.aanspreekpunt ? '' : 'De eindverantwoordelijken konden niet worden geladen. Herlaad de pagina om het opnieuw te proberen.',
      onderdelenMislukt && w.onderdelen ? 'De projecten en samenwerkingen konden niet worden geladen. Herlaad de pagina om het opnieuw te proberen.' : '',
    ].filter(Boolean).join(' '))
    const geldig = new Set(domeinen.filter(d => KAN_VERMOGENS.has(d.type)).map(d => d.id))
    const perDomein = new Map()
    vermogens.filter(v => geldig.has(v.domeinId)).forEach(v => {
      if (!perDomein.has(v.domeinId)) perDomein.set(v.domeinId, [])
      perDomein.get(v.domeinId).push(v)
    })
    perDomein.forEach(lijst => sorteerDomeinen(lijst))
    const aantalWees = vermogens.length - [...perDomein.values()].reduce((a, l) => a + l.length, 0)
    const vanType = type => domeinen.filter(d => d.type === type)
    const kaarten = lijst => lijst.map(d => plaatKaartHTML(d, perDomein.get(d.id) || [], functieNaam, blokVan.get(d.id), w))
    const pijlers = vanType('pijler')
    const steun = vanType('domein')
    const over = vanType('overkoepelend')
    let geen = ''
    if (!pijlers.length && !steun.length) {
      geen = leegBlok('Er zijn nog geen domeinen. Hier komen de pijlers en ondersteunende domeinen van de club, met hun vermogens.', { doel: 'domeinenoverzichtbeheer', link: 'Domein toevoegen' })
    } else if (!perDomein.size && w.vermogens) {
      geen = leegBlok('Er zijn nog geen vermogens. Een vermogen is iets wat de club moet kunnen om een domein te laten werken.', { doel: 'domeinenoverzichtbeheer', link: 'Vermogens toevoegen bij een domein' })
    }
    zetMelding('plaat-wees', aantalWees && w.vermogens
      ? `${aantalWees === 1 ? '1 vermogen hoort' : `${aantalWees} vermogens horen`} niet bij een pijler of ondersteunend domein en staat${aantalWees === 1 ? '' : 'n'} daarom niet op het overzicht.`
      : '')
    // Kerncijfers bovenaan, één rij voor alle weergaven (CK-214)
    // Elk woord in de kerncijfers betekent op elk tabblad hetzelfde en een cijfer staat op één tabblad. Projecten staan
    // sinds CK-216 op KOERS2030 en Samenwerkingen op hun eigen tabblad; hier de domeinen per soort (Paul, 13-12-2026)
    const cijfers = `
        <div class="cijfers" aria-label="Kerncijfers">
          ${kerncijferHTML(pijlers.length, 'Pijler', 'Pijlers')}
          ${kerncijferHTML(steun.length, 'Ondersteunend domein', 'Ondersteunende domeinen')}
          ${kerncijferHTML(over.length, 'Overkoepelend domein', 'Overkoepelende domeinen')}
          ${kerncijferHTML(vermogens.length - aantalWees, 'Vermogen', 'Vermogens')}
        </div>`
    // Eén lichtgroen blok "Domeinen", zoals Organogram en Seizoensplan: bovenin de drie vinkjes (opmaak van de keuzes
    // bij het Organogram, eigen vinkje uit CK-193), daaronder per soort een groep (Paul, 13-12-2026)
    const compact = !w.vermogens && !w.onderdelen
    const weergave = `
            <fieldset class="org-tonen dm-weergave">
              <legend class="sr-only">Weergave</legend>
              ${WEERGAVE_KEUZES.map(([k, tekst]) => `<label class="soort-optie"><input type="checkbox" name="dm-weergave" id="dm-${k}" value="${k}"${w[k] ? ' checked' : ''}> ${tekst}</label>`).join('')}
            </fieldset>`
    // Vaste indeling, welke vinkjes ook aan staan: pijlers 3 naast elkaar, ondersteunend 5, overkoepelend 2 (Paul, 13-12-2026)
    const groep = (kop, klasse, lijst) => {
      if (!lijst.length) return ''
      // Ook zonder vinkjes de vakken van de plaat (alleen de kop): wit, 46px, geen rand, zoals het Organogram (Paul, 13-12-2026)
      return domeinGroepHTML(kop, `<ul class="plaat-rij ${klasse}" role="list">${kaarten(lijst).join('')}</ul>`)
    }
    const groepen = groep('Pijlers', 'plaat-pijlers', pijlers)
      + groep('Ondersteunende domeinen', 'plaat-steun', steun)
      + groep('Overkoepelende domeinen', 'plaat-over', over)
    const inhoud = `
        <div class="sectie" role="region" aria-labelledby="dm-kop">
          <div class="sectie-kop"><h2 id="dm-kop">Domeinoverzicht</h2></div>
          <div class="sectie-lijf">${weergave}${compact && domeinen.length ? '' : geen}${groepen}
          </div>
        </div>`
    plaatEl.innerHTML = cijfers + inhoud
    vulLijnen()
  }

  // Lege lijnen in kortere vakken, zodat elk vak in een rij tot onderen de regellijnen heeft (Paul, 11-12-2026).
  // Opnieuw bij een andere breedte, want dan verandert de indeling in rijen.
  function vulLijnen() {
    plaatEl.querySelectorAll('.plaat-vul').forEach(x => x.remove())
    // Past een #hashtag bij één domein niet achter de naam, dan krijgen alle koppen in die rij dezelfde hoogte (CK-230)
    plaatEl.querySelectorAll('.plaat-rij').forEach(rij => {
      const koppen = [...rij.querySelectorAll('.plaat-domein > :first-child')]
      koppen.forEach(k => k.style.removeProperty('min-height'))
      const hoogtes = koppen.map(k => [k, k.offsetHeight, k.getBoundingClientRect().top])
      hoogtes.forEach(([k, h, top]) => {
        const hoogst = Math.max(...hoogtes.filter(x => x[2] === top).map(x => x[1]))
        if (hoogst > h) k.style.setProperty('min-height', `${hoogst}px`)
      })
    })
    plaatEl.querySelectorAll('.plaat-domein').forEach(kaart => {
      const ul = kaart.querySelector('.plaat-vermogens, .plaat-onderdelen')
      if (!ul) return
      const bezet = [...kaart.children].reduce((h, c) => h + c.offsetHeight, 0)
      const n = Math.floor((kaart.clientHeight - bezet) / 46)
      for (let i = 0; i < n; i++) {
        const li = document.createElement('li')
        li.className = 'plaat-vermogen plaat-vul'
        li.setAttribute('aria-hidden', 'true')
        li.textContent = '–'   // streepje in een lege regel, zoals in het organogram (Paul, 11-12-2026)
        ul.append(li)
      }
    })
  }
  let breedte = 0
  const kijker = new ResizeObserver(([e]) => {
    if (!plaatEl.isConnected) { kijker.disconnect(); return }
    const b = Math.round(e.contentRect.width)
    if (b === breedte) return
    breedte = b
    vulLijnen()
  })
  kijker.observe(plaatEl)

  async function laadEnTeken() {
    const functiesBelofte = Promise.allSettled([laadBestuursfuncties()])
    const onderdelenBelofte = Promise.allSettled(PLAAT_SOORTEN.map(soort => laadOnderdelen(db, clubId, soort)))
    let domeinen, vermogens
    try {
      [domeinen, vermogens] = await Promise.all([laadStructuurelementen(), laadVermogens(db, clubId)])
    } catch (e) {
      console.error('Plaat laden mislukt:', e?.code)
      toonLaadfout(e)
      return false
    }
    const [functieUitkomst] = await functiesBelofte
    const onderdeelUitkomsten = await onderdelenBelofte
    if (!plaatEl.isConnected) return false
    if (functieUitkomst.status === 'rejected') console.error('Bestuursfuncties laden mislukt:', functieUitkomst.reason?.code)
    const onderdelen = {}
    PLAAT_SOORTEN.forEach((soort, k) => {
      const u = onderdeelUitkomsten[k]
      if (u.status === 'rejected') console.error(`${SOORT_ONDERDEEL[soort].Meer} laden mislukt:`, u.reason?.code)
      onderdelen[soort] = u.status === 'fulfilled' ? u.value : null
    })
    teken(domeinen, vermogens, functieUitkomst.status === 'fulfilled' ? functieUitkomst.value : null, onderdelen)
    return true
  }

  plaatEl.addEventListener('change', e => {
    if (e.target.name !== 'dm-weergave' || !laatste) return
    w[e.target.value] = e.target.checked
    bewaarWeergave(w)
    teken(...laatste)
    document.getElementById(`dm-${e.target.value}`)?.focus()
  })

  bindHerlaad(plaatEl, 'plaat-herlaad', laadEnTeken, () => document.getElementById('inhoud'))

  await laadEnTeken()
}

// ── Projecten (KOERS2030) en Samenwerkingen (Verenigingsmodel), alleen lezen (CK-216) ─────────────
// Zelfde opbouw als de andere tabbladen: kerncijfers, één lichtgroen blok met titelbalk, daarin een tabel zonder
// knoppen. Beheren gaat via de knop rechtsboven naar het bestaande beheer, binnen de pagina.
async function renderOnderdeelOverzicht(gebruiker, soort) {
  const clubId = huidigClubId
  const project = soort === 'projecten'
  const schil = project ? inh => koersShell('koers-projecten', inh) : inh => vmShell('samenwerkingen', inh)
  document.querySelector('#app').innerHTML = schil(`
        <div id="ov-lijst"><p class="lijst-laden">De ${project ? 'projecten worden' : 'samenwerkingen worden'} geladen...</p></div>
`)
  bindAppShell(gebruiker)
  const el = document.getElementById('ov-lijst')
  const cel = (label, inhoud, klasse = '') => `<span class="${klasse}" role="cell"><span class="cel-label" aria-hidden="true">${label}: </span>${inhoud}</span>`

  let getekend = null
  function teken(lijst, functies, extra, domeinen) {
    getekend = { lijst, functies, extra }
    const vandaag = vandaagTekst()
    const functieNaam = id => functies?.find(f => f.id === id)?.naam || ''
    const aanspreekpunt = x => functies ? (functieNaam(x.bestuursfunctieId) ? esc(functieNaam(x.bestuursfunctieId)) : '<span class="geen">Nog niet gekozen</span>') : leeg('niet geladen')
    let cijfers, kop, rij
    if (project) {
      const tel = st => lijst.filter(x => x.status === st).length
      const komend = extra ? [...extra.values()].flat().filter(m => typeof m.datum === 'string' && m.datum >= vandaag).length : NIET_GELADEN
      cijfers = kerncijferHTML(tel('lopend'), 'Lopend') + kerncijferHTML(tel('in-voorbereiding'), 'In voorbereiding')
        + kerncijferHTML(tel('afgerond'), 'Afgerond') + kerncijferHTML(komend, 'Komende mijlpaal', 'Komende mijlpalen')
      kop = '<span role="columnheader">Project</span><span role="columnheader">Status</span><span role="columnheader">Doorlooptijd</span><span role="columnheader">Eerstvolgende mijlpaal</span><span role="columnheader">Eerste aanspreekpunt</span>'
      rij = x => {
        const m = extra ? eerstvolgendeMijlpaal(extra.get(x.id) || [], vandaag) : null
        const mijlpaal = !extra ? leeg('niet geladen') : m ? esc(mijlpaalTekst(m)) : `<span class="geen">${(extra.get(x.id) || []).length ? 'Geen komende' : 'Geen mijlpalen'}</span>`
        const periode = periodeTekst(x.begindatum, x.einddatum)
        return `
              <div class="structuur-rij beheer-rij ov-rij" role="row">
                <span class="cel-naam" role="cell">${detailKnop('project', x.id, esc(x.naam))}</span>
                ${cel('Status', Object.hasOwn(STATUS_LABEL, x.status) ? STATUS_LABEL[x.status] : leeg('geen status'), 'cel-kort')}
                ${cel('Doorlooptijd', periode ? esc(periode) : leeg('geen doorlooptijd'), 'cel-kort')}
                ${cel('Eerstvolgende mijlpaal', mijlpaal)}
                ${cel('Eerste aanspreekpunt', aanspreekpunt(x))}
              </div>`
      }
    } else {
      const thema = extra ? [...extra.values()].reduce((n, l) => n + l.length, 0) : NIET_GELADEN
      const met = lijst.filter(x => functies?.some(f => f.id === x.bestuursfunctieId)).length
      cijfers = kerncijferHTML(lijst.length, 'Samenwerking', 'Samenwerkingen') + kerncijferHTML(thema, 'Thema', "Thema's")
        + kerncijferHTML(functies ? met : NIET_GELADEN, 'Met eerste aanspreekpunt') + (magNaar('samenwerkingenbeheer') ? kerncijferHTML(functies ? lijst.length - met : NIET_GELADEN, 'Zonder eerste aanspreekpunt') : '')   // alleen nuttig voor wie het kan aanvullen (CK-289)
      // Elk thema op een eigen regel, met het eerste aanspreekpunt als dat gekozen is (CK-232)
      const themaCel = x => {
        if (!extra) return leeg('niet geladen')
        const themas = extra.get(x.id) || []
        return themas.length ? `<span class="ov-themas">${themas.map(t => `<span>${esc(t.naam)}${functieNaam(t.rolId) ? ` <span class="ov-thema-rol">(${esc(functieNaam(t.rolId))})</span>` : ''}</span>`).join('')}</span>` : '<span class="geen">Geen thema\'s</span>'
      }
      kop = '<span role="columnheader">Samenwerking</span><span role="columnheader">Eerste aanspreekpunt</span><span role="columnheader">Thema\'s</span>'
      rij = x => `
              <div class="structuur-rij beheer-rij ov-rij" role="row">
                <span class="cel-naam" role="cell">${esc(x.naam)}</span>
                ${cel('Eerste aanspreekpunt', aanspreekpunt(x))}
                ${cel("Thema's", themaCel(x))}
              </div>`
    }
    const titel = project ? 'Projecten' : 'Samenwerkingen'
    const kopRij = `<div class="beheer-rij beheer-kop ov-rij" role="row">${kop}</div>`
    const inhoud = lijst.length ? (project ? domeinTabellenHTML(perDomein(lijst, domeinen), 'Projecten', kopRij, rij, { klasse: 'ov-tabel ov-projecten' }) : `
            <div class="ov-tabel ov-samenwerkingen" role="table" aria-label="${titel}">
              ${kopRij}${lijst.map(rij).join('')}
            </div>`) : `
${leegBlok(`Er zijn nog geen ${project ? 'projecten' : 'samenwerkingen'}.`, { doel: project ? 'projectenbeheer' : 'samenwerkingenbeheer', link: `${project ? 'Project' : 'Samenwerking'} toevoegen` })}`
    el.innerHTML = `
        <div class="cijfers" aria-label="Kerncijfers">${cijfers}</div>
        <div class="sectie" role="region" aria-labelledby="ov-kop">
          <div class="sectie-kop"><h2 id="ov-kop">${titel}</h2></div>
          <div class="sectie-lijf">${inhoud}
          </div>
        </div>`
  }

  async function laad() {
    // Eerste aanspreekpunten en mijlpalen of thema's zijn bijzaak: mislukt dat laden, dan een streepje
    const bijzaak = Promise.allSettled([laadBestuursfuncties(), project ? laadMijlpalen(db, clubId) : laadThemas(db, clubId)])
    let lijst, domeinen
    try {
      [lijst, domeinen] = await Promise.all([laadOnderdelen(db, clubId, soort), project ? laadStructuurelementen() : null])
    } catch (e) {
      console.error(`${SOORT_ONDERDEEL[soort].Meer} laden mislukt:`, e?.code)
      if (el.isConnected) el.innerHTML = laadfoutHTML(`De ${SOORT_ONDERDEEL[soort].meer} konden niet worden geladen.`, 'ov-herlaad', e, SOORT_ONDERDEEL[soort].meer)
      return false
    }
    const [fu, xu] = await bijzaak
    if (fu.status === 'rejected') console.error('Bestuursfuncties laden mislukt:', fu.reason?.code)
    if (xu.status === 'rejected') console.error(`${project ? 'Mijlpalen' : "Thema's"} laden mislukt:`, xu.reason?.code)
    if (!el.isConnected) return false
    const extra = xu.status === 'fulfilled' ? (project ? mijlpalenPerProject(xu.value) : themasPerSamenwerking(xu.value)) : null
    teken(lijst, fu.status === 'fulfilled' ? fu.value : null, extra, domeinen)
    return true
  }
  bindHerlaad(el, 'ov-herlaad', laad, () => document.getElementById('inhoud'))
  el.addEventListener('click', e => {
    const p = getekend && getekend.lijst.find(x => x.id === e.target.closest('[data-project]')?.dataset.project)
    if (p) toonProject(p, getekend.extra?.get(p.id) || [], getekend.functies && new Map(getekend.functies.map(f => [f.id, f.naam])))
  })
  await laad()
}

// ── Visie en strategie op KOERS2030 (CK-260; Paul, 20-12-2026) ────────────────────────────────────────────────────
// Zoals de waarden: één wit blok per ambitie met haar strategische doelen en tactieken, genummerd (1, 1.1, 1.1.1), wat nu
// geldt; eerdere versies alleen onder Beheren. Zolang een beheerder nog niet heeft omgezet, staat de oude vorm er ook zo.
const visieTekst = v => `Visie vastgesteld door ${visieDoorZin(v.vastgesteldDoor)} op ${datumVoluit(v.vastgesteldOp)} (versie ${v.nummer}).`
const ambitieKaartjes = ambities => `<ol class="id-waarden">${ambities.map(a => `
            <li class="id-waarde"><h4 class="id-waarde-naam">${esc(a.titel)}</h4>${a.beschrijving ? `<p class="id-waarde-uitleg">${esc(a.beschrijving)}</p>` : ''}</li>`).join('')}
          </ol>`

// Venster met de oude visies (van vóór CK-254, de hele visie in één keer), nieuwste eerst; alleen-lezen
function toonOudeVisies(visies, terug) {
  const d = document.createElement('dialog')
  d.className = 'beheer-venster id-versies-venster'
  d.tabIndex = -1
  d.setAttribute('aria-labelledby', 'kv-versies-titel')
  d.innerHTML = `
    <div class="venster-kaart">
      <div class="venster-kop">
        <h2 class="venster-titel form-label" id="kv-versies-titel">Oude visies</h2>
        <button class="venster-sluit" type="button" aria-label="Sluiten" data-sluit><span aria-hidden="true">✕</span></button>
      </div>
      <div class="venster-lijf">
        <ol class="id-versies">${visies.map(v => `
          <li class="id-versie">
            <h3 class="id-versie-kop">Visie, versie ${v.nummer}</h3>
            <p class="id-besluit-tekst">${esc(visieTekst(v))}</p>
            ${ambitieKaartjes(v.ambities || [])}
          </li>`).join('')}
        </ol>
      </div>
      <div class="form-rij venster-knoppen"><button class="btn" type="button" data-sluit>Sluiten</button></div>
    </div>`
  document.getElementById('inhoud').append(d)
  d.addEventListener('click', e => { if (e.target.closest('[data-sluit]')) d.close() })
  d.addEventListener('close', () => { d.remove(); if (terug?.isConnected) stilFocus(terug) })
  d.showModal()
  d.focus()
}

const resultaatHTML = x => (x.resultaat ? `<p class="koers-meta"><span class="koers-meta-label">Meetbaar resultaat:</span> ${esc(x.resultaat)}</p>` : '')
// Eén versie van een ambitie: de tekst, de doelen en tactieken, en het versienummer met het besluit. Op de pagina en in het
// beheer. knoppen: bij het besluit. In een concept ook knoppen bij de tekst (bijTekst), en bij elke regel
// (bijOnderdeel(o)). nieuw: nog niet geldig, met een oranje lijn links. tov: de versie die nu geldt; wat in het
// concept hetzelfde is, staat er alleen met zijn titel, in grijs (CK-262; Paul, 20-12-2026)
function ambitieVersieHTML(x, naam, versies, { nr, nieuw = false, knoppen = '', bijTekst = '', bijOnderdeel = null, tov = null, zonderTekst = false }) {
  const zelfde = (a, b) => !!b && ['titel', 'beschrijving', 'resultaat'].every(k => (a[k] || '') === (b[k] || ''))
  const acties = k => (k ? `<div class="cel-acties id-acties">${k}</div>` : '')
  const eigen = zonderTekst ? '' : zelfde(x, tov) ? `<p class="id-besluit-tekst">${x.beschrijving ? 'Beschrijving ongewijzigd' : 'Nog geen beschrijving'}</p>` : `${x.titel === naam ? '' : `<p class="waarde-naam">${esc(x.titel)}</p>`}${x.beschrijving ? `<p class="missie-nu">${esc(x.beschrijving)}</p>` : ''}`
  const delen = onderdelenPlat(x.onderdelen, nr).map(o => ({ ...o, gelijk: zelfde(o, tov?.onderdelen.find(y => y.id === o.id)) }))
  return `
                <li class="ambitie-versie${nieuw ? ' nieuw' : ''}">${eigen || bijTekst ? `
                  <div class="ambitie-rij"><div class="waarde-tekst">${eigen || '<p class="id-besluit-tekst">Nog geen beschrijving</p>'}</div>${acties(bijTekst)}</div>` : ''}${delen.length ? `
                  <ul class="ambitie-delen" role="list">${delen.map(o => `
                    <li class="ambitie-rij ambitie-${o.laag}"><div class="waarde-tekst"><p class="waarde-naam${o.gelijk ? ' ongewijzigd' : ''}"><span class="sr-only">${LAAG_LABEL[o.laag]} </span>${esc(o.nr)} ${esc(o.titel)}${o.gelijk ? '<span class="sr-only">, ongewijzigd</span>' : ''}</p>${o.gelijk ? '' : `${o.beschrijving ? `<p class="missie-nu">${esc(o.beschrijving)}</p>` : ''}${resultaatHTML(o)}`}</div>${acties(bijOnderdeel?.(o))}</li>`).join('')}
                  </ul>` : ''}
                  <div class="ambitie-rij ambitie-besluit"><p class="id-besluit-tekst">${besluitRegel(x, versies)}</p>${acties(knoppen)}</div></li>`
}
const ambitieBlokHTML = (w, kop, nr, rijen, { versies, open = false }) => `
            <section class="waarde-blok" aria-labelledby="ambitie-${esc(w.waardeId)}">
              <div class="waarde-kop"><h3 id="ambitie-${esc(w.waardeId)}">${nr}. ${esc(kop.titel)}</h3></div>
              <ul class="waarde-versies">${rijen}
              </ul>${eerderHTML(w, kop.titel, open, x => ambitieVersieHTML(x, kop.titel, versies, { nr }))}
            </section>`

// Op de pagina ingeklapt (CK-271; Paul, 20-12-2026): nummer, titel en beschrijving; uitgeklapt ook de doelen, de tactieken,
// en het besluit. Eerdere versies staan onder Beheren (CK-272)
const ambitieKlapHTML = (w, nr, versies) => {
  const x = w.geldend
  return `
            <section class="waarde-blok" aria-labelledby="ambitie-${esc(w.waardeId)}">
              <details class="ambitie-klap">
                <summary>${menuIcoon('chevron')}<span class="waarde-tekst"><h3 id="ambitie-${esc(w.waardeId)}">${nr}. ${esc(x.titel)}</h3>${x.beschrijving ? `<span class="missie-nu">${esc(x.beschrijving)}</span>` : ''}</span></summary>
                <div class="ambitie-klap-lijf">${x.onderdelen.length ? '' : `
                  <p class="id-besluit-tekst">Nog geen strategische doelen vastgesteld.${w.concept ? ' Onder Beheren staat een concept.' : ''}</p>`}
                  <ul class="waarde-versies">${ambitieVersieHTML(x, x.titel, versies, { nr, zonderTekst: true })}
                  </ul>
                </div>
              </details>
            </section>`
}

async function renderKoersVisie(gebruiker) {
  document.querySelector('#app').innerHTML = koersShell('koers-visie', `
        <div id="kv-inhoud"><p class="lijst-laden">De visie en strategie worden geladen...</p></div>
`)
  bindAppShell(gebruiker)
  const el = document.getElementById('kv-inhoud')
  let visies = []

  function teken(koers, identiteit) {
    const vandaag = vandaagTekst()
    const versies = ambitieversies(koers, visies, identiteit, vandaag)
    const alle = waardenPerStuk(versies, vandaag, 'ambitie')
    const stuks = alle.filter(w => w.geldend)
    const delen = stuks.flatMap(w => w.geldend.onderdelen)
    const doelen = delen.filter(o => !o.bovenId).length
    const cijfers = kerncijferHTML(stuks.length, 'Ambitie', 'Ambities') + kerncijferHTML(doelen, 'Strategisch doel', 'Strategische doelen') + kerncijferHTML(delen.length - doelen, 'Tactiek', 'Tactieken')
    const komend = alle.flatMap(w => w.komend.map(x => x.geldigVanaf)).sort()[0]
    const inhoud = stuks.length ? `
            <div>${stuks.map((w, i) => ambitieKlapHTML(w, i + 1, versies)).join('')}
            </div>` : `
${leegBlok(`Er zijn nog geen ambities vastgesteld.${komend ? ` Gaat in op ${esc(datumVoluit(komend))}.` : ''}`, { ander: '', doel: 'koers-visiebeheer', link: 'Ambitie toevoegen' })}`
    el.innerHTML = `
        <div class="cijfers" aria-label="Kerncijfers">${cijfers}</div>
        <div class="sectie" role="region" aria-labelledby="kv-kop">
          <div class="sectie-kop"><h2 id="kv-kop">Visie en strategie</h2></div>
          <div class="sectie-lijf">${inhoud}
          </div>
        </div>`
  }

  async function laad() {
    let data
    try {
      data = await Promise.all([laadKoers(db, huidigClubId, leesbaar()), laadIdentiteit(db, huidigClubId, leesbaar()), laadVisie(db, huidigClubId)])
    } catch (e) {
      console.error('Visie en strategie laden mislukt:', e?.code)
      if (el.isConnected) el.innerHTML = laadfoutHTML('De visie en strategie konden niet worden geladen.', 'kv-herlaad', e, 'de visie en strategie')
      return false
    }
    if (!el.isConnected) return false
    visies = data.pop()
    teken(...data)
    return true
  }
  bindHerlaad(el, 'kv-herlaad', laad, () => document.getElementById('inhoud'))
  await laad()
}

// ── Organogram (CK-187) ───────────────────────────────────────────────────────
// Alleen lezen. Per bestuursfunctie een kolom met de domeinen en commissies die eronder vallen, per commissie haar rollen.
// Bron: bestuursfunctieId op domeinen en commissies. Naar de mockup "Het organogram HCA"
// (schets 4); lijn, teamsoort, status per rol en ALV-commissies komen later, als die gegevens bestaan.

// Groepeert domeinen en commissies per bestuursfunctie; wat geen (bestaande) bestuursfunctie heeft, komt in een eigen kolom
function organogramKolommen(functies, domeinen, commissies) {
  const kolommen = functies.filter(f => f.bestuursfunctie === true).map(f => ({ id: f.id, naam: f.naam, domeinen: [], commissies: [] }))
  const per = new Map(kolommen.map(k => [k.id, k]))
  const zonder = { id: '', naam: 'Zonder bestuursfunctie', domeinen: [], commissies: [] }
  for (const d of domeinen) (per.get(d.bestuursfunctieId) || zonder).domeinen.push(d)
  for (const c of commissies) (per.get(c.bestuursfunctieId) || zonder).commissies.push(c)
  return zonder.domeinen.length || zonder.commissies.length ? [...kolommen, zonder] : kolommen
}

// ── Seizoensplanner (CK-197) ──────────────────────────────────────────────
// Tabblad van Verenigingsmodel: "Wat wij doen en wanneer". Alleen lezen, per domein. De maanden volgen de datums van het
// seizoen met het naseizoen erachter; zonder eigen datums juli t/m juli (Paul, 18-12-2026).
// Weergave Jaar (balken op de maanden) of Lijst (per maand); op de telefoon standaard de lijst.
// Lopende projecten staan onder het domein Projecten: balk voor de looptijd, ruit per mijlpaal (CK-204).
// Plekken van balken gaan via CSSOM (style.setProperty), want de CSP staat geen inline stijlen toe.
// Vinkje Periodes en peildagen (Paul, 18-12-2026): de periodes en schoolvakanties van het seizoen bovenaan, met
// een streepje op elke peildag. Het seizoen zelf niet: dat zie je aan de maanden. Staat standaard uit; de keuze blijft
// bewaard op dit apparaat.
// Details in een klein venster (Paul, 11-12-2026); ook op Home en bij Projecten (CK-232).
// g: { activiteitVan, vermogenNaam, commissieVan, functieNaam } (Maps; commissieVan en functieNaam mogen null zijn)
function toonUitvoering(u, g) {
  const a = g.activiteitVan.get(u.activiteitId)
  const vermogens = (a.vermogenIds || []).map(id => g.vermogenNaam.get(id)).filter(Boolean)
  const commissie = a.commissieId ? g.commissieVan?.get(a.commissieId) : null
  infoVenster(uitvoeringNaam(a, u), [
    ['Datum', datumTekst(u.begindatum, u.einddatum)],
    [isPeildag(u.koppeling?.vorm) ? 'Peildag' : 'Periode', koppelingTekst(u.koppeling)],
    ['Soort', activiteitSoortLabel(a)],
    vermogens.length ? [vermogens.length === 1 ? 'Vermogen' : 'Vermogens', vermogens.join(', ')] : null,
    commissie ? ['Commissie', commissie.naam] : null,
  ].filter(x => x && x[1]))
}
// Project (CK-204): looptijd, eerste aanspreekpunt en alle mijlpalen, ook buiten dit seizoen
function toonProject(p, mijlpalen, functieNaam) {
  infoVenster(p.naam, [
    ['Doorlooptijd', periodeTekst(p.begindatum, p.einddatum) || 'Niet ingevuld'],
    ['Status', STATUS_LABEL[p.status]],
    ['Eerste aanspreekpunt', functieNaam?.get(p.bestuursfunctieId) || ''],
    mijlpalen.length ? ['Mijlpalen', mijlpalenTekst(mijlpalen.length)] : null,
    ...mijlpalen.map(m => [datumTekst(m.datum), `${mijlpaalSoortLabel(m.soort)}: ${m.beschrijving}`]),
  ].filter(x => x && x[1]))
}
function toonMijlpaal(project, m) {
  infoVenster(project.naam, [
    ['Datum', datumTekst(m.datum)],
    ['Mijlpaal', mijlpaalSoortLabel(m.soort)],
    ['Beschrijving', m.beschrijving],
  ].filter(x => x[1]))
}
// Een naam in een regel die een detailvenster opent
const detailKnop = (attr, sleutel, naamHTML) => `<button type="button" class="detail-knop" aria-haspopup="dialog" data-${attr}="${esc(sleutel)}">${naamHTML}</button>`
const PLAN_PERIODES_SLEUTEL = 'seizoensplan-periodes'
async function renderSeizoensplanner(gebruiker) {
  const clubId = huidigClubId
  document.querySelector('#app').innerHTML = vmShell('seizoensplanner', `
        <div class="meldingen">${meldingHTML('pl-noot-seizoen', 'letop')}${meldingHTML('pl-noot-projecten', 'letop')}${meldingHTML('pl-noot-periodes', 'info')}${meldingHTML('pl-noot-leeg', 'info')}</div>
        <p class="sr-only" id="pl-meld" role="status"></p>
        <div id="planner"><p class="lijst-laden">Het seizoensplan wordt geladen...</p></div>
`)
  bindAppShell(gebruiker)
  const el = document.getElementById('planner')
  const vandaag = vandaagTekst()
  const staat = {
    jaar: seizoenOp(null, vandaag),
    weergave: leesKeuze('seizoensplan-weergave', window.matchMedia('(max-width: 700px)').matches ? 'lijst' : 'jaar') === 'lijst' ? 'lijst' : 'jaar',
    domein: leesKeuze('seizoensplan-domein', '', 'sessionStorage'),
    commissie: leesKeuze('seizoensplan-commissie', '', 'sessionStorage'),   // CK-289
    eerder: false,   // Lijst: de voorbije maanden uitgeklapt
    periodes: false,
  }
  try { staat.periodes = localStorage.getItem(PLAN_PERIODES_SLEUTEL) === '1' } catch {}
  let gegevens = null
  let op = new Map()   // sleutel → { soort: 'u' | 'p' | 'm', ... } voor de knoppen in de weergave Jaar

  const naamVan = lijst => new Map((lijst || []).map(x => [x.id, x.naam]))

  function teken() {
    const z = gegevens.seizoenen?.find(x => x.jaar === staat.jaar)
    const s = seizoen(staat.jaar, seizoenTijdvak(gegevens.seizoenen, staat.jaar))
    // Juli staat in twee seizoenen (het naseizoen en de start van het nieuwe): een uitvoering hoort bij precies één
    const uitvoeringen = gegevens.uitvoeringen.filter(u => seizoenInPlan(gegevens.seizoenen, u) === staat.jaar)
    const alle = plannerGroepen({ ...gegevens, uitvoeringen }, s)
    const naseizoen = ankerDatums(z || { jaar: staat.jaar, periodes: {} }, 'naseizoen')
    // Een project hoort niet bij een commissie en valt dus weg als je op commissie filtert
    const groepen = alle.filter(g => !staat.domein || (g.domein?.id || 'zonder') === staat.domein)
      .map(g => (staat.commissie ? { ...g, regels: g.regels.filter(r => r.activiteit?.commissieId === staat.commissie) } : g)).filter(g => g.regels.length)
    const maanden = seizoenMaanden(s)
    op = new Map()
    // Wat van het seizoen getoond wordt: { naam, soort, u: begin en eind }; leeg als het vinkje uit staat
    const delen = (lijst, soort) => (staat.periodes ? lijst : []).map(([k, naam]) => ({ k, naam, soort, d: ankerDatums(z, k) }))
      .filter(x => x.d).map(({ d, ...x }) => ({ ...x, u: { begindatum: d.begin, einddatum: d.eind } })).filter(x => inSeizoen(x.u, s))
    const periodes = delen(PERIODES.filter(([k]) => k !== 'seizoen'), 'Periode')
    const vakanties = delen(VAKANTIES, 'Schoolvakantie')
    const metSeizoen = periodes.length + vakanties.length > 0
    // Opties uit alle domeinen (niet alleen die van dit seizoen), zodat een gekozen filter bij bladeren blijft staan
    const domeinOpties = [...gegevens.domeinen.map(d => [d.id, d.naam]), ['zonder', 'Zonder domein']].map(([id, naam]) =>
      `<option value="${esc(id)}"${id === staat.domein ? ' selected' : ''}>${esc(naam)}</option>`).join('')
    // Keuzerondjes Jaar/Lijst, filter links, seizoen rechts; geen link naar Beheer (Paul, 11-12-2026)
    const wk = (w, tekst) => `<label class="soort-optie"><input type="radio" name="pl-weergave" value="${w}"${staat.weergave === w ? ' checked' : ''}> ${tekst}</label>`
    // Kerncijfers van het getoonde seizoen (en filter): activiteiten, uitvoeringen, mijlpalen, nog te gaan (Paul, 13-12-2026).
    // Nog te gaan: keren van activiteiten en mijlpalen van projecten vanaf vandaag.
    const activiteitIds = new Set(), uvs = new Set(), mps = new Set()
    groepen.forEach(g => g.regels.forEach(r => {
      if (r.project) r.mijlpalen.forEach(m => mps.add(m))
      else { activiteitIds.add(r.activiteit.id); r.uitvoeringen.forEach(u => uvs.add(u)) }
    }))
    const nogTeGaan = [...uvs].filter(u => (u.einddatum && u.einddatum > u.begindatum ? u.einddatum : u.begindatum) >= vandaag).length
      + [...mps].filter(m => m.datum >= vandaag).length
    // Alleen wat bij het seizoen hoort, zodat geen woord iets anders telt dan op een ander tabblad (Paul, 13-12-2026;
    // was Domeinen, Activiteiten, Projecten, Nog te gaan)
    const cijfers = `
        <div class="cijfers" aria-label="Kerncijfers">
          ${kerncijferHTML(activiteitIds.size, 'Activiteit', 'Activiteiten')}${kerncijferHTML(uvs.size, 'Uitvoering', 'Uitvoeringen')}${kerncijferHTML(mps.size, 'Mijlpaal', 'Mijlpalen')}${kerncijferHTML(nogTeGaan, 'Nog te gaan')}
        </div>`
    // Bediening onder de titelbalk, in het lichtgroene blok (Paul, 11-12-2026)
    const bediening = `
        <div class="pl-bediening">
          <div class="pl-filter">
            <label class="sr-only" for="pl-domein">Domein</label>
            <select class="form-input" id="pl-domein"><option value="alles"${staat.domein ? '' : ' selected'}>Alle domeinen</option>${domeinOpties}</select>
          </div>${gegevens.commissies?.length ? `
          <div class="pl-filter">
            <label class="sr-only" for="pl-commissie">Commissie</label>
            <select class="form-input" id="pl-commissie"><option value="alles"${staat.commissie ? '' : ' selected'}>Alle commissies</option>${gegevens.commissies.map(c => `<option value="${esc(c.id)}"${c.id === staat.commissie ? ' selected' : ''}>${esc(c.naam)}</option>`).join('')}</select>
          </div>` : ''}
          <fieldset class="pl-weergave"><legend class="sr-only">Weergave</legend>${wk('jaar', 'Jaar')}${wk('lijst', 'Lijst')}</fieldset>
          <label class="soort-optie"><input type="checkbox" id="pl-periodes"${staat.periodes ? ' checked' : ''}> Periodes en peildagen</label>
          <div class="pl-seizoen">
            <button type="button" class="btn-kaart-actie" data-seizoen="-1" aria-label="Vorig seizoen">${menuIcoon('chevron')}</button>
            <h2 class="pl-seizoen-naam">Seizoen ${seizoenNaam(staat.jaar)}</h2>
            <button type="button" class="btn-kaart-actie pl-volgend" data-seizoen="1" aria-label="Volgend seizoen">${menuIcoon('chevron')}</button>
          </div>
        </div>`
    // De planner zelf staat in een lichtgroen sectieblok met petrol kop en oranje lijn (Paul, 11-12-2026)
    const blok = binnen => `
        <div class="sectie pl-sectie" role="region" aria-labelledby="pl-sectie-kop">
          <div class="sectie-kop"><h2 id="pl-sectie-kop">Seizoensplan</h2></div>
          <div class="sectie-lijf">${bediening}${binnen}
          </div>
        </div>`
    // Meldingen staan tussen de tabbladen en de inhoud (CK-246)
    zetMelding('pl-noot-seizoen', gegevens.seizoenen ? '' : 'De datums van het seizoen konden niet worden geladen; het plan toont juli tot en met juli. Herlaad de pagina om het opnieuw te proberen.')
    zetMelding('pl-noot-projecten', gegevens.projectenFout ? 'De projecten konden niet worden geladen; alleen de activiteiten staan in het plan.' : '')
    zetMelding('pl-noot-periodes', gegevens.seizoenen && staat.periodes && !metSeizoen
      ? `Seizoen ${seizoenNaam(staat.jaar)} heeft nog geen periodes. ${isBeheerder() ? `Je vult ze in bij ${PAD_SEIZOENEN}.` : 'Een beheerder vult ze in.'}` : '')
    zetMelding('pl-noot-leeg', !groepen.length && metSeizoen ? 'Er staan nog geen activiteiten of lopende projecten in dit seizoen.' : '')
    if (!groepen.length && !metSeizoen) {
      el.innerHTML = cijfers + blok(`${leegBlok(`Er staan geen activiteiten of lopende projecten met een datum van ${datumTekst(s.begin)} tot en met ${datumTekst(s.eind)}${staat.domein && staat.commissie ? ' bij dit domein en deze commissie' : staat.domein ? ' in dit domein' : staat.commissie ? ' van deze commissie' : ''}.`,
        { doel: 'seizoensplannerbeheer', link: 'Activiteit toevoegen' })}`)
      return
    }
    let inhoud
    if (staat.weergave === 'jaar') {
      let n = 0
      const knop = (item, plaats, klasse, label) => {
        const k = `k${n++}`
        op.set(k, { ...item, plaats })
        return `<button type="button" class="${klasse}" data-u="${k}" aria-haspopup="dialog" aria-label="${esc(label)}"></button>`
      }
      const tijdvak = (u, item, label) => {
        const p = plek(u, s)
        return knop(item, p, `${p.eenDag ? 'pl-dag' : 'pl-balk'}${p.afgekapt ? ' afgekapt' : ''}`, `${label}, ${datumTekst(u.begindatum, u.einddatum)}`)
      }
      // Project: balk (of stip) voor de looptijd, daarop een ruit per mijlpaal; eindresultaat gevuld
      const baanHTML = r => r.project
        ? (r.periode ? tijdvak(r.periode, { soort: 'p', r }, `${r.project.naam}, project`) : '')
          + r.mijlpalen.map(m => knop({ soort: 'm', r, m }, plek({ begindatum: m.datum }, s), `pl-ruit${m.soort === 'eindresultaat' ? ' eind' : ''}`,
            `${r.project.naam}, ${mijlpaalSoortLabel(m.soort)}, ${datumTekst(m.datum)}`)).join('')
        : r.uitvoeringen.map(u => tijdvak(u, { soort: 'u', u }, uitvoeringNaam(r.activiteit, u))).join('')
      // Periode: een lijn met een streepje op het begin en het einde (de peildagen)
      const periodeHTML = x => { const p = plek(x.u, s); return knop({ soort: 's', x, peildagen: peildagenVan(z, x.k) }, p, `pl-periode${x.u.begindatum < s.begin ? ' van-eerder' : ''}${x.u.einddatum > s.eind ? ' naar-later' : ''}`, `${x.naam}, ${datumTekst(x.u.begindatum, x.u.einddatum)}`) }
      const seizoenRegels = [...periodes.map(x => [x.naam, [x]]), ...(vakanties.length ? [['Schoolvakanties', vakanties]] : [])]
      const seizoenHTML = metSeizoen ? `
          <section class="pl-domein" aria-label="Periodes en peildagen">
            <h3 class="pl-domeinkop">${menuIcoon('kalender')}<span class="sr-only">Periodes en peildagen</span><span class="tip" aria-hidden="true">Seizoen</span></h3>
            <ul class="pl-regels" role="list">${seizoenRegels.map(([naam, lijst]) => `
            <li class="pl-regel">
              <span class="pl-naam">${esc(naam)}</span>
              <span class="pl-baan">${lijst.map(periodeHTML).join('')}</span>
            </li>`).join('')}
            </ul>
          </section>` : ''
      const regelHTML = r => `
            <li class="pl-regel">
              <span class="pl-naam">${esc(regelNaam(r))}</span>
              <span class="pl-baan">${baanHTML(r)}</span>
            </li>`
      inhoud = `
        <div class="pl-scroll"><div class="pl-jaar">
          <div class="pl-raster" aria-hidden="true">
            <span class="pl-naamkop">Naam</span>
            <span class="pl-maanden">${maanden.map((m, i) => `<span class="pl-maand${m.sleutel >= naseizoen.begin.slice(0, 7) ? ' na' : ''}" data-m="${i}">${m.kort}</span>`).join('')}</span>
            <span class="pl-naseizoen"></span>
            ${maanden.map((m, i) => `<span class="pl-maandlijn" data-m="${i}"></span>`).join('')}
          </div>${seizoenHTML}
          ${groepen.map(g => `
          <section class="pl-domein" aria-label="${esc(g.domein?.naam || 'Zonder domein')}">
            <h3 class="pl-domeinkop">${g.domein ? pictogramHTML(g.domein, 'picto-klein') : '<span aria-hidden="true">–</span>'}<span class="sr-only">${esc(g.domein?.naam || 'Zonder domein')}</span><span class="tip" aria-hidden="true">${esc(g.domein?.naam || 'Zonder domein')}</span></h3>
            <ul class="pl-regels" role="list">${g.regels.map(regelHTML).join('')}
            </ul>
          </section>`).join('')}
          <span class="pl-vandaag" aria-hidden="true" hidden></span>
        </div></div>
        <ul class="pl-legenda" role="list" aria-label="Legenda">
          <li><span class="pl-voorbeeld pl-vb-balk" aria-hidden="true"></span>Meer dagen</li>
          <li><span class="pl-voorbeeld pl-vb-dag" aria-hidden="true"></span>Eén dag</li>
          <li><span class="pl-voorbeeld pl-vb-door" aria-hidden="true"></span>Loopt door in een ander seizoen</li>
          <li><span class="pl-voorbeeld pl-vb-ruit" aria-hidden="true"></span>Tussenresultaat</li>
          <li><span class="pl-voorbeeld pl-vb-ruit eind" aria-hidden="true"></span>Eindresultaat</li>${metSeizoen ? '\n          <li><span class="pl-voorbeeld pl-vb-periode" aria-hidden="true"></span>Periode met peildagen</li>' : ''}
          <li><span class="pl-voorbeeld pl-vb-naseizoen" aria-hidden="true"></span>Naseizoen</li>
          <li><span class="pl-voorbeeld pl-vb-vandaag" aria-hidden="true"></span>Vandaag</li>
        </ul>`
    } else {
      const perMaand = new Map(maanden.map(m => [m.sleutel, []]))
      const gezien = new Set()
      const zet = (u, r, naam, item) => {
        const k = `l${op.size}`
        op.set(k, item)
        perMaand.get(lijstMaand(u, s))?.push({ u, r, naam, k })
      }
      for (const g of groepen) for (const r of g.regels) {
        if (r.project) {   // project in de maand waarin het begint, elke mijlpaal op zijn eigen datum (CK-204)
          if (r.periode) zet(r.periode, r, r.project.naam, { soort: 'p', r })
          r.mijlpalen.forEach(m => zet({ begindatum: m.datum }, r, `${r.project.naam} – ${mijlpaalSoortLabel(m.soort)}`, { soort: 'm', r, m }))
          continue
        }
        for (const u of r.uitvoeringen) {
          if (gezien.has(u.id)) continue   // een activiteit met vermogens in twee domeinen maar één keer in de lijst
          gezien.add(u.id)
          zet(u, r, uitvoeringNaam(r.activiteit, u), { soort: 'u', u })
        }
      }
      // Peildagen op hun eigen datum; een schoolvakantie en het naseizoen (zonder eigen peildag) als één regel
      const zetSeizoen = (u, naam, soort) => { if (inSeizoen(u, s)) perMaand.get(lijstMaand(u, s))?.push({ u, r: null, naam, soort }) }
      if (staat.periodes) peildagen(z).forEach(([k, vorm]) => zetSeizoen({ begindatum: ankerDatums(z, k)[vorm] }, peildagNaam(k, vorm), 'Peildag'))
      ;[...periodes.filter(x => x.k === 'naseizoen'), ...vakanties].forEach(x => zetSeizoen(x.u, x.naam, x.soort))
      const maandHTML = m => {
        const rijen = perMaand.get(m.sleutel).sort((x, y) => x.u.begindatum.localeCompare(y.u.begindatum) || x.naam.localeCompare(y.naam, 'nl'))
        return `
        <section class="pl-maandblok" aria-labelledby="pl-m-${m.sleutel}">
          <h3 class="pl-maandkop" id="pl-m-${m.sleutel}">${m.lang}${m.sleutel >= naseizoen.begin.slice(0, 7) ? ' (naseizoen)' : ''}</h3>
          <ul class="pl-lijst" role="list">${rijen.map(({ u, r, naam, soort, k }) => {
            const doms = soort ? [soort] : groepen.filter(g => g.regels.includes(r)).map(g => g.domein?.naam || 'Zonder domein')
            return `
            <li class="pl-lijstregel${soort ? ' van-seizoen' : ''}"><span class="pl-datum">${esc(datumTekst(u.begindatum, u.einddatum))}</span><span class="pl-lnaam">${k ? detailKnop('u', k, esc(naam)) : esc(naam)}</span><span class="pl-ldom">${esc(doms.join(', '))}</span></li>`
          }).join('')}
          </ul>
        </section>`
      }
      // De voorbije maanden staan ingeklapt, zodat de lijst bij deze maand begint (CK-289). Is alles voorbij, dan staat alles open
      const gevuld = maanden.filter(m => perMaand.get(m.sleutel).length)
      const nu = vandaag.slice(0, 7)
      const maandNaam = m => m.lang.replace(/ \d+$/, '')
      const eerder = gevuld.filter(m => m.sleutel < nu)
      const straks = gevuld.filter(m => m.sleutel >= nu)
      inhoud = (eerder.length && straks.length ? `
        <details class="pl-eerder"${staat.eerder ? ' open' : ''}>
          <summary>${menuIcoon('chevron')}Eerder: ${maandNaam(eerder[0])}${eerder.length > 1 ? ` t/m ${maandNaam(eerder.at(-1))}` : ''}</summary>${eerder.map(maandHTML).join('')}
        </details>` : eerder.map(maandHTML).join('')) + straks.map(maandHTML).join('')
    }
    el.innerHTML = cijfers + blok(inhoud)
    if (staat.weergave === 'jaar') {
      // Plekken zetten via CSSOM
      el.querySelectorAll('.pl-maand, .pl-maandlijn').forEach(m => {
        const d = maanden[+m.dataset.m]
        m.style.setProperty('--l', d.links); m.style.setProperty('--b', d.breedte)
      })
      el.querySelectorAll('[data-u]').forEach(b => {
        const p = op.get(b.dataset.u).plaats
        b.style.setProperty('--l', p.links); b.style.setProperty('--b', p.breedte)
      })
      const na = plek({ begindatum: naseizoen.begin, einddatum: naseizoen.eind }, s)
      const vlak = el.querySelector('.pl-naseizoen')
      vlak.style.setProperty('--l', na.links); vlak.style.setProperty('--b', na.breedte)
      const v = plekVandaag(vandaag, s)
      const lijn = el.querySelector('.pl-vandaag')
      if (v !== null && lijn) { lijn.style.setProperty('--l', v); lijn.hidden = false }
    }
  }

  el.addEventListener('click', e => {
    const s = e.target.closest('[data-seizoen]')
    const meld = tekst => { const m = document.getElementById('pl-meld'); if (m) m.textContent = tekst }
    if (s) {
      staat.jaar += +s.dataset.seizoen; teken()
      el.querySelector(`[data-seizoen="${s.dataset.seizoen}"]`)?.focus()
      meld(`Seizoen ${seizoenNaam(staat.jaar)}`)
      return
    }
    const b = e.target.closest('[data-u]')
    if (b) {
      const x = op.get(b.dataset.u)
      if (x.soort === 'u') toonUitvoering(x.u, gegevens)
      else if (x.soort === 'p') toonProject(x.r.project, x.r.alleMijlpalen, gegevens.functieNaam)
      else if (x.soort === 's') {
        infoVenster(x.x.naam, [['Datum', datumTekst(x.x.u.begindatum, x.x.u.einddatum)], ['Soort', x.x.soort],
          ...x.peildagen.map(([naam, datum]) => [naam, datumTekst(datum)])])   // de peildagen van de periode (Paul, 18-12-2026)
      }
      else toonMijlpaal(x.r.project, x.m)
      return
    }
  })
  el.addEventListener('toggle', e => { if (e.target.matches('.pl-eerder')) staat.eerder = e.target.open }, true)
  el.addEventListener('change', e => {
    if (e.target.name === 'pl-weergave') {
      staat.weergave = e.target.value
      bewaarKeuze('seizoensplan-weergave', staat.weergave)
      teken()
      el.querySelector(`input[name="pl-weergave"][value="${staat.weergave}"]`)?.focus()
      return
    }
    if (e.target.id === 'pl-periodes') {
      staat.periodes = e.target.checked
      try { localStorage.setItem(PLAN_PERIODES_SLEUTEL, staat.periodes ? '1' : '0') } catch {}
      teken()
      document.getElementById('pl-periodes')?.focus()
      return
    }
    if (e.target.id === 'pl-commissie') {
      staat.commissie = e.target.value === 'alles' ? '' : e.target.value
      bewaarKeuze('seizoensplan-commissie', staat.commissie, 'sessionStorage')
      teken()
      document.getElementById('pl-commissie')?.focus()
      return
    }
    if (e.target.id !== 'pl-domein') return
    staat.domein = e.target.value === 'alles' ? '' : e.target.value   // 'alles' zoals op Beheer: zwart, niet grijs als lege keuze
    bewaarKeuze('seizoensplan-domein', staat.domein, 'sessionStorage')
    teken()
    document.getElementById('pl-domein')?.focus()
  })

  async function laad() {
    try {
      // Projecten en mijlpalen (CK-204) zijn een aanvulling: lukt het laden niet, dan blijven de activiteiten zichtbaar
      const nietFataal = (wat, belofte) => belofte.catch(e => { console.error(`${wat} laden mislukt:`, e?.code); return null })
      const [activiteiten, uitvoeringen, vermogens, domeinen, , commissies, projecten, mijlpalen, functies, seizoenen] = await Promise.all([
        laadActiviteiten(db, clubId), laadUitvoeringen(db, clubId), laadVermogens(db, clubId), laadStructuurelementen(),
        laadSoorten('activiteitsoorten'),
        nietFataal('Commissies', laadOnderdelen(db, clubId, 'commissies')),
        nietFataal('Projecten', laadOnderdelen(db, clubId, 'projecten')),
        nietFataal('Mijlpalen', laadMijlpalen(db, clubId)),
        nietFataal('Bestuursfuncties', laadBestuursfuncties()),
        nietFataal('Seizoenen', laadSeizoenen(db, clubId)),
      ])
      if (!el.isConnected) return false
      if (staat.domein && staat.domein !== 'zonder' && !domeinen.some(d => d.id === staat.domein)) staat.domein = ''   // intussen weg
      if (!commissies?.some(c => c.id === staat.commissie)) staat.commissie = ''
      if (!gegevens) staat.jaar = seizoenOp(seizoenen, vandaag)   // pas bij de eerste keer laden bekend
      const projectenFout = !projecten || !mijlpalen
      gegevens = {
        activiteiten, uitvoeringen, vermogens, domeinen, commissies,
        projecten: projectenFout ? [] : projecten, mijlpalen: projectenFout ? [] : mijlpalen, projectenFout, seizoenen,
        functieNaam: functies ? naamVan(functies) : null,
        activiteitVan: new Map(activiteiten.map(a => [a.id, a])),
        vermogenNaam: naamVan(vermogens), commissieVan: commissies ? new Map(commissies.map(c => [c.id, c])) : null,
      }
      teken()
      return true
    } catch (e) {
      console.error('Seizoensplanner laden mislukt:', e?.code)
      if (el.isConnected) el.innerHTML = laadfoutHTML('Het seizoensplan kon niet worden geladen.', 'pl-herlaad', e, 'seizoensplanner')
      return false
    }
  }
  bindHerlaad(el, 'pl-herlaad', laad, () => document.getElementById('pl-domein'))
  await laad()
}

async function renderOrganogram(gebruiker) {
  const clubId = huidigClubId
  document.querySelector('#app').innerHTML = vmShell('organogram', `
        <div id="organogram"><p class="lijst-laden">Het organogram wordt geladen...</p></div>
`)
  bindAppShell(gebruiker)
  const orgEl = document.getElementById('organogram')
  let metCommissies = leesKeuze('organogram-tonen', 'commissies') !== 'domeinen'    // Commissies of Domeinen, nooit samen (Paul, 9-12-2026); standaard Commissies (CK-223, Paul 18-12-2026)
  let laatste = null          // gegevens van de laatste keer tekenen, om bij de schakelaar opnieuw te tekenen

  // Alleen de (korte, CK-224) naam van de commissie; de rollen staan niet in het organogram (Paul, 11-12-2026), maar wel in
  // het venster achter de naam, met het e-mailadres van de commissie (Paul, 19-12-2026, CK-232). Geen personen.
  function commissieHTML(c) {
    return `<li class="org-commissie"><button type="button" class="org-commissie-kop org-open" aria-haspopup="dialog" data-commissie="${esc(c.id)}"><span>${korteNaamHTML(c)}</span></button></li>`
  }
  function toonCommissie(id) {
    const [functies, , commissies, koppelingen] = laatste
    const c = commissies.find(x => x.id === id)
    if (!c) return
    const naamVan = rolId => functies.find(f => f.id === rolId)?.naam
    const rollen = koppelingen && (koppelingenPerCommissie(koppelingen).get(id) || []).filter(k => naamVan(k.commissierolId))
      .map(k => `${naamVan(k.commissierolId)}${k.email ? ` (${k.email})` : ''}`)
    infoVenster(c.naam, [
      c.korteNaam ? ['Korte naam', c.korteNaam] : null,
      ['Bestuursfunctie', naamVan(c.bestuursfunctieId) || 'Nog niet gekozen'],
      ['E-mailadres', c.email || 'Nog niet ingevuld'],
      ['Rollen', !rollen ? 'Niet geladen' : rollen.length ? rollen.join('\n') : 'Nog geen rollen'],
    ].filter(Boolean))
  }

  // koppelingen: de rollen in commissies; null = laden mislukt (dan een streepje bij Rollen)
  function teken(functies, domeinen, commissies, koppelingen = null) {
    laatste = [functies, domeinen, commissies, koppelingen]
    // Overkoepelende domeinen (Projecten, Samenwerkingen) lopen dwars door de club: niet in een kolom. Het blok
    // Overkoepelend onder de boom is vervallen; die staan op het Domeinoverzicht (Paul, 13-12-2026)
    // De kolom zonder bestuursfunctie staat er alleen als er in deze weergave iets in staat (CK-289)
    const kolommen = organogramKolommen(functies, metCommissies ? [] : domeinen.filter(d => d.type !== 'overkoepelend'), metCommissies ? commissies : [])
    if (!kolommen.length) {
      orgEl.innerHTML = leegBlok('Er zijn nog geen bestuursfuncties. Het organogram toont per bestuursfunctie de commissies en domeinen die eronder vallen. Een bestuursfunctie is een clubrol met het vinkje Bestuursfunctie.',
        { doel: 'instellingen-keuzelijsten', link: 'Clubrollen openen', ander: 'Een beheerder richt ze in.' })
      return
    }
    const kolomHTML = k => {
      const dom = k.domeinen.length
        ? `<ul class="org-domeinen" role="list" aria-label="Domeinen van ${esc(k.naam)}">${k.domeinen.map(d => `<li class="org-domein">${pictogramHTML(d, 'picto-klein')}<span>${esc(d.naam)}</span></li>`).join('')}</ul>`
        : ''
      const com = k.commissies.length
        ? `<ul class="org-commissies" role="list" aria-label="Commissies van ${esc(k.naam)}">${k.commissies.map(c => commissieHTML(c)).join('')}</ul>`
        : ''
      const inhoud = metCommissies ? com : dom
      // Lege kolom: een streepje (Paul, 11-12-2026)
      const leeg = `<p class="org-leeg"><span aria-hidden="true">–</span><span class="sr-only">Geen ${metCommissies ? 'commissies' : 'domeinen'}</span></p>`
      // "Bestuurslid" weglaten, zodat de koppen op één regel passen en even hoog blijven (Paul, 9-12-2026)
      const kopNaam = k.naam.replace(/^Bestuurslid\s+/i, '')
      return `
          <section class="org-kolom${k.id ? '' : ' zonder'}" aria-label="${esc(k.naam)}">
            <h2 class="org-kolom-kop"${kopNaam !== k.naam ? ` aria-label="${esc(k.naam)}"` : ''}>${esc(kopNaam)}</h2>
            <div class="org-kolom-lijf">${inhoud ? `<div class="org-vlak">${inhoud}</div>` : leeg}</div>
          </section>`
    }
    // Keuzerondjes Domeinen of Commissies (Paul, 11-12-2026; waren schakelknoppen in tabbladstijl)
    const knop = (aan, tekst) => `<label class="soort-optie"><input type="radio" name="org-tonen" value="${aan ? '1' : '0'}"${metCommissies === aan ? ' checked' : ''}> ${tekst}</label>`
    // Kerncijfers: wie doet wat. Rollen = de rollen in commissies; "bezet/open" kan pas als rollen aan personen gekoppeld
    // zijn. Zonder bestuursfunctie = wat er in die kolom staat, dus alleen de gekozen soort, en alleen voor wie het kan aanvullen (CK-289). Geen Projecten en
    // Samenwerkingen meer: die staan op het Domeinoverzicht (Paul, 13-12-2026)
    const commissieIds = new Set(commissies.map(c => c.id))
    const zonder = kolommen.find(k => !k.id)
    orgEl.innerHTML = `
        <div class="cijfers" aria-label="Kerncijfers">
          ${kerncijferHTML(kolommen.filter(k => k.id).length, 'Bestuursfunctie', 'Bestuursfuncties')}
          ${kerncijferHTML(commissies.length, 'Commissie', 'Commissies')}
          ${kerncijferHTML(koppelingen ? koppelingen.filter(k => commissieIds.has(k.commissieId)).length : NIET_GELADEN, 'Rol', 'Rollen')}
          ${magNaar('organogrambeheer') ? kerncijferHTML(zonder ? zonder.domeinen.length + zonder.commissies.length : 0, 'Zonder bestuursfunctie') : ''}
        </div>
        <div class="sectie" role="region" aria-labelledby="org-kop">
          <div class="sectie-kop"><h2 id="org-kop">Organogram</h2></div>
          <div class="sectie-lijf">
            <fieldset class="org-tonen">
              <legend class="sr-only">Tonen</legend>
              ${knop(true, 'Commissies')}${knop(false, 'Domeinen')}
            </fieldset>
            <div class="org-boom">
              <div class="org-top">Leden</div>
              <div class="org-lijn" aria-hidden="true"></div>
              <div class="org-bestuur">Bestuur</div>
              <div class="org-lijn" aria-hidden="true"></div>
              <div class="org-kolommen">${kolommen.map(kolomHTML).join('')}</div>
            </div>
          </div>
        </div>`
    // Via CSSOM, niet als style-attribuut: de CSP staat geen inline stijlen toe
    orgEl.querySelector('.org-kolommen')?.style.setProperty('--kolommen', kolommen.length)
  }

  async function laadEnTeken() {
    // De rollen zijn bijzaak: mislukt dat laden, dan een streepje bij het kerncijfer (null)
    const koppelingenBelofte = Promise.allSettled([laadRolkoppelingen(db, clubId)])
    try {
      const [functies, domeinen, commissies] = await Promise.all([
        laadBestuursfuncties(), laadStructuurelementen(), laadOnderdelen(db, clubId, 'commissies'),
      ])
      const [u] = await koppelingenBelofte
      if (u.status === 'rejected') console.error('Rollen laden mislukt:', u.reason?.code)
      if (!orgEl.isConnected) return false
      teken(functies, domeinen, commissies, u.status === 'fulfilled' ? u.value : null)
      return true
    } catch (e) {
      console.error('Organogram laden mislukt:', e?.code)
      if (orgEl.isConnected) orgEl.innerHTML = laadfoutHTML('Het organogram kon niet worden geladen.', 'org-herlaad', e, 'commissies en rollen')
      return false
    }
  }

  orgEl.addEventListener('click', e => {
    const knop = e.target.closest('[data-commissie]')
    if (knop && laatste) toonCommissie(knop.dataset.commissie)
  })
  orgEl.addEventListener('change', e => {
    if (e.target.name !== 'org-tonen') return
    metCommissies = e.target.value === '1'
    bewaarKeuze('organogram-tonen', metCommissies ? 'commissies' : 'domeinen')
    if (laatste) teken(...laatste)
    orgEl.querySelector(`input[name="org-tonen"][value="${metCommissies ? '1' : '0'}"]`)?.focus()
  })
  bindHerlaad(orgEl, 'org-herlaad', laadEnTeken, () => document.querySelector('input[name="org-tonen"]:checked') || document.getElementById('inhoud'))

  await laadEnTeken()
}

// ── App-shell: petrol balk, zijmenu, kruimelpad en footer (CK-044) ─────────────

// Zijmenu als data; nieuwe pagina's krijgen hier één regel plus een doel in NAV_DOEL
const ZIJMENU = [
  { id: 'overzicht', kop: 'Overzicht', items: [
    { id: 'home', naam: 'Home', ico: 'huis' },
    { id: 'identiteit', naam: 'Onze identiteit', ico: 'idkaart' },        // CK-196: lagen van het clubKOMPAS, van basis naar uitvoering
    { id: 'koers2030', naam: 'KOERS2030', ico: 'pijl' },   // zo geschreven in het clubKOMPAS (Paul, 11-12-2026)
    { id: 'verenigingsmodel', naam: 'Verenigingsmodel', ico: 'tegels' },   // CK-195: met tabbladen Domeinen, Organogram, Seizoensplan (CK-214)
    { id: 'bibliotheek', naam: 'Bibliotheek', ico: 'boeken' },   // CK-210, gevuld in CK-211b: documenten als link, per domein
  ]},
  // CK-273: digitale ondersteuning voor de club, naar verwachting per domein een module (Paul, 29-12-2026)
  { id: 'modules', kop: 'Modules', items: [
    { id: 'vacatures', naam: 'Vrijwilligers', ico: 'hart' },   // met het tabblad Vacatures
  ]},
  // CK-217: geen menu Beheer meer. Alles beheer je via de knop Beheren op de pagina onder Overzicht (Paul, 13-12-2026).
]
const zichtbaar = x => x.zichtbaar ? x.zichtbaar() : true
// Beheerpagina's (P0d): alleen voor de rol beheerder. Dit is gemak, geen beveiliging; de Firestore-regels
// weigeren elke schrijfactie op masterdata van iemand die geen beheerder is.
// Instellingen (CK-193) staat onderaan het menu, bij Mijn account; 'rollen' is de oude naam en leidt daarheen
// CK-212: beheerders komen in het beheer via de knop Beheren op de pagina; de oude adressen van het menu Beheer
// (beheer, domeinen, commissies, activiteiten) leiden naar hetzelfde beheer binnen de pagina (CK-217)
const BEHEER_PAGINAS = new Set(['beheer', 'domeinen', 'commissies', 'activiteiten', 'rollen', 'instellingen', 'instellingen-keuzelijsten', 'instellingen-seizoenen', 'instellingen-gebruikers', 'instellingen-backup', 'instellingen-beheer', 'clubbeheer', 'projectenbeheer', 'identiteitbeheer', 'identiteit-waardenbeheer', 'identiteit-kadersbeheer', 'identiteit-afsprakenbeheer', 'bibliotheekbeheer', 'vacaturesbeheer', 'koers-visiebeheer', ...Object.values(VM_BEHEER)])
// Beheerpagina's waar ook een coördinator met dat onderdeel in mag (CK-226); de andere zijn alleen voor beheerders
const PAGINA_ONDERDEEL = { seizoensplannerbeheer: 'activiteiten', activiteiten: 'activiteiten', projectenbeheer: 'projecten', samenwerkingenbeheer: 'samenwerkingen', bibliotheekbeheer: 'bibliotheek', vacaturesbeheer: 'vacatures' }
const magNaar = id => !BEHEER_PAGINAS.has(id) || magOnderdeel(huidigeToegang, PAGINA_ONDERDEEL[id])
const PAGINA_NAAM = { 'instellingen-backup': 'Back-up', 'instellingen-gebruikers': 'Gebruikers', 'instellingen-keuzelijsten': 'Keuzelijsten', 'instellingen-seizoenen': 'Seizoenen', 'koers-projecten': 'Projecten', domeinen: 'Domeinen beheren', commissies: 'Commissies beheren', activiteiten: 'Activiteiten beheren', projecten: 'Projecten', samenwerkingen: 'Samenwerkingen', 'koers-visie': 'Visie en strategie', 'koers-visiebeheer': 'Visie en strategie beheren', projectenbeheer: 'Projecten beheren', samenwerkingenbeheer: 'Samenwerkingen beheren', club: 'Club', clubbeheer: 'Club beheren', 'identiteit-missie': 'Missie', domeinenoverzicht: 'Domeinoverzicht', vermogens: 'Domeinoverzicht', organogram: 'Organogram', seizoensplanner: 'Seizoensplan', 'identiteit-waarden': 'Waarden', 'identiteit-kaders': 'Kaders', 'identiteit-afspraken': 'Kaders', beheer: 'Domeinen beheren', identiteitbeheer: 'Missie beheren', 'identiteit-waardenbeheer': 'Waarden beheren', 'identiteit-kadersbeheer': 'Kaders beheren', 'identiteit-afsprakenbeheer': 'Kaders beheren', bibliotheekbeheer: 'Bibliotheek beheren', vacaturesbeheer: 'Vacatures beheren', domeinenoverzichtbeheer: 'Domeinen beheren', organogrambeheer: 'Commissies beheren', seizoensplannerbeheer: 'Activiteiten beheren', account: 'Mijn account', instellingen: 'Instellingen', 'instellingen-beheer': 'Instellingen', rollen: 'Keuzelijsten' }

const navNaam = id => ZIJMENU.flatMap(g => g.items).find(i => i.id === id)?.naam || PAGINA_NAAM[id] || id

// CK-273: de schermen van Vacatures staan in een eigen bestand en krijgen hier de gedeelde bouwstenen
const { renderVacatures, renderVacaturesBeheer, naarVacature, downloadVacature, deelVacature, leesVacature } = vacatureSchermen({
  db, esc, menuIcoon, domeinKopHTML, domeinOptiesHTML, uitlegTekst: (...a) => uitlegTekst(...a), alineaHTML: (...a) => alineaHTML(...a), valideerVelden, metOpslaan, bevestig, stilFocus, toonOk, meldingInBeeld,
  appShellHTML, bindAppShell, bindMeldblokken, enkelTabKop, beherenKnop, terugKnop, leegBlok, meldingenHTML, toevoegRegelHTML, actieKnopHTML, laadfoutHTML, bindHerlaad,
  maakVenster, openTekstVenster, bindAlinea, zetNaVenster, verwijderUitLijst, bevestigVerwijderen, geenBeheer, navigeer, vandaagTekst, datumVoluit,
  club: () => ({ naam: huidigProfiel?.naam || '', logo: veiligLogo(huidigProfiel?.logo) }),
  // De naam uit het inlogbewijs, want daarmee vergelijken de regels; anders het e-mailadres (CK-276)
  maker: async () => { const { name = '', email } = (await huidigGebruiker.getIdTokenResult()).claims; return name.trim() === name && name && name.length <= 254 ? name : email },
  clubId: () => huidigClubId, magVacatureVan: commissieId => magVacatureVan(huidigeToegang, commissieId),
  laadDomeinen: laadStructuurelementen, laadCommissies: () => laadOnderdelen(db, huidigClubId, 'commissies'), laadRollen: () => laadCommissierollen(db, huidigClubId),
})

const NAV_DOEL = new Map([
  ['home', renderHome],
  ['identiteit', g => renderIdentiteit(g, 'identiteit')],
  ['identiteit-missie', g => renderIdentiteit(g, 'identiteit-missie')],
  ['identiteit-waarden', g => renderIdentiteit(g, 'identiteit-waarden')],
  ['identiteit-kaders', g => renderIdentiteit(g, 'identiteit-kaders')],
  ['identiteit-afspraken', g => renderIdentiteit(g, 'identiteit-kaders')],   // oude adres van het tabblad Afspraken (CK-219)
  ['koers2030', renderKoersVisie],
  ['koers-projecten', g => renderOnderdeelOverzicht(g, 'projecten')],
  ['koers-visie', renderKoersVisie],
  ['koers-visiebeheer', renderKoersVisieBeheer],
  ['projectenbeheer', g => renderOnderdeelBeheer(g, 'projecten', { vm: 'koers-projecten' })],
  ['samenwerkingenbeheer', g => renderOnderdeelBeheer(g, 'samenwerkingen', { vm: 'samenwerkingen' })],
  ['bibliotheek', renderBibliotheek],
  ['vacatures', renderVacatures],
  ['vacaturesbeheer', renderVacaturesBeheer],
  ['verenigingsmodel', renderDomeinen],
  ['domeinenoverzicht', renderDomeinen],
  ['vermogens', g => renderDomeinen(g, { vermogens: true })],
  ['organogram', renderOrganogram],
  ['seizoensplanner', renderSeizoensplanner],
  ['domeinenoverzichtbeheer', g => renderPijlersDomeinenBeheer(g, { vm: 'domeinenoverzicht' })],
  ['organogrambeheer', g => renderOnderdeelBeheer(g, 'commissies', { vm: 'organogram' })],
  ['seizoensplannerbeheer', g => renderActiviteitenBeheer(g, { vm: 'seizoensplanner' })],
  // Oude adressen van het menu Beheer (CK-217): hetzelfde beheer, binnen het Verenigingsmodel
  ['beheer', (g, o) => renderPijlersDomeinenBeheer(g, { ...o, vm: 'domeinenoverzicht' })],
  ['domeinen', (g, o) => renderPijlersDomeinenBeheer(g, { ...o, vm: 'domeinenoverzicht' })],
  ['activiteiten', g => renderActiviteitenBeheer(g, { vm: 'seizoensplanner' })],
  ['commissies', g => renderOnderdeelBeheer(g, 'commissies', { vm: 'organogram' })],
  ['projecten', g => renderOnderdeelOverzicht(g, 'projecten')],            // oude adressen van Beheer (CK-216)
  ['samenwerkingen', g => renderOnderdeelOverzicht(g, 'samenwerkingen')],
  ['identiteitbeheer', renderMissieBeheer],
  ['identiteit-waardenbeheer', renderWaardenBeheer],
  ['identiteit-kadersbeheer', renderKadersBeheer],
  ['identiteit-afsprakenbeheer', renderKadersBeheer],                         // oude adres (CK-219)
  ['bibliotheekbeheer', renderBibliotheekBeheer],
  ['rollen', renderKeuzelijsten],
  ['instellingen', renderBeheerpaginas],
  ['instellingen-keuzelijsten', renderKeuzelijsten],
  ['instellingen-seizoenen', renderSeizoenenBeheer],
  ['instellingen-gebruikers', renderGebruikers],
  ['instellingen-backup', renderBackup],
  ['instellingen-beheer', renderBeheerpaginas],   // oude adres van het tabblad Beheer
  ['club', g => renderIdentiteit(g, 'identiteit')],   // oude adres van Beheer → Club (CK-215)
  ['clubbeheer', renderClubBeheer],
  ['account', renderMijnAccount],
])

// Paginawissel door de gebruiker: titel bijwerken en focus naar de nieuwe inhoud (niet bij de eerste render).
// opties gaan naar de render-functie, bijv. { filter: 'pijler' } voor Domeinen beheren.
let navTeller = 0
let huidigePagina = 'home'

// Elke pagina een eigen adres achter # (CK-231), bijv. #/organogram: de knop Terug van de browser werkt, verversen
// blijft op de pagina en een adres is te bewaren of te delen. stap telt de pagina's in dit tabblad, zodat een
// geannuleerde Terug of Vooruit weer naar de juiste plek kan.
// Een gedeelde vacature heeft haar id erachter: #/vacatures/{id} (CK-276)
const naarAdres = gebruiker => {
  const [id, deel = ''] = location.hash.replace(/^#\/?/, '').split('/')
  if (id === 'vacatures' && /^[A-Za-z0-9_-]{1,100}$/.test(deel)) return naarVacature(deel, gebruiker, 'vervang')
  const bestaat = NAV_DOEL.has(id) && !deel
  const klaar = navigeer(bestaat ? id : 'home', gebruiker, {}, 'vervang')
  // Niet stil naar Home (CK-289): zeg waarom. De melding staat er al, ook als de agenda nog laadt
  if (id && !(bestaat && magNaar(id))) {
    const melding = document.getElementById('home-melding')
    if (melding) melding.textContent = bestaat ? 'Je hebt geen toegang tot die pagina. Je bent nu op Home. Heb je de pagina nodig, vraag dan een beheerder.' : 'Die pagina bestaat niet of niet meer. Je bent nu op Home.'
  }
  return klaar
}
// Vanaf Home (CK-289): na het openen van de beheerpagina de rijen waar het om gaat markeren en de eerste in beeld zetten,
// met de focus op de eerste knop ervan
async function naarItems(ga, ids) {
  await ga
  const inhoud = document.getElementById('inhoud')
  const rijen = [...new Set(ids.map(id => inhoud?.querySelector(`[data-id="${CSS.escape(id)}"]`)?.closest('.structuur-rij, .waarde-blok')).filter(Boolean))]
  if (!rijen.length) return
  rijen.forEach(r => r.classList.add('aandacht'))
  const eerste = rijen.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0]
  eerste.scrollIntoView({ block: 'center' })
  const knop = eerste.querySelector('button:not(:disabled)')
  if (knop) { knop.focus({ preventScroll: true }); stilFocus(knop) }
}
const paginaAdres = id => `${location.pathname}${location.search}${id === 'home' ? '' : `#/${id}`}`
let stap = history.state?.stap || 0
let terugZetten = false
let vraagOpen = false
let naar = 0
function zetAdres(id, wijze) {
  if (wijze === 'push' && id !== huidigePagina) history.pushState({ stap: ++stap }, '', paginaAdres(id))
  else history.replaceState({ stap }, '', paginaAdres(id))
}
window.addEventListener('popstate', async e => {
  if (terugZetten) { terugZetten = false; return }
  if (!huidigGebruiker || !document.querySelector('.app-shell')) return   // inlogscherm of laadkaart
  naar = e.state?.stap ?? stap + 1   // zonder stap: zelf een adres ingetypt
  if (vraagOpen) return   // nog een keer Terug terwijl de vraag openstaat: het antwoord geldt voor de laatste plek
  vraagOpen = true
  const door = await vraagOnopgeslagen()
  vraagOpen = false
  if (!door) {
    terugZetten = naar !== stap
    if (terugZetten) history.go(stap - naar)
    return
  }
  sluitVensters()
  document.querySelectorAll('dialog[open]').forEach(d => d.close())
  stap = naar
  naarAdres(huidigGebruiker)
})

// wijze: 'push' = nieuwe stap in de geschiedenis van de browser, 'vervang' = zelfde stap
async function navigeer(id, gebruiker, opties = {}, wijze = 'push') {
  if (!magNaar(id)) return navigeer('home', gebruiker, {}, wijze)
  const doel = NAV_DOEL.get(id)
  if (!doel) return
  zetAdres(id, wijze)
  huidigePagina = id
  const deze = ++navTeller
  sluitPaneel({ focus: false })
  await doel(gebruiker, opties)
  // Intussen naar een andere pagina gegaan: titel en focus horen bij die pagina (26-11-2026)
  if (deze !== navTeller) return
  document.title = paginaTitel(navNaam(id))
  document.getElementById('inhoud')?.scrollTo(0, 0)   // alleen de inhoud scrolt, onder het kruimelpad
  document.getElementById('inhoud')?.focus({ preventScroll: true })
}

function zijmenuIngeklapt() {
  try { return localStorage.getItem('zijmenu-ingeklapt') === '1' } catch { return false }
}

function huidig(id, actief) {
  return id === actief ? ' aria-current="page"' : ''
}

function zijmenuHTML(actief) {
  const klein = zijmenuIngeklapt()
  const groepen = ZIJMENU.filter(zichtbaar).map(groep => {
    const items = groep.items.filter(zichtbaar)
    if (!items.length) return ''
    const lijst = items.map(item => `
            <li><a href="#/${esc(item.id)}" class="zijmenu-item" data-nav="${esc(item.id)}"${huidig(item.id, actief)}>${menuIcoon(item.ico)}<span class="naam">${esc(item.naam)}</span></a></li>`).join('')
    return `
        <div class="zijmenu-groep" data-groep="${esc(groep.id)}">
          <span class="zijmenu-kop" id="zm-kop-${esc(groep.id)}">${esc(groep.kop)}</span>
          <ul role="list" aria-labelledby="zm-kop-${esc(groep.id)}">${lijst}
          </ul>
        </div>`
  }).join('')
  return `
    <nav class="zijmenu${klein ? ' ingeklapt' : ''}" id="zijmenu" aria-label="Hoofdmenu">
      <div class="zijmenu-binnen">
        <div class="zijmenu-paneelkop">
          <button class="zijmenu-sluit" type="button" aria-label="Menu sluiten">${menuIcoon('sluiten')}</button>
        </div>
${groepen}
        <div class="zijmenu-onder">
          ${isBeheerder() ? `<a href="#/instellingen" class="zijmenu-item zijmenu-instellingen" data-nav="instellingen"${huidig('instellingen', actief)}>${menuIcoon('tandwiel')}<span class="naam">Instellingen</span></a>` : ''}
          <a href="#/account" class="zijmenu-item zijmenu-account" data-nav="account"${huidig('account', actief)}>
            ${menuIcoon('account')}
            <span class="naam"><span class="naam-voor">Mijn account<span class="sr-only">, </span></span><span class="naam-sessie">${esc(sessieLabel())}</span></span>
          </a>
          <button class="zijmenu-item zijmenu-uitlog" type="button">${menuIcoon('uitloggen')}<span class="naam">Uitloggen</span></button>
          <button class="zijmenu-item zijmenu-knop" type="button">${menuIcoon('inklappen')}<span class="naam">${klein ? 'Menu uitklappen' : 'Menu inklappen'}</span></button>
        </div>
      </div>
    </nav>`
}

function topBarHTML(logoSrc, donkerSrc) {
  const titel = huidigProfiel?.naam
    ? `club<b>KOMPAS</b> · ${esc(huidigProfiel.naam)}`
    : `club<b>KOMPAS</b>`
  return `
    <header class="top-bar">
      <button class="menu-knop" type="button" aria-controls="zijmenu" aria-expanded="false" aria-label="Menu openen">${menuIcoon('menu')}</button>
      ${kompasIconSVG()}
      <span class="app-title">${titel}</span>
      ${logoSrc ? `<picture>${donkerSrc ? `<source media="(prefers-color-scheme: dark)" srcset="${esc(donkerSrc)}">` : ''}<img src="${esc(logoSrc)}" class="club-logo" alt=""></picture>` : ''}
    </header>`
}

// Kruimelpad: [['Home','home'], ['Beheer','beheer'], ['Domeinen']] — laatste deel is de huidige pagina
function kruimelpadHTML(delen) {
  const sep = '<span class="kruimel-sep" aria-hidden="true">›</span>'
  const html = delen.map(([naam, doel], i) => i === delen.length - 1
    ? `<span class="kruimel-huidig" aria-current="page">${esc(naam)}</span>`
    : `<a href="#/${esc(doel)}" class="kruimel" data-nav="${esc(doel)}">${esc(naam)}</a>`).join(sep)
  return `<nav class="kruimelpad" aria-label="Kruimelpad">${html}</nav>`
}

// actief: 'home' | 'identiteit' | 'verenigingsmodel' | 'domeinen' | 'account'
function appShellHTML({ actief, kruimels, inhoud }) {
  const logoSrc = veiligLogo(huidigProfiel?.logo)
  return `
  <div class="app-shell${logoSrc ? ' heeft-logo' : ''}">
    <a class="overslaan" href="#inhoud">Direct naar inhoud</a>
    ${topBarHTML(logoSrc, veiligLogo(huidigProfiel?.logoDonker))}
    <div class="app-lijf">
      ${zijmenuHTML(actief)}
      <div class="zijmenu-achtergrond" hidden></div>
      <div class="app-kolom">
        ${kruimelpadHTML(kruimels)}
        <main id="inhoud" tabindex="-1">
          <div class="wrap">
${inhoud}
          </div>
          ${footerHTML('voet-telefoon')}
        </main>
      </div>
    </div>
    ${omgevingsBalkHTML()}
    ${footerHTML()}
  </div>`
}

// Mobiel uitschuifpaneel; inert en scroll-lock staan deels buiten #app en worden bij elke render opgeruimd
const PANEEL_INERT = ['.overslaan', '.top-bar', '.app-kolom', 'footer', '.omgeving-balk']

function openPaneel() {
  const nav = document.getElementById('zijmenu')
  if (!nav) return
  nav.classList.add('open')
  document.querySelector('.zijmenu-achtergrond').hidden = false
  document.querySelector('.menu-knop').setAttribute('aria-expanded', 'true')
  PANEEL_INERT.forEach(s => document.querySelector(s)?.setAttribute('inert', ''))
  document.body.classList.add('paneel-open')
  nav.querySelector('.zijmenu-sluit').focus()
}

function sluitPaneel({ focus = true } = {}) {
  document.body.classList.remove('paneel-open')
  PANEEL_INERT.forEach(s => document.querySelector(s)?.removeAttribute('inert'))
  const nav = document.getElementById('zijmenu')
  if (!nav?.classList.contains('open')) return
  nav.classList.remove('open')
  document.querySelector('.zijmenu-achtergrond').hidden = true
  const knop = document.querySelector('.menu-knop')
  knop.setAttribute('aria-expanded', 'false')
  if (focus) knop.focus()
}

// Tooltip in het ingeklapte menu en bij pictogramknoppen: Esc verbergt hem tot de volgende hover of
// focus op een ander item of een andere knop (WCAG 1.4.13)
let tipItem = null
let tipKnop = null

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (document.querySelector('.zijmenu.open')) { sluitPaneel(); return }
  const nav = document.querySelector('.zijmenu.ingeklapt')
  if (nav) {
    tipItem = document.activeElement?.closest?.('.zijmenu-item') || nav.querySelector('.zijmenu-item:hover')
    nav.classList.add('tip-uit')
  }
  const inhoud = document.getElementById('inhoud')
  const knop = document.activeElement?.closest?.('.btn-icoon') || inhoud?.querySelector('.btn-icoon:hover')
  if (inhoud && knop) {
    tipKnop = knop
    inhoud.classList.add('tip-uit')
  }
})
window.matchMedia?.('(min-width: 701px)').addEventListener('change', e => {
  if (e.matches) sluitPaneel({ focus: false })
})

// Na elke render van de shell; .app-shell wordt per render vervangen, dus listeners stapelen niet op
function bindAppShell(gebruiker) {
  sluitPaneel({ focus: false })
  const shell = document.querySelector('.app-shell')
  const nav = shell.querySelector('.zijmenu')
  const tipWeerToe = e => {
    if (nav.classList.contains('tip-uit') && e.target.closest('.zijmenu-item') !== tipItem) nav.classList.remove('tip-uit')
  }
  nav.addEventListener('pointerover', tipWeerToe)
  nav.addEventListener('focusin', tipWeerToe)
  const inhoud = shell.querySelector('#inhoud')
  const knopTipWeerToe = e => {
    const knop = e.target.closest?.('.btn-icoon')
    if (knop && knop !== tipKnop && inhoud.classList.contains('tip-uit')) inhoud.classList.remove('tip-uit')
  }
  inhoud.addEventListener('pointerover', knopTipWeerToe)
  inhoud.addEventListener('focusin', knopTipWeerToe)
  // Rechten opnieuw laden (CK-229): gelukt, dan dezelfde pagina opnieuw, nu met de juiste knoppen
  if (toegangMislukt) {
    inhoud.querySelector('.tab-kop')?.insertAdjacentHTML('afterend', laadfoutHTML('Je rechten konden niet worden geladen. Knoppen om iets aan te passen kunnen ontbreken.', 'toegang-herlaad'))
    inhoud.querySelector('.tab-kop + .meldingen')?.setAttribute('data-vast', '')   // blijft staan bij andere acties op de pagina
  }
  if (toegangMislukt) bindHerlaad(shell, 'toegang-herlaad', async () => {
    const clubId = huidigClubId
    const toegang = await laadToegang(gebruiker)
    if (!toegang || huidigClubId !== clubId || huidigGebruiker?.uid !== gebruiker.uid) return false
    huidigeToegang = toegang
    toegangMislukt = false
    await navigeer(huidigePagina, gebruiker, {}, 'vervang')
    return true
  }, () => document.getElementById('inhoud'))
  shell.addEventListener('click', e => {
    const t = e.target
    if (t.closest('.overslaan')) { e.preventDefault(); document.getElementById('inhoud').focus(); return }
    if (t.closest('.menu-knop')) { openPaneel(); return }
    if (t.closest('.zijmenu-sluit') || t.closest('.zijmenu-achtergrond')) { sluitPaneel(); return }
    if (t.closest('.zijmenu-uitlog')) { sluitPaneel({ focus: false }); uitloggen(); return }
    const knop = t.closest('.zijmenu-knop')
    if (knop) {
      const klein = !nav.classList.contains('ingeklapt')
      try { localStorage.setItem('zijmenu-ingeklapt', klein ? '1' : '0') } catch {}
      nav.classList.toggle('ingeklapt', klein)
      knop.querySelector('.naam').textContent = klein ? 'Menu uitklappen' : 'Menu inklappen'
      return
    }
    const link = t.closest('[data-nav]')
    if (link && NAV_DOEL.has(link.dataset.nav)) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return   // nieuw tabblad of venster: dat doet de browser
      e.preventDefault()
      const ga = navigeer(link.dataset.nav, gebruiker, link.dataset.filter ? { filter: link.dataset.filter } : {})
      if (link.dataset.items) naarItems(ga, link.dataset.items.split(' '))
    }
  })
}

async function renderPijlersDomeinenBeheer(gebruiker, { filter = 'alles', vm } = {}) {
  if (geenBeheer(gebruiker)) return
  // Eerst de pagina tekenen, dan laden (26-11-2026): wachten vóór het tekenen liet een klik op Domeinen
  // bij een trage verbinding niets doen, en een late uitkomst kon een nieuwere pagina overschrijven.
  // Zonder bestuursfuncties kan de lijst niet goed getekend worden: dan een laadfout (CK-048)
  let functies = []
  let functieNaam = new Map()
  document.querySelector('#app').innerHTML = beheerSchil({ vm, actief: 'domeinen', kopId: 'sectie-kop-2', kop: 'Domeinen', inhoud: `
        ${meldingenHTML('structuur-ok', 'structuur-fout', meldingHTML('structuur-volgorde-hint', 'info', { tekst: 'De volgorde wijzig je bij Alle domeinen.', verborgen: true, rol: '' }))}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-2">
          <div class="sectie-kop">
            %KOP%
          </div>
          <div class="sectie-lijf">
            <div class="beheer-balk">
              <div class="filter-keuze">
                <label class="sr-only" for="structuur-filter">Toon</label>
                <select class="form-input" id="structuur-filter">
                  <option value="alles">Alle domeinen</option>
                  <option value="pijler">Pijlers</option>
                  <option value="domein">Ondersteunende domeinen</option>
                  <option value="overkoepelend">Overkoepelende domeinen</option>
                </select>
              </div>
            </div>
            <div class="sr-only" id="structuur-volgorde" role="status"></div>
            <div class="sr-only" id="structuur-filter-status" role="status"></div>
            <div id="structuur-lijst"><p class="lijst-laden">De domeinen worden geladen...</p></div>
            ${toevoegRegelHTML('structuur-toevoegen-knop', 'Domein toevoegen')}
          </div>
        </div>
` })

  bindAppShell(gebruiker)
  bindMeldblokken()
  // Deze render werkt alleen op zijn eigen lijst, ook als de gebruiker intussen weg en terug ging (CK-057)
  const mijnLijst = document.getElementById('structuur-lijst')
  const venster = maakVenster(mijnLijst.parentElement)
  const el = id => document.getElementById(id)

  const clubId = huidigClubId
  // Filter kan meekomen vanaf een kerncijfer (Domeinenoverzicht, Vermogensoverzicht)
  let actiefFilter = ['alles', 'pijler', 'domein', 'overkoepelend'].includes(filter) ? filter : 'alles'
  let huidigeItems = []
  // Alle vermogens, voor de kolom Bevat; null = niet geladen (dan een streep)
  let alleVermogens = null

  function toonLaadfout(e) {
    const lijst = mijnLijst
    if (!lijst?.isConnected) return
    console.error('Domeinen laden mislukt:', e?.code)
    document.querySelector('.beheer-balk').hidden = true
    venster.sluit()
    const hint = document.getElementById('structuur-volgorde-hint')
    if (hint) hint.hidden = true
    lijst.innerHTML = laadfoutHTML('De domeinen konden niet worden geladen.', 'structuur-herlaad', e, 'domeinen')
  }

  async function laadEnRender() {
    const lijst = mijnLijst
    if (!lijst) return false
    let items
    // Aantal projecten/samenwerkingen en vermogens voor de kolom Bevat; mislukt dat, dan staat er een streep (fail-soft)
    const onderdelenBelofte = Promise.allSettled(PLAAT_SOORTEN.map(soort => laadOnderdelen(db, clubId, soort)))
    const vermogensBelofte = laadVermogens(db, clubId).catch(e => { console.error('Vermogens laden mislukt:', e?.code); return null })
    try {
      ;[functies, items] = await Promise.all([laadBestuursfuncties(), laadStructuurelementen()])
    } catch (e) {
      toonLaadfout(e)
      return false
    }
    functieNaam = new Map(functies.map(f => [f.id, f.naam]))
    const aantalVan = new Map((await onderdelenBelofte).map((u, i) => [PLAAT_SOORTEN[i], u.status === 'fulfilled' ? u.value.length : null]))
    aantalVanNu = aantalVan
    alleVermogens = await vermogensBelofte
    if (!lijst.isConnected) return false
    document.querySelector('.beheer-balk').hidden = false
    huidigeItems = items
    tekenLijst()
    return true
  }

  // Ook na een ander filter, zonder opnieuw te laden (CK-232)
  let aantalVanNu = new Map()
  function tekenLijst() {
    const lijst = mijnLijst
    const items = huidigeItems
    const aantalVan = aantalVanNu
    const gefilterd = actiefFilter === 'alles' ? items : items.filter(i => i.type === actiefFilter)
    const hint = document.getElementById('structuur-volgorde-hint')
    if (hint) hint.hidden = actiefFilter === 'alles' || gefilterd.length === 0
    if (gefilterd.length === 0) {
      lijst.innerHTML = `<p class="lijst-leeg">${items.length === 0 ? 'Nog geen domeinen.' : 'Geen domeinen van deze soort.'}</p>`
      return
    }
    const kanVerplaatsen = actiefFilter === 'alles'
    const kop = `
        <div class="beheer-rij beheer-kop domein-rij" role="row">
          <span role="columnheader">#</span>
          <span role="columnheader">Pictogram</span>
          <span role="columnheader">Domein</span>
          <span role="columnheader">Soort</span>
          <span role="columnheader">Eindverantwoordelijke</span>
          <span role="columnheader">Bevat</span>
          <span role="columnheader"><span class="sr-only">Acties</span></span>
        </div>`
    lijst.innerHTML = `<div role="table" aria-label="Domeinen">${kop}${gefilterd.map((item, i) => {
      // Nummer = plaats in de hele lijst, ook met een filter; pijlknoppen alleen bij "Alle domeinen" (heette eerst "Alle soorten") (Paul, 23-11-2026)
      const plaats = huidigeItems.indexOf(item) + 1
      const pijlen = kanVerplaatsen ? `
            <button class="btn-kaart-actie btn-volgorde" type="button" data-actie="omhoog" data-id="${esc(item.id)}" aria-label="Omhoog: ${esc(item.naam)}"${i === 0 ? ' disabled' : ''}>${menuIcoon('pijl-omhoog')}</button>
            <button class="btn-kaart-actie btn-volgorde" type="button" data-actie="omlaag" data-id="${esc(item.id)}" aria-label="Omlaag: ${esc(item.naam)}"${i === gefilterd.length - 1 ? ' disabled' : ''}>${menuIcoon('pijl-omlaag')}</button>` : ''
      let bevat = ''
      if (KAN_VERMOGENS.has(item.type)) {
        // De vermogens beheer je in het formulier van het domein (CK-185); hier alleen het aantal
        const aantal = alleVermogens ? alleVermogens.filter(v => v.domeinId === item.id).length : null
        bevat = aantal === null ? leeg('niet geladen') : aantal ? vermogensTekst(aantal) : '<span class="geen">Nog geen vermogens</span>'
      } else if (item.type === 'overkoepelend' && Object.hasOwn(SOORT_ONDERDEEL, item.bevat || '')) {
        // Overkoepelend blok met bevat: link naar het beheer van Projecten (KOERS2030) of Samenwerkingen (Paul, 26-11-2026; CK-216)
        const cfg = SOORT_ONDERDEEL[item.bevat]
        const n = aantalVan.get(item.bevat)
        const tekst = n === null || n === undefined ? cfg.Meer : n ? `${n} ${n === 1 ? cfg.enkel : cfg.meer}` : `Nog geen ${cfg.meer}`
        bevat = `<a href="#/${esc(item.bevat)}beheer" class="tussen-link cel-sub" data-nav="${esc(item.bevat)}beheer" aria-label="${esc(`${tekst} in ${item.naam}`)}">${esc(tekst)}</a>`
      }
      return `
        <div class="structuur-rij beheer-rij domein-rij" role="row" data-id="${esc(item.id)}">
          <span class="cel-nr" role="cell">${plaats}</span>
          <span class="cel-picto" role="cell">${pictogramHTML(item, 'picto-klein')}</span>
          <span class="cel-naam" role="cell">${esc(item.naam)}</span>
          <span class="cel-kort" role="cell">${SOORT_LABEL[item.type] || ''}</span>
          <span class="cel-functie" role="cell">${functieNaam.get(item.bestuursfunctieId) ? esc(functieNaam.get(item.bestuursfunctieId)) : leeg('nog niet gekozen')}</span>
          <span class="cel-vermogens cel-kort" role="cell">${bevat}</span>
          <div class="kaart-acties cel-acties" role="cell">${pijlen}
            ${actieKnopHTML('bewerk', item.id, 'bewerk', item.naam)}
            ${actieKnopHTML('verwijder', item.id, 'verwijder', item.naam)}
          </div>
        </div>`
    }).join('')}</div>`
  }

  await laadEnRender()

  // Opnieuw laden: laadEnRender haalt ook de bestuursfuncties opnieuw op
  const lijstNu = mijnLijst
  if (!lijstNu?.isConnected) return   // intussen naar een andere pagina gegaan (CK-056)
  bindHerlaad(lijstNu, 'structuur-herlaad', laadEnRender, () => document.getElementById('structuur-filter'))

  const filterEl = document.getElementById('structuur-filter')
  filterEl.value = actiefFilter
  const filterStatus = document.getElementById('structuur-filter-status')
  const FILTER_TEKST = {
    alles: n => `${n} ${n === 1 ? 'domein' : 'domeinen'}.`,
    pijler: n => `${n} ${n === 1 ? 'pijler' : 'pijlers'}.`,
    domein: n => `${n} ${n === 1 ? 'ondersteunend domein' : 'ondersteunende domeinen'}.`,
    overkoepelend: n => `${n} ${n === 1 ? 'overkoepelend domein' : 'overkoepelende domeinen'}.`,
  }
  filterEl.addEventListener('change', () => {
    actiefFilter = filterEl.value
    tekenLijst()
    const n = actiefFilter === 'alles' ? huidigeItems.length : huidigeItems.filter(i => i.type === actiefFilter).length
    zetStatus(filterStatus, FILTER_TEKST[actiefFilter](n) + (actiefFilter === 'alles' ? '' : ' Volgorde wijzigen kan bij Alle domeinen.'))
  })

  // ── Blok Vermogens in het formulier van het domein (CK-185), in de vorm van het blok Rollen ──
  // vmOud: de vermogens van het domein bij het openen (op volgorde); null = niet geladen. vmDomein: het domein in het venster.
  let vmOud = null
  let vmDomein = null
  let vmTeller = 0
  const VM_NIEUW = 'vm-nieuw'
  const VM_ACTIES = { verplaats: 'Verplaatsen', omhoog: 'Omhoog', omlaag: 'Omlaag', weg: 'Verwijderen' }
  const vmKnopLabel = (actie, nr, naam) => `${VM_ACTIES[actie]}: vermogen ${nr}${naam ? ` (${naam})` : ''}`
  const vmBlokVan = id => (id ? `vm-${id}` : VM_NIEUW)

  // Keuzelijst Verplaatsen naar van een regel: '' = niet verplaatsen, daarna de andere pijlers en ondersteunende domeinen
  const andereDomeinen = () => huidigeItems.filter(d => KAN_VERMOGENS.has(d.type) && d.id !== vmDomein?.id)
  function vmDomeinOpties(gekozen) {
    const groep = (type, label) => {
      const lijst = huidigeItems.filter(d => d.type === type && d.id !== vmDomein?.id)
      return lijst.length ? `<optgroup label="${label}">${lijst.map(d => `<option value="${esc(d.id)}"${d.id === gekozen ? ' selected' : ''}>${esc(d.naam)}</option>`).join('')}</optgroup>` : ''
    }
    return `<option value=""${gekozen ? '' : ' selected'}>Niet verplaatsen</option>${groep('pijler', 'Pijlers')}${groep('domein', 'Ondersteunende domeinen')}`
  }

  function vmRegelHTML(p, { sleutel, id = '', naam = '', domeinId = '' }, nr, n) {
    const r = esc(`${p}-${sleutel}`)
    const pijl = (actie, uit) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-vm-actie="${actie}" aria-label="${esc(vmKnopLabel(actie, nr, naam))}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${actie}`)}</button>`
    return `
                <li class="uv-regel" data-sleutel="${esc(sleutel)}" data-vermogen="${esc(id)}">
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld vm-naam">
                    <label class="uv-label" for="${r}-naam">Naam<span class="sr-only"> vermogen ${nr}</span></label>
                    <input class="form-input" id="${r}-naam" type="text" value="${esc(naam)}" placeholder="Bijv. Ledenwerving" ${NAAM_VELD_ATTR} aria-describedby="${r}-naam-fout">
                    <span class="form-fout" id="${r}-naam-fout"></span>
                  </div>
                  <div class="uv-veld vm-domein" id="${r}-verplaats"${domeinId ? '' : ' hidden'}>
                    <label class="vm-verplaats-label" for="${r}-domein">Bij Opslaan verplaatsen naar<span class="sr-only"> (vermogen ${nr})</span></label>
                    <select class="form-input" id="${r}-domein" aria-describedby="${r}-domein-fout">${vmDomeinOpties(domeinId)}</select>
                    <span class="form-fout" id="${r}-domein-fout"></span>
                  </div>
                  <div class="rol-acties vm-acties">
                    ${andereDomeinen().length ? `<button class="btn-kaart-actie btn-icoon" type="button" data-vm-actie="verplaats" aria-expanded="${domeinId ? 'true' : 'false'}" aria-controls="${r}-verplaats" aria-label="${esc(vmKnopLabel('verplaats', nr, naam))}">${menuIcoon('verplaatsen')}<span class="tip" aria-hidden="true">Verplaatsen</span></button>` : ''}
                    ${pijl('omhoog', nr === 1)}${pijl('omlaag', nr === n)}
                    <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-vm-actie="weg" aria-label="${esc(vmKnopLabel('weg', nr, naam))}">${menuIcoon('prullenbak')}</button>
                  </div>
                </li>`
  }

  // Tekent het blok bij vmOud; verborgen bij een overkoepelend domein (dat heeft geen vermogens)
  function vmBlokHTML(p, type) {
    const verborgen = KAN_VERMOGENS.has(type) ? '' : ' hidden'
    // Een lijn erboven scheidt de velden van het domein van zijn vermogens; hij verdwijnt met het blok
    const lijn = `
              <hr class="blok-scheiding" id="${esc(p)}-lijn"${verborgen}>`
    if (!vmOud) {
      return `${lijn}
              <fieldset class="uv-blok rol-blok vm-blok" id="${esc(p)}"${verborgen}>
                <legend class="form-label">Vermogens</legend>
                <p class="vermogens-hint">De vermogens konden niet worden geladen. Herlaad de pagina om ze te wijzigen.</p>
              </fieldset>`
    }
    const n = vmOud.length
    return `${lijn}
              <fieldset class="uv-blok rol-blok vm-blok" id="${esc(p)}" data-vm-blok${verborgen}>
                <legend class="form-label">Vermogens <span class="uv-aantal">(${n})</span></legend>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span>Naam</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${vmOud.map((v, i) => vmRegelHTML(p, { sleutel: v.id, id: v.id, naam: v.naam }, i + 1, n)).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg" id="${esc(p)}-leeg"${n ? ' hidden' : ''}>Nog geen vermogens.</p>
                  ${toevoegRegelHTML('', 'Vermogen toevoegen', ' data-vm-actie="toevoegen"')}
                </div>
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  // De regels van boven naar beneden, met hun huidige waarden
  function leesVmRegels(p) {
    return [...(el(`${p}-regels`)?.children || [])].map(li => {
      const { sleutel } = li.dataset
      const naamId = `${p}-${sleutel}-naam`
      const domeinVeldId = `${p}-${sleutel}-domein`
      return {
        li, sleutel, naamId, domeinVeldId, id: li.dataset.vermogen,
        naam: normaliseerVermogensnaam(el(naamId)?.value), domeinId: el(domeinVeldId)?.value || '',
      }
    })
  }

  // Nummers, labels, knoppen, (n), de lege tekst en de zin over weghalen bijwerken
  function werkVmBlokBij(p) {
    const blok = el(p)
    const regels = leesVmRegels(p)
    const n = regels.length
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelector('.uv-label .sr-only').textContent = ` vermogen ${nr}`
      r.li.querySelector('.vm-verplaats-label .sr-only').textContent = ` (vermogen ${nr})`
      r.li.querySelectorAll('[data-vm-actie]').forEach(k => k.setAttribute('aria-label', vmKnopLabel(k.dataset.vmActie, nr, r.naam)))
      r.li.querySelector('[data-vm-actie="omhoog"]').disabled = i === 0
      r.li.querySelector('[data-vm-actie="omlaag"]').disabled = i === n - 1
    })
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    blok.querySelector('.uv-kop').hidden = !n
    el(`${p}-leeg`).hidden = n > 0
    const w = vmOud.filter(v => !regels.some(r => r.id === v.id)).length
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 vermogen' : `worden ${w} vermogens`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  // "Deze naam staat al op regel 2." klopt niet meer als de nummers veranderen
  function wisDubbeleNaamFouten(regels) {
    for (const r of regels) if (el(`${r.naamId}-fout`)?.textContent.startsWith(NAAM_DUBBEL)) wisVeldFout(r.naamId, `${r.naamId}-fout`)
  }

  // De knoppen in het blok (data-vm-actie): toevoegen, ordenen en weghalen. Er wordt nog niets opgeslagen.
  function vmBlokKlik(e) {
    const knop = e.target.closest?.('[data-vm-actie]')
    const blok = knop?.closest('[data-vm-blok]')
    if (!blok || knop.disabled) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const status = el(`${p}-status`)
    const actie = knop.dataset.vmActie

    if (actie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      const sleutel = `n${++vmTeller}`
      const nr = ol.children.length + 1
      ol.insertAdjacentHTML('beforeend', vmRegelHTML(p, { sleutel }, nr, nr))
      werkVmBlokBij(p)
      el(`${p}-${sleutel}-naam`)?.focus()
      zetStatus(status, `Vermogen ${nr} toegevoegd.`)
      return
    }

    const li = knop.closest('.uv-regel')
    const voor = leesVmRegels(p)
    const i = voor.findIndex(r => r.li === li)
    if (i < 0) return

    // Verplaatsen: de keuzelijst in deze regel tonen, of weer verbergen (dan wordt het vermogen niet verplaatst)
    if (actie === 'verplaats') {
      const r = voor[i]
      const vak = el(`${p}-${r.sleutel}-verplaats`)
      const open = vak.hidden
      vak.hidden = !open
      knop.setAttribute('aria-expanded', String(open))
      if (open) {
        // Na de eigen keuzelijst (MutationObserver, een microtaak): die stuurt focus() door naar zijn knop
        queueMicrotask(() => el(r.domeinVeldId)?.focus())
        return
      }
      el(r.domeinVeldId).value = ''
      wisVeldFout(r.domeinVeldId, `${r.domeinVeldId}-fout`)
      zetStatus(status, `${r.naam || 'Dit vermogen'} wordt niet verplaatst.`)
      return
    }

    if (actie === 'weg') {
      const opgeslagen = vmOud.find(v => v.id === voor[i].id)
      li.remove()
      const rest = werkVmBlokBij(p)
      wisDubbeleNaamFouten(rest)
      ;(rest[i] ? el(rest[i].naamId) : blok.querySelector('[data-vm-actie="toevoegen"]'))?.focus()
      const naam = opgeslagen?.naam || voor[i].naam
      const bijOpslaan = opgeslagen ? ' Het wordt verwijderd bij Opslaan.' : ''
      const nog = rest.length ? `Nog ${vermogensTekst(rest.length)}.` : 'Geen vermogens meer.'
      zetStatus(status, `Vermogen ${i + 1}${naam ? ` (${naam})` : ''} weggehaald.${bijOpslaan} ${nog}`)
      return
    }

    // Verplaats de buurregel, niet de regel zelf: dan verliest de knop de focus niet door het verplaatsen
    const j = actie === 'omhoog' ? i - 1 : i + 1
    if (!voor[j]) return
    if (actie === 'omhoog') li.after(voor[j].li)
    else li.before(voor[j].li)
    wisDubbeleNaamFouten(werkVmBlokBij(p))
    ;(knop.disabled ? li.querySelector('.btn-volgorde:not(:disabled)') : knop)?.focus()
    zetStatus(status, `${voor[i].naam || 'De regel zonder naam'} staat nu op plaats ${j + 1} van ${voor.length}.`)
  }

  // Een naam getypt: de namen van de knoppen volgen. Een andere soort gekozen: het blok verschijnt of verdwijnt.
  function vmWijzig(e) {
    const p = e.target.closest?.('.vm-naam')?.closest('[data-vm-blok]')?.id
    if (p) werkVmBlokBij(p)
    const vak = e.target.closest?.('.vm-domein')
    if (vak && e.type === 'change') {
      const blok = vak.closest('[data-vm-blok]')
      const doel = huidigeItems.find(d => d.id === e.target.value)
      const naam = normaliseerVermogensnaam(vak.closest('.uv-regel')?.querySelector('.vm-naam input')?.value)
      zetStatus(el(`${blok.id}-status`), doel ? `${naam || 'Dit vermogen'} gaat bij Opslaan naar ${doel.naam}.` : `${naam || 'Dit vermogen'} wordt niet verplaatst.`)
    }
    const naam = e.target?.name || ''
    if (naam === 'structuur-type' || naam.startsWith('bewerk-type-')) {
      const p = vmBlokVan(naam === 'structuur-type' ? '' : naam.slice('bewerk-type-'.length))
      for (const x of [el(p), el(`${p}-lijn`)]) if (x) x.hidden = !KAN_VERMOGENS.has(e.target.value)
    }
  }

  async function bevestigVermogensWeg(naam, lijst) {
    if (!lijst.length) return true
    const namen = lijst.map(v => v.naam || 'zonder naam')
    return await bevestig(namen.length === 1
      ? `Vermogen ${namen[0]} van domein ${naam} verwijderen? Dit kan niet ongedaan worden gemaakt.`
      : `${namen.length} vermogens van domein ${naam} verwijderen (${namen.join(', ')})? Dit kan niet ongedaan worden gemaakt.`)
  }

  // "Ledenbeheer (2 activiteiten) en Ledenbinding (1 activiteit)"
  const metActiviteitenTekst = lijst => {
    const delen = lijst.map(x => `${x.naam} (${activiteitenTekst(x.aantal)})`)
    return delen.length < 2 ? delen.join('') : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`
  }

  const VM_FOUT_REGEL = {
    'vermogen-intussen-weg': ['naam', () => 'Dit vermogen is intussen door iemand anders verwijderd of verplaatst. Haal deze regel weg, of voeg het opnieuw toe.'],
    'domein-weg': ['domein', () => 'Dit domein bestaat niet meer. Kies een ander domein.'],
    'domein-overkoepelend': ['domein', c => `${c.domeinNaam || 'Dit domein'} is nu een overkoepelend domein en kan geen vermogens hebben. Kies een ander domein.`],
    'dubbel-vermogen': ['naam', c => `Er is al een vermogen met deze naam${c.domeinNaam ? ` bij ${c.domeinNaam}` : ''}. Kies een andere naam.`],
    'naam-bezet': ['naam', () => `Deze naam is al in gebruik, maar het vermogen is niet te vinden. Kies voorlopig een andere naam en meld het aan SVN10${SUPPORT_EMAIL ? `: ${SUPPORT_EMAIL}` : ''}.`],
    'naam-nog-bezet': ['naam', () => 'Deze naam komt pas vrij als je opslaat. Kies nu een andere naam, of sla eerst op en voeg dit vermogen daarna toe.'],
  }

  // Een ander wijzigde intussen iets, of een naam of domein kan niet: de fout bij de regels zetten
  function toonVmConflict(p, c, formFout) {
    if (c.code === 'vermogen-heeft-activiteiten' && formFout) {
      formFout.textContent = `Er is niets opgeslagen. ${c.vermogens.length === 1 ? 'Dit vermogen hoort' : 'Deze vermogens horen'} nog bij activiteiten: ${metActiviteitenTekst(c.vermogens)}. Koppel die activiteiten eerst aan een ander vermogen via Verenigingsmodel → Seizoensplan → Beheren, of zet de regel terug met Annuleren.`
      return
    }
    const regel = VM_FOUT_REGEL[c.code]
    if (!regel || !el(p)) return
    const [veld, tekst] = regel
    const geraakt = leesVmRegels(p).filter(r => (c.sleutels || []).includes(r.sleutel))
    if (c.code === 'vermogen-intussen-weg') {
      for (const r of geraakt) r.li.dataset.vermogen = ''
      vmOud = vmOud.filter(v => !geraakt.some(r => r.id === v.id))
      werkVmBlokBij(p)
    }
    geraakt.forEach((r, i) => {
      const id = veld === 'naam' ? r.naamId : r.domeinVeldId
      zetVeldFout(id, `${id}-fout`, tekst(c), i === 0)
    })
  }

  function nieuwFormHTML() {
    return `
              <div class="form-groep" role="radiogroup" aria-labelledby="structuur-soort-label">
                <span class="form-label" id="structuur-soort-label">Soort</span>
                <div class="form-rij soort-keuze">
                  ${soortKeuzeHTML('structuur-type', 'pijler')}
                </div>
              </div>
              <div class="form-groep">
                <label class="form-label" for="structuur-naam">Naam</label>
                <input class="form-input" id="structuur-naam" name="naam" type="text" placeholder="Bijv. Leden" autocomplete="off" maxlength="200">
                <span class="form-fout" id="structuur-naam-fout"></span>
              </div>
              <div class="form-groep" id="structuur-verantw-groep">
                <label class="form-label" for="structuur-verantw">Eindverantwoordelijke</label>
                ${bestuursfunctieKeuzeHTML('structuur-verantw', '', functies)}
                <span class="form-fout" id="structuur-verantw-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="structuur-hashtag">#Hashtag (optioneel)</label>
                <input class="form-input" id="structuur-hashtag" type="text" placeholder="Bijv. #HCASpeelt" autocomplete="off">
                <span class="form-fout" id="structuur-hashtag-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="structuur-icoon">Pictogram (optioneel)</label>
                ${pictogramKeuzeHTML('structuur-icoon', '')}
              </div>
              ${vmBlokHTML(VM_NIEUW, 'pijler')}
              ${meldingenHTML(null, 'structuur-form-fout')}`
  }

  function bewerkFormHTML(id, item) {
    return `
          <div class="form-groep" role="radiogroup" aria-labelledby="bs-${esc(id)}">
            <span class="form-label" id="bs-${esc(id)}">Soort</span>
            <div class="form-rij soort-keuze">
              ${soortKeuzeHTML(`bewerk-type-${id}`, item.type)}
            </div>
            <div class="form-fout" id="bs-fout-${esc(id)}"></div>
          </div>
          <div class="form-groep">
            <label class="form-label" for="bn-${esc(id)}">Naam</label>
            <input class="form-input" id="bn-${esc(id)}" type="text" value="${esc(item.naam)}" placeholder="Bijv. Leden" autocomplete="off" maxlength="200">
            <span class="form-fout" id="bn-fout-${esc(id)}"></span>
          </div>
          <div class="form-groep" id="bv-groep-${esc(id)}">
            <label class="form-label" for="bv-${esc(id)}">Eindverantwoordelijke</label>
            ${bestuursfunctieKeuzeHTML(`bv-${id}`, item.bestuursfunctieId || '', functies)}
            <span class="form-fout" id="bv-fout-${esc(id)}"></span>
          </div>
          <div class="form-groep">
            <label class="form-label" for="bh-${esc(id)}">#Hashtag (optioneel)</label>
            <input class="form-input" id="bh-${esc(id)}" type="text" value="${esc(item.hashtag || '')}" placeholder="Bijv. #HCASpeelt" autocomplete="off">
            <span class="form-fout" id="bh-fout-${esc(id)}"></span>
          </div>
          <div class="form-groep">
            <label class="form-label" for="bi-${esc(id)}">Pictogram (optioneel)</label>
            ${pictogramKeuzeHTML(`bi-${id}`, item.icoon || '')}
          </div>
          ${vmBlokHTML(vmBlokVan(id), item.type)}
          ${meldingenHTML(null, `bm-fout-${id}`)}`
  }

  const lijstEl = document.getElementById('structuur-lijst')
  const toevoegKnop = document.getElementById('structuur-toevoegen-knop')
  const terugval = () => toevoegKnop
  const potlood = id => lijstEl.querySelector(`[data-actie="bewerk"]:not(:disabled)[data-id="${CSS.escape(id)}"]`)
  const volgordeStatus = document.getElementById('structuur-volgorde')
  const sectieOk = document.getElementById('structuur-ok')
  const sectieFout = document.getElementById('structuur-fout')

  toevoegKnop.addEventListener('click', () => {
    vmDomein = null
    vmOud = []
    venster.open({ titel: 'Domein toevoegen', inhoud: nieuwFormHTML(), opslaan: k => bewaarFormulier(k, null), terug: () => toevoegKnop })
  })
  venster.el.addEventListener('click', vmBlokKlik)
  venster.el.addEventListener('change', vmWijzig)
  venster.el.addEventListener('input', e => { if (e.target.closest?.('.vm-naam')) vmWijzig(e) })

  function wisSoortBlokkade(id) {
    const fout = document.getElementById(`bs-fout-${id}`)
    if (fout) fout.replaceChildren()
    document.getElementById(`bs-${id}`)?.closest('[role="radiogroup"]')?.removeAttribute('aria-invalid')
    document.querySelector(`[name="bewerk-type-${CSS.escape(id)}"][value="overkoepelend"]`)?.removeAttribute('aria-describedby')
  }

  function toonSoortBlokkade(id, naam, aantal) {
    const fout = document.getElementById(`bs-fout-${id}`)
    if (!fout) return
    const formFout = document.getElementById(`bm-fout-${id}`)
    if (formFout) formFout.textContent = ''
    fout.textContent = `Een overkoepelend domein heeft geen vermogens, en ${naam} heeft er nog ${aantal}. Kies Pijler of Ondersteunend domein en verplaats of verwijder ze eerst in het blok Vermogens.`
    document.getElementById(`bs-${id}`)?.closest('[role="radiogroup"]')?.setAttribute('aria-invalid', 'true')
    const rondje = document.querySelector(`[name="bewerk-type-${CSS.escape(id)}"][value="overkoepelend"]`)
    rondje?.setAttribute('aria-describedby', `bs-fout-${id}`)
    rondje?.focus()
  }

  // Opslaan van een domein met zijn vermogens (CK-185): item = het domein bij bewerken, null bij een nieuw domein
  async function bewaarFormulier(knop, item) {
    const id = item?.id || null
    const veld = id
      ? { type: `bewerk-type-${id}`, naam: `bn-${id}`, naamFout: `bn-fout-${id}`, hashtag: `bh-${id}`, hashtagFout: `bh-fout-${id}`, verantw: `bv-${id}`, verantwFout: `bv-fout-${id}`, icoon: `bi-${id}`, formFout: `bm-fout-${id}` }
      : { type: 'structuur-type', naam: 'structuur-naam', naamFout: 'structuur-naam-fout', hashtag: 'structuur-hashtag', hashtagFout: 'structuur-hashtag-fout', verantw: 'structuur-verantw', verantwFout: 'structuur-verantw-fout', icoon: 'structuur-icoon', formFout: 'structuur-form-fout' }
    const p = vmBlokVan(id)
    const type = venster.lijf.querySelector(`[name="${CSS.escape(veld.type)}"]:checked`)?.value
    const naam = el(veld.naam)?.value.trim() || ''
    const verantw = el(veld.verantw)?.value.trim() || ''
    const hashtag = el(veld.hashtag)?.value.trim() || ''
    if (id) wisSoortBlokkade(id)
    const metVermogens = vmOud !== null && KAN_VERMOGENS.has(type)
    const vmRegels = metVermogens ? leesVmRegels(p) : []
    const vmFouten = vermogenRegelFouten(vmRegels)
    if (!valideerVelden([
      [veld.naam, veld.naamFout, naamFout(naam, 200)],
      [veld.verantw, veld.verantwFout, verantw ? '' : KIES_FUNCTIE],
      [veld.hashtag, veld.hashtagFout, hashtagFout(hashtag)],
      ...vmRegels.map((r, i) => [r.naamId, `${r.naamId}-fout`, vmFouten[i].naam || '']),
    ])) return
    // Naar overkoepelend kan alleen zonder vermogens; de opslaanfunctie telt nog eens vers
    if (id && type === 'overkoepelend' && item.type !== 'overkoepelend' && vmOud?.length) {
      toonSoortBlokkade(id, item.naam, vmOud.length)
      return
    }
    const velden = { type, naam, hashtag, bestuursfunctieId: verantw, icoon: el(veld.icoon)?.value || '' }
    const oud = vmOud
    const regels = vmRegels.map(({ sleutel, id: vid, naam: n, domeinId }) => ({ sleutel, id: vid, naam: n, domeinId }))
    if (metVermogens && !(await bevestigVermogensWeg(naam, (oud || []).filter(v => !regels.some(r => r.id === v.id))))) {
      knop.focus()
      return
    }

    const formFout = el(veld.formFout)
    const wegMelding = document.createElement('div')
    let uit = null
    let conflict = {}
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        uit = await bewaarDomein(db, clubId, { id, was: item || {}, velden, oud, regels })
      } catch (e) { conflict = e || {}; throw e }
    }, { soort: 'formulier-lijst', fout: formFout, weg: id ? wegMelding : formFout })
    if (!lijstEl.isConnected) return
    if (uitkomst === 'fout') {
      if (conflict.code === 'domein-heeft-vermogens' && id) toonSoortBlokkade(id, item.naam, conflict.aantal)
      else toonVmConflict(p, conflict, formFout)
      return
    }
    if (uitkomst === 'weg' && !id) return   // de melding staat in het venster; dat blijft open
    venster.sluit()
    await laadEnRender().catch(e => console.error(e))
    if (uitkomst === 'weg') { stilFocus(terugval()); zetNaVenster(sectieFout, wegMelding); return }
    seinWebsite(sectieFout)
    const wijziging = vermogenWijzigingTekst(uit)
    if (!id) {
      stilFocus(terugval())
      toonOk(sectieOk, `Domein ${uit.naam} toegevoegd${uit.toegevoegd ? ` (${vermogensTekst(uit.toegevoegd)})` : ''}.`)
      return
    }
    focusInLijst(lijstEl, 'bewerk', id, terugval())
    toonOk(sectieOk, `Domein ${uit.naam} opgeslagen${wijziging ? ` (${wijziging})` : ''}.`)
    meldingInBeeld(sectieOk)
  }

  venster.el.addEventListener('change', e => {
    const naam = e.target?.name || ''
    if (naam.startsWith('bewerk-type-')) wisSoortBlokkade(naam.slice('bewerk-type-'.length))
  })

  // Melding in de sectie bij een domein dat niet weg kan; focus terug op de knop
  function meldNietWeg(knop, tekst) {
    sectieOk.textContent = ''
    sectieFout.textContent = tekst
    knop.focus()
    meldingInBeeld(sectieFout)
  }

  lijstEl.addEventListener('click', async e => {
    const knop = e.target.closest('[data-actie]')
    if (!knop) return
    if (lijstEl.getAttribute('aria-busy') === 'true' || knop.getAttribute('aria-disabled') === 'true') return
    const actie = knop.dataset.actie
    const id = knop.dataset.id
    const rij = knop.closest('.structuur-rij')

    if (actie === 'omhoog' || actie === 'omlaag') {
      let plaats = ''
      volgordeStatus.textContent = ''
      const uitkomst = await metOpslaan(knop, async () => {
        const items = await laadStructuurelementen()
        const i = items.findIndex(x => x.id === id)
        const j = actie === 'omhoog' ? i - 1 : i + 1
        if (i < 0 || j < 0 || j >= items.length) return
        ;[items[i], items[j]] = [items[j], items[i]]
        await schrijfVolgorde('structuurelementen', items)
        plaats = `Domein ${items[j].naam} staat nu op plaats ${j + 1} van ${items.length}.`
      }, { soort: 'lijstactie', lijst: lijstEl, bezig: null, fout: sectieFout })
      await laadEnRender().catch(e => console.error(e))
      focusInLijst(lijstEl, actie, id, terugval())
      if (uitkomst === 'ok') seinWebsite(sectieFout)
      if (uitkomst === 'ok' && plaats && volgordeStatus.isConnected) volgordeStatus.textContent = plaats
      else meldingInBeeld(sectieFout)
    } else if (actie === 'verwijder') {
      const domein = huidigeItems.find(x => x.id === id) || { id, naam: rij?.querySelector('.cel-naam')?.textContent || '' }
      wisMeldingen(knop.closest('[data-meldblok]'))
      // Zijn vermogens gaan mee weg (CK-185). Vers tellen, en ook of een ervan nog activiteiten heeft; mislukt dat, dan niet.
      let vooraf, vacatures, erbij
      try {
        ;[vooraf, vacatures, erbij] = await metTijdslimiet(Promise.all([bekijkDomeinVoorVerwijderen(db, clubId, id), telVacaturesVan(db, clubId, 'domeinId', id), telBijDomein(db, clubId, id)]))
      } catch (fout) {
        console.error('Vermogens tellen mislukt:', fout?.code)
        if (lijstEl.isConnected) meldNietWeg(knop, `Domein ${domein.naam} kan nu niet worden verwijderd: wat erbij hoort, kon niet worden geteld. Herlaad de pagina en probeer het opnieuw.`)
        return
      }
      if (!knop.isConnected) return
      if (vooraf.metActiviteiten.length) {
        meldNietWeg(knop, `Domein ${domein.naam} kan niet weg: ${metActiviteitenTekst(vooraf.metActiviteiten)} ${vooraf.metActiviteiten.length === 1 ? 'hoort' : 'horen'} nog bij activiteiten. Koppel die eerst aan een ander vermogen via Verenigingsmodel → Seizoensplan → Beheren.`)
        return
      }
      // Kaders, projecten, documenten en vacatures houden het tegen (CK-275; Paul, 29-12-2026): eerst een ander domein kiezen
      const blijft = [
        [erbij.kaders, 'kader', 'kaders', 'Onze identiteit → Kaders'], [erbij.projecten, 'project', 'projecten', 'KOERS2030 → Projecten'],
        [erbij.documenten, 'document', 'documenten', 'Bibliotheek'], [vacatures, 'vacature', 'vacatures', 'Vrijwilligers → Vacatures'],
      ].filter(([n]) => n)
      if (blijft.length) {
        const wat = blijft.map(([n, een, meer, waar]) => `${n} ${n === 1 ? een : meer} (${waar})`)
        meldNietWeg(knop, `Domein ${domein.naam} kan niet weg. Er ${blijft.length === 1 && blijft[0][0] === 1 ? 'hoort' : 'horen'} nog bij: ${wat.join(', ')}. Kies daar eerst via Beheren een ander domein. Afgeronde projecten, vervallen kaders en gesloten vacatures tellen mee.`)
        return
      }
      const n = vooraf.vermogens.length
      if (!(await bevestigVerwijderen('Domein', n ? `${domein.naam} met ${vermogensTekst(n)}` : domein.naam))) return
      let weg = 0
      const uitkomst = await metOpslaan(knop, async () => {
        weg = (await verwijderDomein(db, clubId, id)).aantal
      }, { soort: 'lijstactie', lijst: lijstEl, fout: sectieFout, bezig: null })
      await laadEnRender().catch(e => console.error(e))
      if (uitkomst === 'ok') {
        stilFocus(terugval())
        toonOk(sectieOk, `Domein ${domein.naam}${weg ? ` en ${vermogensTekst(weg)}` : ''} verwijderd.`)
      } else if (uitkomst === 'weg') {
        stilFocus(terugval())
      } else {
        focusInLijst(lijstEl, 'verwijder', id, terugval())
        meldingInBeeld(sectieFout)
      }
    } else if (actie === 'bewerk') {
      const [items, vermogens] = await Promise.all([
        laadStructuurelementen(),
        laadVermogensVanDomein(db, clubId, id).catch(fout => { console.error('Vermogens laden mislukt:', fout?.code); return null }),
      ])
      const item = items.find(x => x.id === id)
      if (!item || !lijstEl.isConnected) return
      vmDomein = item
      vmOud = vermogens
      venster.open({
        titel: `Domein bewerken: ${item.naam}`, klasse: 'pijler-bewerk-form', inhoud: bewerkFormHTML(id, item),
        opslaan: k => bewaarFormulier(k, item), terug: () => potlood(id) || terugval(), alleenBijWijziging: true,
        uitleg: KAN_VERMOGENS.has(item.type) && andereDomeinen().length ? UITLEG_DOMEIN : '',
      })
    }
  })
}

// ── Invoervelden ──────────────────────────────────────────────────────────────

// Hints in invoervelden (26-11-2026): een tekstveld krijgt "Bijv. <voorbeeld>" (ook bij bewerken), een keuzelijst
// "Kies een …" (verplicht) of "Geen …" (mag leeg). Optioneel staat in het label: "(optioneel)". Geen hint in een
// omschrijving of wachtwoord; een eis (minimaal 8 tekens) staat in het label. Leeg = grijs, ingevuld = donker.
// Verplicht of vrij (26-11-2026): alleen vrije velden krijgen "(optioneel)" in het label. Elk ander veld met een
// label krijgt vanzelf aria-required (markeerVerplicht in keuzelijst.js), zodat een schermlezer "verplicht" zegt.
const NAAM_VELD_ATTR = 'autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false"'
// type="text": Enter = Opslaan blijft werken en de browser past de invoer niet aan (CK-182)
const EMAIL_VELD_ATTR = 'type="text" inputmode="email" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"'
// Uitleg achter de knop "?" linksonder in een venster (CK-192). Vaste tekst, geen invoer van gebruikers.
// Waarschuwingen (zonder namen, geen privéadres) en foutmeldingen blijven bij het veld staan.
// Gewone tekst, geen vet of kleur (Paul, 11-12-2026). Elke string is een alinea.
const uitlegTekst = (...alineas) => alineas.map(a => `<p>${a}</p>`).join('')
const UITLEG_CLUBPROFIEL = uitlegTekst('Maildomein: e-mailadressen bij commissies en rollen moeten hierop eindigen. Laat leeg om niet te controleren.',
  'Clublogo voor donkere modus: dit logo zie je rechtsboven als je apparaat op donker staat. Zonder dit logo blijft het gewone logo staan.')
const UITLEG_DOMEIN = uitlegTekst('Met de pijl naar rechts verplaats je een vermogen naar een ander domein. Zijn activiteiten gaan mee.')
const UITLEG_PEILDAGEN = 'Peildagen zijn de overgangen in het seizoen: Seizoensstart, Trainingsstart (begin voorseizoen), Competitiestart (begin najaarscompetitie), Zaalstart (begin zaalseizoen), Veldstart (begin lentecompetitie) en Seizoenseinde. Sluiten twee periodes niet op elkaar aan, dan is het einde van de eerste ook een peildag.'
const UITLEG_ACTIVITEIT = uitlegTekst(
  'Wanneer: kies per uitvoering een peildag (met hooguit 12 weken ervoor of erna) of een periode. De datum volgt dan uit Instellingen → Beheerpagina\'s → Seizoenen en schuift mee als het seizoen verandert, zolang de uitvoering nog niet voorbij is. Bij Eigen datum, en bij een dag in een periode, kies je zelf.',
  UITLEG_PEILDAGEN,
  `Een uitvoering valt altijd binnen één seizoen. Plan je voor een volgend seizoen, voeg dat dan eerst toe bij ${PAD_SEIZOENEN}.`,
  'Juli is het naseizoen van het ene seizoen en de start van het volgende. Een eigen datum in juli hoort bij het nieuwe seizoen. Hoort een toernooi nog bij het aflopende seizoen? Kies dan bij Wanneer Naseizoen en daarna Een dag erin.',
  'Staat een periode niet in de lijst? Dan heeft hij nog geen datums in dat seizoen.',
  `Titel van een uitvoering (optioneel): handig als een activiteit uit delen bestaat, zoals een voorronde en een finale. Zonder namen van personen, maximaal ${MAX_UITVOERING_TITEL} tekens. Laat je hem leeg, dan geldt de naam van de activiteit.`)
const UITLEG_SEIZOEN = uitlegTekst(
  'Leg per seizoen de datums vast. Wat je nog niet weet, laat je leeg.',
  UITLEG_PEILDAGEN,
  'Het naseizoen is de maand na het seizoen, meestal juli, voor wat nog bij het aflopende seizoen hoort. Laat je het leeg, dan geldt die maand. Alleen in het naseizoen overlappen twee seizoenen elkaar.',
  'Bij een uitvoering kies je bijvoorbeeld 2 weken voor veldstart. Een schoolvakantie kies je als periode.',
  'Uitvoeringen die een peildag of periode volgen, schuiven bij Opslaan mee. Wat al voorbij is, blijft staan. Een zelfgekozen dag in een periode verandert niet.',
  'Datums die nog door komende uitvoeringen worden gebruikt, kun je wel wijzigen maar niet leegmaken. Uitvoeringen moeten binnen het seizoen blijven vallen.')
const UITLEG_MIJLPALEN = uitlegTekst(
  `Per mijlpaal één korte regel over wat er af moet zijn, zonder namen (maximaal ${MAX_BESCHRIJVING} tekens).`,
  'Een project heeft maximaal één Eindresultaat.',
  'Na Opslaan staan de mijlpalen op datum.')
// CK-212: uitleg van Missie, Waarden en Bibliotheek achter de "?", net als in de oudere vensters (geen tellers of hints onder het veld)
const UITLEG_ID_REDEN = `Reden (optioneel): kort waarom er een nieuwe versie is, zonder namen (maximaal ${MAX_REDEN} tekens).`
const UITLEG_MISSIE_SCHRIJVEN = uitlegTekst(`De missie is één alinea van maximaal ${MAX_TEKST} tekens, zonder namen.`,
  'Je slaat een concept op. Alleen beheerders zien het, en je kunt er later aan verder schrijven. Vaststellen is een aparte stap.')
const UITLEG_MISSIE_TYPEFOUT = uitlegTekst('Deze missie is vastgesteld. Herstel hier alleen een typefout. Verandert de inhoud, kies dan het potlood (Wijzigen).')
const UITLEG_MISSIE_VAST = uitlegTekst('Vastgesteld: de datum van de ALV die het besluit nam. Vanaf die dag geldt deze versie.', UITLEG_ID_REDEN)
const UITLEG_WAARDE_SCHRIJVEN = uitlegTekst(`Een waarde heeft een naam van maximaal ${MAX_NAAM} tekens en een uitleg van maximaal ${MAX_UITLEG} tekens, zonder namen van personen.`,
  'Je slaat een concept op. Alleen beheerders zien het, en je kunt er later aan verder schrijven. Vaststellen is een aparte stap.')
const UITLEG_WAARDE_TYPEFOUT = uitlegTekst('Deze waarde is vastgesteld. Herstel hier alleen een typefout. Verandert de inhoud, kies dan het potlood (Wijzigen).')
const UITLEG_WAARDE_VAST = uitlegTekst('Alleen deze waarde wordt vastgesteld. De andere waarden veranderen niet.',
  'Vastgesteld: de datum van de ALV die het besluit nam. Vanaf die dag geldt deze versie.', UITLEG_ID_REDEN)
const UITLEG_DOCUMENT = uitlegTekst(`Titel: zonder namen, maximaal ${MAX_TITEL} tekens.`,
  'Link: elk webadres mag, bijvoorbeeld een pagina op de clubwebsite of een gedeeld bestand. Iedereen met een account ziet de link; controleer dus of de lezer het bestand ook mag openen. Laat leeg als er nog geen link is; dan staat er "Link volgt".',
  'Het vinkje Openbaar heeft nog geen effect; dat komt met de openbare plaat.')
// CK-219: kaders, net als missie en waarden achter de "?"
const UITLEG_KADER = uitlegTekst(`Titel: zonder namen, maximaal ${MAX_KADER_TITEL} tekens. Titel, soort, domein en openbaar kun je altijd aanpassen.`,
  'Domein: ook een stuk dat voor de hele club geldt, hoort bij één domein. De statuten horen bijvoorbeeld bij Bestuur.',
  'Versies: elke versie van het echte stuk heeft een nummer en een eigen link. Een concept zien leden niet. Zodra een nieuwe versie is vastgesteld, vervalt de vorige vanzelf en blijft hij bewaard.',
  'Een kader kan alleen weg (met de prullenbak in de lijst) zolang er nog niets is vastgesteld.',
  'Het vinkje Openbaar heeft nog geen effect; dat komt met de openbare plaat.')
const UITLEG_KADER_LINK = 'Link (optioneel): naar het stuk van deze versie, het liefst een vaste PDF. Elk webadres mag; controleer of de lezer het bestand ook mag openen. Laat leeg als het stuk nog niet gedeeld is; dan staat er "Link volgt".'
const UITLEG_KADERVERSIE = uitlegTekst('Een concept kun je nog aanpassen of verwijderen; leden zien het niet.',
  'Vastgesteld: met de datum en wie het vaststelde (ALV, Bestuur of Commissie). Is er al een vastgestelde versie, dan vervalt die vanzelf.',
  'Herzien op (optioneel): wanneer het stuk opnieuw bekeken moet worden. Is die datum voorbij, dan staat er een ruit bij.',
  UITLEG_KADER_LINK)
const UITLEG_KADERVERSIE_VAST = uitlegTekst('Deze versie is vastgesteld. Datum en wie hem vaststelde liggen vast. Herzien op en de link kun je nog aanpassen.',
  'Is het stuk inhoudelijk herzien, maak dan een nieuwe versie bij het kader. Zodra die is vastgesteld, vervalt deze versie vanzelf.',
  'Geldt het stuk niet meer, kies dan Laten vervallen. Een vervallen versie blijft bewaard, maar het kader staat dan niet meer op het tabblad.',
  UITLEG_KADER_LINK)
const UITLEG_KADERVERSIE_VERVALLEN = uitlegTekst('Deze versie is vervallen. Hij blijft bewaard als geschiedenis en kan niet meer veranderen.')
const clubadresHint = domein => `Gebruik een adres van de club${domein ? ` dat eindigt op @${domein}` : ''}, geen privéadres of adres met een persoonsnaam.`

// ── Activiteiten (CK-170) en uitvoeringen (CK-172, CK-174) ────────────────────
// Eerstvolgend, dan voorbij, dan zonder uitvoering; zonder ↑ en ↓. Eén vermogen, een commissie en de
// zijn verplicht (CK-224); het moment in het seizoen staat bij de uitvoering (CK-225); id-voorvoegsel activiteit-. De uitvoeringen staan in het formulier van de activiteit, in het blok
// uv-{id} (bewerken) of uv-nieuw, en gaan met Opslaan samen met de activiteit in één batch.

const VOLGORDE_SLEUTEL = 'clubkompas-uitvoering-volgorde'
const leesUitvoeringVolgorde = () => { try { return localStorage.getItem(VOLGORDE_SLEUTEL) === 'nieuw' ? 'nieuw' : 'oud' } catch { return 'oud' } }

async function renderActiviteitenBeheer(gebruiker, { vm } = {}) {
  if (geenBeheer(gebruiker, 'activiteiten')) return
  document.querySelector('#app').innerHTML = beheerSchil({ vm, actief: 'activiteiten', kopId: 'sectie-kop-9', kop: 'Activiteiten', inhoud: `
        ${meldingenHTML('activiteit-ok', 'activiteit-fout', meldingHTML('activiteit-hint', 'letop', { rol: '' }))}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-9">
          <div class="sectie-kop">
            %KOP%
          </div>
          <div class="sectie-lijf">
            <div class="beheer-balk" id="activiteit-balk" hidden>
              <div class="filter-keuze" id="activiteit-filter-keuze">
                <label class="sr-only" for="activiteit-filter">Toon</label>
                <select class="form-input" id="activiteit-filter">
                  <option value="alle">Alle activiteiten</option>${soortOptiesHTML('activiteitsoorten', '')}
                </select>
              </div>
            </div>
            <div class="sr-only" id="activiteit-filter-status" role="status"></div>
            <div id="activiteit-lijst"><p class="lijst-laden">De activiteiten worden geladen...</p></div>
            ${toevoegRegelHTML('activiteit-toevoegen-knop', 'Activiteit toevoegen')}
          </div>
        </div>
` })

  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const balk = el('activiteit-balk')
  const filterEl = el('activiteit-filter')
  const filterKeuze = el('activiteit-filter-keuze')
  const lijstEl = el('activiteit-lijst')
  const venster = maakVenster(lijstEl.parentElement)
  zoekInLijst(lijstEl, 'activiteiten', balk)
  const sectieOk = el('activiteit-ok')
  const sectieFout = el('activiteit-fout')
  const hint = el('activiteit-hint')
  const filterStatus = el('activiteit-filter-status')
  const toevoegKnop = el('activiteit-toevoegen-knop')

  let activiteiten = []
  let vermogens = null
  let domeinen = null
  let commissies = null
  let perActiviteit = null
  let seizoenen = null   // CK-225; null = niet geladen: dan blijven de koppelingen zoals ze zijn
  let actiefFilter = 'alle'
  let vandaag = vandaagTekst()
  let volgorde = leesUitvoeringVolgorde()
  // Per blok in een formulier: de uitvoeringen bij het openen (oud, null = niet geladen) en de weggehaalde opgeslagen uids
  const uvStaat = new Map()
  let uvTeller = 0

  // Een coördinator voor commissies (CK-228) past alleen activiteiten van de eigen commissies aan
  const magX = x => magActiviteitVan(huidigeToegang, x.commissieId)
  const eigenCommissies = () => commissies?.filter(c => magActiviteitVan(huidigeToegang, c.id)) || []

  const getoond = () => (actiefFilter === 'alle' ? activiteiten : activiteiten.filter(x => activiteitSoort(x) === actiefFilter))
  const terugval = () => toevoegKnop
  const potlood = id => lijstEl.querySelector(`[data-actie="bewerk"]:not(:disabled)[data-id="${CSS.escape(id)}"]`)
  const uitvoeringenVan = id => (perActiviteit?.get(id) || [])
  const weg = '<span class="leeg-streep">bestaat niet meer</span>'
  const vermogenVan = x => (Array.isArray(x.vermogenIds) ? x.vermogenIds[0] : '') || ''
  const idsVoor = id => ({ naam: `an-${id}`, soort: `as-${id}`, vermogen: `av-${id}`, commissie: `ac-${id}` })
  const NIEUW = { naam: 'activiteit-naam', soort: 'activiteit-soort', vermogen: 'activiteit-vermogen', commissie: 'activiteit-commissie' }
  const UV_NIEUW = 'uv-nieuw'
  const VERMOGEN_WEG = 'Het vermogen van deze activiteit bestaat niet meer. Kies een ander vermogen.'
  const COMMISSIE_WEG = 'De commissie van deze activiteit bestaat niet meer. Kies een andere commissie.'
  const uvDatum = u => datumTekst(u.begindatum, u.einddatum)
  // "Voorronde op 12 mrt 2027"; zonder titel alleen de datum (CK-224)
  const uvMetTitel = u => (u.titel ? `${u.titel} op ${uvDatum(u)}` : uvDatum(u))

  function commissieVeldHTML(ids, w) {
    if (!commissies) {
      const tekst = w.commissieId ? 'Huidige commissie (niet geladen)' : 'Kies een commissie'
      return `<select class="form-input" id="${esc(ids.commissie)}" disabled aria-describedby="${esc(ids.commissie)}-fout${w.commissieId ? ` ${esc(ids.commissie)}-hint` : ''}"><option value="${esc(w.commissieId)}" selected>${tekst}</option></select>${w.commissieId ? `
                <p class="vermogens-hint" id="${esc(ids.commissie)}-hint">De commissies konden niet worden geladen. De commissie blijft zoals hij was.</p>` : ''}`
    }
    const bestaat = commissies.some(c => c.id === w.commissieId)
    const opties = eigenCommissies().map(c => `<option value="${esc(c.id)}"${bestaat && c.id === w.commissieId ? ' selected' : ''}>${esc(c.naam)}</option>`).join('')
    return `<select class="form-input" id="${esc(ids.commissie)}" aria-describedby="${esc(ids.commissie)}-fout"><option value=""${bestaat ? '' : ' selected'}>Kies een commissie</option>${opties}</select>`
  }

  // De keuze naast Wanneer: hoe precies (weken ervoor of erna, of de hele periode/een eigen dag)
  // Alleen weken die binnen het seizoen vallen (Paul, 18-12-2026); wat al gekozen is, blijft staan
  const hoeOptiesHTML = (deel, gekozen, jaar, sleutel) => hoeOpties(deel).filter(([w]) => w === gekozen || !seizoenen || !isPeildag(deel)
    || wekenBinnenSeizoen(seizoenen, jaar, sleutel, deel, Number(w))).map(([w, t]) => `<option value="${w}"${w === gekozen ? ' selected' : ''}>${t}</option>`).join('')
  const hoeLabel = deel => (isPeildag(deel) ? 'Weken ervoor of erna' : 'Deel van de periode')
  const standaardHoe = deel => (isPeildag(deel) ? '0' : 'heel')
  // ── Wanneer per uitvoering (CK-225): Eigen datum, een peildag ("2026:zaalseizoen:begin") of een periode ("2026:zaalseizoen:periode") ──
  const seizoenVoor = jaar => seizoenen?.find(z => z.jaar === jaar) || null
  const wanneerWaarde = k => (k ? `${k.seizoen}:${k.sleutel}:${deelVan(k)}` : '')
  // Keuzes: de seizoenen die nog niet voorbij zijn, met wat datums heeft; de huidige keuze van de regel hoort er altijd bij
  function wanneerOptiesHTML(k) {
    const nu = seizoenOp(seizoenen, vandaag)
    const groepen = (seizoenen || []).filter(z => z.jaar >= nu || seizoenTijdvak(seizoenen, z.jaar).eind >= vandaag || z.jaar === k?.seizoen).flatMap(z => [
      [z.jaar, 'Peildagen', peildagen(z)],
      [z.jaar, 'Periodes', ANKERGROEPEN.flatMap(([, a]) => a).filter(([a]) => ankerDatums(z, a)).map(([a]) => [a, 'periode'])],
    ])
    if (k && !groepen.some(([jaar, , a]) => a.some(([s, deel]) => `${jaar}:${s}:${deel}` === wanneerWaarde(k)))) {
      groepen.push([k.seizoen, isPeildag(k.vorm) ? 'Peildagen' : 'Periodes', [[k.sleutel, deelVan(k)]]])
    }
    return `<option value=""${k ? '' : ' selected'}>Eigen datum</option>${groepen.filter(([, , a]) => a.length).map(([jaar, naam, a]) =>
      `<optgroup label="${naam} ${seizoenNaam(jaar)}">${a.map(([s, deel]) => `<option value="${jaar}:${s}:${deel}"${wanneerWaarde(k) === `${jaar}:${s}:${deel}` ? ' selected' : ''}>${isPeildag(deel) ? peildagNaam(s, deel) : ankerNaam(s)}</option>`).join('')}</optgroup>`).join('')}`
  }

  // De koppeling die nu in een regel gekozen is, of null bij Eigen datum
  function leesKoppeling(r) {
    const [jaar, sleutel, deel] = (el(`${r}-w`)?.value || '').split(':')
    return sleutel ? { seizoen: Number(jaar), ...vanHoe(sleutel, deel, el(`${r}-h`)?.value) } : null
  }

  // Datums van een regel laten volgen uit de keuze en de velden openzetten of vastzetten.
  // invullen = false: alleen vastzetten (bij het openen), zodat een opgeslagen datum nooit ongemerkt verandert
  function pasRegelToe(r, { invullen = true } = {}) {
    const begin = el(`${r}-b`)
    const eind = el(`${r}-e`)
    if (!begin || !eind) return
    const k = leesKoppeling(r)
    const volgt = !!k && k.vorm !== 'dag'
    const periode = k?.vorm === 'dag' ? ankerDatums(seizoenVoor(k.seizoen), k.sleutel) : null
    if (invullen && volgt) {
      const d = datumsUitKoppeling(k, seizoenVoor(k.seizoen), { begindatum: begin.value, einddatum: eind.value })
      if (d) { begin.value = d.begindatum; eind.value = d.einddatum }
    }
    // Een dag kiezen: de datums van de hele periode, of van ergens anders, gaan weg zodat je zelf een dag kiest
    const heel = periode && begin.value === periode.begin && eind.value === periode.eind
    if (invullen && periode && (heel || !binnenPeriode(k, seizoenVoor(k.seizoen), { begindatum: begin.value, einddatum: eind.value }))) { begin.value = ''; eind.value = '' }
    begin.disabled = volgt
    eind.disabled = volgt && !isPeildag(k.vorm)
    // Alleen datums binnen het seizoen zijn te kiezen (Paul, 18-12-2026), en bij een dag in een periode binnen allebei
    const alle = seizoenen ? seizoenenBereik(seizoenen) : null
    const eigen = seizoenen ? seizoenVanUitvoering(seizoenen, { begindatum: begin.value, koppeling: k }) : null
    const ruim = k ? eigen : alle
    const laatste = (...d) => d.filter(Boolean).sort().at(-1) || ''
    const eerste = (...d) => d.filter(Boolean).sort()[0] || ''
    begin.min = laatste(periode?.begin, ruim?.begin)
    begin.max = eerste(periode?.eind, ruim?.eind)
    eind.min = begin.value || begin.min
    eind.max = eerste(periode?.eind, (eigen || alle)?.eind)
  }

  function veldenHTML(ids, w, uvBlok = '') {
    const vermogenOpties = vermogens
      ? vermogenOptiesHTML(vermogens, domeinen, vermogenVan(w))
      : `<option value="${esc(vermogenVan(w))}" selected>${vermogenVan(w) ? 'Huidig vermogen (niet geladen)' : 'Kies een vermogen'}</option>`
    return `
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.naam)}">Naam</label>
                <input class="form-input" id="${esc(ids.naam)}" type="text" value="${esc(w.naam)}" placeholder="Bijv. Clubdag" ${NAAM_VELD_ATTR} aria-describedby="${esc(ids.naam)}-fout">
                <span class="form-fout" id="${esc(ids.naam)}-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.soort)}">Soort</label>
                <select class="form-input" id="${esc(ids.soort)}" aria-describedby="${esc(ids.soort)}-fout"><option value=""${w.soort ? '' : ' selected'}>Kies een soort</option>${soortOptiesHTML('activiteitsoorten', w.soort)}</select>
                <span class="form-fout" id="${esc(ids.soort)}-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.vermogen)}">Vermogen</label>
                <select class="form-input" id="${esc(ids.vermogen)}" aria-describedby="${esc(ids.vermogen)}-fout"${vermogens ? '' : ' disabled'}>${vermogenOpties}</select>
                <span class="form-fout" id="${esc(ids.vermogen)}-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.commissie)}">Commissie</label>
                ${commissieVeldHTML(ids, w)}
                <span class="form-fout" id="${esc(ids.commissie)}-fout"></span>
              </div>${uvBlok}`
  }

  // ── Blok Uitvoeringen in het formulier (CK-174) ──
  const VOLGORDE_KEUZES = [['nieuw', 'Nieuwste eerst'], ['oud', 'Oudste eerst']]
  const uvWegLabel = (nr, b, e, titel = '') => { const d = [titel, datumTekst(b, e)].filter(Boolean).join(', '); return `Verwijderen: uitvoering ${nr}${d ? ` (${d})` : ''}` }

  // Label voorbij of bezig; leeg als de datums (nog) niet kloppen of de uitvoering nog komt
  function uvStandHTML(b, e) {
    if (!b || !geldigeDatum(b) || !geldigeDatum(e) || (e && e < b)) return ''
    const stand = uitvoeringStand({ begindatum: b, einddatum: e }, vandaag)
    return stand === 'voorbij' ? '<span class="uv-stand">voorbij</span>'
      : stand === 'bezig' ? '<span class="uv-stand">bezig</span>' : ''
  }

  function uvRegelHTML(p, { k, uid = '', begindatum = '', einddatum = '', titel = '', koppeling = null }, nr) {
    const r = esc(`${p}-${k}`)
    const deel = koppeling ? deelVan(koppeling) : ''
    return `
                <li class="uv-regel" data-sleutel="${esc(k)}" data-uid="${esc(uid)}">
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld uv-titel">
                    <label class="uv-label" for="${r}-t">Titel (optioneel)<span class="sr-only"> uitvoering ${nr}</span></label>
                    <input class="form-input" id="${r}-t" type="text" value="${esc(titel)}" maxlength="${MAX_UITVOERING_TITEL}" placeholder="Bijv. Voorronde" autocomplete="off">
                  </div>
                  <div class="uv-veld uv-wanneer">
                    <label class="uv-label" for="${r}-w">Wanneer<span class="sr-only"> uitvoering ${nr}</span></label>
                    <select class="form-input" id="${r}-w" data-wanneer="${r}"${seizoenen ? '' : ' disabled'}>${wanneerOptiesHTML(koppeling)}</select>
                  </div>
                  <div class="uv-veld uv-hoe" id="${r}-h-groep"${deel ? '' : ' hidden'}>
                    <label class="uv-label" for="${r}-h"><span data-hoe-label>${hoeLabel(deel)}</span><span class="sr-only"> uitvoering ${nr}</span></label>
                    <select class="form-input" id="${r}-h" data-hoe="${r}"${seizoenen ? '' : ' disabled'}>${deel ? hoeOptiesHTML(deel, hoeWaarde(koppeling), koppeling.seizoen, koppeling.sleutel) : ''}</select>
                  </div>
                  <div class="uv-veld uv-begin">
                    <label class="uv-label" for="${r}-b">Begindatum<span class="sr-only"> uitvoering ${nr}</span></label>
                    <input class="form-input" id="${r}-b" type="date" value="${esc(begindatum)}" data-eind="${r}-e" aria-describedby="${r}-b-fout">
                    <span class="form-fout" id="${r}-b-fout"></span>
                  </div>
                  <div class="uv-veld uv-eind">
                    <label class="uv-label" for="${r}-e">Einddatum (optioneel)<span class="sr-only"> uitvoering ${nr}</span></label>
                    <input class="form-input" id="${r}-e" type="date" value="${esc(einddatum)}"${begindatum ? ` min="${esc(begindatum)}"` : ''} aria-describedby="${r}-e-fout">
                    <span class="form-fout" id="${r}-e-fout"></span>
                  </div>
                  <span class="uv-stand">${uvStandHTML(begindatum, einddatum)}</span>
                  <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-uv-actie="weg" aria-label="${esc(uvWegLabel(nr, begindatum, einddatum, titel))}">${menuIcoon('prullenbak')}</button>
                </li>`
  }

  // regels = null: de uitvoeringen konden niet worden geladen (alleen bij bewerken)
  function uitvoeringBlokHTML(p, regels) {
    if (!regels) {
      return `
              <fieldset class="uv-blok" id="${esc(p)}">
                <legend class="form-label">Uitvoeringen</legend>
                <p class="vermogens-hint">De uitvoeringen konden niet worden geladen. Herlaad de pagina om ze te wijzigen.</p>
              </fieldset>`
    }
    const n = regels.length
    return `
              <fieldset class="uv-blok uitvoering-blok" id="${esc(p)}" data-uv-blok>
                <legend class="form-label">Uitvoeringen <span class="uv-aantal">(${n})</span></legend>
                <div class="form-rij soort-keuze uv-balk" role="radiogroup" aria-label="Volgorde van de uitvoeringen"${n < 2 ? ' hidden' : ''}>${VOLGORDE_KEUZES.map(([k, label]) => `
                  <label class="soort-optie"><input type="radio" name="${esc(p)}-volgorde" value="${k}" data-uv-volgorde${k === volgorde ? ' checked' : ''}> ${label}</label>`).join('')}
                </div>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span class="uv-titel">Titel (optioneel)</span><span class="uv-wanneer">Wanneer</span><span class="uv-hoe">Ervoor of erna</span><span class="uv-begin">Begin</span><span class="uv-eind">Eind</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${regels.map((r, i) => uvRegelHTML(p, r, i + 1)).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg" id="${esc(p)}-leeg"${n ? ' hidden' : ''}>Geen uitvoeringen.</p>
                  ${toevoegRegelHTML('', 'Uitvoering toevoegen', ' data-uv-actie="toevoegen"')}
                </div>
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  const nieuweRegel = () => ({ k: `n${++uvTeller}` })

  // Wanneer of de keuze ernaast gewijzigd (CK-225)
  function bijWanneer(e) {
    const { wanneer, hoe } = e.target.dataset || {}
    if (!wanneer && !hoe) return
    if (wanneer) {
      const [jaar, sleutel, deel = ''] = e.target.value.split(':')
      const groep = el(`${wanneer}-h-groep`)
      groep.hidden = !deel
      groep.querySelector('[data-hoe-label]').textContent = hoeLabel(deel)
      el(`${wanneer}-h`).innerHTML = deel ? hoeOptiesHTML(deel, standaardHoe(deel), Number(jaar), sleutel) : ''
    }
    pasRegelToe(wanneer || hoe)
  }

  // De regels van boven naar beneden, met hun huidige waarden
  function leesRegels(p) {
    return [...(el(`${p}-regels`)?.querySelectorAll(':scope > .uv-regel') || [])].map(li => {
      const sleutel = li.dataset.sleutel
      const beginId = `${p}-${sleutel}-b`
      const eindId = `${p}-${sleutel}-e`
      const beginEl = el(beginId)
      const eindEl = el(eindId)
      return {
        li, sleutel, id: li.dataset.uid || '', beginId, eindId,
        begindatum: beginEl?.value || '', einddatum: eindEl?.value || '', titel: normaliseerRegel(el(`${p}-${sleutel}-t`)?.value),
        r: `${p}-${sleutel}`, koppeling: leesKoppeling(`${p}-${sleutel}`),
        beginHalf: !!beginEl?.validity?.badInput, eindHalf: !!eindEl?.validity?.badInput,
      }
    })
  }

  // Nummers, labels, (n), de volgordeknop, de lege tekst en de zin over weghalen bijwerken
  function hernummer(p) {
    const blok = el(p)
    const regels = leesRegels(p)
    if (!blok) return regels
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelectorAll('.uv-label .sr-only').forEach(s => { s.textContent = ` uitvoering ${nr}` })
      r.li.querySelector('.uv-weg')?.setAttribute('aria-label', uvWegLabel(nr, r.beginHalf ? '' : r.begindatum, r.einddatum, r.titel))
      werkDatumLabelBij(el(r.beginId))
      werkDatumLabelBij(el(r.eindId))
    })
    const n = regels.length
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    blok.querySelector('.uv-balk').hidden = n < 2
    blok.querySelector('.uv-kop').hidden = !n
    el(`${p}-leeg`).hidden = n > 0
    const w = uvStaat.get(p)?.weg.size || 0
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 uitvoering' : `worden ${w} uitvoeringen`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  // Een datum of titel van een regel gewijzigd: het label en de naam van de prullenbak volgen (de volgorde blijft staan)
  function uvWijzig(e) {
    if (e.target.matches?.('[data-uv-volgorde]')) { uvVolgorde(e.target); return }
    const li = e.target.closest?.('.uv-regel')
    const p = li?.closest('[data-uv-blok]')?.id
    if (!p) return
    const r = leesRegels(p).find(x => x.li === li)
    if (!r) return
    const begin = r.beginHalf ? '' : r.begindatum
    li.querySelector('.uv-stand').innerHTML = r.eindHalf ? '' : uvStandHTML(begin, r.einddatum)
    const nr = [...li.parentElement.children].indexOf(li) + 1
    li.querySelector('.uv-weg')?.setAttribute('aria-label', uvWegLabel(nr, begin, r.einddatum, r.titel))
  }

  // De knoppen in het blok (data-uv-actie): toevoegen en weghalen. Er wordt nog niets opgeslagen.
  function uvBlokKlik(e) {
    const knop = e.target.closest?.('[data-uv-actie]')
    const blok = knop?.closest('[data-uv-blok]')
    if (!blok) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const staat = uvStaat.get(p)
    const status = el(`${p}-status`)
    const actie = knop.dataset.uvActie

    if (actie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      const r = nieuweRegel()
      ol.insertAdjacentHTML('beforeend', uvRegelHTML(p, r, ol.children.length + 1))
      pasRegelToe(`${p}-${r.k}`, { invullen: false })
      const n = hernummer(p).length
      // Na de eigen velden (MutationObserver, een microtaak): die sturen focus() en de datums door naar hun eigen veld
      queueMicrotask(() => el(`${p}-${r.k}-t`)?.focus())
      zetStatus(status, `Uitvoering ${n} toegevoegd.`)
      return
    }

    if (actie === 'weg') {
      const li = knop.closest('.uv-regel')
      const voor = leesRegels(p)
      const i = voor.findIndex(r => r.li === li)
      if (i < 0) return
      const r = voor[i]
      const opgeslagen = r.id ? staat?.oud?.find(u => u.id === r.id) : null
      if (r.id && staat) staat.weg.add(r.id)
      li.remove()
      const rest = hernummer(p)
      ;(rest[i] ? el(rest[i].beginId.replace(/-b$/, seizoenen ? '-w' : '-b')) : blok.querySelector('[data-uv-actie="toevoegen"]'))?.focus()
      const nog = rest.length ? ` Nog ${uitvoeringenTekst(rest.length)}.` : ' Geen uitvoeringen meer.'
      zetStatus(status, opgeslagen
        ? `Uitvoering ${i + 1} (${uvMetTitel(opgeslagen)}) weggehaald. Die wordt verwijderd bij Opslaan.${nog}`
        : `Uitvoering ${i + 1} weggehaald.${nog}`)
    }
  }

  // Keuzerondje Nieuwste eerst / Oudste eerst: de regels opnieuw op volgorde zetten (er wordt nog niets opgeslagen)
  function uvVolgorde(rondje) {
    const blok = rondje.closest('[data-uv-blok]')
    if (!blok) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') {
      blok.querySelectorAll('[data-uv-volgorde]').forEach(x => { x.checked = x.value === volgorde })
      return
    }
    const p = blok.id
    volgorde = rondje.value === 'nieuw' ? 'nieuw' : 'oud'
    try { localStorage.setItem(VOLGORDE_SLEUTEL, volgorde) } catch {}
    const regels = leesRegels(p)
    const geldig = regels.filter(r => !r.beginHalf && r.begindatum && geldigeDatum(r.begindatum))
    const zonder = regels.filter(r => !geldig.includes(r))
    const gesorteerd = sorteerUitvoeringen(geldig.map(r => ({ id: r.sleutel, begindatum: r.begindatum, einddatum: r.eindHalf ? '' : r.einddatum, r })), volgorde)
    const ol = el(`${p}-regels`)
    for (const x of [...gesorteerd.map(g => g.r), ...zonder]) ol.append(x.li)
    hernummer(p)
    zetStatus(el(`${p}-status`), volgorde === 'nieuw' ? 'Nieuwste uitvoering bovenaan.' : 'Oudste uitvoering bovenaan.')
  }

  // Invoer lezen en controleren, met de regels van het blok erachter in één valideerVelden;
  // geeft { velden } of null (fouten staan dan bij de velden, focus op de eerste)
  function leesVelden(ids, bestaand = null, regels = []) {
    const naam = normaliseerNaam(el(ids.naam)?.value)
    const soort = el(ids.soort)?.value || ''
    const vermogenId = el(ids.vermogen)?.value || ''
    const commissieId = commissies ? (el(ids.commissie)?.value || '') : (bestaand?.commissieId || '')
    const vermogenOk = vermogens?.some(v => v.id === vermogenId)
    const fouten = uitvoeringRegelFouten(regels)
    // Een zelfgekozen dag valt binnen de periode (CK-225); alleen te controleren als het seizoen geladen is
    regels.forEach((r, i) => {
      if (r.koppeling?.vorm !== 'dag' || fouten[i].begin || fouten[i].eind || !ankerDatums(seizoenVoor(r.koppeling.seizoen), r.koppeling.sleutel)) return
      if (binnenPeriode(r.koppeling, seizoenVoor(r.koppeling.seizoen), r)) return
      const d = ankerDatums(seizoenVoor(r.koppeling.seizoen), r.koppeling.sleutel)
      fouten[i].begin = `Kies een dag in de periode ${ankerNaam(r.koppeling.sleutel)} (${datumTekst(d.begin, d.eind)}).`
    })
    // Binnen één seizoen (Paul, 18-12-2026). Een opgeslagen uitvoering met dezelfde datums houdt niets tegen
    if (seizoenen) regels.forEach((r, i) => {
      if (fouten[i].begin || fouten[i].eind) return
      const oud = r.id && bestaand ? uitvoeringenVan(bestaand.id).find(u => u.id === r.id) : null
      if (oud && oud.begindatum === r.begindatum && (oud.einddatum || '') === r.einddatum && koppelingGelijk(oud.koppeling, r.koppeling)) return
      Object.assign(fouten[i], buitenSeizoenFout(seizoenen, r))
    })
    const ok = valideerVelden([
      [ids.naam, `${ids.naam}-fout`, onderdeelnaamFout(naam)],
      [ids.soort, `${ids.soort}-fout`, kentSoort('activiteitsoorten', soort) ? '' : 'Kies een soort.'],
      [ids.vermogen, `${ids.vermogen}-fout`, vermogenOk ? '' : 'Kies een vermogen.'],
      [ids.commissie, `${ids.commissie}-fout`, commissieId ? '' : commissies ? 'Kies een commissie.' : 'De commissies konden niet worden geladen. Herlaad de pagina om een commissie te kiezen.'],
      ...regels.flatMap((r, i) => [
        [r.beginId, `${r.beginId}-fout`, fouten[i].begin || ''],
        [r.eindId, `${r.eindId}-fout`, fouten[i].eind || ''],
      ]),
    ])
    return ok ? { velden: { naam, soort, vermogenIds: [vermogenId], commissieId } } : null
  }

  function verwijzingHTML(lijst, id, leegLabel) {
    if (!id) return leeg(leegLabel)
    if (!lijst) return leeg('niet geladen')
    const x = lijst.find(o => o.id === id)
    return x?.naam ? korteNaamHTML(x, { smal: true }) : weg
  }

  function periodeHTML(x) {
    if (!perActiviteit) return ''
    const { stand, uitvoering } = eerstvolgendeUitvoering(uitvoeringenVan(x.id), vandaag)
    if (stand === 'geen') return ''
    const datum = esc(uvDatum(uitvoering))
    if (stand === 'komend') return `<span class="cel-periode komend"><span class="sr-only">eerstvolgende </span>${datum}</span>`
    return `<span class="cel-periode ${stand}">${stand === 'bezig' ? 'bezig' : 'laatst'}: ${datum}</span>`
  }

  // Eigen titel van die uitvoering (CK-224), achter de naam van de activiteit
  function uvTitelHTML(x) {
    const titel = perActiviteit && eerstvolgendeUitvoering(uitvoeringenVan(x.id), vandaag).uitvoering?.titel
    return titel ? `<span class="cel-uvtitel">${esc(titel)}</span>` : ''
  }

  function aantalHTML(x) {
    if (!perActiviteit) return leeg('niet geladen')
    const n = uitvoeringenVan(x.id).length
    return n ? `<span class="uv-aantal-cel">${n}<span class="uv-eenheid"> ${n === 1 ? 'uitvoering' : 'uitvoeringen'}</span></span>` : '<span class="uv-aantal-cel geen">Geen<span class="uv-eenheid"> uitvoeringen</span></span>'
  }

  function rijHTML(x, plaats) {
    return `
        <div class="structuur-rij beheer-rij activiteit-rij" role="row" data-id="${esc(x.id)}">
          <span class="cel-nr" role="cell">${plaats}</span>
          <span class="cel-activiteit" role="cell"><span class="cel-naam">${esc(x.naam)}</span>${uvTitelHTML(x)}</span>
          <span class="cel-wanneer cel-kort" role="cell">${periodeHTML(x) || leeg('geen datum')}</span>
          <span class="cel-uitvoeringen cel-kort" role="cell">${aantalHTML(x)}</span>
          <span class="cel-soort" role="cell">${esc(activiteitSoortLabel(x))}</span>
          <span class="cel-vermogen" role="cell"><span class="cel-label" aria-hidden="true">Vermogen: </span>${verwijzingHTML(vermogens, vermogenVan(x), 'geen vermogen')}</span>
          <span class="cel-commissie" role="cell"><span class="cel-label" aria-hidden="true">Commissie: </span>${verwijzingHTML(commissies, x.commissieId, 'geen commissie')}</span>
          <div class="kaart-acties cel-acties" role="cell">
            ${['bewerk', 'verwijder'].map(a => actieKnopHTML(a, x.id, a, x.naam, '', magX(x) ? '' : 'Van een andere commissie')).join('')}
          </div>
        </div>`
  }

  function tekenLijst() {
    if (!lijstEl.isConnected) return
    vandaag = vandaagTekst()
    sorteerActiviteiten(activiteiten, perActiviteit, vandaag)   // sorteert op de plek: de rijnummers hieronder volgen deze volgorde
    balk.hidden = false
    filterKeuze.hidden = !activiteiten.length
    if (!activiteiten.length) {
      lijstEl.innerHTML = `
        <div class="leeg-blok">
          <h3>Nog geen activiteiten</h3>
          <p>Een activiteit is iets wat de club organiseert, zoals een toernooi, een clinic of de ALV. Elke activiteit hoort bij een vermogen en een commissie en kan vaker plaatsvinden. Elke keer is een uitvoering.</p>
        </div>`
      return
    }
    filterEl.value = actiefFilter
    const lijst = getoond()
    if (!lijst.length) {
      lijstEl.innerHTML = `<p class="lijst-leeg">Geen activiteiten van de soort ${esc(soortNaam('activiteitsoorten', actiefFilter))}.</p>`
      return
    }
    // Per domein, via het vermogen (CK-275); de nummers tellen per groep over alle activiteiten, ook met een filter aan
    const bekend = !!vermogens && !!domeinen
    const domeinVan = x => vermogens.find(v => v.id === vermogenVan(x))?.domeinId
    const groepen = bekend ? perDomein(activiteiten, domeinen, domeinVan) : [{ domein: null, items: activiteiten }]
    lijstEl.innerHTML = domeinTabellenHTML(metNummers(groepen, x => lijst.includes(x)), 'Activiteiten', `<div class="beheer-rij beheer-kop activiteit-rij" role="row"><span role="columnheader">#</span><span role="columnheader">Activiteit</span><span role="columnheader">Datum</span><span role="columnheader">Aantal</span><span role="columnheader">Soort</span><span role="columnheader">Vermogen</span><span role="columnheader">Commissie</span><span role="columnheader"><span class="sr-only">Acties</span></span></div>`,
      ({ x, nr }) => rijHTML(x, nr), { zonderKop: !bekend })
  }

  function toonHint() {
    const eigen = eigenCommissies()
    const perCommissie = !!huidigeToegang?.commissies
    toevoegKnop.disabled = !vermogens?.length || !eigen.length
    if (toevoegKnop.disabled) toevoegKnop.setAttribute('aria-describedby', 'activiteit-hint')
    else toevoegKnop.removeAttribute('aria-describedby')
    const uitvoeringZin = perActiviteit ? '' : 'De uitvoeringen konden niet worden geladen. De activiteiten staan daarom op naam, zonder datums. Herlaad de pagina.'
    const alleenUitleg = !!vermogens && (!vermogens.length || (!!commissies && (!commissies.length || (perCommissie && !!domeinen && !uitvoeringZin))))
    hint.classList.toggle('melding-info', alleenUitleg)
    hint.classList.toggle('melding-letop', !alleenUitleg)
    if (!vermogens) hint.textContent = ['De vermogens konden niet worden geladen. Toevoegen en opslaan kan nu niet. Herlaad de pagina.', uitvoeringZin].filter(Boolean).join(' ')
    else if (!vermogens.length) hint.innerHTML = `Maak eerst een vermogen aan in het formulier van een domein, via <a href="#/domeinenoverzichtbeheer" class="tussen-link" data-nav="domeinenoverzichtbeheer">Verenigingsmodel → Domeinoverzicht → Beheren</a>. Daarna kun je activiteiten toevoegen.${uitvoeringZin ? ` ${esc(uitvoeringZin)}` : ''}`
    else if (!commissies) hint.textContent = ['De commissies konden niet worden geladen. Toevoegen kan nu niet. Herlaad de pagina.', uitvoeringZin].filter(Boolean).join(' ')
    else if (!commissies.length) hint.innerHTML = `Maak eerst een commissie aan via <a href="#/organogrambeheer" class="tussen-link" data-nav="organogrambeheer">Verenigingsmodel → Organogram → Beheren</a>. Daarna kun je activiteiten toevoegen.${uitvoeringZin ? ` ${esc(uitvoeringZin)}` : ''}`
    else if (perCommissie && !eigen.length) hint.textContent = 'Je commissies bestaan niet meer. Vraag een beheerder om je toegang aan te passen.'
    else if (!domeinen) hint.textContent = ['De domeinen konden niet worden geladen. De vermogens staan daarom op naam, zonder domein.', uitvoeringZin].filter(Boolean).join(' ')
    else hint.textContent = uitvoeringZin || (perCommissie ? `Je kunt activiteiten aanpassen van: ${eigen.map(c => c.naam).join(', ')}.` : '')
  }

  function toonLaadfout(e) {
    if (!lijstEl.isConnected) return
    balk.hidden = true
    venster.sluit()
    hint.textContent = ''
    lijstEl.innerHTML = laadfoutHTML('De activiteiten konden niet worden geladen.', 'activiteit-herlaad', e, 'activiteiten')
  }

  async function laadEnRender() {
    const bijzaken = Promise.allSettled([laadVermogens(db, clubId), laadStructuurelementen(), laadOnderdelen(db, clubId, 'commissies'), laadUitvoeringen(db, clubId), laadSeizoenen(db, clubId), laadSoorten('activiteitsoorten')])
    try {
      activiteiten = await laadActiviteiten(db, clubId)
    } catch (e) {
      console.error('Activiteiten laden mislukt:', e?.code)
      toonLaadfout(e)
      return false
    }
    const [v, d, c, u, z] = await bijzaken
    if (!lijstEl.isConnected) return false
    for (const [naam, r] of [['Vermogens', v], ['Domeinen', d], ['Commissies', c], ['Uitvoeringen', u], ['Seizoenen', z]]) {
      if (r.status === 'rejected') console.error(`${naam} laden mislukt:`, r.reason?.code)
    }
    vermogens = v.status === 'fulfilled' ? v.value : null
    domeinen = d.status === 'fulfilled' ? d.value : null
    commissies = c.status === 'fulfilled' ? c.value : null
    perActiviteit = u.status === 'fulfilled' ? uitvoeringenPerActiviteit(u.value) : null
    seizoenen = z.status === 'fulfilled' ? z.value : null
    // De filterlijst volgt de soorten van de club (CK-221); een filter op een verdwenen soort valt terug op alle
    if (actiefFilter !== 'alle' && !kentSoort('activiteitsoorten', actiefFilter)) actiefFilter = 'alle'
    filterEl.innerHTML = `<option value="alle">Alle activiteiten</option>${soortOptiesHTML('activiteitsoorten', actiefFilter)}`
    toonHint()
    tekenLijst()
    return true
  }

  function meldFilter() {
    const n = getoond().length
    zetStatus(filterStatus, n || actiefFilter === 'alle'
      ? `${activiteitenTekst(n)} getoond.`
      : `Geen activiteiten van de soort ${soortNaam('activiteitsoorten', actiefFilter)}.`)
  }

  function openBewerk(id) {
    const x = activiteiten.find(o => o.id === id)
    if (!x) return null
    const ids = idsVoor(id)
    const p = `uv-${id}`
    const oud = perActiviteit ? sorteerUitvoeringen([...uitvoeringenVan(id)], volgorde) : null
    uvStaat.set(p, { oud, weg: new Set() })
    const regels = oud ? oud.map(u => ({ k: u.id, uid: u.id, begindatum: u.begindatum || '', einddatum: u.einddatum || '', titel: u.titel || '', koppeling: geldigeKoppeling(u.koppeling) ? u.koppeling : null })) : null
    const lijf = venster.open({
      titel: `Activiteit bewerken: ${x.naam}`, klasse: 'pijler-bewerk-form',
      inhoud: `${veldenHTML(ids, { ...x, soort: activiteitSoort(x), commissieId: x.commissieId || '' }, uitvoeringBlokHTML(p, regels))}
          ${meldingenHTML(null, `am-fout-${id}`)}`,
      opslaan: k => bewaarFormulier(k, x), terug: () => potlood(id) || terugval(), opSluiten: () => uvStaat.delete(p), opslaanUit: !vermogens, alleenBijWijziging: true,
      uitleg: UITLEG_ACTIVITEIT,
    })
    if (vermogens && vermogenVan(x) && !vermogens.some(v => v.id === vermogenVan(x))) {
      zetVeldFout(ids.vermogen, `${ids.vermogen}-fout`, VERMOGEN_WEG, false)
    }
    if (commissies && x.commissieId && !commissies.some(c => c.id === x.commissieId)) {
      zetVeldFout(ids.commissie, `${ids.commissie}-fout`, COMMISSIE_WEG, false)
    }
    queueMicrotask(() => regels?.forEach(r => pasRegelToe(`${p}-${r.k}`, { invullen: false })))
    return lijf
  }

  const dubbelFout = ids => ({ 'dubbele-activiteit': [`${ids.naam}-fout`, ids.naam] })
  async function controleerDubbel(velden, eigenId = null) {
    if (activiteitBezet(await laadActiviteiten(db, clubId), velden.naam, eigenId)) throw { code: 'dubbele-activiteit' }
  }

  // Begindatum gekozen: einddatum niet eerder en niet na het seizoen laten kiezen (hulp in de kiezer; de controle zit in leesVelden)
  const bijBegin = e => {
    const eindId = e.target.dataset?.eind
    if (!eindId) return
    pasRegelToe(eindId.replace(/-e$/, ''), { invullen: false })   // ook het einde van het seizoen
  }

  async function bevestigUitvoeringenWeg(naam, lijst) {
    if (!lijst.length) return true
    if (lijst.length === 1) return await bevestig(`Uitvoering ${uvMetTitel(lijst[0])} van ${naam} verwijderen? Dit kan niet ongedaan worden gemaakt.`)
    const datums = lijst.slice(0, 5).map(uvMetTitel).join(', ')
    const meer = lijst.length > 5 ? ` en nog ${lijst.length - 5}` : ''
    return await bevestig(`${lijst.length} uitvoeringen van ${naam} verwijderen (${datums}${meer})? Dit kan niet ongedaan worden gemaakt.`)
  }

  const UV_FOUT_REGEL = {
    'uitvoering-intussen-weg': 'Deze uitvoering is intussen door iemand anders verwijderd. Klik op Opslaan om hem opnieuw toe te voegen, of haal hem weg.',
    'uitvoering-intussen-gewijzigd': 'Deze uitvoering is intussen door iemand anders gewijzigd of met het seizoen meegeschoven. Klik op Annuleren en open de activiteit opnieuw.',
    'dubbele-uitvoering-vers': 'Deze activiteit heeft intussen al een uitvoering op deze datum. Kies een andere datum.',
  }

  // Opslaan van een formulier: x = de activiteit bij bewerken, null bij een nieuwe activiteit
  async function bewaarFormulier(knop, x) {
    const nieuw = !x
    const ids = nieuw ? NIEUW : idsVoor(x.id)
    const p = nieuw ? UV_NIEUW : `uv-${x.id}`
    const staat = uvStaat.get(p)
    const metBlok = !!el(p)?.matches('[data-uv-blok]') && !!staat
    const regels = metBlok ? leesRegels(p) : []
    const invoer = leesVelden(ids, x, regels)
    if (!invoer) return
    const { velden } = invoer
    const oud = metBlok ? staat.oud : (nieuw ? [] : null)
    const schoon = regels.map(({ sleutel, id, begindatum, einddatum, titel, koppeling }) => ({ sleutel, id, begindatum, einddatum, titel, koppeling }))
    const wijzigingen = oud ? uitvoeringWijzigingen(oud, schoon) : { nieuw: [], gewijzigd: [], weg: [] }

    if (!nieuw) {
      const was = { naam: x.naam, soort: x.soort, vermogenId: vermogenVan(x), commissieId: x.commissieId ?? '' }
      const wordt = { naam: velden.naam, soort: velden.soort, vermogenId: velden.vermogenIds[0], commissieId: velden.commissieId }
      const oudeDatums = heeftVervallenVelden(x)
      const geenUitvoeringen = !wijzigingen.nieuw.length && !wijzigingen.gewijzigd.length && !wijzigingen.weg.length
      if (Object.keys(was).every(k => was[k] === wordt[k]) && x.vermogenIds?.length === 1 && !oudeDatums && geenUitvoeringen) {
        venster.sluit()
        stilFocus(potlood(x.id))
        return
      }
    }

    if (!(await bevestigUitvoeringenWeg(velden.naam, oud ? oud.filter(u => wijzigingen.weg.includes(u.id)) : []))) {
      knop.focus()
      return
    }

    const formFout = el(nieuw ? 'activiteit-form-fout' : `am-fout-${x.id}`)
    const lijst = getoond()
    const k = nieuw ? -1 : lijst.indexOf(x)
    let uit = null
    let code = null
    let sleutels = []
    const wegMelding = document.createElement('div')
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        await controleerDubbel(velden, nieuw ? null : x.id)
        uit = await bewaarActiviteit(db, clubId, { id: nieuw ? null : x.id, velden, oud, regels: schoon })
      } catch (e) { code = e?.code; sleutels = Array.isArray(e?.sleutels) ? e.sleutels : []; throw e }
    }, { soort: 'formulier-lijst', fout: formFout, weg: nieuw ? formFout : wegMelding, veldFouten: dubbelFout(ids) })
    if (!lijstEl.isConnected) return

    if (uitkomst === 'fout') {
      const tekst = UV_FOUT_REGEL[code]
      if (!tekst) return
      let eerste = true
      for (const r of leesRegels(p)) {
        if (!sleutels.includes(r.sleutel)) continue
        zetVeldFout(r.beginId, `${r.beginId}-fout`, tekst, eerste)
        eerste = false
        if (code === 'uitvoering-intussen-weg') r.li.dataset.uid = ''
      }
      if (code === 'uitvoering-intussen-weg' && staat?.oud) staat.oud = staat.oud.filter(u => !sleutels.includes(u.id))
      return
    }

    // Bij een nieuwe activiteit staat de melding in het venster; dat blijft dan open
    if (uitkomst === 'weg' && nieuw) { await laadEnRender(); return }
    venster.sluit()
    if (uitkomst === 'weg') {
      await laadEnRender()
      stilFocus(terugval())
      zetNaVenster(sectieFout, wegMelding)
      return
    }

    if (nieuw) {
      let staart = ''
      if (actiefFilter !== 'alle' && actiefFilter !== velden.soort) {
        actiefFilter = 'alle'
        staart = ' Het filter staat weer op Alle activiteiten.'
      }
      await laadEnRender()
      stilFocus(potlood(uit.id) || toevoegKnop)
      const mee = uit.toegevoegd ? ` (${uitvoeringenTekst(uit.toegevoegd)})` : ''
      toonOk(sectieOk, `Activiteit ${velden.naam} toegevoegd${mee}.${staart}`)
      meldingInBeeld(sectieOk)
      return
    }

    await laadEnRender()
    const nu = getoond()
    const doel = potlood(x.id) || potlood((nu[k] || nu[nu.length - 1])?.id || '')
    stilFocus(doel || terugval())
    const wijziging = uitvoeringWijzigingTekst(uit)
    toonOk(sectieOk, `Activiteit ${velden.naam} opgeslagen${wijziging ? ` (${wijziging})` : ''}.`)
    meldingInBeeld(sectieOk)
  }

  // ── Toevoegen ──
  toevoegKnop.addEventListener('click', () => {
    const eigen = eigenCommissies()
    if (!vermogens?.length || !eigen.length) return
    const soort = kentSoort('activiteitsoorten', actiefFilter) ? actiefFilter : ''
    uvStaat.set(UV_NIEUW, { oud: [], weg: new Set() })
    const regel = nieuweRegel()
    venster.open({
      titel: 'Activiteit toevoegen',
      inhoud: `${veldenHTML(NIEUW, { naam: '', soort, vermogenIds: [], commissieId: huidigeToegang?.commissies && eigen.length === 1 ? eigen[0].id : '' }, uitvoeringBlokHTML(UV_NIEUW, [regel]))}
              ${meldingenHTML(null, 'activiteit-form-fout')}`,
      opslaan: k => bewaarFormulier(k, null), terug: () => toevoegKnop, opSluiten: () => uvStaat.delete(UV_NIEUW), uitleg: UITLEG_ACTIVITEIT,
    })
    pasRegelToe(`${UV_NIEUW}-${regel.k}`, { invullen: false })
  })
  venster.el.addEventListener('click', uvBlokKlik)
  venster.el.addEventListener('change', bijWanneer)
  venster.el.addEventListener('change', bijBegin)
  venster.el.addEventListener('change', uvWijzig)

  // ── Filter ──
  filterEl.addEventListener('change', () => {
    actiefFilter = filterEl.value
    tekenLijst()
    meldFilter()
  })

  async function verwijderActiviteitMetUitvoeringen(knop, x) {
    const id = x.id
    knop.setAttribute('aria-disabled', 'true')
    let n
    try {
      n = await metTijdslimiet(telUitvoeringenVanActiviteit(db, clubId, id))
    } catch (e) {
      console.error('Uitvoeringen tellen mislukt:', e?.code)
      knop.removeAttribute('aria-disabled')
      sectieOk.textContent = ''
      sectieFout.textContent = `Activiteit ${x.naam} kan nu niet worden verwijderd: de uitvoeringen konden niet worden geteld. Herlaad de pagina en probeer het opnieuw.`
      stilFocus(knop)
      meldingInBeeld(sectieFout)
      return
    }
    knop.removeAttribute('aria-disabled')
    if (n > 499) {
      sectieOk.textContent = ''
      sectieFout.textContent = `Activiteit ${x.naam} heeft te veel uitvoeringen om in één keer te verwijderen.`
      stilFocus(knop)
      meldingInBeeld(sectieFout)
      return
    }
    const vraagTekst = n
      ? `Activiteit ${x.naam} en ${uitvoeringenTekst(n)} verwijderen? Dit kan niet ongedaan worden gemaakt.`
      : `Activiteit ${x.naam} verwijderen? Dit kan niet ongedaan worden gemaakt.`
    if (!await bevestig(vraagTekst)) return
    const lijst = getoond()
    const k = lijst.indexOf(x)
    let verwijderd = 0
    let code = null
    const uitkomst = await metOpslaan(knop, async () => {
      try { verwijderd = await verwijderActiviteit(db, clubId, id) } catch (e) { code = e?.code; throw e }
    }, { soort: 'lijstactie', lijst: lijstEl, fout: sectieFout, bezig: null })
    await laadEnRender()
    if (uitkomst === 'ok') {
      const buur = potlood(lijst[k + 1]?.id || '') || potlood(lijst[k - 1]?.id || '')
      stilFocus(buur || terugval())
      toonOk(sectieOk, verwijderd ? `Activiteit ${x.naam} en ${uitvoeringenTekst(verwijderd)} verwijderd.` : `Activiteit ${x.naam} verwijderd.`)
      meldingInBeeld(sectieOk)
    } else if (uitkomst === 'weg') {
      stilFocus(terugval())
      meldingInBeeld(sectieFout)
    } else {
      if (code === 'te-veel-uitvoeringen') sectieFout.textContent = `Activiteit ${x.naam} heeft te veel uitvoeringen om in één keer te verwijderen.`
      focusInLijst(lijstEl, 'verwijder', id, terugval())
      meldingInBeeld(sectieFout)
    }
  }

  // ── Rijacties ──

  lijstEl.addEventListener('click', async e => {
    const herlaad = e.target.closest('#activiteit-herlaad')
    if (herlaad) {
      if (herlaad.getAttribute('aria-disabled') === 'true') return
      herlaad.textContent = 'Bezig...'
      herlaad.setAttribute('aria-disabled', 'true')
      const gelukt = await laadEnRender()
      if (gelukt) (!filterKeuze.hidden ? filterEl : toevoegKnop).focus()
      else el('activiteit-herlaad')?.focus()
      return
    }
    const knop = e.target.closest('[data-actie]')
    if (!knop) return
    if (lijstEl.getAttribute('aria-busy') === 'true' || knop.getAttribute('aria-disabled') === 'true' || knop.disabled) return
    const { actie, id } = knop.dataset
    const x = activiteiten.find(o => o.id === id)
    if (!x) return

    if (actie === 'verwijder') {
      await verwijderActiviteitMetUitvoeringen(knop, x)
    } else if (actie === 'bewerk') {
      openBewerk(id)
    }
  })

  await laadEnRender()
}

// ── Projecten en samenwerkingen (CK-046), commissies (CK-041) ─────────────────
// Eén beheerpagina voor alle soorten; id-voorvoegsel onderdeel- (er is er één tegelijk open)

async function renderOnderdeelBeheer(gebruiker, soort, { vm } = {}) {
  if (geenBeheer(gebruiker, soort)) return
  const cfg = SOORT_ONDERDEEL[soort]
  const filterHTML = cfg.status ? `
              <div class="filter-keuze">
                <label class="sr-only" for="onderdeel-filter">Toon</label>
                <select class="form-input" id="onderdeel-filter">
                  <option value="alle">Alle projecten</option>
                  ${STATUSSEN.map(([k, label]) => `<option value="${k}">${label}</option>`).join('')}
                </select>
              </div>` : ''
  document.querySelector('#app').innerHTML = beheerSchil({ vm, actief: soort, kopId: 'sectie-kop-4', kop: cfg.Meer, inhoud: `
        ${meldingenHTML('onderdeel-ok', 'onderdeel-fout', meldingHTML('onderdeel-functies-hint', 'letop')
              + (cfg.rollen ? meldingHTML('onderdeel-rollen-hint', 'letop') : '') + (cfg.themas ? meldingHTML('onderdeel-themas-hint', 'letop') : '')
              + (cfg.mijlpalen ? meldingHTML('onderdeel-mijlpalen-hint', 'letop') : '') + meldingHTML('onderdeel-plaat-hint', 'info', { rol: '' }))}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-4">
          <div class="sectie-kop">
            %KOP%
          </div>
          <div class="sectie-lijf">
            <div class="beheer-balk" id="onderdeel-balk" hidden>${filterHTML}
            </div>
            <div class="sr-only" id="onderdeel-volgorde" role="status"></div>
            <div class="sr-only" id="onderdeel-filter-status" role="status"></div>
            <div id="onderdeel-lijst"><p class="lijst-laden">De ${cfg.meer} worden geladen...</p></div>
            ${toevoegRegelHTML('onderdeel-toevoegen-knop', `${cfg.Enkel} toevoegen`)}
          </div>
        </div>
` })

  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const balk = el('onderdeel-balk')
  const filterEl = el('onderdeel-filter')
  const lijstEl = el('onderdeel-lijst')
  const venster = maakVenster(lijstEl.parentElement)
  zoekInLijst(lijstEl, cfg.meer, balk)
  const sectieOk = el('onderdeel-ok')
  const sectieFout = el('onderdeel-fout')
  const functiesHint = el('onderdeel-functies-hint')
  const rollenHint = el('onderdeel-rollen-hint')
  const themasHint = el('onderdeel-themas-hint')
  const mijlpalenHint = el('onderdeel-mijlpalen-hint')
  const plaatHint = el('onderdeel-plaat-hint')
  const volgordeStatus = el('onderdeel-volgorde')
  const filterStatus = el('onderdeel-filter-status')
  const toevoegKnop = el('onderdeel-toevoegen-knop')

  let onderdelen = []
  let domeinen = []     // alleen bij projecten (CK-275)
  let functies = null
  let maildomein = ''   // van het clubprofiel (CK-184); leeg = geen controle
  let actiefFilter = 'alle'
  // Alleen bij commissies (CK-182); null = niet geladen
  let perCommissie = null
  let commissierollen = null
  let rolOud = null        // de koppelingen bij het openen van het venster; null = niet geladen
  let rolTeller = 0
  // Alleen bij samenwerkingen (CK-190); null = niet geladen
  let perSamenwerking = null
  let themaOud = null      // de thema's bij het openen van het venster; null = niet geladen
  let themaTeller = 0
  // Alleen bij projecten (CK-191); null = niet geladen
  let perProject = null
  let mijlpaalOud = null   // de mijlpalen bij het openen van het venster; null = niet geladen
  let mijlpaalTeller = 0
  let vandaag = vandaagTekst()

  // Bij een commissie is de bestuursfunctie verplicht en heet die ook zo (CK-224); elders een eerste aanspreekpunt
  const functieLabel = cfg.functieVerplicht ? 'Bestuursfunctie' : 'Eerste aanspreekpunt'
  const rijKlasse = cfg.status ? 'project-rij' : cfg.rollen ? 'commissie-rij' : 'samenwerking-rij'
  const aantalTekst = n => `${n} ${n === 1 ? cfg.enkel : cfg.meer}`
  const getoond = () => (actiefFilter === 'alle' ? onderdelen : onderdelen.filter(x => x.status === actiefFilter))
  const terugval = () => toevoegKnop
  const potlood = id => lijstEl.querySelector(`[data-actie="bewerk"]:not(:disabled)[data-id="${CSS.escape(id)}"]`)
  const functieNaam = id => functies?.find(f => f.id === id)?.naam || ''
  const idsVoor = id => ({ naam: `on-${id}`, kort: `ok-${id}`, domein: `od-${id}`, status: `os-${id}`, begin: `ob-${id}`, eind: `oe-${id}`, eigenaar: `ow-${id}`, email: `om-email-${id}`, rollen: `rol-${id}`, themas: `th-${id}`, mijlpalen: `mp-${id}` })
  const NIEUW = { naam: 'onderdeel-naam', kort: 'onderdeel-kort', domein: 'onderdeel-domein', status: 'onderdeel-status', begin: 'onderdeel-begin', eind: 'onderdeel-eind', eigenaar: 'onderdeel-eigenaar', email: 'onderdeel-email', rollen: 'rol-nieuw', themas: 'th-nieuw', mijlpalen: 'mp-nieuw' }
  // Uitleg achter de knop "?" (CK-192): alleen waar het blok er is (de lijst geladen)
  const uitlegVoor = () => {
    if (cfg.mijlpalen) return mijlpaalOud ? UITLEG_MIJLPALEN : ''
    if (!cfg.email) return ''
    const adres = esc(clubadresHint(maildomein))
    return uitlegTekst(`Korte naam (optioneel): voor plekken met weinig ruimte, zoals het organogram, het Seizoensplan en de telefoon (maximaal ${MAX_KORTE_NAAM} tekens). Laat je hem leeg, dan staat daar de volledige naam.`,
      'Bestuursfunctie: de functie in het bestuur waar de commissie onder valt.',
      `E-mailadressen: ${adres.charAt(0).toLowerCase()}${adres.slice(1)}`,
      ...(cfg.rollen && rolOud && commissierollen.length ? ['Laat het eigen e-mailadres van een rol leeg als mail voor die rol naar het algemene adres van de commissie mag.'] : []))
  }
  const blokHTML = ids => (cfg.rollen ? rolBlokHTML(ids.rollen) : cfg.themas ? themaBlokHTML(ids.themas) : cfg.mijlpalen ? mijlpaalBlokHTML(ids.mijlpalen) : '')

  function veldenHTML(ids, w, rolBlok = '') {
    const email = cfg.email ? `
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.email)}">Algemeen e-mailadres</label>
                <input class="form-input" id="${esc(ids.email)}" ${EMAIL_VELD_ATTR} value="${esc(w.email ?? '')}" placeholder="Bijv. kascommissie@voorbeeld.nl" aria-describedby="${esc(ids.email)}-fout">
                <span class="form-fout" id="${esc(ids.email)}-fout"></span>
              </div>` : ''
    const status = cfg.status ? `
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.status)}">Status</label>
                <select class="form-input" id="${esc(ids.status)}">${STATUSSEN.map(([k, label]) => `<option value="${k}"${k === w.status ? ' selected' : ''}>${label}</option>`).join('')}</select>
              </div>
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.begin)}">Begindatum (optioneel)</label>
                <input class="form-input" id="${esc(ids.begin)}" type="date" value="${esc(w.begindatum)}" aria-describedby="${esc(ids.begin)}-fout" data-eind="${esc(ids.eind)}">
                <span class="form-fout" id="${esc(ids.begin)}-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.eind)}">Einddatum (optioneel)</label>
                <input class="form-input" id="${esc(ids.eind)}" type="date" value="${esc(w.einddatum)}"${w.begindatum ? ` min="${esc(w.begindatum)}"` : ''} aria-describedby="${esc(ids.eind)}-fout">
                <span class="form-fout" id="${esc(ids.eind)}-fout"></span>
              </div>` : ''
    const eigenaar = functies?.some(f => f.id === w.bestuursfunctieId) ? w.bestuursfunctieId : ''
    const kort = cfg.korteNaam ? `
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.kort)}">Korte naam (optioneel)</label>
                <input class="form-input" id="${esc(ids.kort)}" type="text" value="${esc(w.korteNaam ?? '')}" placeholder="Bijv. Kasco" ${NAAM_VELD_ATTR} aria-describedby="${esc(ids.kort)}-fout">
                <span class="form-fout" id="${esc(ids.kort)}-fout"></span>
              </div>` : ''
    return `
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.naam)}">${cfg.korteNaam ? 'Volledige naam' : 'Naam'}</label>
                <input class="form-input" id="${esc(ids.naam)}" type="text" value="${esc(w.naam)}" placeholder="${esc(cfg.voorbeeld)}" ${NAAM_VELD_ATTR} aria-describedby="${esc(ids.naam)}-fout">
                <span class="form-fout" id="${esc(ids.naam)}-fout"></span>
              </div>${kort}${cfg.domein ? `
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.domein)}">Domein</label>
                <select class="form-input" id="${esc(ids.domein)}" aria-describedby="${esc(ids.domein)}-fout">${domeinOptiesHTML(domeinen, w.domeinId)}</select>
                <span class="form-fout" id="${esc(ids.domein)}-fout"></span>
              </div>` : ''}${status}
              <div class="form-groep">
                <label class="form-label" for="${esc(ids.eigenaar)}">${functieLabel}${cfg.functieVerplicht ? '' : ' (optioneel)'}</label>
                ${bestuursfunctieKeuzeHTML(ids.eigenaar, eigenaar, functies || [], cfg.functieVerplicht ? undefined : 'Geen eerste aanspreekpunt')}${cfg.functieVerplicht ? `
                <span class="form-fout" id="${esc(ids.eigenaar)}-fout"></span>` : ''}
              </div>${email}${rolBlok}`
  }

  // ── Blok Rollen in het formulier van een commissie (CK-182), in de vorm van het blok Uitvoeringen ──
  const rolNaam = id => commissierollen?.find(x => x.id === id)?.naam || ''
  const ROL_ACTIES = { omhoog: 'Omhoog', omlaag: 'Omlaag', weg: 'Verwijderen' }
  const rolKnopLabel = (actie, nr, naam) => `${ROL_ACTIES[actie]}: rol ${nr}${naam ? ` (${naam})` : ''}`

  function rolRegelHTML(p, { sleutel, id = '', commissierolId = '', email = '' }, nr, n) {
    const r = esc(`${p}-${sleutel}`)
    const naam = rolNaam(commissierolId)
    const opties = commissierollen.map(x => `<option value="${esc(x.id)}"${x.id === commissierolId ? ' selected' : ''}>${esc(x.naam)}</option>`).join('')
    const pijl = (actie, uit) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-rol-actie="${actie}" aria-label="${esc(rolKnopLabel(actie, nr, naam))}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${actie}`)}</button>`
    return `
                <li class="uv-regel" data-sleutel="${esc(sleutel)}" data-koppeling="${esc(id)}"${commissierolId && !naam ? ' data-rol-weg' : ''}>
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld rol-keuze">
                    <label class="uv-label" for="${r}-rol">Rol<span class="sr-only"> ${nr}</span></label>
                    <select class="form-input" id="${r}-rol" aria-describedby="${r}-rol-fout"><option value=""${naam ? '' : ' selected'}>Kies een rol</option>${opties}</select>
                    <span class="form-fout" id="${r}-rol-fout"></span>
                  </div>
                  <div class="uv-veld rol-mail">
                    <label class="uv-label" for="${r}-mail">Eigen e-mailadres (optioneel)<span class="sr-only"> rol ${nr}</span></label>
                    <input class="form-input" id="${r}-mail" ${EMAIL_VELD_ATTR} value="${esc(email)}" aria-describedby="${r}-mail-fout">
                    <span class="form-fout" id="${r}-mail-fout"></span>
                  </div>
                  <div class="rol-acties">
                    ${pijl('omhoog', nr === 1)}${pijl('omlaag', nr === n)}
                    <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-rol-actie="weg" aria-label="${esc(rolKnopLabel('weg', nr, naam))}">${menuIcoon('prullenbak')}</button>
                  </div>
                </li>`
  }

  // Tekent het blok bij rolOud; zonder koppelingen of zonder de lijst met commissierollen alleen een uitleg
  function rolBlokHTML(p) {
    // Een lijn erboven scheidt de velden van de commissie van haar rollen (zoals bij de vermogens van een domein, CK-185)
    const lijn = `
              <hr class="blok-scheiding">`
    if (!rolOud) {
      return `${lijn}
              <fieldset class="uv-blok rol-blok" id="${esc(p)}">
                <legend class="form-label">Rollen</legend>
                <p class="vermogens-hint">De rollen konden niet worden geladen. Herlaad de pagina om ze te wijzigen.</p>
              </fieldset>`
    }
    const n = rolOud.length
    const geenLijst = commissierollen.length ? '' : `
                <p class="vermogens-hint">Er zijn nog geen rollen. Maak ze eerst aan in Instellingen → Keuzelijsten.</p>`
    const tabel = !n && geenLijst ? '' : `
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span>Rol</span><span>Eigen e-mailadres (optioneel)</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${rolOud.map((k, i) => rolRegelHTML(p, { ...k, sleutel: k.id }, i + 1, n)).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg" id="${esc(p)}-leeg"${n ? ' hidden' : ''}>Geen rollen.</p>${geenLijst ? '' : `
                  ${toevoegRegelHTML('', 'Rol toevoegen', ' data-rol-actie="toevoegen"')}`}
                </div>`
    return `${lijn}
              <fieldset class="uv-blok rol-blok" id="${esc(p)}" data-rol-blok>
                <legend class="form-label">Rollen <span class="uv-aantal">(${n})</span></legend>${tabel}${geenLijst}
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  // De regels van boven naar beneden, met hun huidige waarden
  function leesRolRegels(p) {
    return [...(el(`${p}-regels`)?.children || [])].map(li => {
      const { sleutel } = li.dataset
      const rolId = `${p}-${sleutel}-rol`
      const mailId = `${p}-${sleutel}-mail`
      return {
        li, sleutel, rolId, mailId, id: li.dataset.koppeling, rolWeg: 'rolWeg' in li.dataset,
        commissierolId: el(rolId)?.value || '', email: normaliseerEmail(el(mailId)?.value),
      }
    })
  }

  // Nummers, labels, knoppen, (n), de lege tekst en de zin over weghalen bijwerken
  function werkRolBlokBij(p) {
    const blok = el(p)
    const regels = leesRolRegels(p)
    const n = regels.length
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelector('.rol-keuze .uv-label .sr-only').textContent = ` ${nr}`
      r.li.querySelector('.rol-mail .uv-label .sr-only').textContent = ` rol ${nr}`
      r.li.querySelectorAll('[data-rol-actie]').forEach(k => k.setAttribute('aria-label', rolKnopLabel(k.dataset.rolActie, nr, rolNaam(r.commissierolId))))
      r.li.querySelector('[data-rol-actie="omhoog"]').disabled = i === 0
      r.li.querySelector('[data-rol-actie="omlaag"]').disabled = i === n - 1
    })
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    blok.querySelector('.uv-kop').hidden = !n
    el(`${p}-leeg`).hidden = n > 0
    const w = rolOud.filter(k => !regels.some(r => r.id === k.id)).length
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 rol' : `worden ${w} rollen`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  // "Deze rol staat al op regel 2." klopt niet meer als de nummers veranderen
  function wisDubbeleRolFouten(regels) {
    for (const r of regels) {
      if (el(`${r.rolId}-fout`)?.textContent.startsWith(ROL_DUBBEL)) wisVeldFout(r.rolId, `${r.rolId}-fout`)
    }
  }

  // De knoppen in het blok (data-rol-actie): toevoegen, ordenen en weghalen. Er wordt nog niets opgeslagen.
  function rolBlokKlik(e) {
    const knop = e.target.closest?.('[data-rol-actie]')
    const blok = knop?.closest('[data-rol-blok]')
    if (!blok || knop.disabled) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const status = el(`${p}-status`)
    const actie = knop.dataset.rolActie

    if (actie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      const sleutel = `n${++rolTeller}`
      const nr = ol.children.length + 1
      ol.insertAdjacentHTML('beforeend', rolRegelHTML(p, { sleutel }, nr, nr))
      werkRolBlokBij(p)
      // Na de eigen keuzelijst (MutationObserver, een microtaak): die stuurt focus() door naar zijn knop
      queueMicrotask(() => el(`${p}-${sleutel}-rol`)?.focus())
      zetStatus(status, `Rol ${nr} toegevoegd.`)
      return
    }

    const li = knop.closest('.uv-regel')
    const voor = leesRolRegels(p)
    const i = voor.findIndex(r => r.li === li)
    if (i < 0) return

    if (actie === 'weg') {
      const opgeslagen = rolOud.find(k => k.id === voor[i].id)
      li.remove()
      const rest = werkRolBlokBij(p)
      wisDubbeleRolFouten(rest)
      const email = p === NIEUW.rollen ? NIEUW.email : idsVoor(p.slice('rol-'.length)).email
      ;(rest[i] ? el(rest[i].rolId) : blok.querySelector('[data-rol-actie="toevoegen"]') || el(email))?.focus()
      const naam = opgeslagen ? rolNaam(opgeslagen.commissierolId) : ''
      const bijOpslaan = opgeslagen ? ' Die wordt verwijderd bij Opslaan.' : ''
      const nog = rest.length ? `Nog ${rollenTekst(rest.length)}.` : 'Geen rollen meer.'
      zetStatus(status, `Rol ${i + 1}${naam ? ` (${naam})` : ''} weggehaald.${bijOpslaan} ${nog}`)
      return
    }

    // Verplaats de buurregel, niet de regel zelf: dan verliest de knop de focus niet door het verplaatsen
    const j = actie === 'omhoog' ? i - 1 : i + 1
    if (!voor[j]) return
    if (actie === 'omhoog') li.after(voor[j].li)
    else li.before(voor[j].li)
    wisDubbeleRolFouten(werkRolBlokBij(p))
    ;(knop.disabled ? li.querySelector('.btn-volgorde:not(:disabled)') : knop)?.focus()
    zetStatus(status, `${rolNaam(voor[i].commissierolId) || 'De regel zonder rol'} staat nu op plaats ${j + 1} van ${voor.length}.`)
  }

  // Een andere rol gekozen: de namen van de knoppen volgen
  function rolWijzig(e) {
    const p = e.target.closest?.('.rol-keuze')?.closest('[data-rol-blok]')?.id
    if (p) werkRolBlokBij(p)
  }

  async function bevestigRollenWeg(naam, lijst) {
    if (!lijst.length) return true
    const namen = lijst.map(k => rolNaam(k.commissierolId) || 'zonder naam')
    return await bevestig(namen.length === 1
      ? `Rol ${namen[0]} van commissie ${naam} verwijderen? Dit kan niet ongedaan worden gemaakt.`
      : `${namen.length} rollen van commissie ${naam} verwijderen (${namen.join(', ')})? Dit kan niet ongedaan worden gemaakt.`)
  }

  const ROL_FOUT_REGEL = {
    'commissierol-intussen-weg': ROL_WEG,
    'rolkoppeling-intussen-weg': 'Deze rol is intussen door iemand anders bij deze commissie weggehaald. Klik op Opslaan om hem opnieuw toe te voegen, of haal deze regel weg.',
    'dubbele-rol-vers': 'Deze commissie heeft deze rol intussen al. Kies een andere rol, of haal deze regel weg.',
  }

  // Een ander wijzigde intussen iets: de fout bij de regels zetten en het blok laten kloppen voor de volgende keer Opslaan
  function toonRolConflict(p, { code, sleutels = [], rolIds = [] }) {
    const tekst = ROL_FOUT_REGEL[code]
    if (!tekst) return
    const regels = leesRolRegels(p)
    const geraakt = regels.filter(r => sleutels.includes(r.sleutel))
    if (code === 'commissierol-intussen-weg') {
      commissierollen = commissierollen.filter(x => !rolIds.includes(x.id))
      for (const r of geraakt) { el(r.rolId).value = ''; r.li.dataset.rolWeg = '' }
      for (const r of regels) [...el(r.rolId).options].filter(o => rolIds.includes(o.value)).forEach(o => o.remove())
    }
    if (code === 'rolkoppeling-intussen-weg') {
      for (const r of geraakt) r.li.dataset.koppeling = ''
      rolOud = rolOud.filter(k => !geraakt.some(r => r.id === k.id))
    }
    werkRolBlokBij(p)
    geraakt.forEach((r, i) => zetVeldFout(r.rolId, `${r.rolId}-fout`, tekst, i === 0))
  }

  // ── Blok Thema's in het formulier van een samenwerking (CK-190), in de vorm van het blok Rollen ──
  const themaRolNaam = id => functies?.find(x => x.id === id)?.naam || ''
  const themaKnopLabel = (actie, nr, naam) => `${ROL_ACTIES[actie]}: thema ${nr}${naam ? ` (${naam})` : ''}`

  function themaRegelHTML(p, { sleutel, id = '', naam = '', rolId = '' }, nr, n) {
    const r = esc(`${p}-${sleutel}`)
    const opties = functies.map(x => `<option value="${esc(x.id)}"${x.id === rolId ? ' selected' : ''}>${esc(x.naam)}</option>`).join('')
    const pijl = (actie, uit) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-thema-actie="${actie}" aria-label="${esc(themaKnopLabel(actie, nr, naam))}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${actie}`)}</button>`
    return `
                <li class="uv-regel" data-sleutel="${esc(sleutel)}" data-thema="${esc(id)}">
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld thema-naam">
                    <label class="uv-label" for="${r}-naam">Thema<span class="sr-only"> ${nr}</span></label>
                    <input class="form-input" id="${r}-naam" type="text" value="${esc(naam)}" placeholder="Bijv. Jeugdopleiding" ${NAAM_VELD_ATTR} aria-describedby="${r}-naam-fout">
                    <span class="form-fout" id="${r}-naam-fout"></span>
                  </div>
                  <div class="uv-veld thema-rol">
                    <label class="uv-label" for="${r}-rol">Eerste aanspreekpunt (optioneel)<span class="sr-only"> thema ${nr}</span></label>
                    <select class="form-input" id="${r}-rol" aria-describedby="${r}-rol-fout"><option value=""${themaRolNaam(rolId) ? '' : ' selected'}>Geen eerste aanspreekpunt</option>${opties}</select>
                    <span class="form-fout" id="${r}-rol-fout"></span>
                  </div>
                  <div class="rol-acties">
                    ${pijl('omhoog', nr === 1)}${pijl('omlaag', nr === n)}
                    <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-thema-actie="weg" aria-label="${esc(themaKnopLabel('weg', nr, naam))}">${menuIcoon('prullenbak')}</button>
                  </div>
                </li>`
  }

  // Tekent het blok bij themaOud; zonder thema's of zonder de lijst met rollen alleen een uitleg
  function themaBlokHTML(p) {
    const lijn = `
              <hr class="blok-scheiding">`
    if (!themaOud) {
      return `${lijn}
              <fieldset class="uv-blok rol-blok thema-blok" id="${esc(p)}">
                <legend class="form-label">Thema's</legend>
                <p class="vermogens-hint">De thema's konden niet worden geladen. Herlaad de pagina om ze te wijzigen.</p>
              </fieldset>`
    }
    const n = themaOud.length
    return `${lijn}
              <fieldset class="uv-blok rol-blok thema-blok" id="${esc(p)}" data-thema-blok>
                <legend class="form-label">Thema's <span class="uv-aantal">(${n})</span></legend>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span>Thema</span><span>Eerste aanspreekpunt (optioneel)</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${themaOud.map((t, i) => themaRegelHTML(p, { ...t, sleutel: t.id }, i + 1, n)).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg" id="${esc(p)}-leeg"${n ? ' hidden' : ''}>Geen thema's.</p>
                  ${toevoegRegelHTML('', 'Thema toevoegen', ' data-thema-actie="toevoegen"')}
                </div>
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  function leesThemaRegels(p) {
    return [...(el(`${p}-regels`)?.children || [])].map(li => {
      const { sleutel } = li.dataset
      const naamId = `${p}-${sleutel}-naam`
      const rolId = `${p}-${sleutel}-rol`
      return { li, sleutel, naamId, rolVeldId: rolId, id: li.dataset.thema, naam: normaliseerNaam(el(naamId)?.value), rolId: el(rolId)?.value || '' }
    })
  }

  function werkThemaBlokBij(p) {
    const blok = el(p)
    const regels = leesThemaRegels(p)
    const n = regels.length
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelector('.thema-naam .uv-label .sr-only').textContent = ` ${nr}`
      r.li.querySelector('.thema-rol .uv-label .sr-only').textContent = ` thema ${nr}`
      r.li.querySelectorAll('[data-thema-actie]').forEach(k => k.setAttribute('aria-label', themaKnopLabel(k.dataset.themaActie, nr, r.naam)))
      r.li.querySelector('[data-thema-actie="omhoog"]').disabled = i === 0
      r.li.querySelector('[data-thema-actie="omlaag"]').disabled = i === n - 1
    })
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    blok.querySelector('.uv-kop').hidden = !n
    el(`${p}-leeg`).hidden = n > 0
    const w = themaOud.filter(t => !regels.some(r => r.id === t.id)).length
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 thema' : `worden ${w} thema's`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  function wisDubbeleThemaFouten(regels) {
    for (const r of regels) {
      if (el(`${r.naamId}-fout`)?.textContent.startsWith(THEMA_DUBBEL)) wisVeldFout(r.naamId, `${r.naamId}-fout`)
    }
  }

  // De knoppen in het blok (data-thema-actie): toevoegen, ordenen en weghalen. Er wordt nog niets opgeslagen.
  function themaBlokKlik(e) {
    const knop = e.target.closest?.('[data-thema-actie]')
    const blok = knop?.closest('[data-thema-blok]')
    if (!blok || knop.disabled) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const status = el(`${p}-status`)
    const actie = knop.dataset.themaActie

    if (actie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      const sleutel = `n${++themaTeller}`
      const nr = ol.children.length + 1
      ol.insertAdjacentHTML('beforeend', themaRegelHTML(p, { sleutel }, nr, nr))
      werkThemaBlokBij(p)
      queueMicrotask(() => el(`${p}-${sleutel}-naam`)?.focus())
      zetStatus(status, `Thema ${nr} toegevoegd.`)
      return
    }

    const li = knop.closest('.uv-regel')
    const voor = leesThemaRegels(p)
    const i = voor.findIndex(r => r.li === li)
    if (i < 0) return

    if (actie === 'weg') {
      const opgeslagen = themaOud.find(t => t.id === voor[i].id)
      li.remove()
      const rest = werkThemaBlokBij(p)
      wisDubbeleThemaFouten(rest)
      ;(rest[i] ? el(rest[i].naamId) : blok.querySelector('[data-thema-actie="toevoegen"]'))?.focus()
      const naam = opgeslagen?.naam || voor[i].naam
      const bijOpslaan = opgeslagen ? ' Dat wordt verwijderd bij Opslaan.' : ''
      const nog = rest.length ? `Nog ${themasTekst(rest.length)}.` : "Geen thema's meer."
      zetStatus(status, `Thema ${i + 1}${naam ? ` (${naam})` : ''} weggehaald.${bijOpslaan} ${nog}`)
      return
    }

    const j = actie === 'omhoog' ? i - 1 : i + 1
    if (!voor[j]) return
    if (actie === 'omhoog') li.after(voor[j].li)
    else li.before(voor[j].li)
    wisDubbeleThemaFouten(werkThemaBlokBij(p))
    ;(knop.disabled ? li.querySelector('.btn-volgorde:not(:disabled)') : knop)?.focus()
    zetStatus(status, `${voor[i].naam || 'Het thema zonder naam'} staat nu op plaats ${j + 1} van ${voor.length}.`)
  }

  // Een andere naam getypt: de namen van de knoppen volgen
  function themaWijzig(e) {
    const p = e.target.closest?.('.thema-naam')?.closest('[data-thema-blok]')?.id
    if (p) werkThemaBlokBij(p)
  }

  async function bevestigThemasWeg(naam, lijst) {
    if (!lijst.length) return true
    const namen = lijst.map(t => t.naam || 'zonder naam')
    return await bevestig(namen.length === 1
      ? `Thema ${namen[0]} van samenwerking ${naam} verwijderen? Dit kan niet ongedaan worden gemaakt.`
      : `${namen.length} thema's van samenwerking ${naam} verwijderen (${namen.join(', ')})? Dit kan niet ongedaan worden gemaakt.`)
  }

  const THEMA_FOUT_REGEL = {
    'thema-rol-intussen-weg': THEMA_ROL_WEG,
    'thema-intussen-weg': 'Dit thema is intussen door iemand anders weggehaald. Klik op Opslaan om het opnieuw toe te voegen, of haal deze regel weg.',
    'dubbel-thema-vers': 'Deze samenwerking heeft intussen al een thema met deze naam. Kies een andere naam, of haal deze regel weg.',
  }

  function toonThemaConflict(p, { code, sleutels = [], rolIds = [] }) {
    const tekst = THEMA_FOUT_REGEL[code]
    if (!tekst) return
    const regels = leesThemaRegels(p)
    const geraakt = regels.filter(r => sleutels.includes(r.sleutel))
    if (code === 'thema-rol-intussen-weg') {
      functies = functies.filter(x => !rolIds.includes(x.id))
      for (const r of geraakt) el(r.rolVeldId).value = ''
      for (const r of regels) [...el(r.rolVeldId).options].filter(o => rolIds.includes(o.value)).forEach(o => o.remove())
    }
    if (code === 'thema-intussen-weg') {
      for (const r of geraakt) r.li.dataset.thema = ''
      themaOud = themaOud.filter(t => !geraakt.some(r => r.id === t.id))
    }
    werkThemaBlokBij(p)
    const veld = r => (code === 'thema-rol-intussen-weg' ? r.rolVeldId : r.naamId)
    geraakt.forEach((r, i) => zetVeldFout(veld(r), `${veld(r)}-fout`, tekst, i === 0))
  }

  // ── Blok Mijlpalen in het formulier van een project (CK-191), in de vorm van het blok Thema's ──
  // Geen ↑/↓: de mijlpalen staan op datum. Een nieuwe of gewijzigde regel komt na Opslaan op zijn plek;
  // tijdens het typen verschuiven de regels niet (dan zou de focus verspringen).
  const mijlpaalWegLabel = (nr, datum) => `Verwijderen: mijlpaal ${nr}${datum ? ` (${datumTekst(datum)})` : ''}`

  function mijlpaalRegelHTML(p, { sleutel, id = '', soort = 'tussenresultaat', datum = '', beschrijving = '' }, nr) {
    const r = esc(`${p}-${sleutel}`)
    const opties = MIJLPAAL_SOORTEN.map(([k, label]) => `<option value="${k}"${k === soort ? ' selected' : ''}>${label}</option>`).join('')
    return `
                <li class="uv-regel" data-sleutel="${esc(sleutel)}" data-mijlpaal="${esc(id)}">
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld mp-datum">
                    <label class="uv-label" for="${r}-datum">Datum<span class="sr-only"> mijlpaal ${nr}</span></label>
                    <input class="form-input" id="${r}-datum" type="date" value="${esc(datum)}" aria-describedby="${r}-datum-fout">
                    <span class="form-fout" id="${r}-datum-fout"></span>
                  </div>
                  <div class="uv-veld mp-soort">
                    <label class="uv-label" for="${r}-soort">Soort<span class="sr-only"> mijlpaal ${nr}</span></label>
                    <select class="form-input" id="${r}-soort" aria-describedby="${r}-soort-fout">${opties}</select>
                    <span class="form-fout" id="${r}-soort-fout"></span>
                  </div>
                  <div class="uv-veld mp-beschrijving">
                    <label class="uv-label" for="${r}-beschr">Beschrijving<span class="sr-only"> mijlpaal ${nr}</span></label>
                    <input class="form-input" id="${r}-beschr" type="text" value="${esc(beschrijving)}" maxlength="${MAX_BESCHRIJVING}" autocomplete="off" placeholder="Bijv. Offertes binnen" aria-describedby="${r}-beschr-fout">
                    <span class="form-fout" id="${r}-beschr-fout"></span>
                  </div>
                  <div class="rol-acties">
                    <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-mijlpaal-actie="weg" aria-label="${esc(mijlpaalWegLabel(nr, datum))}">${menuIcoon('prullenbak')}</button>
                  </div>
                </li>`
  }

  // Tekent het blok bij mijlpaalOud (al op datum); niet geladen: alleen een uitleg
  function mijlpaalBlokHTML(p) {
    const lijn = `
              <hr class="blok-scheiding">`
    if (!mijlpaalOud) {
      return `${lijn}
              <fieldset class="uv-blok rol-blok mijlpaal-blok" id="${esc(p)}">
                <legend class="form-label">Mijlpalen</legend>
                <p class="vermogens-hint">De mijlpalen konden niet worden geladen. Herlaad de pagina om ze te wijzigen.</p>
              </fieldset>`
    }
    const n = mijlpaalOud.length
    return `${lijn}
              <fieldset class="uv-blok rol-blok mijlpaal-blok" id="${esc(p)}" data-mijlpaal-blok>
                <legend class="form-label">Mijlpalen <span class="uv-aantal">(${n})</span></legend>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span>Datum</span><span>Soort</span><span>Beschrijving</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${mijlpaalOud.map((m, i) => mijlpaalRegelHTML(p, { ...m, sleutel: m.id }, i + 1)).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg" id="${esc(p)}-leeg"${n ? ' hidden' : ''}>Geen mijlpalen.</p>
                  ${toevoegRegelHTML('', 'Mijlpaal toevoegen', ' data-mijlpaal-actie="toevoegen"')}
                </div>
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  function leesMijlpaalRegels(p) {
    return [...(el(`${p}-regels`)?.children || [])].map(li => {
      const { sleutel } = li.dataset
      const datumId = `${p}-${sleutel}-datum`
      const soortId = `${p}-${sleutel}-soort`
      const beschrId = `${p}-${sleutel}-beschr`
      const datumEl = el(datumId)
      return {
        li, sleutel, datumId, soortId, beschrId, id: li.dataset.mijlpaal,
        datum: datumEl?.value || '', datumHalf: !!datumEl?.validity?.badInput,
        soort: el(soortId)?.value || '', beschrijving: normaliseerBeschrijving(el(beschrId)?.value),
      }
    })
  }

  function werkMijlpaalBlokBij(p) {
    const blok = el(p)
    const regels = leesMijlpaalRegels(p)
    const n = regels.length
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelectorAll('.uv-label .sr-only').forEach(s => { s.textContent = ` mijlpaal ${nr}` })
      werkDatumLabelBij(el(r.datumId))
      r.li.querySelector('[data-mijlpaal-actie="weg"]').setAttribute('aria-label', mijlpaalWegLabel(nr, r.datumHalf ? '' : r.datum))
    })
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    blok.querySelector('.uv-kop').hidden = !n
    el(`${p}-leeg`).hidden = n > 0
    const w = mijlpaalOud.filter(m => !regels.some(r => r.id === m.id)).length
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 mijlpaal' : `worden ${w} mijlpalen`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  // De melding "maar één Eindresultaat" verdwijnt zodra het formulier opnieuw wordt gecontroleerd of een regel weggaat
  function wisEindresultaatFouten(regels) {
    for (const r of regels) {
      if (el(`${r.soortId}-fout`)?.textContent.startsWith(EINDRESULTAAT_DUBBEL)) wisVeldFout(r.soortId, `${r.soortId}-fout`)
    }
  }

  // De knoppen in het blok (data-mijlpaal-actie): toevoegen en weghalen. Er wordt nog niets opgeslagen.
  function mijlpaalBlokKlik(e) {
    const knop = e.target.closest?.('[data-mijlpaal-actie]')
    const blok = knop?.closest('[data-mijlpaal-blok]')
    if (!blok || knop.disabled) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const status = el(`${p}-status`)

    if (knop.dataset.mijlpaalActie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      const sleutel = `n${++mijlpaalTeller}`
      const nr = ol.children.length + 1
      ol.insertAdjacentHTML('beforeend', mijlpaalRegelHTML(p, { sleutel }, nr))
      werkMijlpaalBlokBij(p)
      queueMicrotask(() => el(`${p}-${sleutel}-datum`)?.focus())
      zetStatus(status, `Mijlpaal ${nr} toegevoegd.`)
      return
    }

    const li = knop.closest('.uv-regel')
    const voor = leesMijlpaalRegels(p)
    const i = voor.findIndex(r => r.li === li)
    if (i < 0) return
    const opgeslagen = mijlpaalOud.find(m => m.id === voor[i].id)
    li.remove()
    const rest = werkMijlpaalBlokBij(p)
    wisEindresultaatFouten(rest)
    ;(rest[i] ? el(rest[i].datumId) : blok.querySelector('[data-mijlpaal-actie="toevoegen"]'))?.focus()
    const datum = opgeslagen?.datum || (voor[i].datumHalf ? '' : voor[i].datum)
    const bijOpslaan = opgeslagen ? ' Die wordt verwijderd bij Opslaan.' : ''
    const nog = rest.length ? `Nog ${mijlpalenTekst(rest.length)}.` : 'Geen mijlpalen meer.'
    zetStatus(status, `Mijlpaal ${i + 1}${datum ? ` (${datumTekst(datum)})` : ''} weggehaald.${bijOpslaan} ${nog}`)
  }

  // Een andere datum gekozen: de naam van de knop Verwijderen volgt. Een andere soort: de melding over het Eindresultaat vervalt.
  function mijlpaalWijzig(e) {
    const blok = e.target.closest?.('[data-mijlpaal-blok]')
    if (!blok) return
    if (e.target.closest('.mp-datum')) werkMijlpaalBlokBij(blok.id)
    else if (e.target.closest('.mp-soort')) wisEindresultaatFouten(leesMijlpaalRegels(blok.id))
  }

  async function bevestigMijlpalenWeg(naam, lijst) {
    if (!lijst.length) return true
    const delen = lijst.map(m => `${datumTekst(m.datum) || 'zonder datum'}, ${mijlpaalSoortLabel(m.soort) || 'onbekend'}`)
    return await bevestig(delen.length === 1
      ? `Mijlpaal ${delen[0]} van project ${naam} verwijderen? Dit kan niet ongedaan worden gemaakt.`
      : `${delen.length} mijlpalen van project ${naam} verwijderen (${delen.join('; ')})? Dit kan niet ongedaan worden gemaakt.`)
  }

  const MIJLPAAL_FOUT_REGEL = {
    'mijlpaal-intussen-weg': 'Deze mijlpaal is intussen door iemand anders weggehaald. Klik op Opslaan om hem opnieuw toe te voegen, of haal deze regel weg.',
    'eindresultaat-vers': 'Dit project heeft intussen al een Eindresultaat. Kies Tussenresultaat, of haal deze regel weg. Herlaad de pagina om het andere Eindresultaat te zien.',
  }

  function toonMijlpaalConflict(p, { code, sleutels = [] }) {
    const tekst = MIJLPAAL_FOUT_REGEL[code]
    if (!tekst) return
    const regels = leesMijlpaalRegels(p)
    const geraakt = regels.filter(r => sleutels.includes(r.sleutel))
    if (code === 'mijlpaal-intussen-weg') {
      for (const r of geraakt) r.li.dataset.mijlpaal = ''
      mijlpaalOud = mijlpaalOud.filter(m => !geraakt.some(r => r.id === m.id))
    }
    werkMijlpaalBlokBij(p)
    const veld = r => (code === 'eindresultaat-vers' ? r.soortId : r.datumId)
    geraakt.forEach((r, i) => zetVeldFout(veld(r), `${veld(r)}-fout`, tekst, i === 0))
  }

  // Invoer lezen en controleren, bij een commissie met de regels van het blok Rollen erachter, bij een samenwerking
  // met de regels van het blok Thema's; geeft de velden of null (fouten staan dan bij de velden, focus op de eerste)
  function leesVelden(ids, bestaand = null, rolRegels = [], themaRegels = [], mijlpaalRegels = []) {
    const naam = normaliseerNaam(el(ids.naam)?.value)
    const gekozen = el(ids.eigenaar)?.value || ''
    const behoud = bestaand && !gekozen && !functies?.some(f => f.id === bestaand.bestuursfunctieId)
    const velden = { naam, bestuursfunctieId: behoud ? (bestaand.bestuursfunctieId || '') : gekozen }
    const regels = [[ids.naam, `${ids.naam}-fout`, onderdeelnaamFout(naam)]]
    if (cfg.korteNaam) {
      velden.korteNaam = normaliseerNaam(el(ids.kort)?.value)
      regels.push([ids.kort, `${ids.kort}-fout`, korteNaamFout(velden.korteNaam)])
    }
    if (cfg.domein) {
      velden.domeinId = el(ids.domein)?.value || ''
      regels.push([ids.domein, `${ids.domein}-fout`, domeinFout(velden.domeinId, new Set(domeinen.map(d => d.id)))])
    }
    if (cfg.functieVerplicht) {
      // Een functie die niet meer bestaat, telt niet als ingevuld; zijn de functies niet geladen, dan blijft de keuze staan
      const ok = functies ? functies.some(f => f.id === velden.bestuursfunctieId) : velden.bestuursfunctieId
      regels.push([ids.eigenaar, `${ids.eigenaar}-fout`, ok ? '' : functies?.some(f => f.bestuursfunctie === true) ? KIES_FUNCTIE
        : functies ? 'Er zijn nog geen bestuursfuncties. Zet eerst bij Instellingen → Keuzelijsten het vinkje Bestuursfunctie aan bij een rol.' : 'De bestuursfuncties konden niet worden geladen. Herlaad de pagina om er een te kiezen.'])
    }
    if (cfg.status) {
      const beginEl = el(ids.begin)
      const eindEl = el(ids.eind)
      Object.assign(velden, { status: el(ids.status)?.value || 'in-voorbereiding', begindatum: beginEl?.value || '', einddatum: eindEl?.value || '' })
      const half = 'Vul een hele datum in, of maak het veld leeg.'
      const d = datumFout(velden.begindatum, velden.einddatum)
      regels.push([ids.begin, `${ids.begin}-fout`, beginEl?.validity?.badInput ? half : d.begin || ''])
      regels.push([ids.eind, `${ids.eind}-fout`, eindEl?.validity?.badInput ? half : d.eind || ''])
    }
    if (cfg.email) {
      velden.email = normaliseerEmail(el(ids.email)?.value)
      // Een adres dat al zo was opgeslagen, blijft toegestaan (CK-184)
      regels.push([ids.email, `${ids.email}-fout`, !velden.email ? 'Vul een e-mailadres in.' : emailFout(velden.email, velden.email === (bestaand?.email ?? '') ? '' : maildomein)])
    }
    if (rolRegels.length) {
      const oud = new Map((rolOud || []).map(k => [k.id, k.email ?? '']))
      const fouten = rolRegelFouten(rolRegels.map(r => ({ ...r, oudEmail: r.id ? oud.get(r.id) : undefined })), commissierollen, maildomein)
      rolRegels.forEach((r, i) => regels.push([r.rolId, `${r.rolId}-fout`, fouten[i].rol || ''], [r.mailId, `${r.mailId}-fout`, fouten[i].mail || '']))
    }
    if (themaRegels.length) {
      const fouten = themaRegelFouten(themaRegels, functies || [])
      themaRegels.forEach((r, i) => regels.push([r.naamId, `${r.naamId}-fout`, fouten[i].naam || ''], [r.rolVeldId, `${r.rolVeldId}-fout`, fouten[i].rol || '']))
    }
    if (mijlpaalRegels.length) {
      const fouten = mijlpaalRegelFouten(mijlpaalRegels)
      mijlpaalRegels.forEach((r, i) => regels.push(
        [r.datumId, `${r.datumId}-fout`, fouten[i].datum || ''], [r.soortId, `${r.soortId}-fout`, fouten[i].soort || ''],
        [r.beschrId, `${r.beschrId}-fout`, fouten[i].beschrijving || ''],
      ))
    }
    return valideerVelden(regels) ? velden : null
  }

  function rollenCelHTML(x) {
    if (!perCommissie) return `<span class="cel-label" aria-hidden="true">Rollen: </span>${leeg('niet geladen')}`
    const n = perCommissie.get(x.id)?.length || 0
    return n ? rollenTekst(n) : '<span class="geen">Geen rollen</span>'
  }

  function themasCelHTML(x) {
    if (!perSamenwerking) return `<span class="cel-label" aria-hidden="true">Thema's: </span>${leeg('niet geladen')}`
    const n = perSamenwerking.get(x.id)?.length || 0
    return n ? themasTekst(n) : '<span class="geen">Geen thema\'s</span>'
  }

  // Eerstvolgende mijlpaal (CK-191): de eerste vandaag of later
  function mijlpaalCelHTML(x) {
    const label = '<span class="cel-label" aria-hidden="true">Eerstvolgende mijlpaal: </span>'
    if (!perProject) return `${label}${leeg('niet geladen')}`
    const lijst = perProject.get(x.id) || []
    const m = eerstvolgendeMijlpaal(lijst, vandaag)
    if (m) return `${label}${esc(mijlpaalTekst(m))}`
    return `${label}<span class="geen">${lijst.length ? 'Geen komende' : 'Geen mijlpalen'}</span>`
  }

  function rijHTML(x, plaats, k, n) {
    const mailCel = cfg.email ? `
          <span class="cel-mail" role="cell"><span class="cel-label" aria-hidden="true">E-mailadres: </span>${x.email ? esc(x.email) : leeg('geen e-mailadres')}</span>` : ''
    const rollenCel = cfg.rollen ? `
          <span class="cel-rollen cel-kort" role="cell">${rollenCelHTML(x)}</span>` : cfg.themas ? `
          <span class="cel-themas cel-kort" role="cell">${themasCelHTML(x)}</span>` : ''
    const periode = cfg.status ? periodeTekst(x.begindatum, x.einddatum) : ''
    const eigenaar = functieNaam(x.bestuursfunctieId)
    const statusCel = cfg.status ? `
          <span class="cel-status cel-kort" role="cell">${Object.hasOwn(STATUS_LABEL, x.status) ? STATUS_LABEL[x.status] : leeg('geen status')}</span>` : ''
    // Projecten: alleen project, status, doorlooptijd en eerstvolgende mijlpaal; het aanspreekpunt staat in het venster (Paul, 18-12-2026)
    const looptijdCel = cfg.status ? `
          <span class="cel-looptijd cel-kort" role="cell"><span class="cel-label" aria-hidden="true">Doorlooptijd: </span>${periode ? esc(periode) : leeg('geen doorlooptijd')}</span>` : ''
    const eigenaarCel = cfg.status ? '' : `
          <span class="cel-eigenaar" role="cell"><span class="cel-label" aria-hidden="true">${functieLabel}: </span>${eigenaar ? esc(eigenaar) : leeg('nog niet gekozen')}</span>`
    const mijlpaalCel = cfg.mijlpalen ? `
          <span class="cel-mijlpaal" role="cell">${mijlpaalCelHTML(x)}</span>` : ''
    // Pijlknoppen alleen in het volledige overzicht (zonder filter); anders weg (Paul, 23-11-2026)
    const pijlen = actiefFilter === 'alle' ? `
            <button class="btn-kaart-actie btn-volgorde" type="button" data-actie="omhoog" data-id="${esc(x.id)}" aria-label="Omhoog: ${esc(x.naam)}"${k === 0 ? ' disabled' : ''}>${menuIcoon('pijl-omhoog')}</button>
            <button class="btn-kaart-actie btn-volgorde" type="button" data-actie="omlaag" data-id="${esc(x.id)}" aria-label="Omlaag: ${esc(x.naam)}"${k === n - 1 ? ' disabled' : ''}>${menuIcoon('pijl-omlaag')}</button>` : ''
    return `
        <div class="structuur-rij beheer-rij ${rijKlasse}" role="row" data-id="${esc(x.id)}">
          <span class="cel-nr" role="cell">${plaats}</span>
          <span class="cel-project" role="cell"><span class="cel-naam">${korteNaamHTML(x, { smal: true })}</span></span>${statusCel}${looptijdCel}${mijlpaalCel}${mailCel}${rollenCel}${eigenaarCel}
          <div class="kaart-acties cel-acties" role="cell">${pijlen}
            ${actieKnopHTML('bewerk', x.id, 'bewerk', x.naam)}${actieKnopHTML('verwijder', x.id, 'verwijder', x.naam)}
          </div>
        </div>`
  }

  function tekenLijst() {
    if (!lijstEl.isConnected) return
    balk.hidden = false
    if (filterEl) filterEl.closest('.filter-keuze').hidden = !onderdelen.length
    if (!onderdelen.length) {
      lijstEl.innerHTML = `
        <div class="leeg-blok">
          <h3>Nog geen ${cfg.meer}</h3>
          <p>${cfg.uitleg}</p>
        </div>`
      return
    }
    if (filterEl) filterEl.value = actiefFilter
    const lijst = getoond()
    if (!lijst.length) {
      lijstEl.innerHTML = `<p class="lijst-leeg">Geen ${cfg.meer} met status ${STATUS_LABEL[actiefFilter]}.</p>`
      return
    }
    const kop = cfg.status
      ? '<span role="columnheader">#</span><span role="columnheader">Project</span><span role="columnheader">Status</span><span role="columnheader">Doorlooptijd</span><span role="columnheader">Eerstvolgende mijlpaal</span>'
      : `<span role="columnheader">#</span><span role="columnheader">${cfg.Enkel}</span>${cfg.email ? '<span role="columnheader">E-mailadres</span>' : ''}${cfg.rollen ? '<span role="columnheader">Rollen</span>' : ''}${cfg.themas ? '<span role="columnheader">Thema\'s</span>' : ''}<span role="columnheader">${functieLabel}</span>`
    const kopRij = `<div class="beheer-rij beheer-kop ${rijKlasse}" role="row">${kop}<span role="columnheader"><span class="sr-only">Acties</span></span></div>`
    if (cfg.domein) {   // per domein; de pijltjes werken binnen de groep (CK-275)
      lijstEl.innerHTML = domeinTabellenHTML(metNummers(perDomein(onderdelen, domeinen), x => lijst.includes(x)), cfg.Meer, kopRij,
        ({ x, nr, van }) => rijHTML(x, nr, nr - 1, van))
      return
    }
    lijstEl.innerHTML = `
          <div role="table" aria-label="${cfg.Meer}">
            ${kopRij}
            ${lijst.map((x, k) => rijHTML(x, onderdelen.indexOf(x) + 1, k, lijst.length)).join('')}
          </div>`
  }

  function toonLaadfout(e) {
    if (!lijstEl.isConnected) return
    balk.hidden = true
    venster.sluit()
    lijstEl.innerHTML = laadfoutHTML(`De ${cfg.meer} konden niet worden geladen.`, 'onderdeel-herlaad', e, cfg.meer)
  }

  async function laadEnRender() {
    const bijzaken = Promise.allSettled([
      laadBestuursfuncties(), laadStructuurelementen(),
      ...(cfg.rollen ? [laadRolkoppelingen(db, clubId)] : cfg.themas ? [laadThemas(db, clubId)] : cfg.mijlpalen ? [laadMijlpalen(db, clubId)] : []),
    ])
    const profielBelofte = cfg.email ? laadProfiel().catch(e => { console.error('Clubprofiel laden mislukt:', e?.code); return huidigProfiel }) : null
    try {
      onderdelen = await laadOnderdelen(db, clubId, soort)
    } catch (e) {
      console.error(`${cfg.Meer} laden mislukt:`, e?.code)
      toonLaadfout(e)
      return false
    }
    const [f, d, rk] = await bijzaken
    if (cfg.domein) {
      if (d.status === 'rejected') {
        console.error('Domeinen laden mislukt:', d.reason?.code)
        toonLaadfout(d.reason)
        return false
      }
      domeinen = d.value
    }
    if (profielBelofte) maildomein = (await profielBelofte)?.maildomein || ''
    if (!lijstEl.isConnected) return false
    if (cfg.rollen) {
      if (rk.status === 'rejected') console.error('Rolkoppelingen laden mislukt:', rk.reason?.code)
      perCommissie = rk.status === 'fulfilled' ? koppelingenPerCommissie(rk.value) : null
      commissierollen = f.status === 'fulfilled' ? f.value : null   // dezelfde lijst (CK-183)
      rollenHint.textContent = perCommissie ? '' : 'De rollen konden niet worden geladen. Herlaad de pagina.'
    }
    if (cfg.themas) {
      if (rk.status === 'rejected') console.error("Thema's laden mislukt:", rk.reason?.code)
      perSamenwerking = rk.status === 'fulfilled' ? themasPerSamenwerking(rk.value) : null
      themasHint.textContent = perSamenwerking ? '' : "De thema's konden niet worden geladen. Herlaad de pagina."
    }
    if (cfg.mijlpalen) {
      if (rk.status === 'rejected') console.error('Mijlpalen laden mislukt:', rk.reason?.code)
      perProject = rk.status === 'fulfilled' ? mijlpalenPerProject(rk.value) : null
      vandaag = vandaagTekst()
      mijlpalenHint.textContent = perProject ? '' : 'De mijlpalen konden niet worden geladen. Herlaad de pagina.'
    }
    if (f.status === 'rejected') console.error('Bestuursfuncties laden mislukt:', f.reason?.code)
    functies = f.status === 'fulfilled' ? f.value : null
    functiesHint.textContent = functies ? '' : `De bestuursfuncties konden niet worden geladen. Herlaad de pagina om een ${functieLabel.toLowerCase()} te kiezen.`
    const opPlaat = !cfg.opPlaat || d.status !== 'fulfilled' || d.value.some(x => x.type === 'overkoepelend' && x.bevat === soort)
    plaatHint.textContent = opPlaat ? '' : `Deze ${cfg.meer} staan nog niet op de plaat: geen overkoepelend domein toont ${cfg.meer}.`
    tekenLijst()
    return true
  }

  function meldFilter() {
    const n = getoond().length
    zetStatus(filterStatus, n || actiefFilter === 'alle' ? `${aantalTekst(n)} getoond.` : `Geen ${cfg.meer} met status ${STATUS_LABEL[actiefFilter]}.`)
  }

  function openBewerk(id) {
    const x = onderdelen.find(o => o.id === id)
    if (!x) return null
    const ids = idsVoor(id)
    if (cfg.rollen) rolOud = perCommissie && commissierollen ? [...(perCommissie.get(id) || [])] : null
    if (cfg.themas) themaOud = perSamenwerking && functies ? [...(perSamenwerking.get(id) || [])] : null
    if (cfg.mijlpalen) mijlpaalOud = perProject ? [...(perProject.get(id) || [])] : null
    const lijf = venster.open({
      titel: `${cfg.Enkel} bewerken: ${x.naam}`, klasse: 'pijler-bewerk-form',
      inhoud: `${veldenHTML(ids, x, blokHTML(ids))}
          ${meldingenHTML(null, `om-fout-${id}`)}`,
      opslaan: k => (cfg.rollen ? bewaarCommissieFormulier(k, x) : cfg.themas ? bewaarSamenwerkingFormulier(k, x) : bewaarProjectFormulier(k, x)),
      terug: () => potlood(id) || terugval(), uitleg: uitlegVoor(), alleenBijWijziging: true,
    })
    const rolWeg = cfg.rollen ? leesRolRegels(ids.rollen).filter(r => r.rolWeg) : []
    rolWeg.forEach(r => zetVeldFout(r.rolId, `${r.rolId}-fout`, ROL_WEG, false))
    if (rolWeg.length) {
      // Pas na een seconde: anders gaat de melding verloren terwijl de schermlezer het venster aankondigt
      const status = el(`${ids.rollen}-status`)
      setTimeout(() => {
        if (status.isConnected && !status.textContent) status.textContent = 'Let op: een of meer rollen staan niet meer in de lijst. Kijk bij de regels met een melding.'
      }, 1000)
    }
    return lijf
  }

  const dubbelFout = ids => ({ [cfg.dubbelCode]: [`${ids.naam}-fout`, ids.naam] })
  async function controleerDubbel(naam, eigenId = null) {
    if (naamBezet(await laadOnderdelen(db, clubId, soort), naam, eigenId)) throw { code: cfg.dubbelCode }
  }

  // Begindatum gekozen: einddatum niet eerder laten kiezen (hulp in de kiezer; de controle zit in leesVelden)
  const bijBegin = e => {
    const eindId = e.target.dataset?.eind
    if (!eindId) return
    const eind = el(eindId)
    if (eind) eind.min = e.target.value || ''
  }

  // ── Toevoegen ──
  toevoegKnop.addEventListener('click', () => {
    const status = Object.hasOwn(STATUS_LABEL, actiefFilter) ? actiefFilter : 'in-voorbereiding'
    if (cfg.rollen) rolOud = perCommissie && commissierollen ? [] : null
    if (cfg.themas) themaOud = perSamenwerking && functies ? [] : null
    if (cfg.mijlpalen) mijlpaalOud = perProject ? [] : null
    venster.open({
      titel: `${cfg.Enkel} toevoegen`,
      inhoud: `${veldenHTML(NIEUW, { naam: '', bestuursfunctieId: '', status, begindatum: '', einddatum: '' }, blokHTML(NIEUW))}
              ${meldingenHTML(null, 'onderdeel-form-fout')}`,
      opslaan: cfg.rollen ? k => bewaarCommissieFormulier(k, null) : cfg.themas ? k => bewaarSamenwerkingFormulier(k, null) : k => bewaarProjectFormulier(k, null),
      terug: () => toevoegKnop, uitleg: uitlegVoor(),
    })
  })
  venster.el.addEventListener('change', bijBegin)
  if (cfg.rollen) {
    venster.el.addEventListener('click', rolBlokKlik)
    venster.el.addEventListener('change', rolWijzig)
  }
  if (cfg.themas) {
    venster.el.addEventListener('click', themaBlokKlik)
    venster.el.addEventListener('change', themaWijzig)
  }
  if (cfg.mijlpalen) {
    venster.el.addEventListener('click', mijlpaalBlokKlik)
    venster.el.addEventListener('change', mijlpaalWijzig)
  }

  // Opslaan van een samenwerking met haar thema's (CK-190): x = de samenwerking bij bewerken, null bij een nieuwe
  async function bewaarSamenwerkingFormulier(knop, x) {
    const ids = x ? idsVoor(x.id) : NIEUW
    const p = ids.themas
    const themaRegels = themaOud ? leesThemaRegels(p) : []
    const velden = leesVelden(ids, x, [], themaRegels)
    if (!velden) return
    const oud = themaOud
    const regels = themaRegels.map(({ sleutel, id, naam, rolId }) => ({ sleutel, id, naam, rolId }))
    const wijzigingen = themaWijzigingen(oud || [], regels)
    if (x && !heeftThemaWijzigingen(wijzigingen) && Object.keys(velden).every(k => velden[k] === (x[k] ?? ''))) {
      venster.sluit()
      stilFocus(potlood(x.id))
      return
    }
    if (!(await bevestigThemasWeg(velden.naam, (oud || []).filter(t => wijzigingen.weg.includes(t.id))))) {
      knop.focus()
      return
    }

    const formFout = el(x ? `om-fout-${x.id}` : 'onderdeel-form-fout')
    const k = onderdelen.indexOf(x)
    const wegMelding = document.createElement('div')
    let uit = null
    let conflict = {}
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        if (velden.naam !== x?.naam) await controleerDubbel(velden.naam, x?.id)
        uit = await bewaarSamenwerking(db, clubId, { id: x?.id, was: x, velden, oud, regels })
      } catch (e) { conflict = e || {}; throw e }
    }, { soort: 'formulier-lijst', fout: formFout, weg: x ? wegMelding : formFout, veldFouten: dubbelFout(ids) })
    if (!lijstEl.isConnected) return
    if (uitkomst === 'fout') { toonThemaConflict(p, conflict); return }
    if (uitkomst === 'weg' && !x) return
    venster.sluit()
    await laadEnRender()
    if (uitkomst === 'weg') {
      stilFocus(terugval())
      zetNaVenster(sectieFout, wegMelding)
      return
    }
    if (!x) {
      stilFocus(toevoegKnop)
      toonOk(sectieOk, `Samenwerking ${velden.naam} toegevoegd${uit.toegevoegd ? ` (${themasTekst(uit.toegevoegd)})` : ''}.`)
      return
    }
    stilFocus(potlood(x.id) || potlood((onderdelen[k] || onderdelen[onderdelen.length - 1])?.id || '') || terugval())
    const wijziging = themaWijzigingTekst(uit)
    toonOk(sectieOk, `Samenwerking ${uit.naam} opgeslagen${wijziging ? ` (${wijziging})` : ''}.`)
    meldingInBeeld(sectieOk)
  }

  // Opslaan van een commissie met haar rollen (CK-182): x = de commissie bij bewerken, null bij een nieuwe commissie
  async function bewaarCommissieFormulier(knop, x) {
    const ids = x ? idsVoor(x.id) : NIEUW
    const p = ids.rollen
    const rolRegels = rolOud ? leesRolRegels(p) : []
    const velden = leesVelden(ids, x, rolRegels)
    if (!velden) return
    const oud = rolOud
    const regels = rolRegels.map(({ sleutel, id, commissierolId, email }) => ({ sleutel, id, commissierolId, email }))
    const wijzigingen = koppelingWijzigingen(oud || [], regels)
    if (x && !heeftKoppelingWijzigingen(wijzigingen) && Object.keys(velden).every(k => velden[k] === (x[k] ?? ''))) {
      venster.sluit()
      stilFocus(potlood(x.id))
      return
    }
    if (!(await bevestigRollenWeg(velden.naam, (oud || []).filter(k => wijzigingen.weg.includes(k.id))))) {
      knop.focus()
      return
    }

    const formFout = el(x ? `om-fout-${x.id}` : 'onderdeel-form-fout')
    const k = onderdelen.indexOf(x)
    const wegMelding = document.createElement('div')
    let uit = null
    let conflict = {}
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        if (velden.naam !== x?.naam) await controleerDubbel(velden.naam, x?.id)
        uit = await bewaarCommissie(db, clubId, { id: x?.id, was: x, velden, oud, regels })
      } catch (e) { conflict = e || {}; throw e }
    }, { soort: 'formulier-lijst', fout: formFout, weg: x ? wegMelding : formFout, veldFouten: dubbelFout(ids) })
    if (!lijstEl.isConnected) return
    if (uitkomst === 'fout') { toonRolConflict(p, conflict); return }
    if (uitkomst === 'weg' && !x) return   // de melding staat in het venster; dat blijft open
    venster.sluit()
    await laadEnRender()
    if (uitkomst === 'weg') {
      stilFocus(terugval())
      zetNaVenster(sectieFout, wegMelding)
      return
    }
    if (!x) {
      stilFocus(toevoegKnop)
      toonOk(sectieOk, `Commissie ${velden.naam} toegevoegd${uit.toegevoegd ? ` (${rollenTekst(uit.toegevoegd)})` : ''}.`)
      return
    }
    stilFocus(potlood(x.id) || potlood((onderdelen[k] || onderdelen[onderdelen.length - 1])?.id || '') || terugval())
    seinWebsite(sectieFout)
    const wijziging = koppelingWijzigingTekst(uit)
    toonOk(sectieOk, `Commissie ${uit.naam} opgeslagen${wijziging ? ` (${wijziging})` : ''}.`)
    meldingInBeeld(sectieOk)
  }

  // Opslaan van een project met zijn mijlpalen (CK-191): x = het project bij bewerken, null bij een nieuw project
  async function bewaarProjectFormulier(knop, x) {
    const ids = x ? idsVoor(x.id) : NIEUW
    const p = ids.mijlpalen
    const mijlpaalRegels = mijlpaalOud ? leesMijlpaalRegels(p) : []
    const velden = leesVelden(ids, x, [], [], mijlpaalRegels)
    if (!velden) return
    const oud = mijlpaalOud
    const regels = mijlpaalRegels.map(({ sleutel, id, soort, datum, beschrijving }) => ({ sleutel, id, soort, datum, beschrijving }))
    const wijzigingen = mijlpaalWijzigingen(oud || [], regels)
    if (x && !heeftMijlpaalWijzigingen(wijzigingen) && Object.keys(velden).every(k => velden[k] === (x[k] ?? ''))) {
      venster.sluit()
      stilFocus(potlood(x.id))
      return
    }
    if (!(await bevestigMijlpalenWeg(velden.naam, (oud || []).filter(m => wijzigingen.weg.includes(m.id))))) {
      knop.focus()
      return
    }

    const formFout = el(x ? `om-fout-${x.id}` : 'onderdeel-form-fout')
    const lijst = getoond()
    const k = lijst.indexOf(x)
    const wegMelding = document.createElement('div')
    let uit = null
    let conflict = {}
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        if (velden.naam !== x?.naam) await controleerDubbel(velden.naam, x?.id)
        uit = await bewaarProject(db, clubId, { id: x?.id, was: x, velden, oud, regels })
      } catch (e) { conflict = e || {}; throw e }
    }, { soort: 'formulier-lijst', fout: formFout, weg: x ? wegMelding : formFout, veldFouten: dubbelFout(ids) })
    if (!lijstEl.isConnected) return
    if (uitkomst === 'fout') { toonMijlpaalConflict(p, conflict); return }
    if (uitkomst === 'weg' && !x) return
    venster.sluit()
    if (!x) {
      let staart = ''
      if (actiefFilter !== 'alle' && actiefFilter !== velden.status) {
        actiefFilter = 'alle'
        staart = ' Het filter staat weer op Alle projecten.'
      }
      await laadEnRender()
      stilFocus(toevoegKnop)
      toonOk(sectieOk, `Project ${velden.naam} toegevoegd${uit.toegevoegd ? ` (${mijlpalenTekst(uit.toegevoegd)})` : ''}.${staart}`)
      return
    }
    await laadEnRender()
    if (uitkomst === 'weg') {
      stilFocus(terugval())
      zetNaVenster(sectieFout, wegMelding)
      return
    }
    const nu = getoond()
    stilFocus(potlood(x.id) || potlood((nu[k] || nu[nu.length - 1])?.id || '') || terugval())
    const wijziging = mijlpaalWijzigingTekst(uit)
    const afgerond = velden.status === 'afgerond' && x.status !== 'afgerond' ? ` ${uit.naam} is afgerond en staat niet meer op de plaat.` : ''
    toonOk(sectieOk, `Project ${uit.naam} opgeslagen${wijziging ? ` (${wijziging})` : ''}.${afgerond}`)
    meldingInBeeld(sectieOk)
  }

  // ── Filter ──
  filterEl?.addEventListener('change', () => {
    actiefFilter = filterEl.value
    tekenLijst()
    meldFilter()
  })

  // ── Rijacties ──

  lijstEl.addEventListener('click', async e => {
    const herlaad = e.target.closest('#onderdeel-herlaad')
    if (herlaad) {
      if (herlaad.getAttribute('aria-disabled') === 'true') return
      herlaad.textContent = 'Bezig...'
      herlaad.setAttribute('aria-disabled', 'true')
      const gelukt = await laadEnRender()
      if (gelukt) (filterEl && !filterEl.closest('.filter-keuze').hidden ? filterEl : toevoegKnop).focus()
      else el('onderdeel-herlaad')?.focus()
      return
    }
    const knop = e.target.closest('[data-actie]')
    if (!knop) return
    if (lijstEl.getAttribute('aria-busy') === 'true' || knop.getAttribute('aria-disabled') === 'true') return
    const { actie, id } = knop.dataset
    const x = onderdelen.find(o => o.id === id)
    if (!x) return

    if (actie === 'omhoog' || actie === 'omlaag') {
      let plaats = ''
      volgordeStatus.textContent = ''
      const filter = actiefFilter
      const uitkomst = await metOpslaan(knop, async () => {
        const vers = await laadOnderdelen(db, clubId, soort)
        // Projecten: binnen het eigen domein (CK-275)
        const groep = cfg.domein ? perDomein(vers, domeinen).find(g => g.items.some(o => o.id === id)) : null
        const zichtbaarVers = groep ? groep.items : filter === 'alle' ? vers : vers.filter(o => o.status === filter)
        const i = zichtbaarVers.findIndex(o => o.id === id)
        if (i < 0) throw { code: cfg.wegCode }
        const j = actie === 'omhoog' ? i - 1 : i + 1
        if (j < 0 || j >= zichtbaarVers.length) {
          plaats = `${zichtbaarVers[i].naam} staat al ${j < 0 ? 'bovenaan' : 'onderaan'}. De lijst is bijgewerkt.`
          return
        }
        const a = vers.indexOf(zichtbaarVers[i])
        const b = vers.indexOf(zichtbaarVers[j])
        ;[vers[a], vers[b]] = [vers[b], vers[a]]
        await schrijfVolgorde(soort, vers, clubId)
        plaats = groep ? `${vers[b].naam} staat nu op plaats ${j + 1} van ${zichtbaarVers.length} bij ${groep.domein?.naam || 'Zonder domein'}.`
          : `${vers[b].naam} staat nu op plaats ${b + 1} van ${vers.length}.`
      }, { soort: 'lijstactie', lijst: lijstEl, bezig: null, fout: sectieFout })
      await laadEnRender()
      if (uitkomst === 'weg') stilFocus(terugval())
      else focusInLijst(lijstEl, actie, id, terugval())
      if (uitkomst === 'ok') { if (plaats) zetStatus(volgordeStatus, plaats) }
      else meldingInBeeld(sectieFout)
    } else if (actie === 'verwijder') {
      let rollen = 0
      // Een commissie met activiteiten kan niet weg (CK-170). Vers tellen; mislukt dat, dan ook niet.
      if (soort === 'commissies') {
        let n, vacatures
        try {
          ;[n, vacatures] = await metTijdslimiet(Promise.all([telActiviteitenVanCommissie(db, clubId, id), telVacaturesVan(db, clubId, 'commissieId', id)]))
        } catch (e) {
          console.error('Activiteiten tellen mislukt:', e?.code)
          if (!lijstEl.isConnected) return
          sectieOk.textContent = ''
          sectieFout.textContent = `Commissie ${x.naam} kan nu niet worden verwijderd: de activiteiten en vacatures konden niet worden geteld. Herlaad de pagina en probeer het opnieuw.`
          meldingInBeeld(sectieFout)
          return
        }
        if (!lijstEl.isConnected) return
        if (n > 0) {
          sectieOk.textContent = ''
          sectieFout.textContent = `Commissie ${x.naam} hoort nog bij ${activiteitenTekst(n)}. Koppel die eerst aan een andere commissie via Verenigingsmodel → Seizoensplan → Beheren.`
          meldingInBeeld(sectieFout)
          return
        }
        if (vacatures > 0) {
          sectieOk.textContent = ''
          sectieFout.textContent = `Commissie ${x.naam} hoort nog bij ${vacatures === 1 ? '1 vacature' : `${vacatures} vacatures`}, ook gesloten vacatures tellen mee. Kies daar eerst een andere commissie via Vrijwilligers → Vacatures → Beheren.`
          meldingInBeeld(sectieFout)
          return
        }
        // Haar rollen gaan mee weg (CK-182): ook vers tellen, voor de vraag hieronder
        try {
          rollen = await metTijdslimiet(telRollenVanCommissie(db, clubId, id))
        } catch (e) {
          console.error('Rollen tellen mislukt:', e?.code)
          if (!lijstEl.isConnected) return
          sectieOk.textContent = ''
          sectieFout.textContent = `Commissie ${x.naam} kan nu niet worden verwijderd: de rollen konden niet worden geteld. Herlaad de pagina en probeer het opnieuw.`
          meldingInBeeld(sectieFout)
          return
        }
        if (!lijstEl.isConnected) return
      }
      // Haar thema's gaan mee weg (CK-190): vers tellen, voor de vraag hieronder
      let themas = 0
      if (cfg.themas) {
        try {
          themas = await metTijdslimiet(telThemasVanSamenwerking(db, clubId, id))
        } catch (e) {
          console.error("Thema's tellen mislukt:", e?.code)
          if (!lijstEl.isConnected) return
          sectieOk.textContent = ''
          sectieFout.textContent = `Samenwerking ${x.naam} kan nu niet worden verwijderd: de thema's konden niet worden geteld. Herlaad de pagina en probeer het opnieuw.`
          meldingInBeeld(sectieFout)
          return
        }
        if (!lijstEl.isConnected) return
        if (themas > MAX_THEMAS_MEE) {
          sectieOk.textContent = ''
          sectieFout.textContent = `Samenwerking ${x.naam} heeft te veel thema's om in één keer te verwijderen.`
          meldingInBeeld(sectieFout)
          return
        }
      }
      // Zijn mijlpalen gaan mee weg (CK-191): vers tellen, voor de vraag hieronder
      let mijlpalen = 0
      if (cfg.mijlpalen) {
        try {
          mijlpalen = await metTijdslimiet(telMijlpalenVanProject(db, clubId, id))
        } catch (e) {
          console.error('Mijlpalen tellen mislukt:', e?.code)
          if (!lijstEl.isConnected) return
          sectieOk.textContent = ''
          sectieFout.textContent = `Project ${x.naam} kan nu niet worden verwijderd: de mijlpalen konden niet worden geteld. Herlaad de pagina en probeer het opnieuw.`
          meldingInBeeld(sectieFout)
          return
        }
        if (!lijstEl.isConnected) return
        if (mijlpalen > MAX_MIJLPALEN_MEE) {
          sectieOk.textContent = ''
          sectieFout.textContent = `Project ${x.naam} heeft te veel mijlpalen om in één keer te verwijderen.`
          meldingInBeeld(sectieFout)
          return
        }
      }
      const extra = rollen ? rollenTekst(rollen) : themas ? themasTekst(themas) : mijlpalen ? mijlpalenTekst(mijlpalen) : ''
      if (!(await bevestigVerwijderen(cfg.Enkel, extra ? `${x.naam} met ${extra}` : x.naam))) return
      const lijst = getoond()
      const k = lijst.indexOf(x)
      const uitkomst = await metOpslaan(knop, async () => {
        if (cfg.rollen) rollen = (await verwijderCommissie(db, clubId, id)).aantal
        else if (cfg.themas) themas = (await verwijderSamenwerking(db, clubId, id)).aantal
        else if (cfg.mijlpalen) mijlpalen = (await verwijderProject(db, clubId, id)).aantal
        else await verwijderOnderdeel(db, clubId, soort, id)
      }, { soort: 'lijstactie', lijst: lijstEl, fout: sectieFout, bezig: null })
      await laadEnRender()
      if (uitkomst === 'ok') {
        const buur = potlood(lijst[k + 1]?.id || '') || potlood(lijst[k - 1]?.id || '')
        stilFocus(buur || terugval())
        const mee = rollen ? rollenTekst(rollen) : themas ? themasTekst(themas) : mijlpalen ? mijlpalenTekst(mijlpalen) : ''
        toonOk(sectieOk, `${cfg.Enkel} ${x.naam}${mee ? ` en ${mee}` : ''} verwijderd.`)
        meldingInBeeld(sectieOk)
      } else if (uitkomst === 'weg') {
        stilFocus(terugval())
        meldingInBeeld(sectieFout)
      } else {
        focusInLijst(lijstEl, 'verwijder', id, terugval())
        meldingInBeeld(sectieFout)
      }
    } else if (actie === 'bewerk') {
      openBewerk(id)
    }
  })

  await laadEnRender()
}

// ── Missie beheren (CK-249; Paul, 19-12-2026) ─────────────────────────────────────────────────────────────────
// Schrijven en vaststellen zijn twee stappen. Zelfde opzet als Waarden beheren (CK-258; Paul, 20-12-2026): één wit blok met wat
// nu geldt, een concept met een oranje lijn en de eerdere versies ingeklapt. Drie kleine vensters: schrijven (alleen tekst), vaststellen (datum van de ALV en reden) en typefout herstellen.
async function renderMissieBeheer(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = idShell('identiteit-missie', `
        ${meldingenHTML('missie-ok', 'missie-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="missie-kop">
          <div class="sectie-kop">
            <h2 id="missie-kop">Missie beheren</h2>
          </div>
          <div class="sectie-lijf" id="missie-lijst" data-id-tabel><p class="lijst-laden">De missie wordt geladen...</p></div>
        </div>
`, true)
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('missie-lijst')
  const venster = maakVenster(lijstEl.closest('.sectie').parentElement)
  const ok = el('missie-ok')
  const fout = el('missie-fout')
  let lijst = []
  let vandaag = vandaagTekst()

  const knopVan = (actie, id = '') => lijstEl.querySelector(`[data-actie="${actie}"]:not(:disabled)${id ? `[data-id="${CSS.escape(id)}"]` : ''}`)
  const terugKnopEl = () => knopVan('vaststellen') || knopVan('nieuw') || lijstEl.querySelector('button:not(:disabled)')
  let openEerder = false          // blijft zo na opnieuw tekenen
  const nr = x => versieNummer(x, lijst)
  const naamVan = x => `${x.status === 'vastgesteld' ? 'Versie' : 'Concept van versie'} ${nr(x)} van de missie`

  // ── Scherm ──
  const actieKnop = (actie, x, reden = '') => actieKnopHTML(actie, x.id, actie, naamVan(x), '', reden)
  const rij = (x, knoppen, nieuw = false) => versieRijHTML(x, undefined, lijst, { knoppen: knoppen + versieWegHTML(x, lijst, naamVan(x)), nieuw })

  function teken() {
    if (!lijstEl.isConnected) return
    const w = missieStuk(lijst, vandaag)
    const bezet = w.concept ? 'Er is al een concept van de missie' : ''
    const rijen = [
      w.geldend ? rij(w.geldend, actieKnop('typefout', w.geldend) + actieKnop('wijzigen', w.geldend, bezet)) : '',
      ...w.komend.map(x => rij(x, actieKnop('typefout', x) + actieKnop('besluit', x), true)),
      w.concept ? rij(w.concept, actieKnop('schrijven', w.concept) + actieKnop('vaststellen', w.concept), true) : '',
    ].join('')
    lijstEl.innerHTML = [
      rijen ? missieBlokHTML(w, rijen, openEerder) : '<div class="leeg-blok"><p>Er is nog geen missie.</p></div>',
      toevoegRegelHTML('', 'Nieuwe missie toevoegen', ' data-actie="nieuw"', bezet),
    ].join('')
  }

  async function laadEnRender() {
    try {
      lijst = (await laadIdentiteit(db, clubId)).filter(x => x.soort === 'missie')
    } catch (e) {
      console.error('Missie laden mislukt:', e?.code)
      if (lijstEl.isConnected) {
        venster.sluit()
        lijstEl.innerHTML = laadfoutHTML('De missie kon niet worden geladen.', 'missie-herlaad', e, 'de missie')
      }
      return false
    }
    vandaag = vandaagTekst()
    teken()
    return lijstEl.isConnected
  }

  // ── Vensters ──
  const openVenster = opties => openTekstVenster(venster, opties)
  const tekstVeldHTML = tekst => alineaHTML('missie-tekst', 'Missie', tekst, MAX_TEKST, 5, 'Bijv. Wij zijn de hockeyclub waar iedereen zich thuis voelt.')
  const bewaar = (knop, oud, velden, melding) => bewaarUitVenster(knop, () => bewaarIdentiteit(db, clubId, { id: oud?.id || null, velden, oud }),
    { venster, lijstEl, ok, fout, melding, bestaat: !!oud, laad: laadEnRender, terug: terugKnopEl })

  function leesTekst() {
    const tekst = normaliseerTekst(el('missie-tekst').value)
    const f = identiteitFouten({ soort: 'missie', status: 'concept', tekst, geldigVanaf: '', besluitdatum: '', vastgesteldDoor: '', reden: '' })
    return valideerVelden([['missie-tekst', 'missie-tekst-fout', f.tekst || '']]) ? tekst : null
  }

  // concept: verder schrijven. van: de missie die je wijzigt; het concept begint met die tekst. Beide leeg = nieuwe missie.
  function schrijf(concept, van = null) {
    const geldend = geldendeVersie(lijst, 'missie', vandaag)
    openVenster({
      titel: concept ? 'Verder schrijven aan de missie' : van ? 'Missie wijzigen' : 'Nieuwe missie schrijven', knop: 'Concept opslaan',
      inhoud: `${geldend ? `<div class="form-breed"><p class="form-label">Geldt nu</p><p class="missie-nu">${esc(geldend.tekst ?? '')}</p></div>` : ''}${tekstVeldHTML((concept || van)?.tekst || '')}`,
      uitleg: UITLEG_MISSIE_SCHRIJVEN, alleenBijWijziging: true,
      terug: () => (concept ? knopVan('schrijven', concept.id) : van ? knopVan('wijzigen', van.id) : knopVan('nieuw')),
      opslaan: knop => {
        const tekst = leesTekst()
        if (tekst !== null) return bewaar(knop, concept, { ...concept, soort: 'missie', status: 'concept', tekst }, 'Concept van de missie opgeslagen.')
      },
    })
  }

  function typefout(x) {
    openVenster({
      titel: 'Typefout herstellen', knop: 'Opslaan', inhoud: tekstVeldHTML(x.tekst || ''),
      uitleg: UITLEG_MISSIE_TYPEFOUT, alleenBijWijziging: true, terug: () => knopVan('typefout', x.id),
      opslaan: knop => {
        const tekst = leesTekst()
        if (tekst !== null) return bewaar(knop, x, { ...x, tekst }, 'Missie opgeslagen.')
      },
    })
  }

  // Een concept vaststellen, of het besluit wijzigen van een missie van vóór CK-258 die nog niet is ingegaan (CK-252)
  function stelVast(x) {
    const vast = x.status === 'vastgesteld'
    openVenster({
      titel: `Missie, versie ${nr(x)} ${vast ? 'wijzigen' : 'vaststellen'}`, knop: vast ? 'Opslaan' : 'Vaststellen', uitleg: UITLEG_MISSIE_VAST,
      alleenBijWijziging: vast, terug: () => knopVan(vast ? 'besluit' : 'vaststellen', x.id),
      inhoud: alvBesluitHTML(x),
      opslaan: knop => {
        const besluit = leesAlvBesluit(x, lijst)
        if (besluit) return bewaar(knop, x, { ...x, ...besluit }, vast ? 'Besluit over de missie gewijzigd.' : `Versie ${nr(x)} van de missie vastgesteld.`)
      },
    })
  }

  async function verwijder(x, knop) {
    if (!(await bevestigVerwijderen(naamVan(x), '', identiteitGevolg(x, lijst, vandaag)))) return
    await verwijderUitLijst(knop, () => verwijderIdentiteit(db, clubId, x.id), {
      lijstEl, ok, fout, tekst: `${naamVan(x)} verwijderd.`, laad: laadEnRender, terug: terugKnopEl })
  }

  bindAlinea(venster)
  lijstEl.addEventListener('click', e => {
    const knop = e.target.closest('[data-actie]')
    if (!knop || knop.getAttribute('aria-disabled') === 'true') return
    if (knop.dataset.actie === 'nieuw') return schrijf(null)
    const x = lijst.find(v => v.id === knop.dataset.id)
    if (!x) return
    if (knop.dataset.actie === 'wijzigen') return schrijf(null, x)
    ;({ schrijven: () => schrijf(x), typefout, vaststellen: stelVast, besluit: stelVast, verwijder })[knop.dataset.actie]?.(x, knop)
  })
  lijstEl.addEventListener('toggle', e => { if (e.target.isConnected) openEerder = e.target.open }, true)
  bindHerlaad(lijstEl, 'missie-herlaad', laadEnRender, terugKnopEl)

  await laadEnRender()
}

// Voor de bevestigvraag bij een vastgestelde missie of waarde: wat er daarna geldt (CK-249, CK-250)
function identiteitGevolg(x, lijst, vandaag) {
  if (x.status !== 'vastgesteld') return ''
  const { wijzigt, versie } = naVerwijderen(x, lijst, vandaag)
  const missie = x.soort === 'missie'
  if (x.soort === 'ambitie') {
    const over = lijst.filter(v => v.ambitieId === x.ambitieId && v.id !== x.id)
    if (!over.length) return 'Dit is de enige versie: de hele ambitie gaat weg, met haar doelen en tactieken.'
    if (over.every(v => v.status === 'concept')) return 'Alleen het concept blijft over. Leden zien deze ambitie pas weer als dat is vastgesteld.'
    if (!wijzigt) return 'De versie die nu geldt, verandert niet.'
    return versie ? `Daarna geldt weer versie ${versieNummer(versie, lijst)}.` : 'Deze ambitie geldt daarna niet meer.'
  }
  // De laatste losse waarde weg: dan geldt een bewaarde oude set weer
  if (!missie && waardenNu(lijst.filter(v => v !== x), vandaag).set) return 'Dit is de laatste losse waarde: daarna gelden de waarden uit de oude set weer.'
  if (!wijzigt) return missie ? 'De missie die nu geldt, verandert niet.' : 'De waarden die nu gelden, veranderen niet.'
  if (!versie) return missie ? 'Er is daarna geen missie die geldt.' : 'Deze waarde geldt daarna niet meer.'
  return `Daarna geldt weer versie ${versieNummer(versie, lijst)}.`
}

// ── Gedeeld door Missie beheren en Waarden beheren ──
// Tekstvak van één alinea met een teller
const alineaHTML = (id, label, waarde, max, rijen, voorbeeld) => `
              <div class="form-groep form-breed">
                <label class="form-label" for="${id}">${label}</label>
                <textarea class="form-input id-tekst-veld" id="${id}" data-alinea="${max}" maxlength="${max}" rows="${rijen}" placeholder="${voorbeeld}" aria-describedby="${id}-fout ${id}-teller">${esc(waarde)}</textarea>
                <span class="form-fout" id="${id}-fout"></span>
                <p class="missie-teller" id="${id}-teller">${waarde.length} van ${max} tekens</p>
              </div>`
// Geen regeleinden in zo'n tekstvak; de teller loopt mee
function bindAlinea(venster) {
  venster.el.addEventListener('input', e => {
    const t = e.target
    if (!t.dataset.alinea) return
    if (/[\r\n]/.test(t.value)) {
      const plek = t.selectionStart
      t.value = t.value.replace(/\r?\n|\r/g, ' ')
      t.setSelectionRange(plek, plek)
    }
    document.getElementById(`${t.id}-teller`).textContent = `${t.value.length} van ${t.dataset.alinea} tekens`
  })
  venster.el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.alinea) e.preventDefault() })
}

const redenVeldHTML = (reden = '') => `
              <div class="form-groep">
                <label class="form-label" for="besluit-reden">Reden (optioneel)</label>
                <input class="form-input" id="besluit-reden" type="text" value="${esc(reden)}" maxlength="${MAX_REDEN}" autocomplete="off" placeholder="Bijv. Nieuwe koers vastgesteld" aria-describedby="besluit-reden-fout">
                <span class="form-fout" id="besluit-reden-fout"></span>
              </div>`
// Een waarde of missie vaststellen (CK-256, CK-258): alleen de datum van de ALV en een reden. x: de versie, datum: voorstel
const alvBesluitHTML = (x, datum = '', tekst = x.uitleg ?? x.tekst ?? '') => `
              <p class="missie-nu form-breed">${esc(tekst)}</p>
              <div class="form-groep">
                <label class="form-label" for="besluit-datum">Vastgesteld</label>
                <input class="form-input" id="besluit-datum" type="date" max="${vandaagTekst()}" value="${esc(x.besluitdatum || datum || vandaagTekst())}" aria-describedby="besluit-datum-fout">
                <span class="form-fout" id="besluit-datum-fout"></span>
              </div>${redenVeldHTML(x.reden)}
              <p class="form-breed missie-let-op">Na het vaststellen kun je alleen nog een typefout herstellen. Klopt de datum niet, verwijder deze versie dan en voer hem opnieuw in.</p>`
// De velden van het besluit, of null met de fouten bij de velden. Een versie die al vastgesteld is, houdt door wie en het nummer
function leesAlvBesluit(x, lijst) {
  const vast = x.status === 'vastgesteld'
  const datum = document.getElementById('besluit-datum')
  const besluit = { status: 'vastgesteld', besluitdatum: datum.value, geldigVanaf: datum.value, vastgesteldDoor: vast ? x.vastgesteldDoor : 'alv',
    reden: normaliseerTekst(document.getElementById('besluit-reden').value), ...(vast ? {} : { nummer: versieNummer(x, lijst) }) }
  const f = identiteitFouten({ ...x, ...besluit, besluitHalf: datum.validity.badInput })
  return valideerVelden([['besluit-datum', 'besluit-datum-fout', f.besluitdatum || alvDatumFout(datum.value, x, lijst, vandaagTekst())],
    ['besluit-reden', 'besluit-reden-fout', f.reden || '']]) ? besluit : null
}
// Prullenbak bij een versie: alleen de nieuwste vastgestelde versie en een concept kunnen weg, anders verschuiven de nummers
const versieWegHTML = (x, lijst, naam) => actieKnopHTML('verwijder', x.id, 'versieweg', naam, '', x.status !== 'vastgesteld' || nieuwsteVast(lijst, x).id === x.id ? '' : 'Verwijder eerst de nieuwere versie')
// door: wie dit mag vaststellen (een ambitie alleen de ALV of het bestuur)
// Rijen in groepen (Geldt nu, Concepten, ...), met de kop erboven; uitleg staat klein naast de kop (CK-251)
const idGroepHTML = (kop, rijen, onder = '') => (rijen.length ? `
            <section class="id-groep">
              <h3 class="id-versie-kop id-groep-kop">${kop}</h3>
              <ul class="id-rijen">${rijen.join('')}
              </ul>${onder}
            </section>` : '')
const idBesluitCel = (tekst, knoppen) => `<p class="id-besluit-tekst">${tekst}</p><div class="cel-acties id-acties">${knoppen}</div>`
const besluitMetReden = x => `${esc(besluitTekst(x))}${x.reden ? `. Reden: ${esc(x.reden)}` : ''}`
const INTUSSEN_GEWIJZIGD = 'Iemand anders heeft deze tekst intussen gewijzigd. Kopieer je eigen tekst, herlaad de pagina en probeer het opnieuw.'

// Een venster met een eigen tekst op de knop; bij sluiten staat er weer Opslaan
function openTekstVenster(venster, { inhoud, knop, ...rest }) {
  venster.open({
    klasse: 'pijler-bewerk-form missie-form', ...rest, inhoud: `${inhoud}${meldingenHTML(null, 'tekst-vfout')}`,
    opSluiten: () => { venster.opslaanKnop.textContent = 'Opslaan'; venster.el.querySelectorAll('.id-extra').forEach(b => b.remove()) },
  })
  venster.opslaanKnop.textContent = knop
}
// Opslaan vanuit zo'n venster en het sluiten. bestaat: de versie stond al op het scherm; is die weg, dan sluit het venster ook.
async function bewaarUitVenster(knop, actie, { venster, lijstEl, ok, fout, melding, bestaat, laad, terug }) {
  const formFout = document.getElementById('tekst-vfout')
  const wegMelding = document.createElement('div')
  let code = ''
  const uitkomst = await metOpslaan(knop, async () => {
    try { await actie() } catch (e) { code = e?.code || ''; throw e }
  }, { fout: formFout, weg: bestaat ? wegMelding : formFout })
  if (!lijstEl.isConnected) return
  if (uitkomst === 'fout') {
    if (code === 'concept-bestaat') formFout.textContent = 'Er is intussen al een concept. Sluit dit venster en herlaad de pagina.'
    if (code === 'intussen-gewijzigd') formFout.textContent = INTUSSEN_GEWIJZIGD
    return
  }
  if (uitkomst === 'weg' && !bestaat) return
  venster.sluit()
  await laad()
  stilFocus(terug())
  if (uitkomst === 'weg') { zetNaVenster(fout, wegMelding); return }
  toonOk(ok, melding)
  meldingInBeeld(ok)
}

// ── Waarden beheren (CK-250; Paul, 19-12-2026) ───────────────────────────────────────────────────────────────
// Elke waarde staat op zichzelf, in één wit blok (CK-256): wat nu geldt, daaronder een concept met een oranje lijn, en de
// eerdere versies ingeklapt (CK-257; Paul, 20-12-2026). Waarden stelt altijd de ALV vast, en een versie geldt vanaf de datum van die ALV. Waarden van vóór CK-250 staan als één set; die zet een beheerder hier om in losse waarden.
async function renderWaardenBeheer(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = idShell('identiteit-waarden', `
        ${meldingenHTML('waarden-ok', 'waarden-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="waarden-kop">
          <div class="sectie-kop">
            <h2 id="waarden-kop">Waarden beheren</h2>
          </div>
          <div class="sectie-lijf" id="waarden-lijst" data-id-tabel><p class="lijst-laden">De waarden worden geladen...</p></div>
          <p class="sr-only" id="waarden-volgorde" role="status"></p>
        </div>
`, true)
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('waarden-lijst')
  const venster = maakVenster(lijstEl.closest('.sectie').parentElement)
  const ok = el('waarden-ok')
  const fout = el('waarden-fout')
  let laatsteDatum = ''           // de datum van het vorige besluit: scheelt invullen als je er meer achter elkaar vaststelt
  let lijst = []
  let stuks = []
  let archief = []
  const openEerder = new Set()    // waarden met de eerdere versies opengeklapt; blijft zo na opnieuw tekenen
  let vandaag = vandaagTekst()

  const knopVan = (actie, id = '') => lijstEl.querySelector(`[data-actie="${actie}"]:not(:disabled)${id ? `[data-id="${CSS.escape(id)}"]` : ''}`)
  const terugKnopEl = () => knopVan('vaststellen') || knopVan('nieuw') || lijstEl.querySelector('button:not(:disabled)')
  const bewaarOpties = { venster, lijstEl, ok, fout, laad: () => laadEnRender(), terug: terugKnopEl }
  const stukVan = x => stuks.find(w => w.waardeId === x.waardeId)
  const isSet = x => x.soort === 'waarden'
  const nr = x => versieNummer(x, lijst)
  const naamVan = x => (isSet(x) ? `Oude set${x.status === 'vastgesteld' ? ` van ${datumVoluit(x.geldigVanaf)}` : ', concept'}`
    : `${x.status === 'vastgesteld' ? 'Versie' : 'Concept van versie'} ${nr(x)} van ${x.naam}`)
  // De versie waarvan de naam boven het blok staat
  const kopVan = w => w.geldend || w.concept || w.komend[0] || w.versies[0]
  // Waarden die nu gelden, nog ingaan of in concept staan; meer dan MAX_WAARDEN kan niet
  const aantal = () => stuks.filter(w => w.geldend || w.komend.length || w.concept).length

  // ── Scherm ──
  const actieKnop = (actie, x, reden = '') => actieKnopHTML(actie, x.id, actie, x.naam, '', reden)
  const pijl = (kant, x, uit) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-actie="${kant}" data-id="${esc(x.id)}" aria-label="${kant === 'omhoog' ? 'Omhoog' : 'Omlaag'}: ${esc(x.naam)}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${kant}`)}</button>`
  const versieHTML = (x, kop, knoppen, nieuw = false) => versieRijHTML(x, kop.naam, lijst, { knoppen, nieuw })
  const wegKnop = x => versieWegHTML(x, lijst, naamVan(x))
  function blokHTML(w, i) {
    const kop = kopVan(w)
    const bezet = w.concept ? 'Er is al een concept van deze waarde' : ''
    // Eén rij pictogrammen per versie, op de versieregel (CK-263, CK-265): bij de bovenste versie ook de pijlen en Archiveren
    const knoppenVan = x => (x === w.concept ? actieKnop('schrijven', x) + actieKnop('vaststellen', x)
      : actieKnop('typefout', x) + (x === w.geldend ? actieKnop('wijzigen', x, bezet) : actieKnop('besluit', x)))
    const pijlen = stuks.length > 1 ? pijl('omhoog', kop, i === 0) + pijl('omlaag', kop, i === stuks.length - 1) : ''
    const rij = (x, nieuw) => versieHTML(x, kop, (x === kop ? pijlen + knoppenVan(x) + actieKnop('archiveren', x) : knoppenVan(x)) + wegKnop(x), nieuw)
    return `
            <section class="waarde-blok" aria-labelledby="waarde-${esc(w.waardeId)}">
              <div class="waarde-kop"><h3 id="waarde-${esc(w.waardeId)}">${esc(kop.naam)}</h3></div>
              <ul class="waarde-versies">${[w.geldend, ...w.komend, w.concept].filter(Boolean).map(x => rij(x, x !== w.geldend)).join('')}
              </ul>${eerderHTML(w, kop.naam, openEerder.has(w.waardeId))}
            </section>`
  }
  // Een gearchiveerde waarde (CK-257): alleen nog terugzetten; alle versies blijven bewaard
  const archiefHTML = w => {
    const x = kopVan(w)
    return `
                <li class="id-rij"><p class="waarde-naam">${esc(x.naam)}</p><p class="missie-nu">${esc(x.uitleg)}</p>${
  idBesluitCel(`${x.status === 'vastgesteld' ? `Versie ${nr(x)}, vastgesteld: ${esc(datumVoluit(x.besluitdatum))}` : 'Concept, nooit vastgesteld'}. Gearchiveerd: ${esc(datumVoluit(w.gearchiveerd))}`,
    actieKnop('terugzetten', x, aantal() >= MAX_WAARDEN ? `Je hebt al ${MAX_WAARDEN} waarden, het maximum` : ''))}</li>`
  }
  const setHTML = x => `
                <li class="id-rij"><p class="missie-nu">${esc((x.waarden || []).map(w => w.naam).join(', '))}</p>${
  idBesluitCel(x.status === 'vastgesteld' ? `Geldig vanaf ${esc(datumVoluit(x.geldigVanaf))}. ${besluitMetReden(x)}` : 'Concept, nooit vastgesteld.', wegKnopHTML(true, x.id, naamVan(x), ''))}</li>`

  function teken() {
    if (!lijstEl.isConnected) return
    const sets = lijst.filter(isSet)
    const { set } = waardenNu(lijst, vandaag)
    const setNu = set ? `
            <section class="missie-blok">
              <h3 class="id-versie-kop">Gelden nu, als één set</h3>
              ${idWaardenHTML(set.waarden, 'h4')}
              <p class="id-besluit-tekst waarde-set-besluit">${besluitMetReden(set)}</p>
            </section>` : ''
    // Nog niets per stuk: eerst omzetten, zodat er nooit een losse waarde naast een set staat
    if (sets.length && !stuks.length && !archief.length) {
      lijstEl.innerHTML = `${setNu}
            <section class="missie-blok concept">
              <h3 class="id-versie-kop">Waarden per stuk</h3>
              <p class="missie-tekst">Je waarden staan nu nog als één set. Zet ze om, dan kun je elke waarde apart wijzigen en vaststellen. De waarden houden hetzelfde besluit en leden zien geen verschil.</p>
              <div class="missie-voet"><button class="btn opslaan" type="button" data-actie="omzetten">Omzetten naar losse waarden</button></div>
            </section>`
      return
    }
    const heeftVol = aantal() >= MAX_WAARDEN
    lijstEl.innerHTML = [
      setNu,
      stuks.length || set ? '' : '<div class="leeg-blok"><p>Er zijn nog geen waarden.</p></div>',
      stuks.map(blokHTML).join(''),
      toevoegRegelHTML('', 'Waarde toevoegen', ' data-actie="nieuw"', heeftVol ? `Je hebt al ${MAX_WAARDEN} waarden, het maximum` : ''),
      idGroepHTML('Gearchiveerd', archief.map(archiefHTML)),
      idGroepHTML('Oude sets', sets.filter(x => x !== set).sort((a, b) => b.geldigVanaf.localeCompare(a.geldigVanaf)).map(setHTML)),
    ].join('')
  }

  async function laadEnRender() {
    try {
      lijst = (await laadIdentiteit(db, clubId)).filter(x => x.soort === 'waarde' || x.soort === 'waarden')
    } catch (e) {
      console.error('Waarden laden mislukt:', e?.code)
      if (lijstEl.isConnected) {
        venster.sluit()
        lijstEl.innerHTML = laadfoutHTML('De waarden konden niet worden geladen.', 'waarden-herlaad', e, 'de waarden')
      }
      return false
    }
    vandaag = vandaagTekst()
    stuks = waardenPerStuk(lijst, vandaag)
    archief = waardenArchief(lijst, vandaag)
    teken()
    return lijstEl.isConnected
  }

  // ── Vensters ──
  const veldenHTML = x => `
              <div class="form-groep form-breed">
                <label class="form-label" for="waarde-naam">Waarde</label>
                <input class="form-input" id="waarde-naam" type="text" value="${esc(x?.naam || '')}" maxlength="${MAX_NAAM}" autocomplete="off" placeholder="Bijv. Samen" aria-describedby="waarde-naam-fout">
                <span class="form-fout" id="waarde-naam-fout"></span>
              </div>${alineaHTML('waarde-uitleg', 'Uitleg', x?.uitleg || '', MAX_UITLEG, 3, 'Bijv. Wij doen het met elkaar.')}`
  function leesVelden(waardeId) {
    const naam = normaliseerTekst(el('waarde-naam').value)
    const uitleg = normaliseerTekst(el('waarde-uitleg').value)
    const f = identiteitFouten({ soort: 'waarde', status: 'concept', naam, uitleg, geldigVanaf: '', besluitdatum: '', vastgesteldDoor: '', reden: '' })
    if (!f.naam && zelfdeNaam(stuks, naam, waardeId)) f.naam = 'Er is al een waarde met deze naam.'
    return valideerVelden([['waarde-naam', 'waarde-naam-fout', f.naam || ''], ['waarde-uitleg', 'waarde-uitleg-fout', f.uitleg || '']]) ? { naam, uitleg } : null
  }
  // concept: verder schrijven. van: de waarde die je wijzigt; het concept begint met die tekst. Beide leeg = nieuwe waarde.
  function schrijf(concept, van = null) {
    const nu = van || (concept && stukVan(concept).geldend)
    openTekstVenster(venster, {
      titel: concept ? 'Verder schrijven aan de waarde' : van ? 'Waarde wijzigen' : 'Nieuwe waarde schrijven', knop: 'Concept opslaan',
      inhoud: `${nu ? `<div class="form-breed"><p class="form-label">Geldt nu</p><p class="missie-nu"><strong>${esc(nu.naam)}:</strong> ${esc(nu.uitleg)}</p></div>` : ''}${veldenHTML(concept || van)}`,
      uitleg: UITLEG_WAARDE_SCHRIJVEN, alleenBijWijziging: true,
      terug: () => (concept ? knopVan('schrijven', concept.id) : van ? knopVan('wijzigen', van.id) : knopVan('nieuw')),
      opslaan: k => {
        const v = leesVelden((concept || van)?.waardeId)
        if (!v) return
        const basis = concept || { soort: 'waarde', status: 'concept', waardeId: van?.waardeId || '', volgorde: van?.volgorde || Math.min(99, Math.max(0, ...stuks.map(w => w.volgorde)) + 1) }
        return bewaarUitVenster(k, () => bewaarIdentiteit(db, clubId, { id: concept?.id || null, oud: concept, velden: { ...basis, ...v } }),
          { ...bewaarOpties, bestaat: !!concept, melding: `Concept van ${v.naam} opgeslagen.` })
      },
    })
  }

  function typefout(x) {
    openTekstVenster(venster, {
      titel: 'Typefout herstellen', knop: 'Opslaan', inhoud: veldenHTML(x), uitleg: UITLEG_WAARDE_TYPEFOUT, alleenBijWijziging: true,
      terug: () => knopVan('typefout', x.id),
      opslaan: k => {
        const v = leesVelden(x.waardeId)
        if (v) return bewaarUitVenster(k, () => bewaarIdentiteit(db, clubId, { id: x.id, oud: x, velden: { ...x, ...v } }), { ...bewaarOpties, bestaat: true, melding: `Waarde ${v.naam} opgeslagen.` })
      },
    })
  }

  // Een concept vaststellen: alleen de datum van de ALV en een reden (CK-256). Een versie van vóór CK-256 die nog niet is
  // ingegaan, houdt de knop Besluit wijzigen (CK-252)
  function stelVast(x) {
    const vast = x.status === 'vastgesteld'
    const versie = `versie ${nr(x)}`
    openTekstVenster(venster, {
      titel: `${x.naam}, ${versie} ${vast ? 'wijzigen' : 'vaststellen'}`, knop: vast ? 'Opslaan' : 'Vaststellen', uitleg: UITLEG_WAARDE_VAST,
      alleenBijWijziging: vast, terug: () => knopVan(vast ? 'besluit' : 'vaststellen', x.id),
      inhoud: alvBesluitHTML(x, laatsteDatum),
      opslaan: k => {
        const besluit = leesAlvBesluit(x, lijst)
        if (!besluit) return
        if (!vast) laatsteDatum = besluit.besluitdatum
        return bewaarUitVenster(k, () => bewaarIdentiteit(db, clubId, { id: x.id, oud: x, velden: { ...x, ...besluit } }),
          { ...bewaarOpties, bestaat: true, melding: vast ? `Besluit over ${x.naam} gewijzigd.` : `Versie ${nr(x)} van ${x.naam} vastgesteld.` })
      },
    })
  }

  // ── Acties in de lijst ──
  async function omzetten(k) {
    const { weg } = setNaarStuks(lijst, vandaag)
    const letOp = weg.length ? ` Let op: ${weg.join(', ')} ${weg.length === 1 ? 'staat' : 'staan'} niet meer in je nieuwste set, maar ${weg.length === 1 ? 'blijft' : 'blijven'} na het omzetten gelden tot je ${weg.length === 1 ? 'die waarde' : 'die waarden'} verwijdert.` : ''
    if (weg.length && !(await bevestig(`Omzetten naar losse waarden?${letOp}`, { ja: 'Omzetten' }))) return
    await verwijderUitLijst(k, () => zetSetOm(db, clubId, vandaag), {
      lijstEl, ok, fout, tekst: 'Je waarden staan nu los van elkaar.', laad: laadEnRender, terug: terugKnopEl,
      foutTeksten: { 'al-omgezet': 'Iemand anders heeft de waarden intussen al omgezet.' } })
  }

  async function verplaats(x, kant, k) {
    const i = stuks.indexOf(stukVan(x))
    const buur = stuks[kant === 'omhoog' ? i - 1 : i + 1]
    if (!buur) return
    const nieuw = stuks.map(w => (w === stuks[i] ? buur : w === buur ? stuks[i] : w))
    const status = el('waarden-volgorde')
    status.textContent = ''
    const uitkomst = await metOpslaan(k, () => schrijfWaardeVolgorde(db, clubId, nieuw), { soort: 'lijstactie', lijst: lijstEl, bezig: null, fout })
    if (!lijstEl.isConnected) return
    await laadEnRender()
    focusInLijst(lijstEl, kant, x.id, knopVan(kant === 'omhoog' ? 'omlaag' : 'omhoog', x.id))
    if (uitkomst === 'ok') status.textContent = `${x.naam} staat nu op plaats ${stuks.findIndex(w => w.waardeId === x.waardeId) + 1} van ${stuks.length}.`
    else meldingInBeeld(fout)
  }

  async function verwijder(x, k) {
    const meer = isSet(x) ? 'De losse waarden veranderen niet.' : identiteitGevolg(x, lijst, vandaag)
    if (!(await bevestigVerwijderen(naamVan(x), '', meer))) return
    await verwijderUitLijst(k, () => verwijderIdentiteit(db, clubId, x.id), {
      lijstEl, ok, fout, tekst: `${naamVan(x)} verwijderd.`, laad: laadEnRender, terug: terugKnopEl })
  }

  // De hele waarde met al haar versies (CK-257; Paul, 20-12-2026)
  async function archiveer(x, k) {
    const w = stukVan(x)
    const meer = [w.geldend ? 'Leden zien deze waarde dan niet meer.' : '', w.concept && w.versies.length > 1 ? 'Het concept gaat mee.' : '', 'Alles blijft bewaard en je kunt de waarde later terugzetten.'].filter(Boolean).join(' ')
    if (!(await bevestig(`${x.naam} archiveren? ${meer}`, { ja: 'Archiveren' }))) return
    await verwijderUitLijst(k, () => archiveerWaarde(db, clubId, x.waardeId, vandaagTekst()), {
      lijstEl, ok, fout, tekst: `${x.naam} gearchiveerd.`, laad: laadEnRender, terug: terugKnopEl })
  }
  async function zetTerug(x, k) {
    if (zelfdeNaam(stuks, x.naam, x.waardeId)) {
      fout.textContent = `Er is al een waarde met de naam ${x.naam}. Archiveer die eerst, of geef die een andere naam.`
      meldingInBeeld(fout)
      return
    }
    await verwijderUitLijst(k, () => archiveerWaarde(db, clubId, x.waardeId, ''), {
      lijstEl, ok, fout, tekst: `${x.naam} teruggezet.`, laad: laadEnRender, terug: () => knopVan('archiveren', x.id) || terugKnopEl() })
  }

  bindAlinea(venster)
  lijstEl.addEventListener('click', e => {
    const k = e.target.closest('[data-actie]')
    if (!k || k.getAttribute('aria-disabled') === 'true' || lijstEl.getAttribute('aria-busy') === 'true') return
    const { actie, id } = k.dataset
    if (actie === 'nieuw') return schrijf(null)
    if (actie === 'omzetten') return omzetten(k)
    const x = lijst.find(v => v.id === id)
    if (!x) return
    if (actie === 'schrijven') return schrijf(x)
    if (actie === 'vaststellen' || actie === 'besluit') return stelVast(x)
    if (actie === 'wijzigen') return schrijf(null, x)
    if (actie === 'typefout') return typefout(x)
    if (actie === 'verwijder') return verwijder(x, k)
    if (actie === 'archiveren') return archiveer(x, k)
    if (actie === 'terugzetten') return zetTerug(x, k)
    return verplaats(x, actie, k)
  })
  lijstEl.addEventListener('toggle', e => {
    const id = e.target.dataset?.waarde
    if (id && e.target.isConnected) openEerder[e.target.open ? 'add' : 'delete'](id)
  }, true)
  bindHerlaad(lijstEl, 'waarden-herlaad', laadEnRender, terugKnopEl)

  await laadEnRender()
}

// ── Kaders beheren (CK-219; via de knop Beheren op het tabblad Kaders) ─────────────────────────────────────
// Eén tabel met de documenten (per soort, dan titel), een plusregel "Document toevoegen" en twee soorten vensters:
// - document: titel, soort en openbaar (altijd te wijzigen), met daaronder de versies; nieuw = met versie 1;
// - versie: een concept is vrij te wijzigen en te verwijderen; na vaststellen alleen herzien op en de link; "Laten
//   vervallen" zet hem op vervallen; een vervallen versie is alleen te bekijken. Een nieuwe vastgestelde versie laat
//   de vorige vervallen (besluit Paul, 14-12-2026).
async function renderKadersBeheer(gebruiker) {
  if (geenBeheer(gebruiker)) return
  const tab = 'identiteit-kaders'
  document.querySelector('#app').innerHTML = idShell(tab, `
        ${meldingenHTML('kaders-ok', 'kaders-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-kaders">
          <div class="sectie-kop">
            <h2 id="sectie-kop-kaders">Kaders beheren</h2>
          </div>
          <div class="sectie-lijf">
            <div id="kaders-lijst"><p class="lijst-laden">De kaders worden geladen...</p></div>
            ${toevoegRegelHTML('kaders-plus', 'Kader toevoegen')}
          </div>
        </div>
`, true)

  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('kaders-lijst')
  const venster = maakVenster(lijstEl.closest('.sectie').parentElement)
  zoekInLijst(lijstEl, 'kaders')
  const sectieOk = el('kaders-ok')
  const sectieFout = el('kaders-fout')
  const plus = () => el('kaders-plus')

  let lijst = []
  let domeinen = []
  let vandaag = vandaagTekst()
  let open = null        // { soort: 'kader', k (of null = nieuw) } of { soort: 'versie', k, v (of null = nieuwe versie) }

  const potlood = id => lijstEl.querySelector(`[data-actie="bewerk"]:not(:disabled)[data-id="${CSS.escape(id)}"]`)
  const conceptMelding = n => `Er is al een concept (versie ${n}); open dat.`
  const statusKlasse = s => `identiteit-status ${s === 'vastgesteld' ? 'geldend' : s === 'vervallen' ? 'vervangen' : 'concept'}`

  // ── Tabel ──
  function rijHTML(k, i) {
    const cel = (label, inhoud, klasse = '') => `
          <span${klasse ? ` class="${klasse}"` : ''} role="cell"><span class="cel-label" aria-hidden="true">${label}: </span>${inhoud}</span>`
    const laatste = laatsteKaderversie(k)
    const geldend = geldendeKaderversie(k)
    return `
        <div class="structuur-rij beheer-rij afspraak-rij" role="row" data-id="${esc(k.id)}">
          <span class="cel-nr" role="cell">${i + 1}</span>
          <span class="cel-naam" role="cell">${esc(k.titel)}</span>${cel('Soort', esc(kaderSoortLabel(k.soort)), 'cel-kort')}${cel('Versie', laatste ? String(laatste.nummer) : leeg('geen versie'), 'cel-kort')}${cel('Status', laatste ? esc(VERSIE_STATUS_LABEL[laatste.status] || '') : leeg('geen versie'), `cel-kort ${laatste ? statusKlasse(laatste.status) : ''}`)}${cel('Herzien op', afsHerzienHTML(geldend, vandaag), 'cel-kort')}${cel('Openbaar', k.openbaar ? 'Ja' : leeg('nee'), 'cel-kort')}
          <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', k.id, 'bewerk', k.titel)}${wegKnopHTML(kaderKanWeg(k), k.id, k.titel, 'Heeft al een vastgestelde versie')}</div>
        </div>`
  }

  function tekenLijst() {
    if (!lijstEl.isConnected) return
    lijstEl.innerHTML = lijst.length ? domeinTabellenHTML(kadersPerDomein(lijst, domeinen), 'Kaders', `<div class="beheer-rij beheer-kop afspraak-rij" role="row"><span role="columnheader">#</span><span role="columnheader">Titel</span><span role="columnheader">Soort</span><span role="columnheader">Versie</span><span role="columnheader">Status</span><span role="columnheader">Herzien op</span><span role="columnheader">Openbaar</span><span role="columnheader"><span class="sr-only">Acties</span></span></div>`, rijHTML)
      : '<p class="lijst-leeg">Nog geen kaders.</p>'
  }

  async function laadEnRender() {
    try {
      ;[lijst, domeinen] = await Promise.all([laadKaders(db, clubId), laadStructuurelementen()])
    } catch (e) {
      console.error('Kaders laden mislukt:', e?.code)
      if (lijstEl.isConnected) {
        venster.sluit()
        lijstEl.innerHTML = laadfoutHTML('De kaders konden niet worden geladen.', 'kaders-herlaad', e, 'de kaders')
      }
      return false
    }
    vandaag = vandaagTekst()
    tekenLijst()
    return lijstEl.isConnected
  }

  // ── Velden ──
  const optie = (waarde, label, gekozen) => `<option value="${esc(waarde)}"${waarde === gekozen ? ' selected' : ''}>${esc(label)}</option>`
  const veld = (id, label, invoer, breed = false) => `
              <div class="form-groep${breed ? ' form-breed' : ''}">
                <label class="form-label" for="${id}">${label}</label>
                ${invoer}
                <span class="form-fout" id="${id}-fout"></span>
              </div>`
  const datumVeld = (id, label, waarde) => veld(id, label, `<input class="form-input" id="${id}" type="date" value="${esc(waarde || '')}" aria-describedby="${id}-fout">`)
  const linkVeld = waarde => veld('kdv-link', 'Link (optioneel)', `<input class="form-input" id="kdv-link" type="text" inputmode="url" value="${esc(waarde || '')}" maxlength="${MAX_LINK}" autocomplete="off" spellcheck="false" placeholder="Bijv. https://www.hcalphen.nl/gedragscode-versie-2.pdf" aria-describedby="kdv-link-fout">`, true)

  // Laag 1: identificatie
  const kaderVeldenHTML = w => `${
    veld('kdr-titel', 'Titel', `<input class="form-input" id="kdr-titel" type="text" value="${esc(w.titel || '')}" maxlength="${MAX_KADER_TITEL}" autocomplete="off" placeholder="Bijv. Gedragscode HCA" aria-describedby="kdr-titel-fout">`, true)}${
    veld('kdr-soort', 'Soort', `<select class="form-input" id="kdr-soort" aria-describedby="kdr-soort-fout"><option value="">Kies een soort</option>${KADER_SOORTEN.map(([k, label]) => optie(k, label, w.soort || '')).join('')}</select>`)}${
    veld('kdr-domein', 'Domein', `<select class="form-input" id="kdr-domein" aria-describedby="kdr-domein-fout">${domeinOptiesHTML(domeinen, w.domeinId)}</select>`)}
              <div class="form-groep">
                <span class="form-label">Openbaar</span>
                <div class="vink-veld">
                  <label class="soort-optie"><input type="checkbox" id="kdr-openbaar"${w.openbaar ? ' checked' : ''}> Openbaar maken</label>
                </div>
              </div>`

  // Laag 2: een versie als concept of nieuw (alles open)
  function versieVrijHTML(w) {
    const status = w.status === 'vastgesteld' ? 'vastgesteld' : 'concept'
    const radio = (k, label) => `<label class="soort-optie"><input type="radio" name="kdv-status" value="${k}"${k === status ? ' checked' : ''}> ${label}</label>`
    return `
              <div class="form-groep" role="radiogroup" aria-labelledby="kdv-status-label">
                <span class="form-label" id="kdv-status-label">Status</span>
                <div class="form-rij soort-keuze">${radio('concept', 'Concept')}${radio('vastgesteld', 'Vastgesteld')}</div>
              </div>${datumVeld('kdv-vastgesteld', 'Vastgesteld op', w.vastgesteldOp)}${
      veld('kdv-door', 'Vastgesteld door', `<select class="form-input" id="kdv-door" aria-describedby="kdv-door-fout"><option value="">Kies wie</option>${VASTGESTELD_DOOR.map(([k, label]) => optie(k, label, w.vastgesteldDoor || '')).join('')}</select>`)}${
      datumVeld('kdv-herzien', 'Herzien op (optioneel)', w.herzienOp)}${linkVeld(w.link)}`
  }
  const versieInfoHTML = (k, v, meer = '') => `
              <dl class="info-lijst">
                <dt>Kader</dt><dd>${esc(k.titel)}</dd>
                <dt>Versie</dt><dd>${v.nummer}</dd>
                <dt>Status</dt><dd>${esc(VERSIE_STATUS_LABEL[v.status] || '')}</dd>
                <dt>Vastgesteld op</dt><dd>${esc(datumVoluit(v.vastgesteldOp))}</dd>
                <dt>Vastgesteld door</dt><dd>${esc(doorLabel(v.vastgesteldDoor))}</dd>${meer}
              </dl>`
  const versieVastHTML = (k, v) => `${versieInfoHTML(k, v)}${datumVeld('kdv-herzien', 'Herzien op (optioneel)', v.herzienOp)}${linkVeld(v.link)}`
  const versieVervallenHTML = (k, v) => versieInfoHTML(k, v, `
                <dt>Herzien op</dt><dd>${v.herzienOp ? esc(datumVoluit(v.herzienOp)) : '–'}</dd>
                <dt>Link</dt><dd>${kaderOpenHTML(k.titel, v)}</dd>`)

  // De versies van een document, nieuwste eerst, elk met een potlood; de plus begint een nieuwe versie
  function versiesBlokHTML(k) {
    const n = k.versies.length
    return `
              <fieldset class="uv-blok versie-blok form-breed">
                <legend class="form-label">Versies <span class="uv-aantal">(${n})</span></legend>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span>Status</span><span>Vastgesteld op</span><span>Stuk</span><span></span></div>
                  <ol class="uv-regels" role="list">${k.versies.map(v => `
                    <li class="uv-regel">
                      <span class="uv-nr" aria-hidden="true">${v.nummer}</span>
                      <span class="vs-status ${statusKlasse(v.status)}"><span class="sr-only">Versie ${v.nummer}: </span>${esc(VERSIE_STATUS_LABEL[v.status] || '')}</span>
                      <span class="vs-datum">${v.vastgesteldOp ? esc(datumVoluit(v.vastgesteldOp)) : leeg('geen datum')}</span>
                      <span class="vs-open">${kaderOpenHTML(k.titel, v)}</span>
                      <span class="vs-acties"><button class="btn-kaart-actie btn-icoon" type="button" data-versie="${v.nummer}" aria-label="${v.status === 'vervallen' ? 'Bekijken' : 'Bewerken'}: versie ${v.nummer}">${menuIcoon('potlood')}${v.status === 'vervallen' ? '<span class="tip" aria-hidden="true">Bekijken</span>' : ''}</button></span>
                    </li>`).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg"${n ? ' hidden' : ''}>Nog geen versie.</p>
                  ${toevoegRegelHTML('', 'Versie toevoegen', ' data-versie="nieuw"')}
                </div>
              </fieldset>`
  }

  // ── Vensters ──
  function extraKnoppen(html) {
    const balk = venster.el.querySelector('.venster-knoppen')
    balk.querySelectorAll('.id-extra').forEach(b => b.remove())
    balk.querySelector('[data-venster="sluit"]').insertAdjacentHTML('beforebegin', html)
  }
  const opSluiten = () => { venster.el.querySelectorAll('.id-extra').forEach(b => b.remove()); venster.opslaanKnop.hidden = false; open = null }

  // k = het opgeslagen document of null (nieuw, met versie 1)
  function openKader(k = null) {
    venster.open({
      titel: k ? `Kader bewerken: ${k.titel}` : 'Kader toevoegen', klasse: 'pijler-bewerk-form',
      inhoud: `${kaderVeldenHTML(k || {})}${k ? versiesBlokHTML(k) : `
              <h3 class="id-versie-kop">Versie 1</h3>${versieVrijHTML({})}`}
              ${meldingenHTML(null, 'kdr-fout')}`,
      opslaan: bewaarKaderKnop,
      uitleg: UITLEG_KADER, alleenBijWijziging: !!k,
      terug: () => (k && potlood(k.id)) || plus(),
      opSluiten,
    })
    open = { soort: 'kader', k }
    extraKnoppen('')
  }

  // v = de opgeslagen versie of null (nieuwe versie van k)
  function openVersie(k, v = null) {
    const stand = v?.status || 'nieuw'
    const n = v ? v.nummer : (laatsteKaderversie(k)?.nummer || 0) + 1
    const inhoud = stand === 'vastgesteld' ? versieVastHTML(k, v) : stand === 'vervallen' ? versieVervallenHTML(k, v) : versieVrijHTML(v || {})
    venster.open({
      titel: stand === 'nieuw' ? `Nieuwe versie (${n})` : `Versie ${n} (${(VERSIE_STATUS_LABEL[stand] || '').toLowerCase()})`,
      klasse: 'pijler-bewerk-form',
      inhoud: `${stand === 'nieuw' || stand === 'concept' ? `
              <dl class="info-lijst"><dt>Kader</dt><dd>${esc(k.titel)}</dd></dl>` : ''}${inhoud}
              ${meldingenHTML(null, 'kdv-fout')}`,
      opslaan: knop => (knop.dataset.venster === 'verwijder' ? verwijderConcept(knop) : knop.dataset.venster === 'vervallen' ? laatVervallen(knop) : bewaarVersieKnop(knop)),
      uitleg: stand === 'vastgesteld' ? UITLEG_KADERVERSIE_VAST : stand === 'vervallen' ? UITLEG_KADERVERSIE_VERVALLEN : UITLEG_KADERVERSIE,
      terug: () => potlood(k.id) || plus(), alleenBijWijziging: !!v,
      opSluiten,
    })
    open = { soort: 'versie', k, v }
    venster.opslaanKnop.hidden = stand === 'vervallen'
    extraKnoppen(stand === 'vastgesteld' ? '<button class="btn gevaar id-extra" type="button" data-venster="vervallen">Laten vervallen</button>'
      : stand === 'concept' ? '<button class="btn gevaar id-extra" type="button" data-venster="verwijder">Verwijderen</button>' : '')
  }

  // ── Formulieren lezen ──
  const leesKader = () => kaderVelden({ titel: el('kdr-titel')?.value, soort: el('kdr-soort')?.value || '', domeinId: el('kdr-domein')?.value || '', openbaar: !!el('kdr-openbaar')?.checked })
  // basis = de opgeslagen versie (vastgesteld: alleen herzien op en link lezen) of {}
  function leesVersie(basis = {}) {
    const herzien = el('kdv-herzien')
    const vastgesteld = el('kdv-vastgesteld')
    const vast = basis.status === 'vastgesteld'
    const status = vast ? 'vastgesteld' : venster.lijf.querySelector('input[name="kdv-status"]:checked')?.value === 'vastgesteld' ? 'vastgesteld' : 'concept'
    return {
      ...versieVelden({
        ...basis, status, herzienOp: herzien?.value || '', link: el('kdv-link')?.value,
        ...(vast ? {} : { vastgesteldOp: vastgesteld?.value || '', vastgesteldDoor: el('kdv-door')?.value || '' }),
      }),
      herzienHalf: !!herzien?.validity?.badInput, vastgesteldHalf: !vast && !!vastgesteld?.validity?.badInput,
    }
  }
  const versieRegels = (f, vast) => [...(vast ? [] : [['kdv-vastgesteld', 'kdv-vastgesteld-fout', f.vastgesteldOp || ''], ['kdv-door', 'kdv-door-fout', f.vastgesteldDoor || '']]),
    ['kdv-herzien', 'kdv-herzien-fout', f.herzienOp || ''], ['kdv-link', 'kdv-link-fout', f.link || '']]
  const zelfde = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const zonderHalf = ({ herzienHalf, vastgesteldHalf, ...v }) => v

  // Na opslaan: lijst opnieuw, focus op het potlood, melding
  async function naOpslaan(uitkomst, wegMelding, id, tekst) {
    venster.sluit()
    await laadEnRender()
    if (uitkomst === 'weg') {
      stilFocus(plus())
      zetNaVenster(sectieFout, wegMelding)
      return
    }
    stilFocus((id && potlood(id)) || plus())
    toonOk(sectieOk, tekst)
    meldingInBeeld(sectieOk)
  }

  // ── Document opslaan en verwijderen ──
  async function bewaarKaderKnop(knop) {
    const { k } = open
    const formFout = el('kdr-fout')
    const w = leesKader()
    const f = kaderFouten(w, new Set(domeinen.map(d => d.id)))
    const versie = k ? null : leesVersie()
    const fv = versie ? versieFouten(versie) : {}
    formFout.textContent = ''
    if (!valideerVelden([['kdr-titel', 'kdr-titel-fout', f.titel || ''], ['kdr-soort', 'kdr-soort-fout', f.soort || ''], ['kdr-domein', 'kdr-domein-fout', f.domeinId || ''], ...(versie ? versieRegels(fv, false) : [])])) return
    if (k && zelfde(w, kaderVelden(k))) {
      venster.sluit()
      stilFocus(potlood(k.id) || plus())
      return
    }
    const wegMelding = document.createElement('div')
    let id = k?.id || null
    const uitkomst = await metOpslaan(knop, async () => {
      id = await bewaarKader(db, clubId, { id, velden: w, versie: versie ? zonderHalf(versie) : null })
    }, { fout: formFout, weg: k ? wegMelding : formFout })
    if (!lijstEl.isConnected || uitkomst === 'fout' || (uitkomst === 'weg' && !k)) return
    await naOpslaan(uitkomst, wegMelding, id, k ? `Kader ${w.titel} opgeslagen.` : versie.status === 'vastgesteld' ? `Kader ${w.titel} toegevoegd en versie 1 vastgesteld.` : `Kader ${w.titel} toegevoegd met een concept van versie 1.`)
  }

  async function verwijder(kader, knop) {
    if (!(await bevestigVerwijderen('Kader', kader.titel, `${kader.versies.length ? 'Het concept van versie 1 gaat mee. ' : ''}Het bestand achter de link blijft bestaan.`))) return
    await verwijderUitLijst(knop, () => verwijderKader(db, clubId, kader.id), {
      lijstEl, ok: sectieOk, fout: sectieFout, tekst: `Kader ${kader.titel} verwijderd.`, laad: laadEnRender, terug: plus,
      foutTeksten: { 'heeft-versies': 'Er is niets verwijderd. Dit kader heeft intussen een vastgestelde versie en kan niet meer weg. Laat die versie vervallen als het stuk niet meer geldt.' } })
  }

  // ── Versie opslaan, verwijderen en laten vervallen ──
  async function bewaarVersieKnop(knop) {
    const { k, v: oud } = open
    const vast = oud?.status === 'vastgesteld'
    const formFout = el('kdv-fout')
    const v = leesVersie(oud || {})
    const vorige = !vast && v.status === 'vastgesteld' ? geldendeKaderversie(k) : null
    const f = versieFouten(v, vorige && vorige.nummer !== oud?.nummer ? vorige : null)
    formFout.textContent = ''
    if (!valideerVelden(versieRegels(f, vast))) return
    if (oud && zelfde({ ...zonderHalf(v), nummer: oud.nummer }, versieVelden(oud))) {
      venster.sluit()
      stilFocus(potlood(k.id) || plus())
      return
    }
    if (!oud && conceptKaderversie(k)) {
      formFout.textContent = conceptMelding(conceptKaderversie(k).nummer)
      return
    }
    if (vorige && !(await bevestig(`Bij vaststellen vervalt versie ${vorige.nummer}, vastgesteld op ${datumVoluit(vorige.vastgesteldOp)}. Doorgaan?`, { titel: 'Nieuwe versie vaststellen', ja: 'Vaststellen' }))) return

    const wegMelding = document.createElement('div')
    let n = oud?.nummer || null
    let code = ''
    const uitkomst = await metOpslaan(knop, async () => {
      try { n = await bewaarVersie(db, clubId, k.id, { nummer: n, velden: zonderHalf(v) }) } catch (e) { code = e?.code || ''; throw e }
    }, { fout: formFout, weg: wegMelding })
    if (!lijstEl.isConnected) return
    if (uitkomst === 'fout') {
      if (code === 'concept-bestaat' || code === 'versie-bestaat') formFout.textContent = 'Iemand anders heeft intussen een versie toegevoegd. Sluit het venster en open het kader opnieuw.'
      return
    }
    await naOpslaan(uitkomst, wegMelding, k.id, vast ? `Versie ${n} van ${k.titel} opgeslagen.`
      : v.status === 'vastgesteld' ? (vorige ? `Versie ${n} van ${k.titel} vastgesteld; versie ${vorige.nummer} is vervallen.` : `Versie ${n} van ${k.titel} vastgesteld.`)
      : `Concept van versie ${n} van ${k.titel} opgeslagen.`)
  }

  async function verwijderConcept(knop) {
    const { k, v } = open
    if (!(await bevestigVerwijderen(`Concept van versie ${v.nummer} van`, k.titel))) return
    el('kdv-fout').textContent = ''
    const wegMelding = document.createElement('div')
    const uitkomst = await metOpslaan(knop, () => verwijderVersie(db, clubId, k.id, v.nummer), { fout: el('kdv-fout'), weg: wegMelding })
    if (!lijstEl.isConnected || uitkomst === 'fout') return
    await naOpslaan(uitkomst, wegMelding, k.id, `Concept van versie ${v.nummer} van ${k.titel} verwijderd.`)
  }

  async function laatVervallen(knop) {
    const { k, v } = open
    if (!(await bevestig(`Versie ${v.nummer} van ${k.titel} laten vervallen? Het kader staat daarna niet meer op het tabblad Kaders, tot er een nieuwe versie is vastgesteld. Dit kan niet ongedaan worden gemaakt.`, { titel: 'Versie laten vervallen', ja: 'Laten vervallen' }))) return
    el('kdv-fout').textContent = ''
    const wegMelding = document.createElement('div')
    const uitkomst = await metOpslaan(knop, () => laatVersieVervallen(db, clubId, k.id, v.nummer), { fout: el('kdv-fout'), weg: wegMelding })
    if (!lijstEl.isConnected || uitkomst === 'fout') return
    await naOpslaan(uitkomst, wegMelding, k.id, `Versie ${v.nummer} van ${k.titel} vervallen.`)
  }

  // ── Klikken in het venster: een versie openen of een nieuwe beginnen ──
  venster.el.addEventListener('click', async e => {
    const knop = e.target.closest('[data-versie]')
    if (!knop || open?.soort !== 'kader' || !open.k) return
    const { k } = open
    const nieuw = knop.dataset.versie === 'nieuw'
    const concept = conceptKaderversie(k)
    if (nieuw && concept) {
      el('kdr-fout').textContent = conceptMelding(concept.nummer)
      return
    }
    if (!zelfde(leesKader(), kaderVelden(k)) && !(await bevestig('Je wijziging aan het kader is nog niet opgeslagen. Toch verder naar de versie?', { ja: 'Verder' }))) return
    openVersie(k, nieuw ? null : k.versies.find(v => String(v.nummer) === knop.dataset.versie) || null)
    venster.el.scrollTop = 0
    venster.el.focus()
  })

  // ── Plusregel en potloden ──
  plus().addEventListener('click', () => openKader())
  lijstEl.addEventListener('click', e => {
    const knop = e.target.closest('[data-actie]')
    if (!knop || knop.getAttribute('aria-disabled') === 'true') return
    const k = lijst.find(x => x.id === knop.dataset.id)
    if (k && knop.dataset.actie === 'verwijder') verwijder(k, knop)
    else if (k) openKader(k)
  })
  bindHerlaad(lijstEl, 'kaders-herlaad', laadEnRender, plus)

  await laadEnRender()
}

// ── Bibliotheek beheren (CK-211b; sinds CK-212 via de knop Beheren op de Bibliotheek) ───────────────────────────────────────────
// Eén tabel met alle documenten (per domein, dan op titel), een venster per document en een plusregel. Een document mag
// (nog) zonder link (besluit Paul, 13-12-2026); een link mag elk webadres zijn (CK-279).

async function renderBibliotheekBeheer(gebruiker) {
  if (geenBeheer(gebruiker, 'bibliotheek')) return
  document.querySelector('#app').innerHTML = appShellHTML({ actief: 'bibliotheek', kruimels: [['Home', 'home'], ['Bibliotheek', 'bibliotheek'], ['Documenten', 'bibliotheek'], ['Beheren']], inhoud: `
${enkelTabKop('Bibliotheek', 'Bibliotheek', 'bibliotheekbeheer', 'Documenten', terugKnop('bibliotheek', 'Documenten'))}
        ${meldingenHTML('bibliotheek-ok', 'bibliotheek-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-bibliotheek">
          <div class="sectie-kop">
            <h2 id="sectie-kop-bibliotheek">Documenten beheren</h2>
          </div>
          <div class="sectie-lijf">
            <div id="bibliotheek-lijst"><p class="lijst-laden">De documenten worden geladen...</p></div>
            ${toevoegRegelHTML('bibliotheek-plus', 'Document toevoegen')}
          </div>
        </div>
` })

  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('bibliotheek-lijst')
  const venster = maakVenster(lijstEl.closest('.sectie').parentElement)
  zoekInLijst(lijstEl, 'documenten')
  const sectieOk = el('bibliotheek-ok')
  const sectieFout = el('bibliotheek-fout')
  const plus = () => el('bibliotheek-plus')

  let lijst = []
  let domeinen = []
  let open = null        // het opgeslagen document of null (nieuw)

  const potlood = id => lijstEl.querySelector(`[data-actie="bewerk"]:not(:disabled)[data-id="${CSS.escape(id)}"]`)

  // ── Tabel ──
  function rijHTML(x, i) {
    const cel = (label, inhoud, klasse = '') => `
          <span${klasse ? ` class="${klasse}"` : ''} role="cell"><span class="cel-label" aria-hidden="true">${label}: </span>${inhoud}</span>`
    return `
        <div class="structuur-rij beheer-rij bibliotheek-rij" role="row" data-id="${esc(x.id)}">
          <span class="cel-nr" role="cell">${i + 1}</span>
          <span class="cel-naam" role="cell">${esc(x.titel)}</span>${cel('Soort', esc(soortLabel(x.soort)))}${cel('Link', x.link ? 'Ja' : leeg('nog geen link'), 'cel-kort')}${cel('Openbaar', x.openbaar ? 'Ja' : leeg('nee'), 'cel-kort')}
          <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', x.id, 'bewerk', x.titel)}${actieKnopHTML('verwijder', x.id, 'verwijder', x.titel)}</div>
        </div>`
  }

  function tekenLijst() {
    if (!lijstEl.isConnected) return
    lijstEl.innerHTML = lijst.length ? domeinTabellenHTML(documentenPerDomein(lijst, domeinen), 'Documenten', `<div class="beheer-rij beheer-kop bibliotheek-rij" role="row"><span role="columnheader">#</span><span role="columnheader">Titel</span><span role="columnheader">Soort</span><span role="columnheader">Link</span><span role="columnheader">Openbaar</span><span role="columnheader"><span class="sr-only">Acties</span></span></div>`, rijHTML)
      : '<p class="lijst-leeg">Nog geen documenten.</p>'
  }

  async function laadEnRender() {
    try {
      ;[lijst, domeinen] = await Promise.all([laadDocumenten(db, clubId), laadStructuurelementen(), laadSoorten('documentsoorten')])
    } catch (e) {
      console.error('Bibliotheek laden mislukt:', e?.code)
      if (lijstEl.isConnected) {
        venster.sluit()
        lijstEl.innerHTML = laadfoutHTML('De documenten konden niet worden geladen.', 'bibliotheek-herlaad', e, 'de documenten')
      }
      return false
    }
    tekenLijst()
    return lijstEl.isConnected
  }

  // ── Venster ──
  function openVenster(x = null) {
    const w = x || { titel: '', soort: '', domeinId: '', link: '', openbaar: false }
    venster.open({
      titel: x ? `Document bewerken: ${x.titel}` : 'Document toevoegen', klasse: 'pijler-bewerk-form', alleenBijWijziging: !!x,
      inhoud: `
              <div class="form-groep form-breed">
                <label class="form-label" for="bib-titel">Titel</label>
                <input class="form-input" id="bib-titel" type="text" value="${esc(w.titel)}" maxlength="${MAX_TITEL}" autocomplete="off" placeholder="Bijv. Statuten HCA" aria-describedby="bib-titel-fout">
                <span class="form-fout" id="bib-titel-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="bib-soort">Soort</label>
                <select class="form-input" id="bib-soort" aria-describedby="bib-soort-fout"><option value="">Kies een soort</option>${soortOptiesHTML('documentsoorten', w.soort)}</select>
                <span class="form-fout" id="bib-soort-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="bib-domein">Domein</label>
                <select class="form-input" id="bib-domein" aria-describedby="bib-domein-fout">${domeinOptiesHTML(domeinen, w.domeinId)}</select>
                <span class="form-fout" id="bib-domein-fout"></span>
              </div>
              <div class="form-groep form-breed">
                <label class="form-label" for="bib-link">Link (optioneel)</label>
                <input class="form-input" id="bib-link" type="text" inputmode="url" value="${esc(w.link)}" maxlength="${MAX_LINK}" autocomplete="off" spellcheck="false" placeholder="Bijv. https://www.hcalphen.nl/statuten" aria-describedby="bib-link-fout">
                <span class="form-fout" id="bib-link-fout"></span>
              </div>
              <div class="form-groep">
                <span class="form-label" id="bib-openbaar-label">Openbaar</span>
                <div class="vink-veld">
                  <label class="soort-optie"><input type="checkbox" id="bib-openbaar"${w.openbaar ? ' checked' : ''}> Openbaar maken</label>
                </div>
              </div>
              ${meldingenHTML(null, 'bib-fout')}`,
      opslaan: bewaar, uitleg: UITLEG_DOCUMENT,
      terug: () => (x && potlood(x.id)) || plus(),
      opSluiten: () => { open = null },
    })
    open = x
  }

  const leesFormulier = () => documentVelden({
    titel: el('bib-titel')?.value, soort: el('bib-soort')?.value, domeinId: el('bib-domein')?.value,
    link: el('bib-link')?.value, openbaar: !!el('bib-openbaar')?.checked,
  })
  const zelfde = (v, x) => ['titel', 'soort', 'domeinId', 'link', 'openbaar'].every(k => v[k] === (k === 'openbaar' ? x.openbaar === true : x[k]))

  async function bewaar(knop) {
    const x = open
    const formFout = el('bib-fout')
    const v = leesFormulier()
    const f = documentFouten(v, new Set(domeinen.map(d => d.id)))
    formFout.textContent = ''
    if (!valideerVelden([
      ['bib-titel', 'bib-titel-fout', f.titel || ''], ['bib-soort', 'bib-soort-fout', f.soort || ''],
      ['bib-domein', 'bib-domein-fout', f.domeinId || ''], ['bib-link', 'bib-link-fout', f.link || ''],
    ])) return
    if (x && zelfde(v, x)) {
      venster.sluit()
      stilFocus(potlood(x.id) || plus())
      return
    }
    const wegMelding = document.createElement('div')
    let id = x?.id || null
    const uitkomst = await metOpslaan(knop, async () => {
      id = await bewaarDocument(db, clubId, { id: x?.id || null, velden: v })
    }, { fout: formFout, weg: x ? wegMelding : formFout })
    if (!lijstEl.isConnected || uitkomst === 'fout') return
    if (uitkomst === 'weg' && !x) return
    venster.sluit()
    await laadEnRender()
    if (uitkomst === 'weg') {
      stilFocus(plus())
      zetNaVenster(sectieFout, wegMelding)
      return
    }
    stilFocus(potlood(id) || plus())
    toonOk(sectieOk, `Document ${v.titel} ${x ? 'opgeslagen' : 'toegevoegd'}.`)
    meldingInBeeld(sectieOk)
  }

  async function verwijder(x, knop) {
    if (!(await bevestigVerwijderen('Document', x.titel, 'Het bestand achter de link blijft bestaan.'))) return
    await verwijderUitLijst(knop, () => verwijderDocument(db, clubId, x.id), {
      lijstEl, ok: sectieOk, fout: sectieFout, tekst: `Document ${x.titel} verwijderd.`, laad: laadEnRender, terug: plus })
  }

  // ── Plusregel en potloden ──
  plus().addEventListener('click', () => openVenster())
  lijstEl.addEventListener('click', e => {
    const knop = e.target.closest('[data-actie]')
    if (!knop || knop.getAttribute('aria-disabled') === 'true') return
    const x = lijst.find(d => d.id === knop.dataset.id)
    if (x && knop.dataset.actie === 'verwijder') verwijder(x, knop)
    else if (x) openVenster(x)
  })
  bindHerlaad(lijstEl, 'bibliotheek-herlaad', laadEnRender, plus)

  await laadEnRender()
}

// ── Instellingen → Keuzelijsten (CK-193; daarvoor het tabblad Keuzelijsten onder Club, CK-186) ─────────────────────
// Een tabel met de keuzelijsten van de club, één regel per lijst. Welke lijsten er zijn, ligt vast in de app: een lijst
// toevoegen of weghalen kan niet. De opties van een lijst beheer je in het venster van die lijst, en Opslaan bewaart alles
// in één keer. Clubrollen (commissierollen, CK-183), Soorten activiteiten en Soorten documenten (CK-221). Met het vinkje is een rol ook een bestuursfunctie:
// eindverantwoordelijke van een domein, bestuursfunctie van een commissie of eerste aanspreekpunt van een project of samenwerking.
// Een rol in gebruik kan niet weg, en het vinkje kan niet uit zolang de rol ergens als bestuursfunctie gekozen is.

const BRON_WOORD = { domeinen: ['domein', 'domeinen'], ...Object.fromEntries(Object.entries(SOORT_ONDERDEEL).map(([k, c]) => [k, [c.enkel, c.meer]])) }
const functieDelen = g => FUNCTIE_BRONNEN.filter(k => g[k]).map(k => `${g[k]} ${BRON_WOORD[k][g[k] === 1 ? 0 : 1]}`)
const enLijst = delen => (delen.length < 2 ? delen.join('') : `${delen.slice(0, -1).join(', ')} en ${delen[delen.length - 1]}`)
// 'eindverantwoordelijke van 2 domeinen', 'bestuursfunctie van 1 commissie en eerste aanspreekpunt van 3 projecten'
const FUNCTIE_WOORD = { domeinen: 'eindverantwoordelijke', commissies: 'bestuursfunctie' }
function functieGebruikTekst(g) {
  const los = ['domeinen', 'commissies'].filter(k => g[k]).map(k => `${FUNCTIE_WOORD[k]} van ${functieDelen({ [k]: g[k] })[0]}`)
  const rest = functieDelen({ ...g, domeinen: 0, commissies: 0 })
  return enLijst([...los, ...(rest.length ? [`eerste aanspreekpunt van ${enLijst(rest)}`] : [])])
}
// Korte tekst in de melding als een rol in gebruik is: 'bestuursfunctie bij 2 domeinen; rol bij 3 commissies'. Leeg = niet in gebruik.
function rolGebruikKort(g) {
  return [
    alsBestuursfunctie(g) ? `bestuursfunctie bij ${enLijst(functieDelen(g))}` : '',
    g.rolBij ? `rol bij ${commissiesTekst(g.rolBij)}` : '',
    g.themas ? `aanspreekpunt van ${themasTekst(g.themas)}` : '',
  ].filter(Boolean).join('; ')
}
const rolInGebruik = g => !!(alsBestuursfunctie(g) || g.rolBij || g.themas)

const UITLEG_KEUZELIJST_ROLLEN = uitlegTekst(
  'Een rol is een taak in het bestuur of in een commissie, zoals voorzitter of secretaris. Je kiest de rollen bij een commissie.',
  'Met het vinkje bestuursfunctie kun je de rol ook kiezen als eindverantwoordelijke van een domein, als bestuursfunctie van een commissie of als eerste aanspreekpunt van een project of samenwerking.',
  'Een rol die in gebruik is, kan niet weg.',
  'Opslaan bewaart alle wijzigingen in één keer.')

// CK-221: de soortlijsten. Per lijst de naam in de tabel, de uitleg, het voorbeeld en het woord voor het gebruik.
const SOORTLIJST_INFO = {
  activiteitsoorten: {
    titel: 'Soorten activiteiten', voorbeeld: 'Toernooi', gebruik: ['activiteit', 'activiteiten'],
    uitleg: uitlegTekst(
      'Met de soort deel je activiteiten in, zoals toernooi of bijeenkomst. Je kiest de soort bij een activiteit op het Seizoensplan.',
      'Een nieuwe naam geldt meteen voor alle activiteiten van die soort.',
      'Een soort die in gebruik is, kan niet weg. Er blijft altijd minstens één soort.',
      'Opslaan bewaart alle wijzigingen in één keer.'),
  },
  documentsoorten: {
    titel: 'Soorten documenten', voorbeeld: 'Beleidsstuk', gebruik: ['document', 'documenten'],
    uitleg: uitlegTekst(
      'Met de soort deel je documenten in de Bibliotheek in, zoals beleidsstuk of jaarverslag.',
      'Een nieuwe naam geldt meteen voor alle documenten van die soort. De soorten bij Kaders liggen vast en staan hier niet.',
      'Een soort die in gebruik is, kan niet weg. Er blijft altijd minstens één soort.',
      'Opslaan bewaart alle wijzigingen in één keer.'),
  },
}
const soortenTekst = n => (n === 1 ? '1 soort' : `${n} soorten`)

const ROL_FOUT_REGEL = {
  'rol-intussen-weg': 'Deze rol is intussen door iemand anders verwijderd. Klik op Opslaan om hem opnieuw toe te voegen, of haal deze regel weg.',
  'rol-dubbel-vers': 'Er is al een rol met deze naam. Kies een andere naam, of haal deze regel weg.',
}

// Instellingen met tabbladen Beheerpagina's en Keuzelijsten (Paul, 18-12-2026; eerst Keuzelijsten, Seizoenen en Beheer).
// Beheerpagina's is een lijst van alle onderdelen die je kunt beheren, zoals vroeger het menu Beheer; elke regel leidt
// naar het beheer binnen de pagina (CK-212, CK-217). Seizoenen heeft geen eigen pagina en opent daarom hier, met Terug.
const INST_TABBLADEN = [['instellingen', "Beheerpagina's"], ['instellingen-keuzelijsten', 'Keuzelijsten'], ['instellingen-gebruikers', 'Gebruikers'], ['instellingen-backup', 'Back-up']]
const instShell = (tab, inhoud, onderdeel = '') => {
  const naam = INST_TABBLADEN.find(([id]) => id === tab)[1]
  return appShellHTML({
    actief: 'instellingen',
    kruimels: [['Home', 'home'], ['Instellingen', 'instellingen'], ...(onderdeel ? [[naam, tab], [onderdeel]] : [[naam]])],
    inhoud: `
        <div class="tab-kop">
          <h1 class="pagina-titel">Instellingen</h1>
        <nav class="tabbladen" aria-label="Instellingen">${INST_TABBLADEN.map(([id, t]) =>
          `<a href="#/${id}" class="tabblad" data-nav="${id}"${id === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${onderdeel ? terugKnop(tab, naam) : ''}
        </div>
${inhoud}`,
  })
}

// ── Visie en strategie beheren (CK-260; Paul, 20-12-2026) ─────────────────────────────────────────────────────────────
// Zelfde opzet als Waarden beheren: één wit blok per ambitie, met haar strategische doelen en tactieken erin. De ALV stelt
// het hele blok in één keer vast. Wijzigen maakt een concept van het hele blok; daarin heeft elke regel eigen knoppen. Wat
// nog in de oude vorm staat (CK-222a), zet een beheerder hier om.
const UITLEG_AMBITIE = uitlegTekst(`Een ambitie zegt waar de club in 2030 staat. Titel: maximaal ${MAX_KOERS_TITEL} tekens. Beschrijving: maximaal ${MAX_KOERS_TEKST} tekens. Alles zonder namen van personen.`,
  'Je slaat een concept op. Alleen beheerders zien het. Doelen en tactieken voeg je daarna toe in het blok. Vaststellen is een aparte stap.')
const UITLEG_ONDERDEEL = uitlegTekst('Een strategisch doel hoort bij deze ambitie, een tactiek bij één strategisch doel. De laag kies je bij toevoegen; daarna ligt hij vast.',
  `Titel: maximaal ${MAX_KOERS_TITEL} tekens. Beschrijving en meetbaar resultaat: maximaal ${MAX_KOERS_TEKST} tekens. Alles zonder namen van personen.`)
const UITLEG_AMBITIE_TYPEFOUT = uitlegTekst('Deze versie is vastgesteld. Herstel hier alleen een typefout, per regel. Verandert de inhoud, kies dan het potlood (Wijzigen).')
const UITLEG_AMBITIE_VAST = uitlegTekst('De ambitie wordt vastgesteld met alle doelen en tactieken eronder. De andere ambities veranderen niet.',
  'Vastgesteld: de datum van de ALV die het besluit nam. Vanaf die dag geldt deze versie.', UITLEG_ID_REDEN)

async function renderKoersVisieBeheer(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = koersShell('koers-visie', `
        ${meldingenHTML('koers-ok', 'koers-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-koers">
          <div class="sectie-kop">
            <h2 id="sectie-kop-koers">Visie en strategie beheren</h2>
          </div>
          <div class="sectie-lijf" id="koers-lijst" data-id-tabel><p class="lijst-laden">De visie en strategie worden geladen...</p></div>
          <p class="sr-only" id="koers-volgorde" role="status"></p>
        </div>
`, true)
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('koers-lijst')
  const venster = maakVenster(lijstEl.closest('.sectie').parentElement)
  const ok = el('koers-ok')
  const fout = el('koers-fout')
  let laatsteDatum = ''           // de datum van het vorige besluit: scheelt invullen als je er meer achter elkaar vaststelt
  let lijst = []                  // alle versies van ambities
  let stuks = []
  let archief = []
  let visies = []                 // de hele visies van vóór CK-254
  let oudBewaard = false          // is er nog een ambitie in de oude vorm?
  let oudeVorm = null             // { mist } zolang er nog niet is omgezet
  const openEerder = new Set()
  let vandaag = vandaagTekst()

  // deel: het id van een doel of tactiek in de versie id
  const knopVan = (actie, id = '', deel = '') => lijstEl.querySelector(`[data-actie="${actie}"]:not(:disabled)${id ? `[data-id="${CSS.escape(id)}"]` : ''}${deel ? `[data-deel="${CSS.escape(deel)}"]` : ''}`)
  const terugKnopEl = () => knopVan('vaststellen') || knopVan('nieuw') || lijstEl.querySelector('button:not(:disabled)')
  const bewaarOpties = { venster, lijstEl, ok, fout, laad: () => laadEnRender(), terug: terugKnopEl }
  const lijstOpties = { lijstEl, ok, fout, laad: () => laadEnRender(), terug: terugKnopEl }
  const stukVan = x => stuks.find(w => w.waardeId === x.ambitieId)
  const nr = x => versieNummer(x, lijst)
  const naamVan = x => `${x.status === 'vastgesteld' ? 'Versie' : 'Concept van versie'} ${nr(x)} van ${x.titel}`
  const kopVan = w => w.geldend || w.concept || w.komend[0] || w.versies[0]
  const vol = () => stuks.length >= MAX_AMBITIES
  const VOL = `Je hebt al ${MAX_AMBITIES} ambities, het maximum`
  const velden = x => { const { id, ...v } = x; return v }
  const bewaar = (x, extra) => bewaarIdentiteit(db, clubId, { id: x.id, oud: x, velden: { ...velden(x), ...extra } })

  // ── Scherm ──
  const actieKnop = (actie, x, reden = '') => actieKnopHTML(actie, x.id, actie, x.titel, '', reden)
  const pijl = (actie, kant, x, uit, deel = '', naam = x.titel) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-actie="${actie}" data-id="${esc(x.id)}"${deel ? ` data-deel="${esc(deel)}"` : ''} aria-label="${kant === 'omhoog' ? 'Omhoog' : 'Omlaag'}: ${esc(naam)}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${kant}`)}</button>`
  const wegKnop = x => versieWegHTML(x, lijst, naamVan(x))
  // knoppen: naast de plus, op de versieregel
  function conceptHTML(x, kop, plaats, knoppen) {
    const delen = x.onderdelen
    const heeftVol = delen.length >= MAX_ONDERDELEN
    const bijOnderdeel = o => {
      const broers = delen.filter(b => b.bovenId === o.bovenId)
      const i = broers.findIndex(b => b.id === o.id)
      const extra = ` data-deel="${esc(o.id)}"`
      return (broers.length > 1 ? pijl('deel-omhoog', 'omhoog', x, i === 0, o.id, o.titel) + pijl('deel-omlaag', 'omlaag', x, i === broers.length - 1, o.id, o.titel) : '')
        + actieKnopHTML('deel', x.id, 'bewerk', o.titel, extra) + actieKnopHTML('deel-weg', x.id, 'verwijder', o.titel, extra)
    }
    return ambitieVersieHTML(x, kop.titel, lijst, { nr: plaats, nieuw: true, tov: stukVan(x).geldend, bijTekst: actieKnopHTML('schrijven', x.id, 'bewerk', x.titel), bijOnderdeel,
      knoppen: actieKnopHTML('deel-nieuw', x.id, 'toevoegen', x.titel, '', heeftVol ? `Er staan al ${MAX_ONDERDELEN} doelen en tactieken, het maximum` : '') + knoppen })
  }
  function blokHTML(w, i) {
    const kop = kopVan(w)
    const plaats = i + 1
    const bezet = w.concept ? 'Er is al een concept van deze ambitie' : ''
    // Eén rij pictogrammen op de versieregel, zoals bij Waarden beheren (CK-263, CK-265)
    const pijlen = stuks.length > 1 ? pijl('omhoog', 'omhoog', kop, i === 0) + pijl('omlaag', 'omlaag', kop, i === stuks.length - 1) : ''
    const knoppenVan = x => (x === w.concept ? actieKnop('vaststellen', x)
      : actieKnop('typefout', x) + (x === w.geldend ? actieKnop('wijzigen', x, bezet) : actieKnop('besluit', x)))
    const rij = x => {
      const knoppen = (x === kop ? pijlen + knoppenVan(x) + actieKnop('archiveren', x) : knoppenVan(x)) + wegKnop(x)
      return x === w.concept ? conceptHTML(x, kop, plaats, knoppen) : ambitieVersieHTML(x, kop.titel, lijst, { nr: plaats, knoppen, nieuw: x !== w.geldend })
    }
    return ambitieBlokHTML(w, kop, plaats, [w.geldend, ...w.komend, w.concept].filter(Boolean).map(rij).join(''), {
      versies: lijst, open: openEerder.has(w.waardeId) })
  }
  const archiefHTML = w => {
    const x = kopVan(w)
    return `
                <li class="id-rij"><p class="waarde-naam">${esc(x.titel)}</p>${x.beschrijving ? `<p class="missie-nu">${esc(x.beschrijving)}</p>` : ''}${
  idBesluitCel(`${x.status === 'vastgesteld' ? `Versie ${nr(x)}, vastgesteld: ${esc(datumVoluit(x.besluitdatum))}` : 'Concept, nooit vastgesteld'}. Gearchiveerd: ${esc(datumVoluit(w.gearchiveerd))}`,
    oudeVorm ? '' : actieKnop('terugzetten', x, vol() ? VOL : ''))}</li>`
  }

  function teken() {
    if (!lijstEl.isConnected) return
    if (oudeVorm) {
      lijstEl.innerHTML = `
            <section class="missie-blok concept">
              <h3 class="id-versie-kop">Een blok per ambitie</h3>
              <p class="missie-tekst">Je ambities, doelen en tactieken staan nu nog los van elkaar. Zet ze om, dan is elke ambitie met haar doelen en tactieken één blok dat de ALV in één keer vaststelt. Wat is vastgesteld, houdt hetzelfde besluit. Hieronder zie je hoe het wordt.</p>
              <div class="missie-voet"><button class="btn opslaan" type="button" data-actie="omzetten">Omzetten naar blokken</button></div>
            </section>
            ${stuks.map((w, i) => ambitieBlokHTML(w, kopVan(w), i + 1, [w.geldend, ...w.komend, w.concept].filter(Boolean).map(x =>
    ambitieVersieHTML(x, kopVan(w).titel, lijst, { nr: i + 1, nieuw: x !== w.geldend, tov: x === w.concept ? w.geldend : null })).join(''), { versies: lijst })).join('')}${idGroepHTML('Gearchiveerd', archief.map(archiefHTML))}${oudeVisiesHTML()}`
      return
    }
    lijstEl.innerHTML = [
      stuks.length ? '' : '<div class="leeg-blok"><p>Er zijn nog geen ambities.</p></div>',
      stuks.map(blokHTML).join(''),
      toevoegRegelHTML('', 'Ambitie toevoegen', ' data-actie="nieuw"', vol() ? VOL : ''),
      idGroepHTML('Gearchiveerd', archief.map(archiefHTML)),
      oudeVisiesHTML(),
    ].join('')
  }

  // De visies van vóór CK-254, als één document: alleen nog na te lezen
  const oudeVisiesHTML = () => (visies.length ? `<div class="oude-visies">${versiesKnop('data-actie="oude-visies"', 'Oude visies')}</div>` : '')

  async function laadEnRender() {
    let koers, versies
    try {
      ;[koers, visies, versies] = await Promise.all([laadKoers(db, clubId), laadVisie(db, clubId), laadIdentiteit(db, clubId)])
    } catch (e) {
      console.error('Visie en strategie laden mislukt:', e?.code)
      if (lijstEl.isConnected) {
        venster.sluit()
        lijstEl.innerHTML = laadfoutHTML('De visie en strategie konden niet worden geladen.', 'koers-herlaad', e, 'de visie en strategie')
      }
      return false
    }
    vandaag = vandaagTekst()
    oudBewaard = koers.some(x => x.laag === 'ambitie')
    oudeVorm = omTeZetten(koers, versies) ? visieNaarBlokken(koers, visies, versies, vandaag) : null
    lijst = ambitieversies(koers, visies, versies, vandaag)
    stuks = waardenPerStuk(lijst, vandaag, 'ambitie')
    archief = waardenArchief(lijst, vandaag, 'ambitie')
    teken()
    return lijstEl.isConnected
  }

  // ── Velden ──
  const veld = (id, label, invoer, breed = false) => `
              <div class="form-groep${breed ? ' form-breed' : ''}">
                <label class="form-label" for="${id}">${label}</label>
                ${invoer}
                <span class="form-fout" id="${id}-fout"></span>
              </div>`
  const tekstHTML = (w, soort) => veld('kvb-titel', 'Titel', `<input class="form-input" id="kvb-titel" type="text" value="${esc(w.titel || '')}" maxlength="${MAX_KOERS_TITEL}" autocomplete="off" placeholder="Bijv. ${soort === 'ambitie' ? 'Een club voor iedereen' : 'Meer jeugdleden behouden'}" aria-describedby="kvb-titel-fout">`, true)
    + alineaHTML('kvb-beschrijving', 'Beschrijving (optioneel)', w.beschrijving || '', MAX_KOERS_TEKST, 3, soort === 'ambitie' ? 'Bijv. Iedereen die wil hockeyen, kan bij HCA terecht, op elk niveau.' : 'Bijv. Jongeren blijven langer lid doordat ze zich thuis voelen.')
    + (soort === 'ambitie' ? '' : alineaHTML('kvb-resultaat', 'Meetbaar resultaat (optioneel)', w.resultaat || '', MAX_KOERS_TEKST, 2, 'Bijv. Minder dan 10 procent van de jeugdleden stopt per seizoen.'))
  // Wat er in het venster staat, over basis heen; null met de fouten bij de velden. soort: 'ambitie', 'doel' of 'tactiek'
  function lees(basis, soort, { doelen = [], zelf = null } = {}) {
    const w = { ...basis }
    for (const k of ['titel', 'beschrijving', 'resultaat']) if (el(`kvb-${k}`)) w[k] = normaliseerTekst(el(`kvb-${k}`).value)
    if (soort !== 'ambitie') w.bovenId = soort === 'doel' ? '' : el('kvb-boven')?.value ?? w.bovenId
    const f = onderdeelFouten(w, soort, doelen)
    if (soort === 'ambitie' && !f.titel && zelfdeNaam(stuks, w.titel, zelf)) f.titel = 'Er is al een ambitie met deze titel.'
    const velden = [['boven', 'bovenId'], ['titel'], ['beschrijving'], ['resultaat']].filter(([id]) => el(`kvb-${id}`))
    return valideerVelden(velden.map(([id, k = id]) => [`kvb-${id}`, `kvb-${id}-fout`, f[k] || ''])) ? w : null
  }

  // ── Vensters ──
  // x: het concept waarvan je de ambitie zelf bewerkt; leeg = nieuwe ambitie
  function schrijf(x = null) {
    const basis = x || { soort: 'ambitie', status: 'concept', ambitieId: '', volgorde: Math.min(99, Math.max(0, ...stuks.map(w => w.volgorde)) + 1), onderdelen: [] }
    openTekstVenster(venster, {
      titel: x ? 'Ambitie bewerken' : 'Nieuwe ambitie schrijven', knop: 'Concept opslaan', uitleg: UITLEG_AMBITIE, alleenBijWijziging: !!x,
      terug: () => (x ? knopVan('schrijven', x.id) : knopVan('nieuw')), inhoud: tekstHTML(basis, 'ambitie'),
      opslaan: k => {
        const v = lees(basis, 'ambitie', { zelf: x?.ambitieId })
        if (v) return bewaarUitVenster(k, () => bewaarIdentiteit(db, clubId, { id: x?.id || null, oud: x, velden: v }), { ...bewaarOpties, bestaat: !!x, melding: `Concept van ${v.titel} opgeslagen.`, ...(x ? { terug: () => knopVan('schrijven', x.id) || terugKnopEl() } : {}) })
      },
    })
  }
  // Een doel of tactiek in concept x; deel leeg = nieuw
  function onderdeel(x, deel = null) {
    const doelen = onderdelenPlat(x.onderdelen, stuks.indexOf(stukVan(x)) + 1).filter(o => o.laag === 'doel')
    const basis = deel || { id: crypto.randomUUID(), bovenId: '', titel: '', beschrijving: '', resultaat: '' }
    const soortNu = () => el('kvb-laag')?.value || (basis.bovenId ? 'tactiek' : 'doel')
    const bovenHTML = gekozen => veld('kvb-boven', 'Hoort bij', `<select class="form-input" id="kvb-boven" aria-describedby="kvb-boven-fout"><option value="">Kies een strategisch doel</option>${
      doelen.map(d => `<option value="${esc(d.id)}"${d.id === gekozen ? ' selected' : ''}>${esc(d.nr)} ${esc(d.titel)}</option>`).join('')}</select>`)
    openTekstVenster(venster, {
      titel: !deel ? 'Doel of tactiek toevoegen' : `${LAAG_LABEL[soortNu()]} bewerken`, knop: 'Concept opslaan', uitleg: UITLEG_ONDERDEEL, alleenBijWijziging: !!deel,
      terug: () => (deel ? knopVan('deel', x.id, deel.id) : knopVan('deel-nieuw', x.id)) || terugKnopEl(),
      inhoud: `${deel ? '' : veld('kvb-laag', 'Laag', `<select class="form-input" id="kvb-laag" aria-describedby="kvb-laag-fout"><option value="doel">${LAAG_LABEL.doel}</option><option value="tactiek"${doelen.length ? '' : ' disabled'}>${LAAG_LABEL.tactiek}${doelen.length ? '' : ' (eerst een doel toevoegen)'}</option></select>`)}${
        basis.bovenId ? bovenHTML(basis.bovenId) : ''}${tekstHTML(basis, 'doel')}`,
      opslaan: k => {
        const soort = soortNu()
        const v = lees(basis, soort, { doelen: doelen.map(d => d.id) })
        if (v) return bewaarUitVenster(k, () => bewaar(x, { onderdelen: metOnderdeel(x.onderdelen, v) }), { ...bewaarOpties, bestaat: true, terug: () => knopVan(deel ? 'deel' : 'deel-nieuw', x.id, deel?.id) || terugKnopEl(),
          melding: `${LAAG_LABEL[soort]} ${v.titel} ${deel ? 'opgeslagen' : 'toegevoegd'} in het concept.` })
      },
    })
    el('kvb-laag')?.addEventListener('change', e => {
      el('kvb-boven')?.closest('.form-groep').remove()
      if (e.target.value === 'tactiek') e.target.closest('.form-groep').insertAdjacentHTML('afterend', bovenHTML(doelen.length === 1 ? doelen[0].id : ''))
    })
  }

  // Een vastgestelde versie: alleen teksten. Staan er doelen of tactieken onder, dan kies je eerst de regel
  function typefout(x) {
    const delen = onderdelenPlat(x.onderdelen, stuks.indexOf(stukVan(x)) + 1)
    const gekozen = () => delen.find(o => o.id === el('kvb-regel')?.value)
    const veldenHTML = o => tekstHTML(o || x, o ? o.laag : 'ambitie')
    openTekstVenster(venster, {
      titel: 'Typefout herstellen', knop: 'Opslaan', uitleg: UITLEG_AMBITIE_TYPEFOUT, alleenBijWijziging: true, terug: () => knopVan('typefout', x.id),
      inhoud: `${delen.length ? veld('kvb-regel', 'Waar staat de typefout?', `<select class="form-input" id="kvb-regel" aria-describedby="kvb-regel-fout"><option value="">Ambitie: ${esc(x.titel)}</option>${
        delen.map(o => `<option value="${esc(o.id)}">${LAAG_LABEL[o.laag]} ${esc(o.nr)}: ${esc(o.titel)}</option>`).join('')}</select>`, true) : ''}<div class="koers-regel" id="kvb-velden">${veldenHTML()}</div>`,
      opslaan: k => {
        const o = gekozen()
        const v = o ? lees(x.onderdelen.find(y => y.id === o.id), o.laag, { doelen: delen.filter(d => d.laag === 'doel').map(d => d.id) }) : lees(x, 'ambitie', { zelf: x.ambitieId })
        if (v) return bewaarUitVenster(k, () => bewaar(x, o ? { onderdelen: metOnderdeel(x.onderdelen, v) } : v), { ...bewaarOpties, bestaat: true, melding: `${v.titel} opgeslagen.` })
      },
    })
    el('kvb-regel')?.addEventListener('change', () => { el('kvb-velden').innerHTML = veldenHTML(gekozen()) })
  }

  // Het hele blok vaststellen, of het besluit wijzigen van een versie die nog niet is ingegaan
  function stelVast(x) {
    const vast = x.status === 'vastgesteld'
    const t = onderdelenPlat(x.onderdelen)
    const tel = (laag, een, meer) => { const n = t.filter(o => o.laag === laag).length; return `${n} ${n === 1 ? een : meer}` }
    openTekstVenster(venster, {
      titel: `${x.titel}, versie ${nr(x)} ${vast ? 'wijzigen' : 'vaststellen'}`, knop: vast ? 'Opslaan' : 'Vaststellen', uitleg: UITLEG_AMBITIE_VAST,
      alleenBijWijziging: vast, terug: () => knopVan(vast ? 'besluit' : 'vaststellen', x.id),
      inhoud: alvBesluitHTML(x, laatsteDatum, `${x.beschrijving || x.titel} Met ${tel('doel', 'strategisch doel', 'strategische doelen')} en ${tel('tactiek', 'tactiek', 'tactieken')}.`),
      opslaan: k => {
        const besluit = leesAlvBesluit(x, lijst)
        if (!besluit) return
        if (!vast) laatsteDatum = besluit.besluitdatum
        return bewaarUitVenster(k, () => bewaar(x, besluit), { ...bewaarOpties, bestaat: true, melding: vast ? `Besluit over ${x.titel} gewijzigd.` : `Versie ${nr(x)} van ${x.titel} vastgesteld.` })
      },
    })
  }

  // ── Acties in de lijst ──
  const omzetten = async k => {
    const { mist } = oudeVorm
    if (mist.length && !(await bevestig(`Omzetten naar blokken? Let op: ${mist.join(', ')} ${mist.length === 1 ? 'is vervallen of hoort' : 'zijn vervallen of horen'} nergens bij en ${mist.length === 1 ? 'gaat' : 'gaan'} niet mee.`, { ja: 'Omzetten' }))) return
    await verwijderUitLijst(k, () => zetVisieOm(db, clubId, vandaagTekst()), { ...lijstOpties, tekst: 'Elke ambitie is nu één blok.',
      foutTeksten: { 'al-omgezet': 'Iemand anders heeft de ambities intussen al omgezet.' } })
  }

  // Een concept van het hele blok, met dezelfde doelen en tactieken
  async function wijzig(x, k) {
    const { nummer, ...v } = velden(x)
    let nieuwId = ''
    await verwijderUitLijst(k, async () => {
      nieuwId = await bewaarIdentiteit(db, clubId, { velden: { ...v, status: 'concept', geldigVanaf: '', besluitdatum: '', vastgesteldDoor: '', reden: '' } })
    }, { ...lijstOpties, tekst: `Concept van ${x.titel} gemaakt. Pas daarin aan wat verandert.`, terug: () => (nieuwId && knopVan('schrijven', nieuwId)) || terugKnopEl(),
      foutTeksten: { 'concept-bestaat': 'Er is intussen al een concept van deze ambitie.' } })
  }

  // Een pijl: opslaan, opnieuw tekenen, en de focus terug op dezelfde pijl of die ernaast
  async function schuif(k, actie, id, deel, tekst) {
    const status = el('koers-volgorde')
    status.textContent = ''
    const soort = k.dataset.actie
    const uitkomst = await metOpslaan(k, actie, { soort: 'lijstactie', lijst: lijstEl, bezig: null, fout })
    if (!lijstEl.isConnected) return
    await laadEnRender()
    const ander = soort.endsWith('omhoog') ? soort.replace('omhoog', 'omlaag') : soort.replace('omlaag', 'omhoog')
    stilFocus(knopVan(soort, id, deel) || knopVan(ander, id, deel) || terugKnopEl())
    if (uitkomst === 'ok') status.textContent = tekst()
    else meldingInBeeld(fout)
  }
  function verplaats(x, kant, k) {
    const i = stuks.indexOf(stukVan(x))
    const buur = stuks[kant === 'omhoog' ? i - 1 : i + 1]
    if (!buur) return
    const nieuw = stuks.map(w => (w === stuks[i] ? buur : w === buur ? stuks[i] : w))
    return schuif(k, () => schrijfWaardeVolgorde(db, clubId, nieuw), x.id, '', () => `${x.titel} staat nu op plaats ${stuks.findIndex(w => w.waardeId === x.ambitieId) + 1} van ${stuks.length}.`)
  }
  const verplaatsDeel = (x, deel, stap, k) => schuif(k, () => bewaar(x, { onderdelen: schuifOnderdeel(x.onderdelen, deel.id, stap) }), x.id, deel.id, () => `${deel.titel} is verplaatst.`)

  async function verwijderDeel(x, deel, k) {
    const n = x.onderdelen.filter(o => o.bovenId === deel.id).length
    const naam = `${LAAG_LABEL[deel.bovenId ? 'tactiek' : 'doel']} ${deel.titel}`
    if (!(await bevestigVerwijderen(naam, '', `${n ? `${n === 1 ? 'De tactiek' : `De ${n} tactieken`} eronder ${n === 1 ? 'gaat' : 'gaan'} mee. ` : ''}${stukVan(x).geldend ? 'Alleen het concept verandert, niet wat nu geldt.' : ''}`.trim()))) return
    await verwijderUitLijst(k, () => bewaar(x, { onderdelen: zonderOnderdeel(x.onderdelen, deel.id) }), { ...lijstOpties, tekst: `${naam} verwijderd uit het concept.`,
      terug: () => knopVan('deel-nieuw', x.id) || terugKnopEl(), foutTeksten: { 'intussen-gewijzigd': INTUSSEN_GEWIJZIGD } })
  }
  async function verwijder(x, k) {
    const meer = lijst.length === 1 && oudBewaard ? 'Dit is het laatste blok: daarna staan de bewaarde ambities van vóór het omzetten er weer.'
      : x.status === 'vastgesteld' ? identiteitGevolg(x, lijst, vandaag) : x.onderdelen.length ? 'De doelen en tactieken in dit concept gaan mee.' : ''
    if (!(await bevestigVerwijderen(naamVan(x), '', meer))) return
    await verwijderUitLijst(k, () => verwijderIdentiteit(db, clubId, x.id), { ...lijstOpties, tekst: `${naamVan(x)} verwijderd.` })
  }
  async function archiveer(x, k) {
    const w = stukVan(x)
    const meer = [w.geldend ? 'Leden zien deze ambitie dan niet meer, ook niet de doelen en tactieken.' : '', w.concept && w.versies.length > 1 ? 'Het concept gaat mee.' : '', 'Alles blijft bewaard en je kunt de ambitie later terugzetten.'].filter(Boolean).join(' ')
    if (!(await bevestig(`${x.titel} archiveren? ${meer}`, { ja: 'Archiveren' }))) return
    await verwijderUitLijst(k, () => archiveerWaarde(db, clubId, x.ambitieId, vandaagTekst(), 'ambitie'), { ...lijstOpties, tekst: `${x.titel} gearchiveerd.` })
  }
  async function zetTerug(x, k) {
    if (zelfdeNaam(stuks, x.titel, x.ambitieId)) {
      fout.textContent = `Er is al een ambitie met de titel ${x.titel}. Archiveer die eerst, of geef die een andere titel.`
      meldingInBeeld(fout)
      return
    }
    await verwijderUitLijst(k, () => archiveerWaarde(db, clubId, x.ambitieId, '', 'ambitie'), { ...lijstOpties, tekst: `${x.titel} teruggezet.`, terug: () => knopVan('archiveren', x.id) || terugKnopEl() })
  }

  bindAlinea(venster)
  const acties = { schrijven: schrijf, typefout, vaststellen: stelVast, besluit: stelVast, wijzigen: wijzig, verwijder, archiveren: archiveer, terugzetten: zetTerug,
    omhoog: (x, k) => verplaats(x, 'omhoog', k), omlaag: (x, k) => verplaats(x, 'omlaag', k), 'deel-nieuw': x => onderdeel(x) }
  const deelActies = { deel: onderdeel, 'deel-weg': verwijderDeel, 'deel-omhoog': (x, d, k) => verplaatsDeel(x, d, -1, k), 'deel-omlaag': (x, d, k) => verplaatsDeel(x, d, 1, k) }
  lijstEl.addEventListener('click', e => {
    const k = e.target.closest('[data-actie]')
    if (!k || k.getAttribute('aria-disabled') === 'true' || lijstEl.getAttribute('aria-busy') === 'true') return
    const { actie, id, deel } = k.dataset
    if (actie === 'nieuw') return schrijf()
    if (actie === 'oude-visies') return toonOudeVisies(visies, k)
    if (actie === 'omzetten') return omzetten(k)
    const x = lijst.find(v => v.id === id)
    if (!x) return
    const o = deel && x.onderdelen.find(y => y.id === deel)
    if (o) return deelActies[actie]?.(x, o, k)
    return acties[actie]?.(x, k)
  })
  lijstEl.addEventListener('toggle', e => {
    const id = e.target.dataset?.waarde
    if (id && e.target.isConnected) openEerder[e.target.open ? 'add' : 'delete'](id)
  }, true)
  bindHerlaad(lijstEl, 'koers-herlaad', laadEnRender, terugKnopEl)
  await laadEnRender()
}

// Onderdeel, waar je het vindt, en het adres van het beheer binnen die pagina
// ── Seizoenen (CK-225) ──────────────────────────────────────────────────────────
// Per seizoen de datums van periodes en schoolvakanties; de overgangen zijn peildagen. Toevoegen via de plusregel,
// verwijderen kan zolang er geen uitvoering aan gekoppeld is.
async function renderSeizoenenBeheer(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = instShell('instellingen', `
        ${meldingenHTML('seizoen-ok', 'seizoen-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="seizoen-kop">
          <div class="sectie-kop">
            <h2 id="seizoen-kop">Seizoenen beheren</h2>
          </div>
          <div class="sectie-lijf">
            <div id="seizoen-lijst"><p class="lijst-laden">De seizoenen worden geladen...</p></div>
            ${toevoegRegelHTML('seizoen-plus', 'Seizoen toevoegen')}
          </div>
        </div>
`, 'Seizoenen')
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('seizoen-lijst')
  const venster = maakVenster(lijstEl.parentElement)
  const sectieOk = el('seizoen-ok')
  const sectieFout = el('seizoen-fout')
  const plus = el('seizoen-plus')
  let lijst = null   // null = niet geladen
  const potlood = jaar => lijstEl.querySelector(`[data-actie="bewerk"][data-id="${jaar}"]`)

  async function laadEnRender() {
    try {
      lijst = await laadSeizoenen(db, clubId)
    } catch (e) {
      console.error('Seizoenen laden mislukt:', e?.code)
      if (!lijstEl.isConnected) return false
      lijst = null
      plus.disabled = true
      venster.sluit()
      lijstEl.innerHTML = laadfoutHTML('De seizoenen konden niet worden geladen.', 'seizoen-herlaad', e, 'de seizoenen')
      return false
    }
    if (!lijstEl.isConnected) return false
    plus.disabled = false
    lijstEl.innerHTML = !lijst.length ? '<p class="lijst-leeg">Nog geen seizoenen. Voeg het eerste seizoen toe.</p>' : `
          <div role="table" aria-label="Seizoenen">
            <div class="beheer-rij beheer-kop keuzelijst-rij" role="row"><span role="columnheader">#</span><span role="columnheader">Seizoen</span><span role="columnheader">Datums</span><span role="columnheader"><span class="sr-only">Acties</span></span></div>${lijst.map((s, i) => {
              const n = aantalIngevuld(s)
              return `
            <div class="structuur-rij beheer-rij keuzelijst-rij" role="row" data-id="${s.jaar}">
              <span class="cel-nr" role="cell">${i + 1}</span>
              <span class="cel-naam" role="cell">${seizoenNaam(s.jaar)}</span>
              <span class="cel-aantal" role="cell">${n ? `${n} van ${AANTAL_ANKERS} ingevuld` : '<span class="geen">Nog niet ingevuld</span>'}</span>
              <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', String(s.jaar), 'bewerk', `seizoen ${seizoenNaam(s.jaar)}`)}${actieKnopHTML('verwijder', String(s.jaar), 'verwijder', `seizoen ${seizoenNaam(s.jaar)}`)}</div>
            </div>`
            }).join('')}
          </div>`
    return true
  }

  const veldId = (sleutel, kant) => `sz-${sleutel}-${kant}`
  const datumVeld = (sleutel, naam, kant, label, waarde) => `
                  <div class="uv-veld">
                    <label class="uv-label" for="${veldId(sleutel, kant)}"><span class="sr-only">${naam}, </span>${label} (optioneel)</label>
                    <input class="form-input" id="${veldId(sleutel, kant)}" type="date" value="${esc(waarde)}" aria-describedby="${veldId(sleutel, kant)}-fout">
                    <span class="form-fout" id="${veldId(sleutel, kant)}-fout"></span>
                  </div>`

  const groepHTML = ([titel, ankers], s) => `
              <fieldset class="uv-blok seizoen-blok">
                <legend class="form-label">${titel}</legend>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"><span>#</span><span>${titel === 'Schoolvakanties' ? 'Vakantie' : 'Periode'}</span><span>Begindatum</span><span>Einddatum</span></div>
                  <ol class="uv-regels">${ankers.map(([k, naam], i) => {
                    const p = s.periodes[k] || {}
                    return `
                <li class="uv-regel">
                  <span class="uv-nr" aria-hidden="true">${i + 1}</span>
                  <span class="seizoen-naam">${naam}</span>${datumVeld(k, naam, 'begin', 'Begindatum', p.begin || '')}${datumVeld(k, naam, 'eind', 'Einddatum', p.eind || '')}
                </li>`
                  }).join('')}
                  </ol>
                </div>
              </fieldset>`

  // s = null: een nieuw seizoen; dan kies je het jaar, vanaf het vorige seizoen tot vijf jaar vooruit
  function openVenster(s = null) {
    const nu = seizoenOp(lijst, vandaagTekst())
    const vrij = Array.from({ length: 7 }, (_, i) => nu - 1 + i).filter(j => !lijst.some(x => x.jaar === j))
    if (!s && !vrij.length) {
      sectieOk.textContent = ''
      sectieFout.textContent = 'Alle seizoenen tot en met vijf jaar vooruit staan al in de lijst.'
      return
    }
    let jaar = s ? s.jaar : vrij.find(j => j >= nu) ?? vrij[0]
    // Een seizoen zonder begin en einde krijgt 1 juli en 30 juni als voorstel, en het naseizoen de maand erna
    const beeld = s ? { periodes: { ...leegSeizoen(jaar).periodes, naseizoen: ankerDatums(s, 'naseizoen'), ...s.periodes } } : leegSeizoen(jaar)
    // Mist het begin of einde van het seizoen of naseizoen, dan staat er een voorstel dat je zonder wijziging mag opslaan
    const compleet = ['seizoen', 'naseizoen'].every(k => s?.periodes?.[k]?.begin && s.periodes[k].eind)
    venster.open({
      alleenBijWijziging: compleet,
      titel: s ? `Seizoen bewerken: ${seizoenNaam(jaar)}` : 'Seizoen toevoegen', klasse: 'pijler-bewerk-form',
      inhoud: `${s ? '' : `
              <div class="form-groep">
                <label class="form-label" for="seizoen-jaar">Seizoen</label>
                <select class="form-input" id="seizoen-jaar">${vrij.map(j => `<option value="${j}"${j === jaar ? ' selected' : ''}>${seizoenNaam(j)}</option>`).join('')}</select>
              </div>`}${ANKERGROEPEN.map(g => groepHTML(g, beeld)).join('')}
              ${meldingenHTML(null, 'seizoen-form-fout')}`,
      opslaan: knop => bewaar(knop, jaar, s), uitleg: UITLEG_SEIZOEN, terug: () => (s && potlood(s.jaar)) || plus,
    })
    // Ander jaar gekozen: het voorstel voor begin en einde van het seizoen gaat mee, zolang je het niet zelf wijzigde
    el('seizoen-jaar')?.addEventListener('change', e => {
      const oud = leegSeizoen(jaar).periodes
      jaar = Number(e.target.value)
      const nieuw = leegSeizoen(jaar).periodes
      for (const k of Object.keys(nieuw)) for (const kant of ['begin', 'eind']) {
        const veld = el(veldId(k, kant))
        if (veld.value === oud[k][kant]) veld.value = nieuw[k][kant]
      }
    })
  }

  async function bewaar(knop, jaar, s) {
    const velden = { periodes: {} }
    const regels = []
    const half = new Set()
    const lees = (k, kant) => {
      const veld = el(veldId(k, kant))
      if (veld?.validity?.badInput) half.add(veldId(k, kant))
      return veld?.value || ''
    }
    const sleutels = ANKERGROEPEN.flatMap(([, ankers]) => ankers.map(([k]) => k))
    for (const k of sleutels) velden.periodes[k] = { begin: lees(k, 'begin'), eind: lees(k, 'eind') }
    const fouten = seizoenFouten(jaar, velden)
    if (!fouten.seizoen) fouten.seizoen = overlapFout(lijst, jaar, velden)
    for (const k of sleutels) for (const kant of ['begin', 'eind']) {
      const id = veldId(k, kant)
      regels.push([id, `${id}-fout`, half.has(id) ? 'Vul een hele datum in, of maak het veld leeg.' : fouten[k]?.[kant] || ''])
    }
    if (!valideerVelden(regels)) return
    let uit = null
    let conflict = []
    let los = []
    let namen = new Map()
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        uit = await bewaarSeizoen(db, clubId, jaar, { oud: s, velden, vandaag: vandaagTekst() })
      } catch (e) {
        conflict = e?.code === 'periode-in-gebruik' ? e.sleutels : []
        los = e?.code === 'uitvoeringen-buiten-seizoen' ? e.uitvoeringen : []
        if (los.length) namen = new Map((await laadActiviteiten(db, clubId).catch(() => [])).map(a => [a.id, a]))
        throw e
      }
    }, { fout: el('seizoen-form-fout') })
    if (!lijstEl.isConnected) return
    if (uitkomst !== 'ok') {
      conflict.forEach((k, i) => zetVeldFout(veldId(k, 'begin'), `${veldId(k, 'begin')}-fout`, 'Nog in gebruik bij een komende uitvoering. Vul een datum in.', i === 0))
      if (los.length) {
        const een = u => { const a = namen.get(u.activiteitId); return `${a ? uitvoeringNaam(a, u) : 'uitvoering'} (${datumTekst(u.begindatum, u.einddatum)})` }
        const rest = los.length > 5 ? ` en nog ${los.length - 5}` : ''
        el('seizoen-form-fout').textContent = `Er is niets opgeslagen. Met deze datums ${los.length === 1 ? 'valt 1 uitvoering' : `vallen ${los.length} uitvoeringen`} buiten het seizoen: ${los.slice(0, 5).map(een).join(', ')}${rest}. Pas de datums aan, of wijzig eerst die ${los.length === 1 ? 'uitvoering' : 'uitvoeringen'}.`
      }
      return
    }
    venster.sluit()
    await laadEnRender()
    stilFocus(potlood(jaar) || plus)
    const schuif = uit.verschoven ? ` ${uitvoeringenTekst(uit.verschoven)} ${uit.verschoven === 1 ? 'is' : 'zijn'} meegeschoven.` : ''
    const buiten = uit.buiten ? ` Let op: ${uitvoeringenTekst(uit.buiten)} met een zelfgekozen dag ${uit.buiten === 1 ? 'valt' : 'vallen'} nu buiten de periode.` : ''
    const gat = seizoenGaten(lijst || [], jaar).map(g => ` Let op: ${datumTekst(g.begin, g.eind)} ${g.begin === g.eind ? 'hoort' : 'horen'} nu bij geen enkel seizoen.`).join('')
    toonOk(sectieOk, `Seizoen ${seizoenNaam(jaar)} ${s ? 'opgeslagen' : 'toegevoegd'}.${schuif}${buiten}${gat}`, { blijft: !!(buiten || gat) })
    meldingInBeeld(sectieOk)
  }

  // Eerst tellen: een seizoen waar nog uitvoeringen bij horen, kan niet weg
  async function verwijder(knop, s) {
    const naam = seizoenNaam(s.jaar)
    const meldFout = tekst => {
      sectieOk.textContent = ''
      sectieFout.textContent = tekst
      stilFocus(potlood(s.jaar)?.parentElement.querySelector('[data-actie="verwijder"]') || plus)
      meldingInBeeld(sectieFout)
    }
    const inGebruik = n => `Seizoen ${naam} kan niet weg: er ${n === 1 ? 'hoort nog 1 uitvoering' : `horen nog ${n} uitvoeringen`} bij. Verwijder of verplaats die eerst.`
    knop.setAttribute('aria-disabled', 'true')
    let n
    try {
      n = await metTijdslimiet(telSeizoenGebruik(db, clubId, s.jaar))
    } catch (e) {
      console.error('Uitvoeringen tellen mislukt:', e?.code)
      if (lijstEl.isConnected) meldFout(`Seizoen ${naam} kan nu niet worden verwijderd: de uitvoeringen konden niet worden geteld. Herlaad de pagina en probeer het opnieuw.`)
      return
    } finally { knop.removeAttribute('aria-disabled') }
    if (!lijstEl.isConnected) return
    if (n) { meldFout(inGebruik(n)); return }
    if (!await bevestigVerwijderen('Seizoen', naam)) return
    let aantal = 0
    const uitkomst = await metOpslaan(knop, async () => {
      try { await verwijderSeizoen(db, clubId, s.jaar) } catch (e) { aantal = e?.aantal || 0; throw e }
    }, { soort: 'lijstactie', lijst: lijstEl, fout: sectieFout, bezig: null })
    if (!lijstEl.isConnected) return
    if (uitkomst !== 'ok') {
      if (aantal) meldFout(inGebruik(aantal))
      else meldingInBeeld(sectieFout)
      return
    }
    await laadEnRender()
    stilFocus(plus)
    toonOk(sectieOk, `Seizoen ${naam} verwijderd.`)
    meldingInBeeld(sectieOk)
  }

  plus.addEventListener('click', () => { if (lijst) openVenster() })
  lijstEl.addEventListener('click', e => {
    const knop = e.target.closest('[data-actie]')
    if (!knop || knop.getAttribute('aria-disabled') === 'true') return
    const s = lijst?.find(x => String(x.jaar) === knop.dataset.id)
    if (s && knop.dataset.actie === 'bewerk') openVenster(s)
    else if (s) verwijder(knop, s)
  })
  bindHerlaad(lijstEl, 'seizoen-herlaad', laadEnRender, () => plus)
  await laadEnRender()
}

const BEHEER_ONDERDELEN = [
  ['Club', 'Onze identiteit → Club', 'clubbeheer'],
  ['Missie', 'Onze identiteit → Missie', 'identiteitbeheer'],
  ['Waarden', 'Onze identiteit → Waarden', 'identiteit-waardenbeheer'],
  ['Kaders', 'Onze identiteit → Kaders', 'identiteit-kadersbeheer'],
  ['Visie en strategie', 'KOERS2030 → Visie en strategie', 'koers-visiebeheer'],
  ['Projecten', 'KOERS2030 → Projecten', 'projectenbeheer'],
  ['Domeinen en vermogens', 'Verenigingsmodel → Domeinoverzicht', 'domeinenoverzichtbeheer'],
  ['Commissies', 'Verenigingsmodel → Organogram', 'organogrambeheer'],
  ['Activiteiten', 'Verenigingsmodel → Seizoensplan', 'seizoensplannerbeheer'],
  ['Seizoenen', 'Instellingen', 'instellingen-seizoenen'],
  ['Samenwerkingen', 'Verenigingsmodel → Samenwerkingen', 'samenwerkingenbeheer'],
  ['Documenten', 'Bibliotheek', 'bibliotheekbeheer'],
  ['Vacatures', 'Vrijwilligers', 'vacaturesbeheer'],
]

function renderBeheerpaginas(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = instShell('instellingen', `
        <div class="sectie" role="region" aria-labelledby="inst-beheer-kop">
          <div class="sectie-kop">
            <h2 id="inst-beheer-kop">Beheerpagina's</h2>
          </div>
          <div class="sectie-lijf">
            <div id="beheer-lijst">
              <div role="table" aria-label="Beheerpagina's">
                <div class="beheer-rij beheer-kop keuzelijst-rij" role="row"><span role="columnheader">#</span><span role="columnheader">Onderdeel</span><span role="columnheader">Te vinden op</span><span role="columnheader"><span class="sr-only">Openen</span></span></div>${BEHEER_ONDERDELEN.map(([naam, waar, doel], i) => `
                <div class="structuur-rij beheer-rij keuzelijst-rij" role="row">
                  <span class="cel-nr" role="cell">${i + 1}</span>
                  <span class="cel-naam" role="cell"><a href="#/${doel}" class="beheer-link" data-nav="${doel}">${naam}</a></span>
                  <span class="cel-aantal" role="cell">${waar}</span>
                  <div class="kaart-acties cel-acties" role="cell"><a href="#/${doel}" class="btn-kaart-actie btn-icoon${ACTIEKNOP.bewerk[2]}" data-nav="${doel}" aria-label="Beheren: ${naam}">${menuIcoon('chevron')}</a></div>
                </div>`).join('')}
              </div>
            </div>
          </div>
        </div>
`)
  bindAppShell(gebruiker)
}

// ── Back-up (CK-247) en herstellen (CK-248) ────────────────────────────────────
// Maken: alle clubgegevens in één bestand dat de browser downloadt. Alles of niets.
// Herstellen: een bestand vergelijken met nu en alleen terugzetten wat is aangevinkt (src/herstel.js). Vooraf downloadt de
// browser een back-up van de stand van nu.
const BACKUP_FOUT = {
  'geen-backup': 'Dit is geen back-up van clubKOMPAS. Kies een bestand dat met Back-up maken is gemaakt.',
  'andere-omgeving': 'Deze back-up hoort bij een andere omgeving (test of productie). Kies een back-up van deze omgeving.',
  'andere-club': 'Deze back-up is van een andere club.',
  'nieuwere-versie': 'Deze back-up is met een andere versie van clubKOMPAS gemaakt en kan hier niet worden gelezen.',
}
const backupFoutTekst = e => BACKUP_FOUT[e?.code] || (VERBINDING_CODES.has(e?.code) ? 'Controleer je internet en probeer het opnieuw.'
  : e?.code === 'permission-denied' ? 'Je mag niet alle gegevens lezen. Herlaad de pagina en probeer het opnieuw.'
    : 'Probeer het opnieuw. Blijft dit gebeuren, neem dan contact op met SVN10.')

function downloadBackup({ naam, inhoud }) {
  const adres = URL.createObjectURL(new Blob([backupTekst(inhoud)], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: adres, download: naam }).click()
  setTimeout(() => URL.revokeObjectURL(adres), 60000)
}

function herstelRijHTML(e) {
  const naam = `${e.soort} ${e.titel}`
  const verschil = v => (v.nu === undefined ? `${esc(v.veld)} is anders` : `${esc(v.veld)}: ${esc(v.nu)} → ${esc(v.wordt)}`)
  const regels = e.wijzigingen.flatMap(w => [
    ...(w.titel && w.weg ? [`${esc(w.titel)} is weg`] : w.verschillen.map(v => `${w.titel ? `${esc(w.titel)}: ` : ''}${verschil(v)}`)),
    ...(w.reden && !e.reden ? [`<em>Kan niet terug: ${esc(w.reden)}</em>`] : []),
  ])
  return `
                <div class="structuur-rij beheer-rij keuzelijst-rij" role="row">
                  <span class="cel-nr herstel-vink" role="cell"><label class="soort-optie"><input type="checkbox" value="${esc(e.sleutel)}" aria-label="Herstellen: ${esc(naam)}"${e.reden ? ' disabled' : ''}></label></span>
                  <span class="cel-naam" role="cell">${esc(e.titel)}<span class="herstel-soort">${esc(e.soort)}</span></span>
                  <span class="cel-aantal" role="cell">${regels.map(t => `<span class="herstel-regel">${t}</span>`).join('')}${e.reden ? `<span class="herstel-regel"><em>Kan niet terug: ${esc(e.reden)}</em></span>` : ''}</span>
                  <span class="cel-acties" role="cell">${e.weg ? 'Weg' : 'Gewijzigd'}</span>
                </div>`
}

function renderBackup(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = instShell('instellingen-backup', `
        ${meldingenHTML('backup-ok', 'backup-fout', meldingHTML('backup-info', 'info'))}
        <div class="sectie" data-meldblok role="region" aria-labelledby="backup-kop">
          <div class="sectie-kop">
            <h2 id="backup-kop">Back-up maken</h2>
          </div>
          <div class="sectie-lijf">
            <p>Met een back-up bewaar je alle gegevens van de club in één bestand op je eigen computer. In clubKOMPAS verandert er niets.</p>
            <p>Het bestand bevat de e-mailadressen van gebruikers. Bewaar het op een veilige plek, deel het niet en gooi oude back-ups weg. Wachtwoorden en de documenten achter de links staan er niet in.</p>
            <div><button class="btn opslaan" type="button" id="backup-maak">Back-up maken</button></div>
          </div>
        </div>
        <div class="sectie" data-meldblok role="region" aria-labelledby="herstel-kop">
          <div class="sectie-kop">
            <h2 id="herstel-kop">Herstellen uit een back-up</h2>
          </div>
          <div class="sectie-lijf">
            <p>Kies een back-upbestand. Je ziet dan wat sinds die back-up weg of gewijzigd is en vinkt aan wat je terug wilt. Wat nieuwer is dan de back-up, blijft staan. Gebruikers en vastgestelde visies doen niet mee.</p>
            <div><button class="btn" type="button" id="herstel-kies">Back-upbestand kiezen</button><input type="file" id="herstel-bestand" accept=".json,application/json" hidden></div>
            <div id="herstel-lijst" hidden></div>
            <div id="herstel-actie" hidden><button class="btn opslaan" type="button" id="herstel-doe" aria-disabled="true">Aangevinkte herstellen</button></div>
          </div>
        </div>
`)
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const maak = el('backup-maak'), kies = el('herstel-kies'), doe = el('herstel-doe'), bestand = el('herstel-bestand')
  const lijstEl = el('herstel-lijst')
  const okEl = el('backup-ok'), foutEl = el('backup-fout'), infoEl = el('backup-info')
  const stand = () => maakBackup(db, clubId, { projectId, omgeving: projectId === PRODUCTIE_PROJECT_ID ? 'productie' : 'test' })
  const gekozen = () => [...lijstEl.querySelectorAll('input:checked')].map(i => i.value)
  let oud = null      // { gemaaktOp, documenten } uit het gekozen bestand
  let plan = []
  let bezig = false

  // Eén actie tegelijk; mislukt: een melding die met wat begint. Geeft true als de actie klaar is en de pagina er nog staat.
  async function doeActie(knop, tekst, wat, actie) {
    if (bezig) return
    bezig = true
    for (const m of [okEl, foutEl, infoEl]) m.replaceChildren()
    const was = knop.textContent
    const knoppen = [maak, kies, doe]
    knoppen.forEach(k => k.setAttribute('aria-disabled', 'true'))
    lijstEl.inert = true
    knop.textContent = tekst
    try {
      await actie()
    } catch (e) {
      console.error(wat, e?.code || e?.message)
      if (knop.isConnected) foutEl.textContent = `${wat} ${backupFoutTekst(e)}`
    } finally {
      bezig = false
      lijstEl.inert = false
      knop.textContent = was
      for (const k of [maak, kies]) k.removeAttribute('aria-disabled')
      werkKnopBij()
    }
  }
  const werkKnopBij = () => { if (gekozen().length) doe.removeAttribute('aria-disabled'); else doe.setAttribute('aria-disabled', 'true') }

  function toonPlan(nieuw) {
    plan = nieuw
    const datum = new Date(oud.gemaaktOp).toLocaleString('nl-NL', { dateStyle: 'long', timeStyle: 'short' })
    lijstEl.hidden = !plan.length
    el('herstel-actie').hidden = !plan.length
    lijstEl.innerHTML = plan.length ? `
              <p class="herstel-datum">Verschillen met de back-up van ${esc(datum)}. Bij een wijziging staat eerst hoe het nu is en dan wat het wordt.</p>
              <div role="table" aria-label="Verschillen met de back-up">
                <div class="beheer-rij beheer-kop keuzelijst-rij" role="row"><span role="columnheader"><span class="sr-only">Herstellen</span></span><span role="columnheader">Onderdeel</span><span role="columnheader">Verschil</span><span role="columnheader">Stand</span></div>${plan.map(herstelRijHTML).join('')}
              </div>` : ''
    return datum
  }

  maak.addEventListener('click', () => doeActie(maak, 'Back-up wordt gemaakt...', 'Er is geen back-up gemaakt.', async () => {
    const b = await stand()
    if (!maak.isConnected) return   // intussen naar een andere pagina of uitgelogd: geen bestand
    downloadBackup(b)
    toonOk(okEl, `Back-up van ${b.totaal} gegevens gemaakt. Je browser downloadt het bestand ${b.naam}. Verplaats het naar een veilige plek.`, { blijft: true })
  }))

  kies.addEventListener('click', () => { if (!bezig) bestand.click() })
  bestand.addEventListener('change', () => {
    const file = bestand.files[0]
    bestand.value = ''
    if (!file) return
    doeActie(kies, 'Back-up wordt vergeleken...', 'De back-up kan niet worden gebruikt.', async () => {
      oud = null
      plan = []
      lijstEl.replaceChildren()
      lijstEl.hidden = el('herstel-actie').hidden = true
      if (file.size > MAX_BACKUP_BYTES) throw { code: 'geen-backup' }
      const gelezen = leesBackup(await file.text(), { projectId, clubId })
      const nu = (await stand()).inhoud.documenten
      if (!kies.isConnected) return
      oud = gelezen
      const datum = toonPlan(maakPlan(oud.documenten, nu, { clubId, vandaag: vandaagTekst() }))
      if (!plan.length) infoEl.textContent = `Er is niets te herstellen: alles uit de back-up van ${datum} staat er nog zo in.`
    })
  })
  lijstEl.addEventListener('change', werkKnopBij)

  doe.addEventListener('click', () => {
    if (doe.getAttribute('aria-disabled') === 'true') return
    doeActie(doe, 'Bezig met herstellen...', 'Het herstellen is niet afgemaakt.', async () => {
      const sleutels = gekozen()
      const vandaag = vandaagTekst()
      const herlees = async () => (await stand()).inhoud.documenten
      const voor = await stand()
      if (!doe.isConnected) return
      const vers = maakPlan(oud.documenten, voor.inhoud.documenten, { clubId, vandaag })
      const keuze = metNodig(vers, sleutels)
      if (!planGelijk(metNodig(plan, sleutels), keuze)) {
        toonPlan(vers)
        foutEl.textContent = 'Er is niets hersteld. Iemand anders heeft intussen iets gewijzigd. Kijk de lijst na en kies opnieuw.'
        return
      }
      const extra = keuze.filter(e => !sleutels.includes(e.sleutel)).map(e => `${e.soort} ${e.titel}`)
      const wat = sleutels.length === 1 ? `${keuze.at(-1).soort} ${keuze.at(-1).titel}` : `${sleutels.length} onderdelen`
      if (!(await bevestig(`${wat} herstellen? Wat er nu staat, wordt vervangen door wat er in de back-up staat.${extra.length ? ` Dit is ook nodig en gaat mee terug: ${extra.join(', ')}.` : ''} Je browser downloadt eerst een back-up van de stand van nu.`, { titel: 'Herstellen', ja: 'Herstellen' }))) return
      if (!doe.isConnected) return
      downloadBackup({ ...voor, naam: voor.naam.replace('.json', '-voor-herstel.json') })
      const uit = await herstel(db, clubId, { stand: oud.documenten, keuze, vandaag, herlees })
      const nu = await herlees()
      if (!doe.isConnected) return
      toonPlan(maakPlan(oud.documenten, nu, { clubId, vandaag }))
      const n = uit.gelukt.length
      if (n) seinWebsite(null)
      if (n) toonOk(okEl, `${n === 1 ? `${uit.gelukt[0].soort} ${uit.gelukt[0].titel}` : `${n} onderdelen`} hersteld.${uit.gelukt.some(e => e.naam === 'instellingen') ? ' Herlaad de pagina om de naam en het logo bovenaan te zien.' : ''}`, { blijft: uit.gelukt.some(e => e.naam === 'instellingen') })
      if (uit.mislukt.length) foutEl.textContent = `Niet hersteld: ${uit.mislukt.map(m => `${m.eenheid.soort} ${m.eenheid.titel} (${m.reden.replace(/\.$/, '')})`).join(', ')}.`
    })
  })
}

// ── Gebruikers (CK-226) ────────────────────────────────────────────────────────
// Wie er in de app mag en wat: beheerder, coördinator (met onderdelen) of lezer. Je eigen regel is alleen te bekijken.
// CK-227: een beheerder voegt zelf gebruikers toe; die kiezen een wachtwoord via een e-mail van Firebase.
const UITLEG_TOEGANG = uitlegTekst(
  'Beheerder: mag alles aanpassen, ook gebruikers en instellingen.',
  'Coördinator: mag alles bekijken en alleen de aangevinkte onderdelen aanpassen. Bij Projecten horen de mijlpalen, bij Samenwerkingen de thema\'s en bij Activiteiten de uitvoeringen. Wie Vacatures heeft, mag ook publiceren en alle concepten bekijken.',
  'Geldt voor: met Alleen voor commissies kan een coördinator alleen Activiteiten en Vacatures krijgen, en dan alleen die van de gekozen commissies aanpassen.',
  'Lezer: mag alles bekijken en niets aanpassen.',
  'Een nieuwe gebruiker krijgt een e-mail met een link om een wachtwoord te kiezen. Is die niet aangekomen of verlopen, stuur hem dan opnieuw via het potlood.',
  'De gebruiker ziet een nieuwe rol na het herladen van de pagina.',
  'Je eigen rol kun je niet wijzigen. Een gewijzigd e-mailadres verwerkt SVN10.')

async function renderGebruikers(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = instShell('instellingen-gebruikers', `
        ${meldingenHTML('gebruiker-ok', 'gebruiker-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="gebruiker-kop">
          <div class="sectie-kop">
            <h2 id="gebruiker-kop">Gebruikers beheren</h2>
          </div>
          <div class="sectie-lijf">
            <div id="gebruiker-lijst"><p class="lijst-laden">De gebruikers worden geladen...</p></div>
            ${toevoegRegelHTML('gebruiker-plus', 'Gebruiker toevoegen')}
          </div>
        </div>
`)
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('gebruiker-lijst')
  const venster = maakVenster(lijstEl.parentElement)
  const sectieOk = el('gebruiker-ok')
  const sectieFout = el('gebruiker-fout')
  const plus = el('gebruiker-plus')
  let lijst = []
  let commissies = []
  const naamVan = g => g.email || 'gebruiker zonder e-mailadres'
  const potlood = uid => lijstEl.querySelector(`[data-actie="bewerk"]:not(:disabled)[data-id="${CSS.escape(uid)}"]`)
  const terugval = () => lijstEl.querySelector('[data-actie="bewerk"]:not(:disabled)') || plus

  async function laadEnRender() {
    try {
      ;[lijst, commissies] = await Promise.all([laadGebruikers(db, clubId), laadOnderdelen(db, clubId, 'commissies')])
    } catch (e) {
      console.error('Gebruikers laden mislukt:', e?.code)
      if (!lijstEl.isConnected) return false
      plus.disabled = true
      venster.sluit()
      lijstEl.innerHTML = laadfoutHTML('De gebruikers konden niet worden geladen.', 'gebruiker-herlaad', e, 'de gebruikers')
      return false
    }
    if (!lijstEl.isConnected) return false
    plus.disabled = false
    lijstEl.innerHTML = `
          <div role="table" aria-label="Gebruikers">
            <div class="beheer-rij beheer-kop keuzelijst-rij" role="row"><span role="columnheader">#</span><span role="columnheader">E-mailadres</span><span role="columnheader">Rol</span><span role="columnheader"><span class="sr-only">Acties</span></span></div>${lijst.map((g, i) => {
              const zelf = g.uid === gebruiker.uid
              return `
            <div class="structuur-rij beheer-rij keuzelijst-rij" role="row">
              <span class="cel-nr" role="cell">${i + 1}</span>
              <span class="cel-naam" role="cell">${g.email ? esc(g.email) : '<span class="geen">Geen e-mailadres</span>'}${zelf ? ' (jij)' : ''}</span>
              <span class="cel-aantal" role="cell">${esc(toegangTekst(g, commissies))}</span>
              <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', g.uid, 'bewerk', naamVan(g), '', zelf ? 'Je eigen rol wijzig je niet zelf' : '')}${actieKnopHTML('verwijder', g.uid, 'intrekken', naamVan(g), '', zelf ? 'Je eigen rol wijzig je niet zelf' : g.rol === 'geen' ? 'Heeft geen toegang meer' : '')}</div>
            </div>`
            }).join('')}
          </div>`
    return true
  }

  // g = null: een nieuwe gebruiker
  function openVenster(g = null) {
    const rol = g?.rol && g.rol !== 'geen' ? g.rol : ''
    const onderdelen = g?.onderdelen || []
    venster.open({
      titel: !g ? 'Gebruiker toevoegen' : rol ? `Toegang bewerken: ${naamVan(g)}` : `Toegang teruggeven: ${naamVan(g)}`, klasse: 'pijler-bewerk-form', uitleg: UITLEG_TOEGANG, alleenBijWijziging: !!rol,
      inhoud: `${g ? `
              <dl class="info-lijst"><dt>E-mailadres</dt><dd>${esc(g.email || 'Geen e-mailadres')}</dd></dl>` : `
              <div class="form-groep">
                <label class="form-label" for="toegang-email">E-mailadres</label>
                <input class="form-input" id="toegang-email" type="email" maxlength="254" placeholder="Bijv. naam@voorbeeld.nl" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="toegang-email-fout">
                <span class="form-fout" id="toegang-email-fout"></span>
              </div>`}
              <div class="form-groep">
                <label class="form-label" for="toegang-rol">Rol</label>
                <select class="form-input" id="toegang-rol" aria-describedby="toegang-rol-fout">${rol ? '' : '<option value="">Kies een rol</option>'}${ROLLEN.map(([k, n]) => `<option value="${k}"${k === rol ? ' selected' : ''}>${n}</option>`).join('')}</select>
                <span class="form-fout" id="toegang-rol-fout"></span>
              </div>
              <div class="form-groep" id="toegang-bereik-groep"${rol === 'coordinator' ? '' : ' hidden'}>
                <label class="form-label" for="toegang-bereik">Geldt voor</label>
                <select class="form-input" id="toegang-bereik"><option value="club">Hele club</option><option value="commissies"${g?.commissies ? ' selected' : ''}>Alleen voor commissies</option></select>
              </div>
              <fieldset class="form-groep form-breed koers-domeinen" id="toegang-commissies" aria-describedby="toegang-commissies-fout"${rol === 'coordinator' && g?.commissies ? '' : ' hidden'}>
                <legend class="form-label">Alleen voor deze commissies</legend>
                <div class="koers-vinken">${commissies.map(c => `<label class="soort-optie"><input type="checkbox" name="toegang-commissie" value="${esc(c.id)}"${g?.commissies?.includes(c.id) ? ' checked' : ''}> ${esc(c.naam)}</label>`).join('') || 'Er zijn nog geen commissies.'}</div>
                <span class="form-fout" id="toegang-commissies-fout"></span>
              </fieldset>
              <fieldset class="form-groep form-breed koers-domeinen" id="toegang-onderdelen" aria-describedby="toegang-onderdelen-fout"${rol === 'coordinator' ? '' : ' hidden'}>
                <legend class="form-label">Mag aanpassen</legend>
                <div class="koers-vinken">${TOEGANG_ONDERDELEN.map(([k, n]) => `<label class="soort-optie"><input type="checkbox" name="toegang-onderdeel" value="${k}"${onderdelen.includes(k) ? ' checked' : ''}> ${n}</label>`).join('')}</div>
                <span class="form-fout" id="toegang-onderdelen-fout"></span>
              </fieldset>
              ${g && rol && g.email ? `
              <div class="form-groep form-breed">
                <div class="form-rij"><button class="btn" type="button" id="toegang-mail">E-mail opnieuw sturen</button></div>
              </div>` : ''}
              ${meldingenHTML('toegang-ok', 'toegang-fout')}`,
      opslaan: knop => (g ? bewaar(knop, g) : voegToe(knop)),
      terug: () => (g && potlood(g.uid)) || plus,
    })
    el('toegang-mail')?.addEventListener('click', e => mailOpnieuw(e.currentTarget, g))
    const toonVelden = () => {
      const coordinator = el('toegang-rol').value === 'coordinator'
      const perCommissie = el('toegang-bereik').value === 'commissies'
      el('toegang-bereik-groep').hidden = !coordinator
      el('toegang-commissies').hidden = !coordinator || !perCommissie
      el('toegang-onderdelen').hidden = !coordinator
      // Voor alleen bepaalde commissies kan niet elk onderdeel
      for (const i of venster.lijf.querySelectorAll('input[name="toegang-onderdeel"]')) i.closest('label').hidden = perCommissie && !PER_COMMISSIE.includes(i.value)
    }
    for (const id of ['toegang-rol', 'toegang-bereik']) el(id).addEventListener('change', toonVelden)
    toonVelden()
  }

  // Na opslaan of intrekken: vers laden; 'weg' = een andere beheerder trok de toegang intussen in
  async function klaar(uitkomst, wegMelding, focus, tekst) {
    venster.sluit()
    await laadEnRender()
    if (!lijstEl.isConnected) return
    stilFocus(focus())
    if (uitkomst === 'weg') { zetNaVenster(sectieFout, wegMelding); return }
    toonOk(sectieOk, tekst)
    meldingInBeeld(sectieOk)
  }

  function leesToegang() {
    const rol = el('toegang-rol').value
    const aangevinkt = naam => [...venster.lijf.querySelectorAll(`input[name="${naam}"]:checked`)].map(i => i.value)
    if (rol !== 'coordinator') return { rol, onderdelen: [] }
    const onderdelen = aangevinkt('toegang-onderdeel')
    return el('toegang-bereik').value === 'commissies' ? { rol, onderdelen: onderdelen.filter(k => PER_COMMISSIE.includes(k)), commissies: aangevinkt('toegang-commissie') } : { rol, onderdelen }
  }
  const toegangRegels = f => [['toegang-rol', 'toegang-rol-fout', f.rol || ''], ['toegang-commissies', 'toegang-commissies-fout', f.commissies || ''], ['toegang-onderdelen', 'toegang-onderdelen-fout', f.onderdelen || '']]
  const vraagBeheerder = email => bevestig(`${email} beheerder maken? Een beheerder mag alles aanpassen, ook de toegang van jou en anderen.`, { titel: 'Beheerder maken', ja: 'Beheerder maken' })

  async function voegToe(knop) {
    const email = normaliseerEmail(el('toegang-email').value)
    const toegang = leesToegang()
    const { rol } = toegang
    const f = toegangFouten(toegang)
    const bekend = lijst.find(g => normaliseerEmail(g.email) === email)
    if (!valideerVelden([
      ['toegang-email', 'toegang-email-fout', !email ? 'Vul een e-mailadres in.' : emailFout(email)
        || (bekend ? `Dit e-mailadres staat al in de lijst. ${bekend.rol === 'geen' ? 'Geef de toegang terug met het potlood.' : 'Wijzig de rol met het potlood.'}` : '')],
      ...toegangRegels(f)])) return
    // Altijd het adres laten nakijken: wie de e-mail krijgt, krijgt de toegang
    if (!(await bevestig(`${email} toevoegen als ${toegangTekst(toegang, commissies)}? Controleer het adres: wie daar de e-mail ontvangt, krijgt toegang.${rol === 'beheerder' ? ' Een beheerder mag alles aanpassen, ook de toegang van jou en anderen.' : ''}`, { titel: 'Gebruiker toevoegen', ja: 'Toevoegen' }))) return
    let uitslag = null
    const uitkomst = await metOpslaan(knop, async () => {
      uitslag = await voegGebruikerToe(db, clubId, { email, ...toegang }, { maakAccount, stuurMail: stuurWachtwoordmail })
    }, { limiet: 45000, fout: el('toegang-fout'), veldFouten: {
      'auth/email-already-in-use': ['toegang-email-fout', 'toegang-email', 'Er bestaat al een account met dit e-mailadres, maar het staat niet in deze lijst. Neem contact op met SVN10.'],
      'auth/invalid-email': ['toegang-email-fout', 'toegang-email'],
      'auth/operation-not-allowed': ['toegang-email-fout', 'toegang-email', 'Accounts aanmaken staat uit in Firebase. Neem contact op met SVN10.'],
      'auth/admin-restricted-operation': ['toegang-email-fout', 'toegang-email', 'Accounts aanmaken staat uit in Firebase. Neem contact op met SVN10.'],
    } })
    if (uitkomst !== 'ok' || !lijstEl.isConnected) return
    await klaar('ok', null, () => potlood(uitslag.uid) || plus, uitslag.gemaild
      ? `${email} toegevoegd. Er is een e-mail gestuurd om een wachtwoord te kiezen.` : `${email} toegevoegd.`)
    if (!uitslag.gemaild && lijstEl.isConnected) sectieFout.textContent = 'De e-mail om een wachtwoord te kiezen kon niet worden verstuurd. Stuur hem opnieuw via het potlood.'
  }

  async function mailOpnieuw(knop, g) {
    const uitkomst = await metOpslaan(knop, () => stuurWachtwoordmail(g.email), { fout: el('toegang-fout') })
    if (uitkomst === 'ok') toonOk(el('toegang-ok'), `E-mail om een wachtwoord te kiezen gestuurd naar ${g.email}.`)
  }

  async function bewaar(knop, g) {
    const toegang = leesToegang()
    const { rol } = toegang
    if (!valideerVelden(toegangRegels(toegangFouten(toegang)))) return
    if (rol === 'beheerder' && g.rol !== 'beheerder'
      && !(await vraagBeheerder(naamVan(g)))) return
    const wegMelding = document.createElement('div')
    const uitkomst = await metOpslaan(knop, () => bewaarToegang(db, clubId, g.uid, toegang), { fout: el('toegang-fout'), weg: wegMelding })
    if (uitkomst === 'fout' || !lijstEl.isConnected) return
    await klaar(uitkomst, wegMelding, () => potlood(g.uid) || terugval(), `Toegang van ${naamVan(g)} opgeslagen.`)
  }

  async function intrekken(knop, g) {
    if (!(await bevestig(`Toegang van ${naamVan(g)} intrekken? Deze gebruiker kan dan niets meer bekijken of aanpassen. Je kunt de toegang later teruggeven met het potlood.`, { titel: 'Toegang intrekken', ja: 'Intrekken' }))) return
    const uitkomst = await metOpslaan(knop, () => trekToegangIn(db, clubId, g.uid), { soort: 'lijstactie', fout: sectieFout, lijst: lijstEl, bezig: '' })
    if (uitkomst !== 'ok' || !lijstEl.isConnected) return
    await klaar(uitkomst, null, () => potlood(g.uid) || terugval(), `Toegang van ${naamVan(g)} ingetrokken.`)
  }

  plus.addEventListener('click', () => openVenster())
  lijstEl.addEventListener('click', e => {
    const knop = e.target.closest('[data-actie]')
    if (!knop || knop.getAttribute('aria-disabled') === 'true') return
    const g = lijst.find(x => x.uid === knop.dataset.id)
    if (g && knop.dataset.actie === 'bewerk') openVenster(g)
    else if (g) intrekken(knop, g)
  })
  bindHerlaad(lijstEl, 'gebruiker-herlaad', laadEnRender, terugval)
  await laadEnRender()
}

async function renderKeuzelijsten(gebruiker) {
  if (geenBeheer(gebruiker)) return
  document.querySelector('#app').innerHTML = instShell('instellingen-keuzelijsten', `
        ${meldingenHTML('keuzelijst-ok', 'keuzelijst-fout', meldingHTML('keuzelijst-hint', 'letop'))}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-12">
          <div class="sectie-kop">
            <h2 id="sectie-kop-12">Keuzelijsten</h2>
          </div>
          <div class="sectie-lijf">
            <div id="keuzelijst-lijst"><p class="lijst-laden">De keuzelijsten worden geladen...</p></div>
          </div>
        </div>
`)
  bindAppShell(gebruiker)
  bindMeldblokken()

  const clubId = huidigClubId
  const el = id => document.getElementById(id)
  const lijstEl = el('keuzelijst-lijst')
  const venster = maakVenster(lijstEl.parentElement)
  const sectieOk = el('keuzelijst-ok')
  const sectieFout = el('keuzelijst-fout')
  const hint = el('keuzelijst-hint')
  const bewerkKnop = (id = 'rollen') => lijstEl.querySelector(`[data-actie="bewerk"][data-id="${id}"]`)

  let rollen = []
  let gebruik = null   // Map uit telRolGebruik; null = niet geteld
  let rolOud = []      // de rollen bij het openen van het venster
  let teller = 0

  async function laadEnRender() {
    const telling = telRolGebruik(db, clubId).catch(e => { console.error('Gebruik van rollen tellen mislukt:', e?.code); return null })
    try {
      ;[rollen] = await Promise.all([laadCommissierollen(db, clubId), ...Object.keys(SOORTLIJSTEN).map(id => laadSoortlijst(db, clubId, id))])
    } catch (e) {
      console.error('Keuzelijsten laden mislukt:', e?.code)
      if (!lijstEl.isConnected) return false
      venster.sluit()
      hint.textContent = ''
      lijstEl.innerHTML = laadfoutHTML('De keuzelijsten konden niet worden geladen.', 'keuzelijst-herlaad', e, 'de keuzelijsten')
      return false
    }
    gebruik = await telling
    if (!lijstEl.isConnected) return false
    hint.textContent = gebruik ? '' : 'Waar de rollen gebruikt worden, kon niet worden geteld. Een rol verwijderen of het vinkje bestuursfunctie uitzetten wordt bij Opslaan alsnog gecontroleerd. Herlaad de pagina om het opnieuw te proberen.'
    lijstEl.innerHTML = `
          <div role="table" aria-label="Keuzelijsten">
            <div class="beheer-rij beheer-kop keuzelijst-rij" role="row"><span role="columnheader">#</span><span role="columnheader">Keuzelijst</span><span role="columnheader">Opties</span><span role="columnheader"><span class="sr-only">Acties</span></span></div>
            <div class="structuur-rij beheer-rij keuzelijst-rij" role="row" data-id="rollen">
              <span class="cel-nr" role="cell">1</span>
              <span class="cel-naam" role="cell">Clubrollen</span>
              <span class="cel-aantal" role="cell">${rollen.length ? rollenTekst(rollen.length) : '<span class="geen">Nog geen rollen</span>'}</span>
              <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', 'rollen', 'bewerk', 'Clubrollen')}</div>
            </div>${Object.keys(SOORTLIJSTEN).map((id, i) => `
            <div class="structuur-rij beheer-rij keuzelijst-rij" role="row" data-id="${id}">
              <span class="cel-nr" role="cell">${i + 2}</span>
              <span class="cel-naam" role="cell">${SOORTLIJST_INFO[id].titel}</span>
              <span class="cel-aantal" role="cell">${soortenTekst(soorten(id).length)}</span>
              <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', id, 'bewerk', SOORTLIJST_INFO[id].titel)}</div>
            </div>`).join('')}
          </div>`
    return true
  }

  // ── Het venster van de keuzelijst Rollen: per rol een regel met naam, vinkje, ↑/↓ en weghalen ──
  const gebruikVanRol = id => (gebruik && id ? gebruikVan(gebruik, id) : null)
  const ROL_ACTIES = { omhoog: 'Omhoog', omlaag: 'Omlaag', weg: 'Verwijderen' }
  const knopLabel = (actie, nr, naam) => `${ROL_ACTIES[actie]}: rol ${nr}${naam ? ` (${naam})` : ''}`

  function regelHTML(p, { sleutel, id = '', naam = '', bestuursfunctie = false }, nr, n) {
    const r = esc(`${p}-${sleutel}`)
    const pijl = (actie, uit) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-rol-actie="${actie}" aria-label="${esc(knopLabel(actie, nr, naam))}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${actie}`)}</button>`
    return `
                <li class="uv-regel" data-sleutel="${esc(sleutel)}" data-rol="${esc(id)}">
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld keuze-naam">
                    <label class="uv-label" for="${r}-naam">Rol<span class="sr-only"> ${nr}</span></label>
                    <input class="form-input" id="${r}-naam" type="text" value="${esc(naam)}" placeholder="Bijv. Voorzitter" ${NAAM_VELD_ATTR} aria-describedby="${r}-naam-fout">
                    <span class="form-fout" id="${r}-naam-fout"></span>
                  </div>
                  <div class="uv-veld keuze-functie">
                    <label class="soort-optie"><input type="checkbox" id="${r}-functie"${bestuursfunctie ? ' checked' : ''} aria-describedby="${r}-functie-fout"><span class="uv-label">Bestuursfunctie<span class="sr-only"> rol ${nr}</span></span></label>
                    <span class="form-fout" id="${r}-functie-fout"></span>
                  </div>
                  <div class="rol-acties">
                    ${pijl('omhoog', nr === 1)}${pijl('omlaag', nr === n)}
                    <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-rol-actie="weg" aria-label="${esc(knopLabel('weg', nr, naam))}">${menuIcoon('prullenbak')}</button>
                  </div>
                </li>`
  }

  function blokHTML(p) {
    const n = rolOud.length
    return `
              <fieldset class="uv-blok rol-blok keuze-blok" id="${esc(p)}" data-keuze-blok>
                <legend class="form-label">Clubrollen <span class="uv-aantal">(${n})</span></legend>
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"${n ? '' : ' hidden'}><span>#</span><span>Rol</span><span>Bestuursfunctie</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${rolOud.map((x, i) => regelHTML(p, { ...x, bestuursfunctie: x.bestuursfunctie === true, sleutel: x.id }, i + 1, n)).join('')}
                  </ol>
                  <p class="lijst-leeg uv-leeg" id="${esc(p)}-leeg"${n ? ' hidden' : ''}>Nog geen rollen.</p>
                  ${toevoegRegelHTML('', 'Rol toevoegen', ' data-rol-actie="toevoegen"')}
                </div>
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  function leesRegels(p) {
    return [...(el(`${p}-regels`)?.children || [])].map(li => {
      const { sleutel } = li.dataset
      const naamId = `${p}-${sleutel}-naam`
      const functieId = `${p}-${sleutel}-functie`
      return { li, sleutel, naamId, functieId, id: li.dataset.rol, naam: normaliseerNaam(el(naamId)?.value), bestuursfunctie: !!el(functieId)?.checked }
    })
  }

  function werkBlokBij(p) {
    const blok = el(p)
    const regels = leesRegels(p)
    const n = regels.length
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelectorAll('.uv-label .sr-only').forEach(s => { s.textContent = ` ${nr}` })
      r.li.querySelector('.keuze-functie .sr-only').textContent = ` rol ${nr}`
      r.li.querySelectorAll('[data-rol-actie]').forEach(k => k.setAttribute('aria-label', knopLabel(k.dataset.rolActie, nr, r.naam)))
      r.li.querySelector('[data-rol-actie="omhoog"]').disabled = i === 0
      r.li.querySelector('[data-rol-actie="omlaag"]').disabled = i === n - 1
    })
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    blok.querySelector('.uv-kop').hidden = !n
    el(`${p}-leeg`).hidden = n > 0
    const w = rolOud.filter(x => !regels.some(r => r.id === x.id)).length
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 rol' : `worden ${w} rollen`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  // Knoppen in het blok: toevoegen, ordenen en weghalen. Er wordt nog niets opgeslagen.
  function blokKlik(e) {
    const knop = e.target.closest?.('[data-rol-actie]')
    const blok = knop?.closest('[data-keuze-blok]')
    if (!blok || knop.disabled) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const status = el(`${p}-status`)
    const actie = knop.dataset.rolActie

    if (actie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      const sleutel = `n${++teller}`
      const nr = ol.children.length + 1
      ol.insertAdjacentHTML('beforeend', regelHTML(p, { sleutel }, nr, nr))
      werkBlokBij(p)
      queueMicrotask(() => el(`${p}-${sleutel}-naam`)?.focus())
      zetStatus(status, `Rol ${nr} toegevoegd.`)
      return
    }

    const li = knop.closest('.uv-regel')
    const voor = leesRegels(p)
    const i = voor.findIndex(r => r.li === li)
    if (i < 0) return

    if (actie === 'weg') {
      const r = voor[i]
      const g = gebruikVanRol(r.id)
      if (g && rolInGebruik(g)) {
        const naam = rolOud.find(x => x.id === r.id)?.naam || r.naam
        zetVeldFout(r.naamId, `${r.naamId}-fout`, `Rol ${naam} is in gebruik (${rolGebruikKort(g)}) en kan niet weg. Haal de rol daar eerst weg.`)
        zetStatus(status, `Rol ${naam} is in gebruik en kan niet weg.`)
        return
      }
      const opgeslagen = rolOud.find(x => x.id === r.id)
      li.remove()
      const rest = werkBlokBij(p)
      ;(rest[i] ? el(rest[i].naamId) : blok.querySelector('[data-rol-actie="toevoegen"]'))?.focus()
      const naam = opgeslagen?.naam || r.naam
      const bijOpslaan = opgeslagen ? ' Die wordt verwijderd bij Opslaan.' : ''
      const nog = rest.length ? `Nog ${rollenTekst(rest.length)}.` : 'Geen rollen meer.'
      zetStatus(status, `Rol ${i + 1}${naam ? ` (${naam})` : ''} weggehaald.${bijOpslaan} ${nog}`)
      return
    }

    const j = actie === 'omhoog' ? i - 1 : i + 1
    if (!voor[j]) return
    if (actie === 'omhoog') li.after(voor[j].li)
    else li.before(voor[j].li)
    werkBlokBij(p)
    ;(knop.disabled ? li.querySelector('.btn-volgorde:not(:disabled)') : knop)?.focus()
    zetStatus(status, `${voor[i].naam || 'De rol zonder naam'} staat nu op plaats ${j + 1} van ${voor.length}.`)
  }

  function blokInvoer(e) {
    const p = e.target.closest?.('.keuze-naam')?.closest('[data-keuze-blok]')?.id
    if (p) werkBlokBij(p)
  }

  function openVenster() {
    rolOud = rollen.map(x => ({ id: x.id, naam: x.naam, bestuursfunctie: x.bestuursfunctie === true }))
    const p = 'keuze-rollen'
    venster.open({
      titel: 'Keuzelijst bewerken: Clubrollen',
      klasse: 'pijler-bewerk-form',
      inhoud: `${blokHTML(p)}
              ${meldingenHTML(null, 'keuze-rollen-fout')}`,
      opslaan: knop => bewaar(knop, p), uitleg: UITLEG_KEUZELIJST_ROLLEN, alleenBijWijziging: true,
      terug: () => bewerkKnop() || lijstEl,
    })
  }

  const wijzigingTekst = ({ toegevoegd, gewijzigd, verwijderd }) => {
    const delen = [toegevoegd ? `${rollenTekst(toegevoegd)} toegevoegd` : '', gewijzigd ? `${rollenTekst(gewijzigd)} gewijzigd` : '', verwijderd ? `${rollenTekst(verwijderd)} verwijderd` : ''].filter(Boolean)
    return delen.length ? `Keuzelijst Clubrollen opgeslagen: ${enLijst(delen)}.` : 'Keuzelijst Clubrollen opgeslagen. Er was niets gewijzigd.'
  }

  // Fouten van bewaarRollen bij de juiste regel zetten
  function toonConflict(p, e) {
    const regels = leesRegels(p)
    const geraakt = regels.filter(r => e.sleutels?.includes(r.sleutel))
    if (e.code === 'rol-functie-in-gebruik') {
      for (const r of geraakt) zetVeldFout(r.functieId, `${r.functieId}-fout`, `Deze rol is nog ${functieGebruikTekst(gebruikVan(e.gebruik, r.id))}. Kies daar eerst een andere bestuursfunctie.`, false)
    } else if (ROL_FOUT_REGEL[e.code]) {
      for (const r of geraakt) {
        if (e.code === 'rol-intussen-weg') { r.li.dataset.rol = ''; rolOud = rolOud.filter(x => x.id !== r.id) }
        zetVeldFout(r.naamId, `${r.naamId}-fout`, ROL_FOUT_REGEL[e.code], false)
      }
      if (e.code === 'rol-intussen-weg') werkBlokBij(p)
    } else if (e.code === 'rol-weg-in-gebruik') {
      const namen = e.ids.map(id => rolOud.find(x => x.id === id)?.naam).filter(Boolean)
      const lijst = el(`${p}-weg`)
      if (namen.length && lijst) { lijst.textContent = `Niet opgeslagen: ${namen.length === 1 ? `rol ${namen[0]} is` : `de rollen ${enLijst(namen)} zijn`} intussen in gebruik genomen.`; lijst.hidden = false }
    }
    const eerste = geraakt[0]
    if (eerste) el(e.code === 'rol-functie-in-gebruik' ? eerste.functieId : eerste.naamId)?.focus()
  }

  async function bewaar(knop, p) {
    const regels = leesRegels(p)
    const velden = regels.map((r, i) => [r.naamId, `${r.naamId}-fout`,
      onderdeelnaamFout(r.naam) || (naamBezet(regels.slice(0, i).map((q, j) => ({ id: `r${j}`, naam: q.naam })), r.naam) ? 'Deze rol staat er al. Kies een andere naam, of haal deze regel weg.' : '')])
    regels.forEach(r => wisVeldFout(r.functieId, `${r.functieId}-fout`))
    if (!valideerVelden(velden)) return
    const weg = rolOud.filter(x => !regels.some(r => r.id === x.id))
    if (weg.length) {
      const namen = weg.map(x => x.naam)
      const ok = await bevestig(namen.length === 1
        ? `Rol ${namen[0]} verwijderen? Dit kan niet ongedaan worden gemaakt.`
        : `${namen.length} rollen verwijderen (${namen.join(', ')})? Dit kan niet ongedaan worden gemaakt.`)
      if (!ok) return
    }
    let uitslag = null
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        uitslag = await bewaarRollen(db, clubId, { oud: rolOud, regels: regels.map(({ sleutel, id, naam, bestuursfunctie }) => ({ sleutel, id, naam, bestuursfunctie })) })
      } catch (e) {
        toonConflict(p, e)
        throw e
      }
    }, { soort: 'formulier-lijst', fout: el('keuze-rollen-fout'), weg: el('keuze-rollen-fout') })
    if (uitkomst !== 'ok' || !lijstEl.isConnected) return
    venster.sluit()
    await laadEnRender()
    stilFocus(bewerkKnop() || lijstEl)
    toonOk(sectieOk, wijzigingTekst(uitslag))
    meldingInBeeld(sectieOk)
  }

  // ── CK-221: het venster van een soortlijst (soorten activiteit of document): per soort naam, ↑/↓ en weghalen ──
  // Een bestaande soort houdt zijn sleutel (data-sleutel); hernoemen verandert alleen de naam. Een nieuwe regel heeft geen
  // sleutel: die maakt bewaarSoortlijst uit de naam.
  let soortId = ''          // welke lijst open is
  let soortOud = []         // [[sleutel, naam]] bij het openen
  let soortGebruik = null   // Map sleutel → aantal; null = niet geteld
  const SOORT_ACTIES = { omhoog: 'Omhoog', omlaag: 'Omlaag', weg: 'Verwijderen' }
  const soortKnopLabel = (actie, nr, naam) => `${SOORT_ACTIES[actie]}: soort ${nr}${naam ? ` (${naam})` : ''}`
  const gebruikTekst = n => `${n} ${SOORTLIJST_INFO[soortId].gebruik[n === 1 ? 0 : 1]}`

  function soortRegelHTML(p, { regel, sleutel = '', naam = '' }, nr, n) {
    const r = esc(`${p}-${regel}`)
    const pijl = (actie, uit) => `<button class="btn-kaart-actie btn-volgorde" type="button" data-soort-actie="${actie}" aria-label="${esc(soortKnopLabel(actie, nr, naam))}"${uit ? ' disabled' : ''}>${menuIcoon(`pijl-${actie}`)}</button>`
    return `
                <li class="uv-regel" data-regel="${esc(regel)}" data-sleutel="${esc(sleutel)}">
                  <span class="uv-nr" aria-hidden="true">${nr}</span>
                  <div class="uv-veld keuze-naam">
                    <label class="uv-label" for="${r}-naam">Soort<span class="sr-only"> ${nr}</span></label>
                    <input class="form-input" id="${r}-naam" type="text" value="${esc(naam)}" placeholder="Bijv. ${esc(SOORTLIJST_INFO[soortId].voorbeeld)}" ${NAAM_VELD_ATTR} aria-describedby="${r}-naam-fout">
                    <span class="form-fout" id="${r}-naam-fout"></span>
                  </div>
                  <div class="rol-acties">
                    ${pijl('omhoog', nr === 1)}${pijl('omlaag', nr === n)}
                    <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-soort-actie="weg" aria-label="${esc(soortKnopLabel('weg', nr, naam))}">${menuIcoon('prullenbak')}</button>
                  </div>
                </li>`
  }

  function soortBlokHTML(p) {
    const n = soortOud.length
    const niet = soortGebruik ? '' : `
                <p class="vermogens-hint">Waar de soorten gebruikt worden, kon niet worden geteld. Een soort verwijderen wordt bij Opslaan alsnog gecontroleerd.</p>`
    return `
              <fieldset class="uv-blok rol-blok keuze-blok soort-blok" id="${esc(p)}" data-soort-blok>
                <legend class="form-label">${SOORTLIJST_INFO[soortId].titel} <span class="uv-aantal">(${n})</span></legend>${niet}
                <div class="uv-tabel">
                  <div class="uv-kop" aria-hidden="true"><span>#</span><span>Soort</span></div>
                  <ol class="uv-regels" id="${esc(p)}-regels">${soortOud.map(([sleutel, naam], i) => soortRegelHTML(p, { regel: `s-${sleutel}`, sleutel, naam }, i + 1, n)).join('')}
                  </ol>
                  ${toevoegRegelHTML('', 'Soort toevoegen', ' data-soort-actie="toevoegen"', n >= MAX_SOORTEN ? `Hoogstens ${MAX_SOORTEN} soorten` : '')}
                </div>
                <p class="vermogens-hint uv-weg-hint" id="${esc(p)}-weg" hidden></p>
                <div class="sr-only" id="${esc(p)}-status" role="status"></div>
              </fieldset>`
  }

  function leesSoortRegels(p) {
    return [...(el(`${p}-regels`)?.children || [])].map(li => {
      const naamId = `${p}-${li.dataset.regel}-naam`
      return { li, naamId, sleutel: li.dataset.sleutel, naam: normaliseerNaam(el(naamId)?.value) }
    })
  }

  function werkSoortBlokBij(p) {
    const blok = el(p)
    const regels = leesSoortRegels(p)
    const n = regels.length
    regels.forEach((r, i) => {
      const nr = i + 1
      r.li.querySelector('.uv-nr').textContent = String(nr)
      r.li.querySelector('.uv-label .sr-only').textContent = ` ${nr}`
      r.li.querySelectorAll('[data-soort-actie]').forEach(k => k.setAttribute('aria-label', soortKnopLabel(k.dataset.soortActie, nr, r.naam)))
      r.li.querySelector('[data-soort-actie="omhoog"]').disabled = i === 0
      r.li.querySelector('[data-soort-actie="omlaag"]').disabled = i === n - 1
    })
    blok.querySelector('.uv-aantal').textContent = `(${n})`
    const plusKnop = blok.querySelector('[data-soort-actie="toevoegen"]')
    plusKnop.disabled = n >= MAX_SOORTEN
    plusKnop.querySelector('.tip').textContent = n >= MAX_SOORTEN ? `Hoogstens ${MAX_SOORTEN} soorten` : ''
    const w = soortOud.filter(([k]) => !regels.some(r => r.sleutel === k)).length
    const wegHint = el(`${p}-weg`)
    wegHint.textContent = w ? `Bij Opslaan ${w === 1 ? 'wordt 1 soort' : `worden ${w} soorten`} verwijderd.` : ''
    wegHint.hidden = !w
    return regels
  }

  function soortBlokKlik(e) {
    const knop = e.target.closest?.('[data-soort-actie]')
    const blok = knop?.closest('[data-soort-blok]')
    if (!blok || knop.disabled) return
    if (venster.opslaanKnop.getAttribute('aria-disabled') === 'true') return
    const p = blok.id
    const status = el(`${p}-status`)
    const actie = knop.dataset.soortActie

    if (actie === 'toevoegen') {
      const ol = el(`${p}-regels`)
      if (ol.children.length >= MAX_SOORTEN) return
      const regel = `nieuw-${++teller}`
      const nr = ol.children.length + 1
      ol.insertAdjacentHTML('beforeend', soortRegelHTML(p, { regel }, nr, nr))
      werkSoortBlokBij(p)
      queueMicrotask(() => el(`${p}-${regel}-naam`)?.focus())
      zetStatus(status, `Soort ${nr} toegevoegd.`)
      return
    }

    const li = knop.closest('.uv-regel')
    const voor = leesSoortRegels(p)
    const i = voor.findIndex(r => r.li === li)
    if (i < 0) return

    if (actie === 'weg') {
      const r = voor[i]
      const naamOud = soortOud.find(([k]) => k === r.sleutel)?.[1]
      const naam = naamOud || r.naam
      const aantal = r.sleutel && soortGebruik ? soortGebruik.get(r.sleutel) || 0 : 0
      if (aantal) {
        zetVeldFout(r.naamId, `${r.naamId}-fout`, `Soort ${naam} is in gebruik bij ${gebruikTekst(aantal)} en kan niet weg. Kies daar eerst een andere soort.`)
        zetStatus(status, `Soort ${naam} is in gebruik en kan niet weg.`)
        return
      }
      if (voor.length === 1) {
        zetVeldFout(r.naamId, `${r.naamId}-fout`, 'Er blijft altijd minstens één soort. Pas de naam aan, of voeg eerst een andere soort toe.')
        zetStatus(status, 'De laatste soort kan niet weg.')
        return
      }
      li.remove()
      const rest = werkSoortBlokBij(p)
      ;(rest[i] ? el(rest[i].naamId) : blok.querySelector('[data-soort-actie="toevoegen"]'))?.focus()
      const bijOpslaan = naamOud ? ' Die wordt verwijderd bij Opslaan.' : ''
      zetStatus(status, `Soort ${i + 1}${naam ? ` (${naam})` : ''} weggehaald.${bijOpslaan} Nog ${soortenTekst(rest.length)}.`)
      return
    }

    const j = actie === 'omhoog' ? i - 1 : i + 1
    if (!voor[j]) return
    if (actie === 'omhoog') li.after(voor[j].li)
    else li.before(voor[j].li)
    werkSoortBlokBij(p)
    ;(knop.disabled ? li.querySelector('.btn-volgorde:not(:disabled)') : knop)?.focus()
    zetStatus(status, `${voor[i].naam || 'De soort zonder naam'} staat nu op plaats ${j + 1} van ${voor.length}.`)
  }

  function soortBlokInvoer(e) {
    const p = e.target.closest?.('.keuze-naam')?.closest('[data-soort-blok]')?.id
    if (p) werkSoortBlokBij(p)
  }

  async function openSoortVenster(id) {
    soortId = id
    soortOud = soorten(id).map(([k, n]) => [k, n])
    soortGebruik = await telSoortGebruik(db, clubId, id, soortOud.map(([k]) => k))
      .catch(e => { console.error('Gebruik van soorten tellen mislukt:', e?.code); return null })
    if (!lijstEl.isConnected) return
    const p = `keuze-${id}`
    venster.open({
      titel: `Keuzelijst bewerken: ${SOORTLIJST_INFO[id].titel}`,
      klasse: 'pijler-bewerk-form',
      inhoud: `${soortBlokHTML(p)}
              ${meldingenHTML(null, 'keuze-soorten-fout')}`,
      opslaan: knop => bewaarSoorten(knop, p), uitleg: SOORTLIJST_INFO[id].uitleg, alleenBijWijziging: true,
      terug: () => bewerkKnop(id) || lijstEl,
    })
  }

  const soortWijzigingTekst = ({ toegevoegd, gewijzigd, verwijderd, opties }) => {
    const titel = SOORTLIJST_INFO[soortId].titel
    const delen = [toegevoegd ? `${soortenTekst(toegevoegd)} toegevoegd` : '', gewijzigd ? `${soortenTekst(gewijzigd)} gewijzigd` : '', verwijderd ? `${soortenTekst(verwijderd)} verwijderd` : ''].filter(Boolean)
    if (delen.length) return `Keuzelijst ${titel} opgeslagen: ${enLijst(delen)}.`
    const zelfde = opties.length === soortOud.length && opties.every(([k], i) => soortOud[i][0] === k)
    return zelfde ? `Keuzelijst ${titel} opgeslagen. Er was niets gewijzigd.` : `Keuzelijst ${titel} opgeslagen: de volgorde is aangepast.`
  }

  async function bewaarSoorten(knop, p) {
    const regels = leesSoortRegels(p)
    const velden = regels.map((r, i) => [r.naamId, `${r.naamId}-fout`,
      onderdeelnaamFout(r.naam) || (naamBezet(regels.slice(0, i).map((q, j) => ({ id: `r${j}`, naam: q.naam })), r.naam) ? 'Deze soort staat er al. Kies een andere naam, of haal deze regel weg.' : '')])
    if (!valideerVelden(velden)) return
    if (!regels.length) return
    const weg = soortOud.filter(([k]) => !regels.some(r => r.sleutel === k))
    if (weg.length) {
      const namen = weg.map(([, n]) => n)
      const ok = await bevestig(namen.length === 1
        ? `Soort ${namen[0]} verwijderen? Dit kan niet ongedaan worden gemaakt.`
        : `${namen.length} soorten verwijderen (${namen.join(', ')})? Dit kan niet ongedaan worden gemaakt.`)
      if (!ok) return
    }
    let uitslag = null
    const uitkomst = await metOpslaan(knop, async () => {
      try {
        uitslag = await bewaarSoortlijst(db, clubId, soortId, { oud: soortOud, regels: regels.map(({ sleutel, naam }) => ({ sleutel, naam })) })
      } catch (e) {
        if (e?.code === 'soort-weg-in-gebruik') {
          const namen = e.sleutels.map(k => soortOud.find(([s]) => s === k)?.[1]).filter(Boolean)
          const lijst = el(`${p}-weg`)
          if (namen.length && lijst) { lijst.textContent = `Niet opgeslagen: ${namen.length === 1 ? `soort ${namen[0]} is` : `de soorten ${enLijst(namen)} zijn`} intussen in gebruik genomen.`; lijst.hidden = false }
        }
        throw e
      }
    }, { soort: 'formulier-lijst', fout: el('keuze-soorten-fout'), weg: el('keuze-soorten-fout') })
    if (uitkomst !== 'ok' || !lijstEl.isConnected) return
    const id = soortId
    venster.sluit()
    await laadEnRender()
    stilFocus(bewerkKnop(id) || lijstEl)
    toonOk(sectieOk, soortWijzigingTekst(uitslag))
    meldingInBeeld(sectieOk)
  }

  venster.el.addEventListener('click', soortBlokKlik)
  venster.el.addEventListener('input', soortBlokInvoer)
  venster.el.addEventListener('click', blokKlik)
  venster.el.addEventListener('input', blokInvoer)
  bindHerlaad(lijstEl, 'keuzelijst-herlaad', laadEnRender, () => bewerkKnop() || lijstEl)
  // Vlak voor het openen vers laden en tellen, zodat de controle bij weghalen klopt (bewaarRollen controleert bij Opslaan nog een keer)
  let opent = false
  lijstEl.addEventListener('click', async e => {
    const knop = e.target.closest('[data-actie="bewerk"]')
    if (!knop || opent || lijstEl.getAttribute('aria-busy') === 'true') return
    opent = true
    sectieOk.textContent = ''
    sectieFout.textContent = ''
    try {
      if (await laadEnRender() && lijstEl.isConnected) {
        if (knop.dataset.id === 'rollen') openVenster()
        else if (Object.hasOwn(SOORTLIJSTEN, knop.dataset.id)) await openSoortVenster(knop.dataset.id)
      }
    } finally {
      opent = false
    }
  })

  await laadEnRender()
}

// De logovelden van het clubprofiel (CK-235). Zonder logo voor donkere modus toont de app ook daar het gewone logo.
const LOGO_VELDEN = [
  { veld: 'logo', id: 'club-logo', label: 'Clublogo (optioneel)', alt: 'Clublogo' },
  { veld: 'logoDonker', id: 'club-logo-donker', label: 'Clublogo voor donkere modus (optioneel)', alt: 'Clublogo voor donkere modus' },
]
// Een klein logo in een tabel, op de ondergrond waar het voor bedoeld is; leeg als er geen is
function kleinLogoHTML(p, { veld, alt }) {
  const src = veiligLogo(p[veld])
  return src ? `<img src="${esc(src)}" class="logo-klein${veld === 'logoDonker' ? ' donker' : ''}" alt="${alt}">` : ''
}

// Club: overzicht van het clubprofiel (met logo) en een venster om te bewerken (26-11-2026, Paul)
// CK-215: tabblad Club op Onze identiteit, alleen lezen: clubnaam, afkorting, slogan, oprichtingsdatum en logo's. Het seizoen staat bij Instellingen →
// Seizoenen, niet meer als los veld in het clubprofiel (Paul, 18-12-2026). Het maildomein is een
// instelling voor beheerders en staat alleen in het beheer (Paul, 13-12-2026).
function renderClub(gebruiker) {
  const p = huidigProfiel || {}
  const leeg = tekst => `<span class="leeg-streep">${tekst}</span>`
  const regel = (label, waarde) => `
              <div class="structuur-rij beheer-rij clubinfo-rij" role="row">
                <span class="cel-naam" role="cell">${label}</span>
                <span role="cell">${waarde}</span>
              </div>`
  document.querySelector('#app').innerHTML = idShell('identiteit', `
        <div class="sectie" role="region" aria-labelledby="club-kop">
          <div class="sectie-kop">
            <h2 id="club-kop">Onze club</h2>
          </div>
          <div class="sectie-lijf">
            <div id="clubinfo-lijst" role="table" aria-label="Clubprofiel">
              <div class="beheer-rij beheer-kop clubinfo-rij" role="row">
                <span role="columnheader">Gegeven</span>
                <span role="columnheader">Waarde</span>
              </div>${regel('Clubnaam', p.naam ? esc(p.naam) : leeg('Nog niet ingevuld'))}${regel('Afkorting', p.afkorting ? esc(p.afkorting) : leeg('Nog niet ingevuld'))}${regel('Slogan', p.slogan ? esc(p.slogan) : leeg('Nog niet ingevuld'))}${regel('Opgericht', datumVoluit(p.oprichtingsdatum) || leeg('Nog niet ingevuld'))}${regel('Logo', kleinLogoHTML(p, LOGO_VELDEN[0]) || leeg('Geen logo'))}${isBeheerder() ? regel('Logo donkere modus', kleinLogoHTML(p, LOGO_VELDEN[1]) || leeg('Geen logo')) : ''}
            </div>
          </div>
        </div>
`)
  bindAppShell(gebruiker)
}

function renderClubBeheer(gebruiker, { succes = '' } = {}) {
  if (geenBeheer(gebruiker)) return
  const p = huidigProfiel || {}
  const leeg = tekst => `<span class="leeg-streep">${tekst}</span>`
  // CK-215: binnen Onze identiteit, tabblad Club (was Beheer → Club; Paul, 13-12-2026)
  document.querySelector('#app').innerHTML = idShell('identiteit', `
        ${meldingenHTML('club-ok', 'club-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-6">
          <div class="sectie-kop">
            <h2 id="sectie-kop-6">Club beheren</h2>
          </div>
          <div class="sectie-lijf">
            <div id="club-lijst" role="table" aria-label="Clubprofiel">
              <div class="beheer-rij beheer-kop club-rij" role="row">
                <span role="columnheader">Clubnaam</span>
                <span role="columnheader">Afkorting</span>
                <span role="columnheader">Slogan</span>
                <span role="columnheader">Opgericht</span>
                <span role="columnheader">Maildomein</span>
                <span role="columnheader">Logo</span>
                <span role="columnheader"><span class="sr-only">Acties</span></span>
              </div>
              <div class="structuur-rij beheer-rij club-rij" role="row">
                <span class="cel-naam" role="cell">${p.naam ? esc(p.naam) : leeg('Nog niet ingevuld')}</span>
                <span class="cel-kort" role="cell"><span class="cel-label" aria-hidden="true">Afkorting: </span>${p.afkorting ? esc(p.afkorting) : leeg('Nog niet ingevuld')}</span>
                <span role="cell"><span class="cel-label" aria-hidden="true">Slogan: </span>${p.slogan ? esc(p.slogan) : leeg('Nog niet ingevuld')}</span>
                <span class="cel-kort" role="cell"><span class="cel-label" aria-hidden="true">Opgericht: </span>${datumVoluit(p.oprichtingsdatum) || leeg('Nog niet ingevuld')}</span>
                <span role="cell"><span class="cel-label" aria-hidden="true">Maildomein: </span>${p.maildomein ? `@${esc(p.maildomein)}` : leeg('Geen controle')}</span>
                <span class="cel-logo" role="cell">${LOGO_VELDEN.map(v => kleinLogoHTML(p, v)).join('') || leeg('Geen logo')}</span>
                <div class="kaart-acties cel-acties" role="cell">
                  ${actieKnopHTML('bewerk', 'profiel', 'bewerk', 'Clubprofiel', ' id="club-bewerk"')}
                </div>
              </div>
            </div>
          </div>
        </div>
`, true)

  bindAppShell(gebruiker)
  bindMeldblokken()
  const lijstEl = document.getElementById('club-lijst')
  const bewerkKnop = document.getElementById('club-bewerk')
  const venster = maakVenster(lijstEl.parentElement)
  const el = id => document.getElementById(id)

  // Twee logo's (CK-235): het gewone en dat voor donkere modus. nieuw[veld]: undefined = ongewijzigd, '' = weghalen,
  // anders het nieuwe logo (pas opgeslagen bij Opslaan)
  let nieuw = {}
  let opening = 0   // volgnummer per opening: een trage leesactie van een vorige opening telt niet meer
  function toonLogo({ veld, id, alt }) {
    const src = veiligLogo(nieuw[veld] === undefined ? p[veld] : nieuw[veld])
    // Voor het venster: is dit logo anders dan het opgeslagen logo? (CK-244)
    const anders = nieuw[veld] !== undefined && nieuw[veld] !== (p[veld] || '')
    el(`${id}-voorbeeld`).dataset.beeld = anders ? `${nieuw[veld].length}:${nieuw[veld].slice(-40)}` : ''
    el(`${id}-voorbeeld`).innerHTML = src
      ? `<img src="${esc(src)}" class="logo-preview${veld === 'logoDonker' ? ' donker' : ''}" alt="${alt}">`
      : '<div class="logo-leeg">Geen logo</div>'
    const kies = el(`${id}-kiezen`)   // potlood bij een logo, plus zolang er geen is (CK-240)
    kies.innerHTML = menuIcoon(src ? 'potlood' : 'plus')
    kies.setAttribute('aria-label', src ? 'Logo vervangen' : 'Logo kiezen')
    el(`${id}-weg`).hidden = !src
  }
  const logoVeldHTML = ({ id, label }) => `
                <div class="form-groep logo-upload-wrap" role="group" aria-labelledby="${id}-label">
                  <span class="form-label" id="${id}-label">${label}</span>
                  <div class="logo-rij">
                    <div id="${id}-voorbeeld"></div>
                    <button type="button" class="btn-kaart-actie btn-icoon" id="${id}-kiezen" aria-label="Logo kiezen" aria-describedby="${id}-label ${id}-fout">${menuIcoon('plus')}</button>
                    <button type="button" class="btn-kaart-actie btn-icoon gevaar" id="${id}-weg" aria-label="Logo verwijderen" aria-describedby="${id}-label" hidden>${menuIcoon('prullenbak')}</button>
                    <input type="file" id="${id}-input" accept="image/png,image/jpeg,image/webp" hidden>
                  </div>
                  <span class="form-fout" id="${id}-fout" role="status"></span>
                </div>`
  function bindLogoVeld(logoVeld, deze) {
    const { veld, id } = logoVeld
    toonLogo(logoVeld)
    const input = el(`${id}-input`)
    el(`${id}-kiezen`).addEventListener('click', () => input.click())
    el(`${id}-weg`).addEventListener('click', () => {
      nieuw[veld] = ''
      el(`${id}-fout`).textContent = ''
      toonLogo(logoVeld)
      el(`${id}-kiezen`).focus()
    })
    input.addEventListener('change', async () => {
      const file = input.files[0]
      input.value = ''
      if (!file) return
      el(`${id}-fout`).textContent = ''
      try {
        const logo = await leesLogoBestand(file)
        if (deze !== opening || !venster.isOpen) return
        nieuw[veld] = logo
        toonLogo(logoVeld)
      } catch (e) {
        if (deze === opening && venster.isOpen) el(`${id}-fout`).textContent = foutTekst(e, 'logo')
      }
    })
  }

  function vensterHTML() {
    return `
              <div class="form-groep">
                <label class="form-label" for="profiel-naam">Clubnaam</label>
                <input class="form-input" id="profiel-naam" type="text" placeholder="Bijv. Hockeyclub Zuidwijk" autocomplete="off" maxlength="100" value="${esc(p.naam || '')}" aria-describedby="profiel-naam-fout">
                <span class="form-fout" id="profiel-naam-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="profiel-afkorting">Afkorting</label>
                <input class="form-input" id="profiel-afkorting" type="text" placeholder="Bijv. HCZ" autocomplete="off" maxlength="20" value="${esc(p.afkorting || '')}" aria-describedby="profiel-afkorting-fout">
                <span class="form-fout" id="profiel-afkorting-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="profiel-slogan">Slogan (optioneel)</label>
                <input class="form-input" id="profiel-slogan" type="text" placeholder="Bijv. Samen sterk" autocomplete="off" maxlength="100" value="${esc(p.slogan || '')}" aria-describedby="profiel-slogan-fout">
                <span class="form-fout" id="profiel-slogan-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="profiel-opgericht">Oprichtingsdatum (optioneel)</label>
                <input class="form-input" id="profiel-opgericht" type="date" value="${esc(p.oprichtingsdatum || '')}" aria-describedby="profiel-opgericht-fout">
                <span class="form-fout" id="profiel-opgericht-fout"></span>
              </div>
              <div class="form-groep">
                <label class="form-label" for="profiel-maildomein">Maildomein (optioneel)</label>
                <input class="form-input" id="profiel-maildomein" type="text" inputmode="url" placeholder="Bijv. hockeyclubzuidwijk.nl" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="254" value="${esc(p.maildomein || '')}" aria-describedby="profiel-maildomein-fout">
                <span class="form-fout" id="profiel-maildomein-fout"></span>
              </div>
              <div class="form-breed logo-paar">${LOGO_VELDEN.map(logoVeldHTML).join('')}
              </div>
              ${meldingenHTML(null, 'club-form-fout')}`
  }

  bewerkKnop.addEventListener('click', () => {
    nieuw = {}
    const deze = ++opening
    venster.open({ titel: 'Clubprofiel bewerken', inhoud: vensterHTML(), opslaan: bewaar, terug: () => el('club-bewerk'), uitleg: UITLEG_CLUBPROFIEL, alleenBijWijziging: true })
    for (const logoVeld of LOGO_VELDEN) bindLogoVeld(logoVeld, deze)
  })

  async function bewaar(knop) {
    const naam = el('profiel-naam').value.trim()
    const afkorting = el('profiel-afkorting').value.trim()
    const maildomein = normaliseerMaildomein(el('profiel-maildomein').value)
    const slogan = el('profiel-slogan').value.trim()
    const oprichtingsdatum = el('profiel-opgericht').value
    if (!valideerVelden([
      ['profiel-naam', 'profiel-naam-fout', minFout(naam, 2) || maxFout(naam, 100) || (ONZICHTBARE_TEKENS.test(naam) ? ONZICHTBAAR_FOUT : '')],
      ['profiel-afkorting', 'profiel-afkorting-fout', minFout(afkorting, 2) || maxFout(afkorting, 20)],
      ['profiel-slogan', 'profiel-slogan-fout', maxFout(slogan, 100) || (ONZICHTBARE_TEKENS.test(slogan) ? ONZICHTBAAR_FOUT : '')],
      ['profiel-opgericht', 'profiel-opgericht-fout', el('profiel-opgericht').validity.badInput ? 'Vul een hele datum in, of maak het veld leeg.'
        : oprichtingsdatum > vandaagTekst() ? 'De oprichtingsdatum kan niet in de toekomst liggen.' : ''],
      ['profiel-maildomein', 'profiel-maildomein-fout', maildomeinFout(maildomein)],
    ])) return
    const velden = { naam, afkorting, slogan, maildomein, oprichtingsdatum }
    for (const { veld } of LOGO_VELDEN) if (nieuw[veld] !== undefined) velden[veld] = nieuw[veld]
    const logoAnders = LOGO_VELDEN.some(({ veld }) => veld in velden)
    const sessie = profielSessie()
    const uitkomst = await metOpslaan(knop, () => sessie.schrijf(p, velden), { soort: logoAnders ? 'logo' : 'formulier', fout: el('club-form-fout') })
    if (uitkomst !== 'ok' || !lijstEl.isConnected || !sessie.geldig()) return
    venster.sluit()
    setFavicon(huidigProfiel?.logo)
    renderClubBeheer(gebruiker, { succes: 'Clubprofiel opgeslagen.' })
  }

  if (succes) {
    stilFocus(el('club-bewerk'))
    setTimeout(() => { const ok = el('club-ok'); if (ok?.isConnected) toonOk(ok, succes) }, 100)
  }
}

// Mijn account — bereikbaar via de accountregel in het zijmenu.
// Zoals Club (Paul, 11-12-2026): een tabel met Naam, E-mailadres en Wachtwoord; wijzigen gaat in een venster.
function renderMijnAccount(gebruiker, { succes = '', focus = '' } = {}) {
  const leeg = tekst => `<span class="leeg-streep">${tekst}</span>`
  const naamNu = huidigGebruiker?.displayName || ''
  const regel = (id, label, waarde, knopNaam) => `
              <div class="structuur-rij beheer-rij account-rij" role="row">
                <span class="cel-naam" role="cell">${label}</span>
                <span role="cell">${waarde}</span>
                <div class="kaart-acties cel-acties" role="cell">
                  ${actieKnopHTML('bewerk', id, 'bewerk', knopNaam, ` id="acc-${id}"`)}
                </div>
              </div>`
  document.querySelector('#app').innerHTML = appShellHTML({ actief: 'account', kruimels: [['Home', 'home'], [navNaam('account'), 'account'], ['Mijn gegevens']], inhoud: `
${enkelTabKop('Mijn account', 'Mijn account', 'account', 'Mijn gegevens')}
        ${meldingenHTML('acc-ok', 'acc-fout')}
        <div class="sectie" data-meldblok role="region" aria-labelledby="sectie-kop-8">
          <div class="sectie-kop">
            <h2 id="sectie-kop-8">Mijn gegevens</h2>
          </div>
          <div class="sectie-lijf">
            <div id="account-lijst"><div role="table" aria-label="Mijn gegevens">
              <div class="beheer-rij beheer-kop account-rij" role="row">
                <span role="columnheader">Gegeven</span>
                <span role="columnheader">Waarde</span>
                <span role="columnheader"><span class="sr-only">Acties</span></span>
              </div>${regel('naam', 'Naam', naamNu ? esc(naamNu) : leeg('Nog niet ingevuld'), 'Naam')}${regel('email', 'E-mailadres', esc(huidigGebruiker?.email || ''), 'E-mailadres')}${regel('wachtwoord', 'Wachtwoord', '<span aria-label="verborgen">••••••••</span>', 'Wachtwoord')}
              <div class="structuur-rij beheer-rij account-rij" role="row">
                <span class="cel-naam" role="cell">Rol</span>
                <span role="cell" id="acc-rol">${esc(huidigeToegang ? toegangTekst(huidigeToegang) : 'Onbekend')}</span>
                <div class="kaart-acties cel-acties" role="cell">${actieKnopHTML('bewerk', 'rol', 'bewerk', 'Rol', '', 'Je eigen rol wijzig je niet zelf')}</div>
              </div>
            </div></div>
          </div>
        </div>
` })

  bindAppShell(gebruiker)
  bindMeldblokken()
  const lijstEl = document.getElementById('account-lijst')
  // De namen van de eigen commissies (CK-228) komen erbij zodra ze geladen zijn; lukt dat niet, dan blijft het aantal staan
  if (huidigeToegang?.commissies) laadOnderdelen(db, huidigClubId, 'commissies').then(lijst => {
    const cel = document.getElementById('acc-rol')
    if (cel && huidigeToegang && lijstEl.isConnected) cel.textContent = toegangTekst(huidigeToegang, lijst)
  }, () => {})
  const venster = maakVenster(lijstEl.parentElement)
  const el = id => document.getElementById(id)
  const veld = (id, label, type, extra = '') => `
              <div class="form-groep">
                <label class="form-label" for="${id}">${label}</label>
                <input class="form-input" id="${id}" type="${type}" aria-describedby="${id}-fout"${extra}>
                <span class="form-fout" id="${id}-fout"></span>
              </div>`
  const klaar = (tekst, focus) => {
    venster.sluit()
    renderMijnAccount(gebruiker, { succes: tekst, focus })
  }

  el('acc-naam').addEventListener('click', () => venster.open({
    titel: 'Naam bewerken', terug: () => el('acc-naam'), alleenBijWijziging: true,
    inhoud: veld('geb-naam', 'Naam', 'text', ` placeholder="Bijv. Sanne de Vries" autocomplete="name" value="${esc(naamNu)}"`) + meldingenHTML(null, 'geb-statusfout'),
    opslaan: async knop => {
      const naam = el('geb-naam').value.trim()
      if (!valideerVelden([['geb-naam', 'geb-naam-fout', minFout(naam, 2)]])) return
      const uitkomst = await metOpslaan(knop, async () => {
        await updateProfile(huidigGebruiker, { displayName: naam })
        await huidigGebruiker.getIdToken(true).catch(() => {})   // de naam ook in het inlogbewijs, voor de maker van een vacature (CK-276)
      }, {
        soort: 'formulier', fout: el('geb-statusfout'),
      })
      if (uitkomst !== 'ok' || !lijstEl.isConnected) return
      klaar('Naam opgeslagen.', 'acc-naam')
    },
  }))

  el('acc-email').addEventListener('click', () => venster.open({
    titel: 'E-mailadres bewerken', terug: () => el('acc-email'),
    inhoud: `<p class="geb-info">Huidig e-mailadres: ${esc(huidigGebruiker?.email || '')}</p>`
      + veld('geb-email', 'Nieuw e-mailadres', 'email', ' placeholder="Bijv. naam@voorbeeld.nl" autocomplete="off"')
      + veld('geb-email-ww', 'Wachtwoord ter bevestiging', 'password', ' autocomplete="current-password"')
      + meldingenHTML(null, 'geb-statusfout'),
    opslaan: async knop => {
      const email = el('geb-email').value.trim()
      const ww = el('geb-email-ww').value
      if (!valideerVelden([
        ['geb-email', 'geb-email-fout', email ? '' : 'Vul het nieuwe e-mailadres in.'],
        ['geb-email-ww', 'geb-email-ww-fout', ww ? '' : 'Vul je wachtwoord in.'],
      ])) return
      const emailVeld = ['geb-email-fout', 'geb-email']
      const wwVeld = ['geb-email-ww-fout', 'geb-email-ww']
      const uitkomst = await metOpslaan(knop, async () => {
        const credential = EmailAuthProvider.credential(huidigGebruiker.email, ww)
        await reauthenticateWithCredential(huidigGebruiker, credential)
        await verifyBeforeUpdateEmail(huidigGebruiker, email)
      }, {
        soort: 'account-email',
        fout: el('geb-statusfout'),
        veldFouten: {
          'auth/email-already-in-use': emailVeld,
          'auth/invalid-email': emailVeld,
          'auth/operation-not-allowed': emailVeld,
          'auth/wrong-password': wwVeld,
          'auth/invalid-credential': wwVeld,
        },
      })
      if (uitkomst !== 'ok' || !lijstEl.isConnected) return
      klaar(`We hebben een bevestigingsmail gestuurd naar ${email}. Klik op de link in die mail om de wijziging af te ronden.`, 'acc-email')
    },
  }))

  el('acc-wachtwoord').addEventListener('click', () => venster.open({
    titel: 'Wachtwoord bewerken', terug: () => el('acc-wachtwoord'),
    inhoud: veld('geb-huidig-ww', 'Huidig wachtwoord', 'password', ' autocomplete="current-password"')
      + veld('geb-nieuw-ww', 'Nieuw wachtwoord (minimaal 8 tekens)', 'password', ' autocomplete="new-password"')
      + meldingenHTML(null, 'geb-statusfout'),
    opslaan: async knop => {
      const huidigWw = el('geb-huidig-ww').value
      const nieuwWw = el('geb-nieuw-ww').value
      if (!valideerVelden([
        ['geb-huidig-ww', 'geb-huidig-ww-fout', huidigWw ? '' : 'Vul je huidige wachtwoord in.'],
        ['geb-nieuw-ww', 'geb-nieuw-ww-fout', minFout(nieuwWw, 8)],
      ])) return
      const huidigVeld = ['geb-huidig-ww-fout', 'geb-huidig-ww']
      const uitkomst = await metOpslaan(knop, async () => {
        const credential = EmailAuthProvider.credential(huidigGebruiker.email, huidigWw)
        await reauthenticateWithCredential(huidigGebruiker, credential)
        await updatePassword(huidigGebruiker, nieuwWw)
      }, {
        soort: 'account-wachtwoord',
        fout: el('geb-statusfout'),
        veldFouten: {
          'auth/wrong-password': huidigVeld,
          'auth/invalid-credential': huidigVeld,
          'auth/weak-password': ['geb-nieuw-ww-fout', 'geb-nieuw-ww'],
        },
      })
      if (uitkomst !== 'ok' || !lijstEl.isConnected) return
      klaar('Je wachtwoord is gewijzigd.', 'acc-wachtwoord')
    },
  }))

  if (succes) {
    if (focus) stilFocus(el(focus))
    setTimeout(() => { const ok = el('acc-ok'); if (ok?.isConnected) toonOk(ok, succes, { blijft: focus === 'acc-email' }) }, 100)   // de link in de mail moet nog
  }
}

if (configFout) {
  renderConfigFout(configFout)
} else {
  toonOmgevingsBalk()
  startMeldingen()     // kruisje op elke melding, groene verdwijnen vanzelf (CK-245)
  startEigenVelden()   // eigen keuzelijst en datumkiezer in plaats van die van de browser
  startStilteBewaking()
  onAuthStateChanged(auth, async gebruiker => {
    clearTimeout(laadTimer)
    laadTimer = null
    if (gebruiker) {
      if (teLangStil()) { stilUitloggen(); return }
      markeerActief(true)
      huidigGebruiker = gebruiker
      foutPogingen = 0
      laadTimer = setTimeout(renderLaadkaart, 500)
      const { status } = await laadClub(gebruiker)
      if (huidigGebruiker?.uid !== gebruiker.uid || status === 'afgebroken') return
      clearTimeout(laadTimer)
      laadTimer = null
      toonUitkomst(gebruiker, status)
      werkWebsiteBijNaUitrol()
    } else {
      huidigClubId = null
      huidigGebruiker = null
      huidigProfiel = null
      huidigeToegang = null
      foutPogingen = 0
      sluitPaneel({ focus: false })
      document.title = paginaTitel()
      setFavicon('')
      renderInlogscherm()
    }
  })
}
