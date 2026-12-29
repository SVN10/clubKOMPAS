// Een vacature als pdf (CK-276; Paul, 29-12-2026): één A4 in de huisstijl. De app maakt hem in de browser (vacaturePdf), de
// openbare pagina's op de server (api/vacature-pdf.js, CK-285); tekenVacature is voor beide gelijk. De bibliotheek (jsPDF) en
// het lettertype worden pas opgehaald als iemand een pdf vraagt. Er gaat niets naar een andere dienst.

import { VRAGEN, BETAALD_LABEL, BETAALD_TEKST } from './vacatures.js'

const PETROL = '#46797B', ORANJE = '#FF9E16', TEKST = '#111212', GRIJS = '#6F6E6E', LIJN = '#C9D7D7'
const LETTER = 'Barlow'
const FONTS = [['400', 'normal'], ['600', 'bold']]
const RAND = 20, BREED = 210, HOOG = 297, REGEL = 6   // mm

const alsBase64 = blob => new Promise((ok, fout) => {
  const r = new FileReader()
  r.onload = () => ok(r.result.split(',')[1])
  r.onerror = () => fout(r.error)
  r.readAsDataURL(blob)
})
// Een afbeelding (logo of pictogram, als data-adres) → png met de verhouding breedte : hoogte
async function alsPng(src, hoogte) {
  const img = new Image()
  img.src = src
  await img.decode()
  const c = document.createElement('canvas')
  c.height = hoogte
  c.width = Math.max(1, Math.round(hoogte * img.naturalWidth / img.naturalHeight))
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return { data: c.toDataURL('image/png'), vorm: c.width / c.height }
}
const pictogram = svg => alsPng(`data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" ').replaceAll('currentColor', PETROL))}`, 192)

export const pdfNaam = titel => `Vacature ${titel.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim()}.pdf`

// v: de open vacature. domein, commissie: { naam, email }. logo: data-adres of ''. icoon: naam → svg. sinds, gemaakt: datum als tekst.
export async function vacaturePdf(v, { logo, icoon, ...rest }) {
  const pdf = await tekenVacature(v, { ...rest, logo: logo ? await alsPng(logo, 360) : null }, {
    async lettertype(dikte) {
      const r = await fetch(`/fonts/barlow-semi-condensed/barlow-semi-condensed-latin-${dikte}-normal.ttf`)
      if (!r.ok) throw { code: 'unavailable' }
      return alsBase64(await r.blob())
    },
    pictogram: async naam => (await pictogram(icoon(naam))).data,
  })
  return new File([pdf.output('blob')], pdfNaam(v.titel), { type: 'application/pdf' })
}

// Zonder DOM. logo: { data, vorm } of null. hulp: { lettertype(dikte) → ttf in base64, pictogram(naam) → png als data-adres }
export async function tekenVacature(v, { domein, commissie, clubnaam, logo, sinds, gemaakt }, hulp) {
  const [{ jsPDF }, ...fonts] = await Promise.all([import('jspdf'), ...FONTS.map(([dikte]) => hulp.lettertype(dikte))])
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  FONTS.forEach(([dikte, stijl], i) => { pdf.addFileToVFS(`${dikte}.ttf`, fonts[i]); pdf.addFont(`${dikte}.ttf`, LETTER, stijl) })
  pdf.setLanguage('nl')
  pdf.setProperties({ title: `Vacature ${v.titel}`, author: clubnaam || 'clubKOMPAS' })

  let y = RAND
  const zet = (stijl, maat, kleur) => { pdf.setFont(LETTER, stijl); pdf.setFontSize(maat); pdf.setTextColor(kleur) }
  const ruimte = mm => { if (y + mm > HOOG - RAND - 8) { pdf.addPage(); y = RAND } }
  function tekst(t, x, { stijl = 'normal', maat = 11.5, kleur = TEKST, regel = REGEL, breed = BREED - RAND - x } = {}) {
    zet(stijl, maat, kleur)
    for (const r of pdf.splitTextToSize(t, breed)) { ruimte(regel); zet(stijl, maat, kleur); pdf.text(r, x, y + regel * .7); y += regel }
  }

  let kopBreed = BREED - 2 * RAND
  if (logo) {
    const b = Math.min(45, 20 * logo.vorm)
    pdf.addImage(logo.data, 'PNG', BREED - RAND - b, RAND, b, b / logo.vorm)
    kopBreed -= b + 8
  }
  tekst('VACATURE', RAND, { kleur: GRIJS, maat: 10, breed: kopBreed })
  tekst(v.titel, RAND, { stijl: 'bold', maat: 24, kleur: PETROL, regel: 10, breed: kopBreed })
  tekst([domein?.naam, commissie?.naam, v.betaald && BETAALD_LABEL].filter(Boolean).join(' · '), RAND, { kleur: GRIJS, breed: kopBreed })
  if (sinds) tekst(`Open sinds ${sinds}`, RAND, { kleur: GRIJS, breed: kopBreed })
  y = Math.max(y, RAND + 20) + 4
  pdf.setDrawColor(ORANJE).setLineWidth(.6).line(RAND, y, BREED - RAND, y)
  y += 7
  tekst(v.beschrijving, RAND)

  const x = RAND + 9
  for (const [k, [ico, kop]] of Object.entries(VRAGEN)) {
    if (k === 'betaald' && !v.betaald) continue
    y += 6
    ruimte(16)   // een kop nooit los onderaan een pagina
    pdf.addImage(await hulp.pictogram(ico), 'PNG', RAND, y + .3, 6, 6)
    tekst(kop, x, { stijl: 'bold', maat: 13, kleur: PETROL, regel: 7 })
    if (k === 'doen') for (const punt of v.doen) {
      ruimte(REGEL)
      pdf.setFillColor(PETROL).circle(x + 1.2, y + 3, .7, 'F')
      tekst(punt, x + 5)
    }
    else if (k === 'contact') {
      const mail = commissie?.email
      tekst(mail ? 'Mail naar ' : 'De commissie heeft nog geen e-mailadres', x)
      if (mail) {
        const na = x + pdf.getTextWidth('Mail naar ')
        pdf.setTextColor(PETROL).textWithLink(mail, na, y - REGEL * .3, { url: `mailto:${encodeURIComponent(mail).replace('%40', '@')}?subject=${encodeURIComponent(`Vacature ${v.titel}`)}` })
      }
    } else tekst(k === 'betaald' ? BETAALD_TEKST : v[k], x)
  }

  const aantal = pdf.getNumberOfPages()
  for (let p = 1; p <= aantal; p++) {
    pdf.setPage(p)
    pdf.setDrawColor(LIJN).setLineWidth(.2).line(RAND, HOOG - RAND, BREED - RAND, HOOG - RAND)
    zet('normal', 9, GRIJS)
    pdf.text([clubnaam, `Gemaakt op ${gemaakt}`].filter(Boolean).join(' · '), RAND, HOOG - RAND + 5)
    if (aantal > 1) pdf.text(`${p} van ${aantal}`, BREED - RAND, HOOG - RAND + 5, { align: 'right' })
  }
  return pdf
}

export function downloadBestand(bestand) {
  const adres = URL.createObjectURL(bestand)
  Object.assign(document.createElement('a'), { href: adres, download: bestand.name }).click()
  setTimeout(() => URL.revokeObjectURL(adres), 60000)
}
