// De openbare vacaturepagina's (CK-274): /vacatures en /vacatures/{id}. Leest alleen het ene bestand uit de opslag, nooit de
// database. De beveiligingsregels van deze adressen staan in vercel.json.
import { toonWebsite } from '../src/website-server.js'
import { opslag } from './_opslag.js'

const EVEN_NIET = `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Vacatures</title>
<link rel="stylesheet" href="/openbaar.css">
</head>
<body class="vacature">
<main>
<h1>De vacatures zijn nu even niet te zien</h1>
<p>Probeer het later opnieuw.</p>
<p class="naar-lijst"><a href="https://www.hcalphen.nl" target="_top">Naar de clubwebsite</a></p>
</main>
</body>
</html>
`

export async function GET(request) {
  const html = (status, tekst, cache) => new Response(tekst, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': cache } })
  try {
    const { status, html: tekst } = await toonWebsite({ id: new URL(request.url).searchParams.get('id'), opslag })
    return html(status, tekst, 'public, max-age=0, s-maxage=60')
  } catch (e) {
    console.error('Vacatures tonen mislukt:', e?.code || e?.name)
    return html(503, EVEN_NIET, 'public, max-age=0, s-maxage=10')
  }
}
