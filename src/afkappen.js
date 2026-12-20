// Te lange tekst in een tabelrij eindigt op één regel met ... (CK-270; Paul, 20-12-2026); dat doet de CSS. Dit bestand toont
// bij aanwijzen de hele tekst in het petrol labeltje, alleen als er echt iets is afgekapt. Een schermlezer leest altijd alles.
const CEL = '.structuur-rij.beheer-rij > [role="cell"]:not(.cel-acties)'

let label = null
let nu = null

function verberg() {
  nu = null
  if (label) label.hidden = true
}

// Het afgekapte element: de cel zelf, of een knop of regel erin
const afgekapt = cel => [cel, ...cel.querySelectorAll('*')].find(el => getComputedStyle(el).textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth)

function toon(cel) {
  const el = afgekapt(cel)
  if (!el) return
  const kopie = el.cloneNode(true)
  kopie.querySelectorAll('.sr-only, .tip, .cel-label, .kort').forEach(x => x.remove())
  if (!label) {
    label = document.createElement('div')
    label.className = 'afkap-tip'
    label.setAttribute('aria-hidden', 'true')
  }
  if (!label.isConnected) document.body.append(label)
  label.textContent = kopie.textContent.replace(/\s+/g, ' ').trim()
  label.hidden = false
  const r = cel.getBoundingClientRect()
  const { offsetWidth: b, offsetHeight: h } = label
  label.style.left = `${Math.max(8, Math.min(r.left, document.documentElement.clientWidth - b - 8))}px`
  label.style.top = `${r.top - h - 4 < 8 ? r.bottom + 4 : r.top - h - 4}px`
}

document.addEventListener('pointerover', e => {
  const cel = e.target.closest?.(CEL) || null
  if (cel === nu) return
  verberg()
  nu = cel
  if (cel) toon(cel)
})
document.addEventListener('scroll', verberg, true)
document.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') verberg() })
document.addEventListener('keydown', e => { if (e.key === 'Escape') verberg() })
window.addEventListener('hashchange', verberg)
