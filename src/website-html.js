// De openbare vacaturepagina's (CK-274): gegevens → kant-en-klare HTML. Zonder DOM en inline stijl, en met
// precies één script (HOOGTE_SCRIPT): het beveiligingsbeleid in vercel.json laat niets anders toe. Alleen de velden die openbaar() met naam noemt, komen naar buiten.

import { VRAGEN, vacatureVelden, vacaturesPerDomein } from './vacatures.js'
import { datumVoluit } from './identiteit.js'
import { menuIcoon } from './icoon.js'

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
const tekst = v => (typeof v === 'string' ? v : '')

// Eén vacature zoals de buitenwereld haar mag zien; al het andere (versie, maker, bestuursfunctie) valt hier weg
function openbaar(v, commissies) {
  const { titel, beschrijving, doen, voorJou, tijd, domeinId, commissieId } = vacatureVelden(v)
  const c = commissies.find(x => x.id === commissieId)
  const email = /^[a-z0-9][a-z0-9._%+-]*@[a-z0-9.-]+$/.test(tekst(c?.email)) ? c.email : ''
  return { id: v.id, titel, beschrijving, doen: doen.filter(p => typeof p === 'string'), voorJou, tijd, domeinId, sinds: datumVoluit(tekst(v.openSinds)), commissie: tekst(c?.naam), email }
}

const mailHTML = (v, label = v.email, klasse = '') => `<a${klasse && ` class="${klasse}"`} href="mailto:${esc(encodeURIComponent(v.email).replace('%40', '@'))}?subject=${esc(encodeURIComponent(`Vacature ${v.titel}`))}">${esc(label)}</a>`
const pictoHTML = d => (/^[a-z]{1,30}$/.test(tekst(d?.icoon)) ? `<img src="/pictogrammen/${d.icoon}.svg" alt="" width="24" height="24">` : '')
const regelHTML = delen => esc(delen.filter(Boolean).join('. '))

// Meldt aan de clubwebsite hoe hoog de pagina is, zodat het blok daar meegroeit (CK-282). nieuw: de eerste melding van een pagina.
// Verandert hier één teken, dan moet de sha256 in vercel.json mee; de test website.test.mjs bewaakt dat.
export const HOOGTE_SCRIPT = `if(parent!==window){let nieuw=true;new ResizeObserver(()=>{parent.postMessage({hoogte:Math.ceil(document.documentElement.getBoundingClientRect().height),nieuw},'https://www.hcalphen.nl');nieuw=false}).observe(document.documentElement)}`

function pagina({ titel, club, beschrijving = '', klasse, inhoud }) {
  const t = esc([titel, club].filter(Boolean).join(' | '))
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${t}</title>${beschrijving ? `
<meta property="og:title" content="${t}">
<meta property="og:description" content="${esc(beschrijving)}">
<meta property="og:type" content="website">` : ''}
<link rel="stylesheet" href="/openbaar.css">
</head>
<body class="${klasse}">
${inhoud}
<script>${HOOGTE_SCRIPT}</script>
</body>
</html>
`
}

function lijstHTML(vacatures, domeinen, club) {
  const groepen = vacaturesPerDomein(vacatures, domeinen).map(({ domein, items }) => `
<section>
<h2>${pictoHTML(domein)}<span>${esc(domein?.naam || 'Overig')}</span></h2>
<ul class="vacatures">${items.map(v => `
<li>
<h3>${esc(v.titel)}</h3>
<p class="regel">${regelHTML([v.commissie, v.sinds && `Open sinds ${v.sinds}`])}</p>
<p>${esc(v.beschrijving)}</p>
<div class="actie"><a class="knop" href="/vacatures/${esc(encodeURIComponent(v.id))}">Bekijk de vacature<span class="alleen-voorlezen">: ${esc(v.titel)}</span></a>${v.email ? `
<p>Of mail naar ${mailHTML(v)}</p>` : ''}</div>
</li>`).join('')}
</ul>
</section>`).join('')
  return pagina({ titel: 'Vacatures', club, klasse: 'lijst', inhoud: `<main>
<div class="intro">
<h1>Vacatures</h1>
<p>${esc(club || 'Onze club')} draait op vrijwilligers. ${groepen ? 'Hieronder zie je waar we nu iemand voor zoeken. Zit er iets voor je bij? Bekijk de vacature of stuur een mail. Eerst even sparren mag ook, je zit nergens aan vast.' : 'Er zijn nu geen open vacatures.'}</p>
</div>${groepen}
</main>` })
}

const kopHTML = (tekst, picto = '') => (tekst ? `<header>${picto}<span>${esc(tekst)}</span></header>\n` : '')
const naarLijst = '<p class="naar-lijst"><a href="/vacatures">← Alle open vacatures</a></p>'

function vacatureHTML(v, domein, club) {
  const deel = (k, inhoud, klasse = 'deel') => (inhoud ? `
<section class="${klasse}">
<h2>${menuIcoon(VRAGEN[k][0])}<span>${esc(VRAGEN[k][1])}</span></h2>
${inhoud}
</section>` : '')
  return pagina({ titel: v.titel, club, beschrijving: v.beschrijving, klasse: 'vacature', inhoud: `${kopHTML(domein?.naam || club, pictoHTML(domein))}<main>
${naarLijst}
<h1>${esc(v.titel)}</h1>
<p class="regel">${regelHTML([club, v.commissie, v.sinds && `Open sinds ${v.sinds}`])}</p>
<p class="inleiding">${esc(v.beschrijving)}</p>${
  deel('doen', v.doen.length && `<ul>${v.doen.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`)}${
  deel('voorJou', v.voorJou && `<p>${esc(v.voorJou)}</p>`)}${
  deel('tijd', v.tijd && `<p>${esc(v.tijd)}</p>`)}${
  deel('contact', v.email && `<p>Mail naar ${esc(v.email)}</p>
${mailHTML(v, 'Stuur een mail', 'knop')}`, 'contact')}
${naarLijst}
</main>` })
}

// Gesloten, van de website gehaald, concept of nooit bestaan: altijd precies deze pagina
const wegHTML = club => pagina({ titel: 'Vacature', club, klasse: 'vacature', inhoud: `${kopHTML(club)}<main>
<h1>Deze vacature staat niet meer open</h1>
<p>Misschien past een andere vacature bij je.</p>
${naarLijst}
</main>` })

/**
 * Alles wat de buitenwereld ziet, als één geheel: { lijst, weg, vacatures: { id: html } }.
 * Neemt alleen open vacatures met website: true mee, ook als er meer in de invoer zit.
 */
export function maakWebsite({ vacatures, domeinen, commissies, club = '' }) {
  const items = vacatures.filter(v => v.status === 'open' && v.website === true).map(v => openbaar(v, commissies))
  return {
    lijst: lijstHTML(items, domeinen, club),
    weg: wegHTML(club),
    vacatures: Object.fromEntries(items.sort((a, b) => (a.id < b.id ? -1 : 1)).map(v => [v.id, vacatureHTML(v, domeinen.find(d => d.id === v.domeinId), club)])),
  }
}
