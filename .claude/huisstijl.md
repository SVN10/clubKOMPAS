# Huisstijl voor clubKOMPAS-schermen (ontwerpsysteem Huisstijl HCA, opnieuw opgebouwd 10-12-2026)

Bron: het ontwerpsysteem "Huisstijl HCA" (https://claude.ai/artifact/15d8bvTvm223z6titLPwm4), dat de
Richtlijn Huisstijl volgt. Dit bestand is de samenvatting voor de pipeline-agents. Bij een
nieuwe versie van de huisstijl wordt dit bestand in dezelfde ronde bijgewerkt.

## Kleuren (tokens in `src/style.css`)

| Token | Licht | Huisstijlnaam | Gebruik |
| --- | --- | --- | --- |
| `--petrol` | #46797B | petrol | Koppen, tekst op witte kaarten, randen bij focus van de kaart |
| `--petrol-vlak` | = petrol (donker: #2F5658) | petrol | Vlakken met witte tekst: bovenste balk, kopbalken, voetregel, opslaanknop, tooltips |
| `--orange` | #FF9E16 | oranje | Alleen: lijn onder bovenste balk en kopbalken, lijn links van het gekozen menu-item, startknop (Inloggen), focusrand, wat aandacht vraagt, de ruit voor een Eindresultaat in het Seizoensplan. Nooit tekstkleur (enige uitzondering: Beheren en Terug bij aanwijzen; Paul, 19-12-2026), nooit gekozen knop/tabblad |
| `--on-orange` / `--text` | #111212 | zwart | Lopende tekst, tekst op oranje |
| `--muted` | #6F6E6E | grijs-tekst | Toelichtingen, groepkopjes zijmenu |
| `--surface` | #F2F6F6 | petrol-licht | Lijf van blokken, zijmenu |
| `--border` | #C9D7D7 | petrol-rand | Randen van kaarten, knoppen, venster; rand van invoerveld bij focus |
| `--card` / `--bg` | #FFFFFF | wit | Pagina, kaarten |
| `--fout` | #A33A2A | donkerrood | Foutmelding, invoerveld met fout, verwijderknop bij aanwijzen |
| `--gelukt` / `--gelukt-vlak` | #2A7541 / #E3F1E6 (donker: #7CCB93 / #1C3A28) | groen | Alleen meldingen: gelukt |
| `--letop` / `--letop-vlak` | #C46A00 / #FFF0D9 (donker: #FFAA33 / #43300F) | oranje (donkerder) | Alleen meldingen: let op |
| `--fout-vlak` | #FAE5E1 (donker: #4A2420) | lichtrood | Alleen meldingen: fout |
| `--uitleg` / `--uitleg-vlak` | #1F5F99 / #E3EEF8 (donker: #7FB8EA / #16304A) | blauw | Alleen meldingen: uitleg |
| `--vlak-invoer` | #E9EFEF | invoervlak | Invoervelden, zonder zichtbare rand |
| `--balk-*` | grijs / oranje / petrol | omgeving-test/-ontwikkel/-productie | Omgevingsbalk |

Er is een donker thema met eigen waarden voor dezelfde tokens. Nooit hardcoded kleuren, geen
nieuwe kleuren zonder besluit.

## Vorm

- Rechte hoeken overal: geen `border-radius` (alleen 0). Uitzonderingen: het keuzerondje en het rondje voor één dag in het Seizoensplan (Paul, 18-12-2026).
- Geen schaduwen en geen kleurverlopen. Focusringen met `box-shadow` zijn toegestaan.
- Een dimlaag achter een paneel of venster mag.

## Typografie

- Lettertype: `var(--font)` = "D-DIN", "Barlow Semi Condensed", Arial. Barlow staat lokaal in
  `public/fonts/` (geen Google). Geen DIN Alternate: op Mac en iPhone alleen in Bold.
- Tekst minimaal 16px (`--fs-lopend`, `--fs-toelichting`, `--fs-label`). Alleen veldlabels en
  groepkopjes in het zijmenu zijn 14px (`--fs-veldlabel`).
- Niets vet. Uitzonderingen: KOMPAS in de titel, het gekozen item in het zijmenu, de huidige
  pagina in het kruimelpad.
- Hoofdletters met extra letterafstand: knoppen, veldlabels, kaarttitels, kopbalknamen, voetregel.
- Titel in de balk: 32px (telefoon 26px). Kopbalknaam: 18px. Kerncijfer: 28px (`--fs-kerncijfer`), niet vet.
- Toelichtingen cursief in `--muted`.
- ID's en codes in petrol met `font-variant-numeric: tabular-nums`, niet vet.

## Opbouw van een scherm

- Inhoudsdeel op elke pagina maximaal 1280px breed, gecentreerd naast het menu, met 16px binnenruimte links en rechts (Paul, 18-12-2026; was 1100px).
- Kerncijfers zijn vakken zonder link (Paul, 11-12-2026). Een woord in de kerncijfers betekent op elk tabblad hetzelfde en een cijfer staat maar op één tabblad; bij 1 het enkelvoud (1 Project), anders het meervoud (`kerncijferHTML`). Verenigingsmodel (Paul, 13-12-2026): Domeinoverzicht Pijlers, Ondersteunende domeinen, Overkoepelende domeinen, Vermogens; Samenwerkingen Samenwerkingen, Thema's, Met eerste aanspreekpunt, Zonder eerste aanspreekpunt; KOERS2030 → Projecten Lopend, In voorbereiding, Afgerond, Komende mijlpalen; Organogram Bestuursfuncties, Commissies, Rollen, Zonder bestuursfunctie; Seizoensplan (van het getoonde seizoen) Activiteiten, Uitvoeringen, Mijlpalen, Nog te gaan. Korte teksten zonder leesbreedte-grens; invoervelden en logo wel smal.
- Plaat (Domeinen met Vermogens aan): onderaan het domeinvak alleen de functie van de eindverantwoordelijke, cursief en grijs, zonder het woord "Eerste aanspreekpunt" (Paul, 13-12-2026). De #hashtag van een domein staat rechts in de titelregel van het vak (niet in hoofdletters); past die niet, dan op de regel eronder.
- Tabblad Domeinen (CK-214, Paul 13-12-2026): de tabbladen Domeinen en Vermogens zijn één, opgebouwd als Organogram en Seizoensplan: kerncijfers (Domeinen, Vermogens, Projecten, Samenwerkingen), daaronder één lichtgroen sectieblok met de petrol titelbalk "Domeinoverzicht"; het tabblad heet ook Domeinoverzicht (Paul, 13-12-2026). Bovenin het lijf drie vinkjes (eigen vinkje, opmaak `.org-tonen`, zonder los kopje; "Weergave" alleen voor de schermlezer): Vermogens, Eindverantwoordelijke, Projecten en samenwerkingen. Daaronder per soort een groep met een groepskop (`.groep-kop`, petrol hoofdletters, zoals in de Bibliotheek): Pijlers, Ondersteunende domeinen, Overkoepelende domeinen; geen aparte sectieblokken meer. Altijd de plaatvakken met alleen wat aan staat; alles uit is alleen de kop van het vak (wit, 46px, geen rand, zoals het Organogram; Paul 13-12-2026). De indeling blijft altijd gelijk, welke vinkjes ook aan staan: pijlers 3 naast elkaar (1×3), ondersteunend 5 (2×5), overkoepelend 2 (1×2); op de telefoon onder elkaar. Keuze per apparaat onthouden; zonder keuze alles aan.
- Domeinvak zonder vinkjes (CK-202, sinds 13-12-2026 de kop van het plaatvak): pictogram en naam met de #hashtag rechts; geen soort, want die staat al in de groepskop; geen rand en geen hover, want je kunt er niet op klikken. De oude losse domeinkaart met rand (`.domein-kaart`) is vervallen.
- Ritme (Paul, 11-12-2026): twee maten. **20px** tussen grote delen: paginatitel, tabbladen, kerncijfers, sectieblokken en de delen binnen een blok (ook de rand van het blok). **8px** tussen tegels, kaarten en kolommen (kerncijfers, domeinkaarten, organogramkolommen).

- Bovenaan een petrol balk (80px) met oranje lijn van 3px, titel club**KOMPAS** in wit, clublogo rechtsboven: 90px hoog, 20px van boven en van rechts (CK-218, Paul 14-12-2026); op de telefoon 41px. In donkere modus staat daar het logo voor donkere modus uit het clubprofiel, als dat er is (zwarte achtergrond, witte letters en kader, oranje speler; alleen op schermen; CK-235, Paul 19-12-2026).
- Zijmenu links in petrol-licht met pictogram per item en groepkopjes (OVERZICHT, MODULES). Gekozen
  item: wit vlak, oranje lijn van 4px links, vet. Inklapbaar; op de telefoon een paneel via de menuknop.
- Menupictogrammen (CK-200): Home huis, Onze identiteit ID-kaart, KOERS2030 pijl naar rechtsboven (altijd "KOERS2030"), Verenigingsmodel negen vlakjes, Bibliotheek boeken op een plank met één schuin boek (CK-210), Vrijwilligers hart (menudeel MODULES, CK-273). Instellingen heeft de tabbladen Beheerpagina's, Keuzelijsten en Gebruikers (CK-226, Paul, 18-12-2026) en opent op Beheerpagina's; Seizoenen opent vanuit die lijst, met de knop Terug. Beheerpagina's is een tabel met alle onderdelen die je kunt beheren (#, Onderdeel als link, Te vinden op, pijl > in dezelfde knop als de potloodknop bij Keuzelijsten (32px, pictogram 18px), zonder tooltip), elke regel opent het beheer binnen de pagina (CK-220, Paul 14-12-2026). Geen menu Beheer meer (CK-217, Paul 13-12-2026): alles beheer je via de knop Beheren op de pagina. Onderaan: Instellingen, Mijn account, Uitloggen. Geen dubbele menu-items (CK-212): een onderwerp staat één keer in het menu. Is de Overzicht-pagina zelf het onderwerp (Onze identiteit met de tabbladen Club, Missie, Waarden en Kaders (Club sinds CK-215, was Beheer → Club; Kaders sinds CK-219, was Afspraken), Bibliotheek), dan beheert een beheerder via de knop Beheren rechts in de paginakop (gewone `.btn`, alleen voor beheerders). Elk item een eigen beheerscherm: bij tabbladen opent Beheren het scherm van het open tabblad (Missie, Waarden). Het beheerblok staat binnen de pagina: paginatitel en tabbladen blijven staan, rechts in de paginakop staat dan de knop Terug (naar de gewone pagina); de vaktitel zegt "… beheren". In beheer leiden de tabbladen naar het beheer van dat tabblad (als dat er is). Het menu-item van de pagina blijft gemarkeerd en het kruimelpad is Home › pagina › (tabblad ›) Beheren (Paul, 13-12-2026). KOERS2030 (tabbladen Projecten, Visie en strategie) werkt ook zo (CK-216). Het Verenigingsmodel werkt ook zo (CK-213; tabblad Samenwerkingen sinds CK-216): Domeinen opent het domeinbeheer (daar ook de vermogens, CK-214), Organogram de commissies, Seizoensplan de activiteiten. Het menu Beheer is vervallen (CK-217); de oude adressen (domeinen, commissies, activiteiten) openen hetzelfde beheer binnen de pagina. In teksten verwijs je naar de pagina, bijv. "via Verenigingsmodel → Seizoensplan → Beheren". Het hart is gereserveerd voor Vrijwilligers en het kompas voor Bestuur; die niet in het menu gebruiken.
- Onze identiteit (CK-211a, CK-212): in het lichtgroene vak staat de inhoud op wit: de missie als één wit blok (20px binnenruimte), de waarden als witte blokken onder elkaar. Tekst nooit los op het lichtgroene vlak. Alle acties zijn pictogrammen met een tooltip, zoals in een tabelrij: letter A met vinkje (Typefout herstellen; Paul, 20-12-2026, was een golflijn), potlood (Wijzigen, Verder schrijven: de tekst), vinkje (Vaststellen, Besluit wijzigen: het besluit; Paul, 19-12-2026), pijlen en prullenbak; nieuw schrijven gaat via de plusregel (CK-251). Schrijven, vaststellen en een typefout herstellen hebben elk een eigen venster. Waarden beheren heeft per waarde één wit blok (CK-256, opzet CK-257; Paul, 20-12-2026): de naam (18px vet petrol) met rechts de pijlen en Archiveren, daaronder zonder titels de tekst die nu geldt met cursief "Versie 3, vastgesteld: datum. Reden: ..."; een concept staat eronder met een oranje lijn links (2px); eerdere versies zijn ingeklapt achter "2 eerdere versies" met een pijltje en een dunne lijn erboven. Acties rechts, op de hoogte van de onderste regel. De pagina Waarden heeft dezelfde blokken (Paul, 20-12-2026), zonder acties, zonder concept en zonder eerdere versies: een leespagina toont alleen wat nu geldt (CK-272; Paul, 20-12-2026). De missie heeft dezelfde opzet in één wit blok, zonder naam erboven (CK-258; Paul, 20-12-2026). Alleen een oude set staat nog als kaartjes, allemaal even hoog. Een hele waarde archiveer je met het pictogram archiefdoos naast de pijlen; gearchiveerde waarden staan onderaan in de groep Gearchiveerd. Bij Visie en strategie beheren staat onderaan rechts de knop Oude visies: een klok met een pijl terug, met tekst en zonder omlijning, zoals Beheren en Terug. Kaders (CK-219, was Afspraken CK-211c): per domein een kleine tabel (Titel, Soort, Versie, Vastgesteld op, Herzien op, Openen; CK-275); ruit met ! bij Herzien op als die datum bereikt of voorbij is, met de legenda "Herzien is aan de beurt" onder de tabellen. Beheer binnen de pagina, vaktitel "Kaders beheren", plusregel "Kader toevoegen" (CK-230). In het venster van een document staan de versies als kleine tabel (#, Status, Vastgesteld op, Openen, potlood) met een plus voor een nieuwe versie; bij een nieuw document staan de velden van versie 1 onder de kop "Versie 1".
- Seizoensplan (CK-197, heette eerst Seizoensplanner): de maanden volgen de datums van het seizoen met het naseizoen erachter (standaard juli t/m juli; hele maanden), het naseizoen is een vlak in 16% petrol, iets dieper dan het blok eromheen, met de maandnaam in zwart, over de hele hoogte met een plek in de legenda (Paul, 18-12-2026), dus geen aparte regel voor het seizoen zelf (Paul, 18-12-2026). Jaar: domein als smalle kolom (46px) met pictogram naast zijn activiteiten, naam bij muisover in het petrol labeltje; donkergroene lijn tussen domeinen en onder de kopregel. Lijst: maandkop wit met petrol hoofdletters en een donkergroene lijn eronder, zoals de vaktitels (Paul, 12-12-2026; invoervlak alleen voor invoervelden); balken petrol en recht; één dag is een petrol rondje van 16px (Paul, 18-12-2026; was een blokje) met een petrol (groen) verticaal streepje van 2px op de exacte dag dat boven en onder 5px uitsteekt (Paul, 13-12-2026); mijlpalen van lopende projecten als ruit op de projectbalk: Tussenresultaat open (wit met petrol rand), Eindresultaat oranje gevuld (CK-204, Paul 13-12-2026: bewuste uitzondering op "oranje alleen als lijn"); een balk die doorloopt in een ander seizoen is licht met een petrol rand van 2px (geen streepjes of verloop); vandaag een oranje lijn van 2px. Alle regels 46px. Details in een klein venster (infoVenster); legenda met voorbeelden. Planner in een lichtgroen sectieblok met titelbalk; daaronder links het domeinfilter en keuzerondjes Jaar/Lijst, rechts de seizoenskeuze op een wit vlak (16px, gewone tekstkleur). Organogram: geen blok Overkoepelend meer, die domeinen staan op het Domeinoverzicht (Paul, 13-12-2026); Leden wit met petrol rand van 2px, Bestuur wit met lichte rand van 1px; keuzerondjes Domeinen/Commissies (CK-198). De balk met keuzes bovenin het blok is op alle drie de tabbladen 46px hoog, even hoog als de keuzelijst bij het Seizoensplan (Paul, 13-12-2026).
- Kruimelpad onder de balk; huidige pagina vet in petrol.
- Elk onderdeel in een blok (`.sectie`): het hele blok is lichtgroen (`--surface`). De kop (`.sectie-kop`) is een
  petrol balk met witte tekst en een oranje lijn van 3px, met lichtgroen erboven en ernaast; alleen de naam links,
  geen toelichting. Op beheerpagina's is die kop de paginatitel (h1, 24px), 50px hoog. Knoppen en filters in het
  lichte lijf (`.sectie-lijf`). De kolomkoppen en het blok Leden in het organogram hebben dezelfde stijl; Bestuur is een wit blok met dunne rand. (CK-188)
- Tabellen: wit op het lichtgroene vlak, zonder buitenrand; dunne lichte lijnen (1px) tussen de rijen, onder
  de kolomkop. Kolomkop, rijen en toevoegbalk elk 46px, binnenruimte
  12px links en rechts; de sectiekop 50px (lijnen meegerekend). (CK-188)
- Toevoegbalk (CK-267, Paul 20-12-2026): overal gelijk en los van de tabel of de blokken erboven (20px, in een venster 8px),
  zonder lijnen. Links de tekst "Domein toevoegen" in grijs, rechts de plus op de plek van de prullenbak; de hele balk is klikbaar (CK-289; was alleen de plus, CK-268).
  Wit op het lichtgroene vlak, in een venster lichtgroen. Kan toevoegen niet, dan is de plus vervaagd, met de reden in de tooltip.
- Te lange tekst in een tabelrij (CK-270, Paul 20-12-2026): één regel, afgekapt met "…"; de hele tekst staat bij aanwijzen in
  het petrol labeltje. Alleen namen en andere vrije tekst worden afgekapt; korte gegevens (aantal, status, datum, klasse
  `cel-kort`) blijven heel. Onder elkaar (telefoon, tablet) loopt de tekst door. Niet bij Herstellen uit een back-up.
- Rijen kiezen in een tabel (CK-248, 19-12-2026): vooraan een vinkje in plaats van een rijnummer, de knop voor de gekozen
  rijen onder de tabel, inactief zolang er niets is aangevinkt. Kan een rij niet: vinkje inactief en de reden cursief in de rij.
  Een verschil met een pijl, eerst nu en dan wat het wordt: "Naam: Nieuw bord → Scorebord". Bij meer regels staat alles bovenaan.
- Overzichten (Organogram, Vermogensoverzicht): per onderdeel een wit vlak op lichtgroen, 8px ertussen. Titel van
  een vlak: pictogram en naam in petrol hoofdletters, verantwoordelijke eronder in grijs, dunne lichte lijn eronder; geen
  petrol balk. Regels als tabelrijen: 46px, 12px binnenruimte, dunne lijnen ertussen; in een vlak met lege ruimte
  eronder ook een lijn onder de laatste regel. (CK-188)
- Kerncijfers (`.cijfers`/`.cijfer`): wit vlak, rand petrol-rand, getal 28px petrol, label eronder.
- Voetregel onderaan in petrol met witte tekst; op de telefoon onderaan de inhoud, zodat hij meescrolt (CK-289).
- Kerncijfers op de telefoon: klein achter elkaar in één wit vlak (CK-289). Cijfers over wat nog ontbreekt alleen voor wie het kan aanvullen.
- Pictogramknop die uitleg nodig heeft: op de telefoon staat de tekst in de knop, want daar is geen tooltip (`.knop-tekst`, CK-289).
- Rij die aandacht vraagt (vanuit Home, Nog te doen): oranje lijn van 4px links (`.aandacht`, CK-289).

## Knoppen

| Soort | Klasse | Uiterlijk |
| --- | --- | --- |
| Gewone knop | `.btn` | Wit, rand petrol-rand, petrol tekst |
| Opslaanknop | `.btn.opslaan` | Petrol vlak, witte tekst. Eén per venster of blok (zoals Back-up maken). Bij bewerken inactief (vervaagd) zolang er niets is gewijzigd; bij toevoegen en vaststellen altijd actief (CK-244, Paul 19-12-2026) |
| Startknop | `.btn.primary` | Oranje vlak, zwarte tekst. Alleen de enige handeling op een scherm zonder formulier (Inloggen, Opnieuw proberen) |
| Verwijderknop | `.btn.gevaar` | Als gewone knop; bij aanwijzen rand en tekst donkerrood. Altijd een tweede klik ter bevestiging |

Knoppen zijn 46px hoog, even hoog als velden en tabelrijen (CK-188); de pictogramknopjes in een tabelrij 32×32.

Duurt een handeling even, dan zegt de knop wat er gebeurt ("Back-up wordt gemaakt...") en is hij inactief. Alles wat gegevens vervangt (zoals Herstellen) vraagt om bevestiging met `bevestig()`: de vraag zegt wat er verandert en wat er meegaat, de knop noemt de handeling. Bevat een download persoonsgegevens, dan staat dat bij de knop. (CK-247, CK-248)

Focus met het toetsenbord: alleen een oranje rand van 2px, zonder zwarte of witte rand erbinnen (bewuste WCAG-afwijking, Paul 11-12-2026).

## Formulieren, vensters en meldingen

- Label boven elk veld (`.form-label`: 14px, hoofdletters, petrol). Tekst in het veld is alleen een voorbeeld.
- Invoervelden, keuzelijsten en datumvelden zijn 46px hoog, even hoog als een tabelrij (CK-188); velden in een tabelrij 32px.
- Invoerveld (`.form-input`): invoervlak zonder rand; rand petrol-rand bij aanwijzen en focus, donkerrood bij fout.
- Opengeklapte keuzelijst als kleine tabel (CK-209, Paul 13-12-2026): vast onder het veld, wit, rand `border`, bovenaan een petrol lijn van 2px (klapt hij omhoog: onderaan); keuzes 46px met dunne lijnen ertussen; groepskop als kolomkop (14px hoofdletters, `muted`, petrol lijn eronder); aangewezen keuze lichtgrijs (`vlak-invoer`); gekozen keuze petrol met rechts een petrol vinkje in pictogramstijl. Ook de datumkiezer hangt zo onder het veld.
- Keuzelijst met meer dan 10 keuzes (CK-207, Paul 13-12-2026): bovenin de opengeklapte lijst een zoekveld over de volle breedte (invoervlak, 46px, "Zoeken", dunne lijn eronder); de lijst filtert op een stukje van de tekst, zonder treffer "Niets gevonden.". Pijltjes en Enter werken vanuit het zoekveld.
- Vinkje en keuzerondje (11-12-2026): eigen ontwerp, 22px, wit met een petrol rand van 2px; aangewezen het invoervlak. Vinkje: rechte hoeken; aan: petrol vlak met een wit vinkje. Keuzerondje: rond (Paul, 13-12-2026; was vierkant); aan: een rond petrol stipje van 10px in het midden. Focus oranje, fout donkerrood. In een tabelkolom staat het vinkje recht onder de kolomtitel, zonder herhaalde tekst ernaast.
- Venster (`.venster-kaart`): maximaal 960px breed (Paul, 18-12-2026; was 760px), met maar één veld 480px, een bevestigvraag 440px; wit, rand petrol-rand, links een petrol lijn van 4px; witte kop met dunne
  lijn eronder; knoppenbalk vast onderin en altijd in beeld, ook bij een lang formulier (CK-289, Paul 30-12-2026). Op de telefoon staan de knoppen naast elkaar.
- Pictogrammen Downloaden (pijl omlaag in een bakje) en Delen (drie bolletjes met lijnen) staan in de Bibliotheek voor Openen (CK-276). Openen is ook een pictogram (CK-277, Paul 29-12-2026), helemaal rechts: een vierkant met een pijl naar buiten bij documenten en kaders (nieuw tabblad), een oog bij een vacature: die opent in een leesvenster (`leesVenster()` uit `src/venster.js`, 720px breed, alleen Sluiten), zonder de Bibliotheek te verlaten (CK-278, Paul 29-12-2026).
- Vacature (CK-273, Paul 29-12-2026): elke vaste vraag heeft een pictogram van 20px in petrol voor de kop (lijst met vinkjes, persoon, klok, envelop), gelijk in het venster en op de pagina. Een veld dat vaststaat, is wit met een dunne rand (`.veld-vast`). Een tweede actie zoals Publiceren staat direct links van de opslaanknop, op de telefoon ernaast of erboven.
- Openbare pagina's (CK-274, Paul 29-12-2026): eigen stijl in `public/openbaar.css`, altijd licht, zonder scripts behalve het ene dat de hoogte doorgeeft (CK-282). De ingesloten lijst begint met de titel Vacatures en een korte introductie, zonder menu of logo; een losse vacature heeft geen kopbalk; onder de titel staat "Domein Leden · Commissie · Open sinds ...", met middenpunten (·) als scheiding, en onderaan staan in één rij Alle vacatures, delen en downloaden als links met een pictogram (CK-284, CK-285, CK-286). Opmaak als hcalphen.nl/welkom-v2 (CK-280): per domein een petrol kop met wit pictogram en oranje lijn van 4px, daaronder witte kaarten met dun randje op lichtgroen, tekst 18px, titels petrol, en per vacature één oranje knop met zwarte tekst; contact in een oranje kader. Alleen op deze pagina's mag oranje zo als knop. Op de clubwebsite zetten en eraf halen: wereldbol, met en zonder streep.
- Knoppen in een venster (CK-253, Paul 20-12-2026): het kruisje, de "?" en Annuleren hebben geen omlijning, alleen petrol tekst; bij aanwijzen een licht vlak. Opslaan blijft een petrol vlak.
- Bevestigvraag (CK-194): nooit `confirm()` van de browser, maar `bevestig()` uit `src/venster.js`: een smal venster (440px) met titel, één zin, Annuleren en de actieknop (Verwijderen, donkerrood bij aanwijzen). Esc en ✕ = Annuleren, focus eerst op Annuleren.
- Schuifbalken petrol op petrol-licht. Alleen de inhoud scrolt: de schuifbalk begint onder de lijn van het kruimelpad, en die lijn loopt helemaal tot rechts. De ruimte voor de schuifbalk is altijd vrijgehouden, zodat het beeld niet verspringt tussen lange en korte pagina's (Paul, 13-12-2026). Het Seizoensplan toont liefst geen schuifbalken: alleen een horizontale als het plan niet op het scherm past, nooit een verticale (Paul, 18-12-2026). Door de browser ingevulde velden houden het invoervlak. Geen `title`-tooltips: gebruik de eigen tooltip (`.tip`).
- Melding (`.melding`): gekleurd vlak, links een lijn van 4px en een pictogram van 20px in de kleur van de soort, tekst in `--text`
  (CK-206, Paul 13-12-2026; gekleurde vlakken CK-243, Paul 19-12-2026; was een wit vlak). Vier soorten, pictogrammen in de lijnstijl van het menu met rechte hoeken:
  - gelukt (`.melding-ok`): groen (`--gelukt`, vlak `--gelukt-vlak`), vinkje in een cirkel;
  - fout (`.melding-fout`): donkerrood (`--fout`, vlak `--fout-vlak`), kruis in een vierkant;
  - let op (`.melding-letop`): oranje (`--letop`, vlak `--letop-vlak`), uitroepteken in een driehoek (iets kon niet laden, iets kan nu niet);
  - info (`.melding-info`): blauw (`--uitleg`, vlak `--uitleg-vlak`), i in een ruit. Alle vier de vormen zijn even hoog als breed en even groot (40×40 in het vak van 48×48) (uitleg, zoals "staat nog niet op de plaat").
- Elke melding heeft rechts een kruisje (`.melding-sluit`, 40×35px, kruis van 14px in `--text`). Een groene melding verdwijnt na 8 seconden, behalve zolang je hem aanwijst
  of als er nog iets te doen of te weten is (`toonOk(el, tekst, { blijft: true })`); rood, oranje en blauw blijven staan (`src/meldingen.js`, CK-245, Paul 19-12-2026).
- Eén vaste plek op elke pagina: alle meldingen staan in `.meldingen` tussen de tabbladen en de inhoud, 20px eronder en erboven (CK-246, Paul 19-12-2026; was onder de filterbalk en boven de tabel).
  Uitzonderingen: een venster, "laden mislukt" op de plek van de inhoud die ontbreekt, en een melding bij één blok op Home
  (`meldingenHTML(okId, foutId, extra)`, extra met `meldingHTML(id, soort)`). Geen losse hints of voetnoten.
  In een venster staan alle fouten in één `.melding-fout` direct boven de knoppenbalk, altijd in beeld (CK-289), met de naam van het veld ervoor
  ("Datum mijlpaal 3: …"), meer dan één als lijstje (CK-208, Paul 13-12-2026). Het veld zelf krijgt alleen de rode rand;
  de fouttekst blijft verborgen bij het veld voor de schermlezer.
- Uitleg in een venster (CK-192, aangescherpt in CK-212, Paul 13-12-2026): alle tips staan achter de knop "?"
  linksonder in het venster (`uitleg:` bij `venster.open`, tekst met `uitlegTekst()`): zonder namen, het maximum
  aantal tekens, welke links mogen, wat er na vaststellen nog kan, wat een vinkje (nog) doet. Geen grijze hints of
  tellers ("12 / 80") onder een veld en geen losse info-meldingen midden in een venster. Elk vrij tekstveld krijgt
  een voorbeeld in het veld ("Bijv. …"). Nieuwe schermen eerst naast een ouder beheerscherm leggen.

## Vaste patronen (CK-230 en CK-232, 19-12-2026)

- Logo's in het venster van het clubprofiel (CK-240, Paul 19-12-2026): elk logo staat in een vlak zoals een invoerveld (46px hoog, invoervlak, volle breedte): het logo (34px) links, potlood en prullenbak zoals in de tabellen rechts; zonder logo "Geen logo" en een plus. Geen knoppen met rand boven de knoppenbalk.
- Knop Beheren (Paul, 19-12-2026): potlood met tekst in petrol, zonder rand, bij aanwijzen oranje zonder vlak erachter, rechts op de regel van de tabbladen, want hij hoort bij het gekozen tabblad. In het beheerscherm staat daar Terug met een pijl naar links. Op de telefoon staat hij naast de paginatitel.
- Elke pagina heeft minstens één tabblad onder de paginatitel (Paul, 19-12-2026): Home Overzicht, Bibliotheek Documenten, Mijn account Mijn gegevens. Is er maar één, dan staat dat altijd gekozen.
- Lijst per domein (CK-275, Paul 29-12-2026): alles wat bij een domein hoort, staat in groepen per domein, in de volgorde van het Verenigingsmodel. Boven elke groep de groepskop (`.groep-kop`) met pictogram en naam van het domein, 20px tussen de groepen. Lege domeinen vallen weg; zonder domein staat onderaan onder "Zonder domein". De kolommen lopen in alle groepen gelijk (raster op `.dom-groepen`), de nummers beginnen per groep bij 1, pijltjes werken binnen de groep en bij zoeken verdwijnt een groep zonder treffers. Geen kolom Domein in de tabel. Uitzondering: in het Domeinoverzicht en het Seizoensplan staan projecten samen onder Projecten.
- Elke beheertabel: kolom #, potlood en prullenbak in de regel. Elke rij in een tabel heeft dezelfde knoppen, tegen de rechterkant; wat in een rij niet kan, is inactief (vervaagd), met de reden in de tooltip (Paul, 19-12-2026; was een lege plek). Een tooltip staat er alleen als het pictogram niet genoeg zegt: de reden bij een inactieve knop, een afwijkende actie (Toegang intrekken, Bekijken, Verplaatsen, Visie vaststellen) of een naam die niet in beeld staat. Dus geen tooltip bij Bewerken, Verwijderen, Toevoegen en Beheren (Paul, 19-12-2026). Overal 6px ertussen en geen lijn om de knoppen (pijltjes, potlood, prullenbak, plus): alleen het pictogram, bij aanwijzen een lichtgroen vlak met het pictogram in petrol, de prullenbak in donkerrood (Paul, 19-12-2026). Op de telefoon staat de prullenbak apart, helemaal rechts. Verwijderen staat niet in het venster, behalve bij een versie van een kader.
- Bevestigvraag: "Document X verwijderen? Dit kan niet ongedaan worden gemaakt.", met zo nodig één extra zin ertussen. Melding: "Document X verwijderd." Venstertitel: "Document bewerken: X".
- Leeg veld in een tabel: een kort streepje (–) met uitleg voor de schermlezer (`leeg()`). Lege pagina: `leegBlok()`, één zin en een link om iets toe te voegen voor wie dat mag, in een wit vlak zonder rand (CK-269, Paul 20-12-2026).
- Een naam die een detailvenster opent: petrol met een dunne lijn eronder (`.detail-knop`). In het organogram petrol zonder lijn.
- Zoekveld (320px, op de telefoon volle breedte) bij een beheerlijst vanaf 8 regels (`zoekInLijst`).
- Voorbeeldtekst in een veld iets donkerder dan `muted`, zodat het contrast op het invoervlak 4,5:1 haalt.

## Status en legenda

Een status is één label met een gekleurde stip. Petrol = vast/loopt, oranje = vraagt aandacht,
gearceerd petrol = nog niet zeker, lichtgrijs = voorbij, wit met grijze rand = leeg, gestippelde
rand = in voorbereiding. Gebruikt een scherm kleuren of tekens met betekenis, dan staat er een legenda onder.

## Taal

Toegankelijk Nederlands, je-vorm, geen emoji. Hockey Club Alphen of HCA (niet "HC Alphen").
Tijden met dubbele punt (15:30 uur), datum voluit (zaterdag 9 januari 2027), jeugdteams voluit
(Meisjes O16-1). Vaste termen: vermogens, domeinen, clubKOMPAS.

## Toegankelijkheid

Contrast tekst minimaal 4,5:1, `lang="nl"`, alles met het toetsenbord bereikbaar.
- Visie en strategie (CK-260, Paul 20-12-2026): kerncijfers Ambities, Strategische doelen, Tactieken (wat nu geldt). Daaronder dezelfde witte blokken als bij Waarden, één per ambitie, met het nummer voor de titel ("1. Een club voor iedereen"). Op de pagina is elke ambitie ingeklapt tot titel en beschrijving, met een pijltje ervoor; uitgeklapt staan daaronder de doelen, de tactieken en het versienummer (CK-271). Eerdere versies staan alleen onder Beheren (CK-272). Geen lijnen binnen een blok, alleen boven de eerdere versies (CK-262); doelen (1.1), tactieken (1.1.1) ingesprongen; meetbaar resultaat klein en grijs (geen periode en domeinen, CK-261). Onderaan cursief grijs het versienummer met het besluit, eerdere versies ingeklapt. In het beheer heeft een concept een oranje lijn links, met per regel rechts pijlen, potlood en prullenbak, en bij "Versie 3, concept" de plus (doel of tactiek toevoegen), het vinkje voor het hele blok en de prullenbak. Pictogrammen bij Waarden en Visie en strategie (CK-263, Paul 20-12-2026): één rij per versie, rechts op de versieregel ("Versie 3, vastgesteld: …", CK-265). Bij de bovenste versie staan ook de pijlen en Archiveren in die rij. Op een telefoon staat de rij onder de versieregel. Tussen naam, tekst en versienummer zit overal witruimte (CK-264). Wat in een concept gelijk is aan wat nu geldt, staat er alleen met zijn titel, in grijs en niet vet; voluit staat alleen wat anders is.
- Korte naam van een commissie (CK-224, 18-12-2026): waar weinig ruimte is (organogram, Seizoensplan; in tabellen alleen op de telefoon) staat de korte naam, zonder korte naam de volledige. De volledige naam staat bij muisover in het petrol labeltje en is er voor de schermlezer. Keuzelijsten en meldingen gebruiken de volledige naam.
- Uitvoering met titel (CK-224): "Clubtoernooi – Voorronde", zoals een mijlpaal bij een project.
- Uitvoeringen in het venster (CK-225, Paul 18-12-2026): één regel per uitvoering met een kopregel: Titel, Wanneer, Ervoor of erna, Begin, Eind. Zonder tweede keuze vult Wanneer ook die plek; geen lege plekken tussen de velden. Op een tablet twee regels met labels, op de telefoon alles onder elkaar. Een datum die uit het seizoen volgt, staat vast: wit met een dunne rand, zonder kalenderknop.
- Seizoensplan, vinkje Periodes en peildagen (CK-225, 18-12-2026): een periode is een petrol lijn van 2px met een streepje op het begin en het einde, nooit een gevulde balk (die is voor activiteiten en projecten). De streepjes zijn de peildagen; geen verticale lijn op een dag door het plan. Wel altijd een lichte lijn van 1px op het begin van elke maand (Paul, 18-12-2026). In de lijst staan ze op een lichtgroene regel.
- Volgorde van invoervelden (CK-259; Paul, 20-12-2026): eerst wat het is (soort, waar het bij hoort, naam of titel), dan de inhoud, dan wanneer, dan de rest; verplicht vóór optioneel. Een titel en een link krijgen de volle breedte, zodat er geen los veld naast komt te staan. Vanaf en Tot en met staan naast elkaar. Volgorde staat onderaan.
