# Changelog

## [0.70.0] – 2026-12-30

Verbeterpunten uit de UX-analyse (CK-289; Paul, 30-12-2026). Geen nieuwe regels.

### Toegevoegd
- Home: blok met de open vacatures.
- Seizoensplan: filter op commissie.
- Bibliotheek: ook de vastgestelde kaders.
- Melding op Home bij een onbekend adres of een pagina zonder toegang.

### Gewijzigd
- Vensters: knoppen en foutmeldingen blijven onderin in beeld.
- Telefoon: kleinere kerncijfers, voetregel scrolt mee, tekst bij pictogrammen.
- Seizoensplan als lijst begint bij deze maand; eerdere maanden zijn ingeklapt.
- Activiteiten beheren: de datum staat in een eigen kolom.
- Openen bij Nog te doen gaat naar de rij waar het om gaat.
- De hele toevoegbalk is klikbaar.
- Leden zien geen cijfers meer over wat nog ingevuld moet worden.

## [0.69.2] – 2026-12-30

Verbeterpunten uit de veiligheidscontrole van v0.69.1 (CK-288). Geen nieuwe regels.

### Gewijzigd
- Pakketten van de app bijgewerkt, waaronder Firebase 13.5.1.
- De openbare pdf van een vacature wordt bij dezelfde gegevens niet steeds opnieuw gemaakt.
- Ook de adressen onder `/api/` vragen zoekmachines om ze niet te tonen.

## [0.69.1] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.69.0] – 2026-12-29

Vacatures voor een betaalde functie (CK-287; Paul, 29-12-2026). Nieuwe regels, in test en productie gepubliceerd.

### Toegevoegd
- Vinkje "Dit is een betaalde functie" bij een vacature. Is het aan, dan staat "Betaalde functie" onder de titel en komt er een kopje "Wat krijg je ervoor?" met een vaste tekst, in de app, op de clubwebsite en in de pdf.
- De introductie op de clubwebsite meldt het zolang er een betaalde functie openstaat.

## [0.68.3] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.68.2] – 2026-12-29

Openbare vacaturepagina: middenpunten en één rij links (CK-286; Paul, 29-12-2026). Geen nieuwe regels.

### Gewijzigd
- De link Alle vacatures staat onderaan in de rij met delen en downloaden, niet meer bovenaan.
- Middenpunten (·) als scheiding in de regel onder de titel, ook in de lijst; op een losse vacature staat "Domein" voor de naam van het domein.

## [0.68.1] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.68.0] – 2026-12-29

Openbare vacatures delen en downloaden, en een rustiger vacaturepagina (CK-284, CK-285; Paul, 29-12-2026). Geen nieuwe regels.

### Toegevoegd
- Onder een openbare vacature: Deel via WhatsApp, Deel via e-mail en Download als pdf. De pdf is dezelfde als in de app.

### Gewijzigd
- Een losse vacature heeft geen petrol balk meer en nog maar één link terug, bovenaan. Het domein staat vóór de commissie.
- Meer wit onder de titel Vacatures en onder de naam van een rol.

## [0.67.8] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.67.7] – 2026-12-29

De openbare vacaturepagina's gaan vanzelf mee met een nieuwe versie van de app (CK-283; Paul, 29-12-2026). Geen nieuwe regels.

### Toegevoegd
- Opent iemand die vacatures beheert de app na een nieuwe uitrol, dan worden de openbare vacaturepagina's op de achtergrond opnieuw gemaakt. De knop Website bijwerken blijft.

## [0.67.6] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.67.5] – 2026-12-29

Het vacatureblok op de clubwebsite groeit mee met de inhoud (CK-282; Paul, 29-12-2026). Geen nieuwe regels. Na het live zetten één keer Website bijwerken en het HTML-blok op de clubwebsite vervangen.

### Gewijzigd
- Het blok heeft geen eigen scrollbalk meer. De openbare pagina's geven daarvoor met één vastgelegd script hun hoogte door aan www.hcalphen.nl.

## [0.67.4] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.67.3] – 2026-12-29

Vacatures lezen binnen de clubwebsite (CK-281; Paul, 29-12-2026). Geen nieuwe regels. Na het live zetten één keer Website bijwerken.

### Toegevoegd
- Boven de openbare lijst de titel Vacatures en een korte introductie.

### Gewijzigd
- Een vacature opent in het ingesloten blok zelf, met een link terug naar alle open vacatures. Daarom mogen ook de losse vacatures op www.hcalphen.nl worden ingesloten.
- Een losse vacature heeft dezelfde petrol kop met domein als de lijst.

## [0.67.2] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.67.1] – 2026-12-29

De openbare vacaturepagina's in de stijl van de clubwebsite (CK-280; Paul, 29-12-2026). Geen nieuwe regels. Na het live zetten één keer Website bijwerken.

### Gewijzigd
- De lijst heeft per domein een petrol kop met een oranje lijn, met witte kaarten eronder en per vacature een oranje knop Bekijk de vacature.
- Op een losse vacature staat het contact in een oranje kader met de knop Stuur een mail.

## [0.67.0] – 2026-12-29

Vacatures op de clubwebsite, zonder inloggen te lezen (CK-274; Paul, 29-12-2026). Met nieuwe Firestore-regels en instellingen in Vercel: eerst die twee, dan de app.

### Toegevoegd
- Bij Publiceren en Opnieuw openen het vinkje "Ook op de clubwebsite", standaard uit. Met de wereldbol bij Vacatures beheren zet je een open vacature op de website of haal je haar eraf.
- Openbare lijst per domein op `/vacatures` en een eigen pagina per vacature, niet vindbaar in Google. De lijst kan alleen op www.hcalphen.nl worden ingesloten.
- Knop Website bijwerken bij Vacatures beheren, voor als het bijwerken een keer niet lukte.

### Gewijzigd
- Delen geeft een link voor iedereen als de vacature op de website staat, en anders de link voor leden.
- Sluiten haalt een vacature van de website; bij opnieuw openen kies je opnieuw.
- Herstellen uit een back-up zet een vacature nooit vanzelf op de website.

## [0.66.1] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.66.0] – 2026-12-29

Overal ordenen op domein (CK-275; Paul, 29-12-2026). Met nieuwe Firestore-regels: eerst de regels in productie, dan de app.

### Toegevoegd
- Kaders en projecten horen bij een domein; bij toevoegen en bewerken is Domein een verplicht veld. Bestaande kaders en projecten staan onder "Zonder domein" tot een beheerder er een kiest. Home meldt welke dat zijn, bij projecten ook aan een coördinator met Projecten.

### Gewijzigd
- Kaders, Projecten, en het beheer van kaders, projecten, documenten en activiteiten staan in groepen per domein, in de volgorde van het Verenigingsmodel. Bij Kaders is de soort nu een kolom.
- De pijltjes bij Projecten beheren werken binnen het domein.
- Een domein kan pas weg als er ook geen kaders, projecten en documenten meer bij horen. De melding noemt wat er nog bij hoort.
- Herstellen uit een back-up neemt het domein van een kader of project mee terug als dat nodig is; een oude back-up zonder domein wist het huidige domein niet.

## [0.65.1] – 2026-12-29

Alleen een nieuw versienummer, niet apart live gezet.

## [0.65.0] – 2026-12-29

Vacatures in de app en in de Bibliotheek (CK-273, CK-276 t/m CK-278), en Missie, Waarden en Visie en strategie in één opzet (CK-256 t/m CK-272). Met nieuwe Firestore-regels: eerst de regels in productie, dan de app.

### Toegevoegd
- Menudeel Modules met Vrijwilligers → Vacatures: vacatures schrijven, publiceren, sluiten en heropenen, met versies en per domein in een groep. Beheerders en coördinatoren met het vinkje Vacatures beheren ze (CK-273).
- Vacatures staan ook in de Bibliotheek: lezen in een venster, downloaden als pdf en delen. Bij elke open vacature staat sinds wanneer hij open is (CK-276, CK-278).
- Een hele waarde of ambitie archiveren en weer terugzetten (CK-257, CK-260).
- Slogan in het clubprofiel (CK-266).

### Gewijzigd
- Missie, Waarden en Visie en strategie hebben dezelfde opzet, met versie 1, 2, 3 en vaststellen door de ALV (CK-256 t/m CK-258, CK-260).
- Elke ambitie is met haar doelen en tactieken één blok. Een beheerder zet de bestaande ambities één keer om met een knop bij Visie en strategie beheren; de oude gegevens blijven bewaard (CK-260).
- De leespagina's tonen alleen wat nu geldt; eerdere versies staan onder Beheren. Ambities klap je uit (CK-271, CK-272).
- Een link bij documenten en kaders mag elk webadres zijn, niet meer alleen SharePoint (CK-279). Openen is een pictogram (CK-277).
- Invoervelden in een logische volgorde, toevoegbalken overal gelijk, lange tekst in tabellen afgekapt met … en rustigere blokken (CK-259, CK-262 t/m CK-265, CK-267 t/m CK-270).

### Verwijderd
- Eigenaar bij Kaders en bij Visie en strategie (CK-259); periode en domeinen bij Visie en strategie (CK-261).

## [0.64.1] – 2026-12-20

Alleen een nieuw versienummer, niet apart live gezet.

## [0.64.0] – 2026-12-20

Visie en strategie: verwijderen in plaats van laten vervallen (CK-255; Paul, 20-12-2026). Met nieuwe Firestore-regels (test en productie).

### Gewijzigd
- De prullenbak bij Visie en strategie beheren verwijdert ook ambities, doelen en tactieken die zijn vastgesteld, zolang er niets onder hangt. De vraag vooraf zegt wat leden daarna zien.
- Verwijder je de enige vastgestelde tekst van een ambitie, dan blijft een concept over of gaat de hele ambitie weg.
- Herstellen uit een back-up zet een verwijderde vastgestelde ambitie terug met zijn tekst en besluit.

### Verwijderd
- De knop Laten vervallen bij ambities, doelen en tactieken. Wat eerder is vervallen, kun je nog weer gebruiken of verwijderen.

## [0.63.0] – 2026-12-20

Ambities per stuk vaststellen (CK-254; Paul, 20-12-2026) en rustigere vensterknoppen (CK-253). Met nieuwe Firestore-regels (test en productie).

### Toegevoegd
- Elke ambitie staat op zichzelf, met een eigen concept, besluit en eerdere versies. Een beheerder zet de bestaande visie één keer om met een knop bij Visie en strategie beheren; de oude visies blijven bewaard.
- Een doel of tactiek vaststellen met het vinkje in de rij.

### Gewijzigd
- Visie en strategie beheren: een groep per ambitie, met de doelen en tactieken eronder, in de opzet van Waarden beheren. Laten vervallen en Weer gebruiken zijn knoppen in het venster; het veld Status is weg.
- Het tabblad Visie en strategie toont het besluit bovenaan als dat voor alle ambities gelijk is, en anders bij elke ambitie.
- Knoppen in de kop en de onderste balk van een venster hebben geen omlijning meer (CK-253).
- De knop Seizoenen is weg bij Activiteiten beheren; seizoenen beheer je bij Instellingen.

## [0.62.1] – 2026-12-20

Alleen een nieuw versienummer, niet apart live gezet.

## [0.62.0] – 2026-12-20

Waarden per stuk, en Missie en Waarden beheren met dezelfde opzet (CK-250, CK-251, CK-252; Paul, 19-12-2026). Met nieuwe Firestore-regels (test en productie).

### Toegevoegd
- Elke waarde staat op zichzelf, met een eigen concept, besluit en eerdere versies. Een beheerder zet de bestaande set één keer om met een knop bij Waarden beheren (CK-250).
- Het besluit over een missie of waarde wijzigen zolang die nog niet is ingegaan; daarna ligt het vast (CK-252).

### Gewijzigd
- Missie en Waarden beheren: rijen in groepen (geldt nu, gaat nog in, concept, eerdere versies), pictogrammen met een tooltip en de plus vast onder de concepten (CK-251).
- Het potlood bij de missie begint een concept met de tekst van nu; de plus begint met een leeg veld.

## [0.61.0] – 2026-12-19

Missie schrijven en vaststellen in twee stappen (CK-249; Paul, 19-12-2026). Met een nieuwe Firestore-regel (test en productie).

### Gewijzigd
- Missie beheren toont de tekst zelf in blokken: Geldt nu, Gaat in op, Nieuwe missie (concept) en Eerdere versies. Schrijven, vaststellen en een typefout herstellen hebben elk een eigen venster.
- Een beheerder mag ook een vastgestelde missie of set waarden verwijderen; de bevestigvraag zegt wat er daarna geldt.
- Heeft iemand anders de missie intussen gewijzigd, dan wordt dat niet overschreven.

## [0.60.3] – 2026-12-19

Alleen een nieuw versienummer, niet apart live gezet.

## [0.60.2] – 2026-12-19

Alleen een nieuw versienummer en bijgewerkte notities (0.60.1 is niet apart live gezet). Geen wijziging in de app of in de Firestore-regels.

### Gewijzigd
- CLAUDE.md, backlog en huisstijlregels: huisstijlronde v0.18 (Richtlijn en Huisstijlboek in Teams).

## [0.60.0] – 2026-12-19

Back-up maken en herstellen (CK-247, CK-248; Paul, 19-12-2026). Geen wijziging in de Firestore-regels.

### Toegevoegd
- Instellingen → Back-up: een beheerder downloadt alle clubgegevens in één bestand (CK-247).
- Op hetzelfde tabblad herstellen: een back-upbestand vergelijken met nu en aanvinken wat terug moet. Er wordt niets verwijderd, en vooraf downloadt de browser een back-up van de stand van nu (CK-248).
- Als reserve het script `npm run backup:productie` (of `backup:test`), en `npm run test:backup` voor de tests.

## [0.59.2] – 2026-12-19

Alleen een nieuw versienummer, niet apart live gezet.

## [0.59.1] – 2026-12-19

Alleen een nieuw versienummer en bijgewerkte notities. Geen wijziging in de app of in de Firestore-regels.

### Gewijzigd
- CLAUDE.md en backlog: huisstijlronde v0.17 (Richtlijn en Huisstijlboek in Teams).

## [0.59.0] – 2026-12-19

Meldingen, vensters en clubprofiel verfijnd (CK-237 t/m CK-246; Paul, 19-12-2026). Geen wijziging in de Firestore-regels.

### Toegevoegd
- Elke melding heeft een kruisje. Een groene melding verdwijnt na 8 seconden vanzelf, behalve als er nog iets te doen is (CK-245).

### Gewijzigd
- Meldingen staan op elke pagina tussen de tabbladen en de inhoud (CK-246).
- Meldingen hebben een gekleurd vlak en een eigen pictogram: groen gelukt, oranje let op, rood fout, blauw uitleg; geen los vinkje meer in de tekst (CK-242, CK-243).
- Bewerken: Opslaan is vervaagd zolang er niets is gewijzigd (CK-244).
- Clubprofiel: vaste volgorde van de gegevens, en pictogrammen naast het logo in plaats van knoppen eronder (CK-238, CK-240).
- Beheren en Terug worden oranje bij aanwijzen (CK-239).
- Tooltips die alleen herhalen wat het pictogram al zegt, zijn weg (CK-237).

### Opgelost
- Het venster van het clubprofiel sloot als je de bestandskiezer annuleerde (CK-241).
- Een ander logo of een andere volgorde telde niet als wijziging bij het sluiten van een venster (CK-244).

## [0.58.4] – 2026-12-19

Alleen een nieuw versienummer. Geen wijziging in de app of in de Firestore-regels.

## [0.58.3] – 2026-12-19

Alleen een nieuw versienummer en de notities over 0.58.2. Geen wijziging in de app of in de Firestore-regels.

## [0.58.2] – 2026-12-19

Alleen een nieuw versienummer en de notities over 0.58.1. Geen wijziging in de app of in de Firestore-regels.

## [0.58.1] – 2026-12-19

Alleen een nieuw versienummer en bijgewerkte notities. Geen wijziging in de app of in de Firestore-regels.

### Gewijzigd
- CLAUDE.md en backlog: huisstijlronde v0.16 (Richtlijn, Huisstijlboek en donkere logo's in Teams).

## [0.58.0] – 2026-12-19

Clubprofiel uitgebreid (CK-235, CK-236; Paul, 19-12-2026). Gewijzigde Firestore-regels: eerst de regels in test en productie, dan de app.

### Toegevoegd
- Clubprofiel: een tweede logo, voor donkere modus. Staat het apparaat op donker, dan staat dat logo rechtsboven; zonder tweede logo blijft het gewone logo staan (CK-235).
- Clubprofiel: oprichtingsdatum (optioneel), op de pagina Club als Opgericht (CK-236).

### Gewijzigd
- Clubprofiel bewerken: evenveel ruimte boven en onder het logo; zonder logo een leeg vak van dezelfde hoogte.

### Opgelost
- Logo verwijderen stond er ook als er geen logo was.
- Club beheren op de telefoon: de tabel stak rechts buiten het vak.

## [0.57.0] – 2026-12-19

Knoppen en tabbladen op elke pagina gelijk (CK-234; Paul, 19-12-2026). Geen wijziging in de Firestore-regels.

### Gewijzigd
- Knoppen in de rijen van beheertabellen: geen lijn eromheen, gelijke afstand en altijd tegen de rechterkant.
- Elke rij heeft dezelfde knoppen. Wat in een rij niet kan, is vervaagd, met de reden in de tooltip.
- Beheren en Terug staan rechts op de regel van de tabbladen, met een pictogram en zonder rand; op de telefoon naast de paginatitel.
- Elke pagina heeft minstens één tabblad: Home (Overzicht), Bibliotheek (Documenten) en Mijn account (Mijn gegevens).
- Home: het welkomstzinnetje onder de titel is weg.

### Opgelost
- Domeinoverzicht: de ruimte tussen de tabbladen en de kerncijfers was te klein.
- Beheerlijsten met een zoekveld: de plusregel stond los van de tabel.

## [0.56.0] – 2026-12-19

Nieuwe, strengere Firestore-regels (concepten afschermen, CK-233): deze keer eerst de app, dan de regels, zodat lezers geen laadfout krijgen.

### Toegevoegd
- Home: de eerstvolgende activiteiten en mijlpalen, en voor wie iets mag beheren een lijst met wat nog gedaan moet worden (CK-232).
- Inlogscherm: Wachtwoord vergeten (CK-229).
- Organogram: klik op een commissie voor de rollen en het e-mailadres van de commissie (CK-232; Paul, 19-12-2026).
- Samenwerkingen: de thema's staan in de tabel. Projecten: klik op een project voor alle mijlpalen. Seizoensplan als lijst: klik voor de details (CK-232).
- Zoekveld bij beheerlijsten vanaf 8 regels, en een knop Seizoenen bij Activiteiten beheren (CK-232).
- Elke pagina een eigen adres: Terug in de browser werkt en verversen blijft op de pagina. Keuzes bij Organogram en Seizoensplan worden onthouden (CK-231).

### Gewijzigd
- Concepten van missie, waarden, kaders, en visie en strategie zijn alleen nog te lezen voor beheerders (CK-233; Paul, 19-12-2026).
- Verwijderen gaat overal met de prullenbak in de regel en dezelfde vraag; meldingen noemen wat je opsloeg of verwijderde; lege pagina's hebben een link om iets toe te voegen (CK-230).
- Kaders beheren heette Onze documenten beheren (CK-230).

### Opgelost
- Beheertabellen passen op de telefoon (CK-178).
- Een venster met niet-opgeslagen tekst vraagt eerst of je wilt sluiten (CK-229).
- Zonder verbinding een foutmelding in plaats van een lege lijst (CK-230).
- Een melding met Opnieuw laden als je rechten niet geladen konden worden (CK-229).

## [0.55.0] – 2026-12-18

Nieuwe Firestore-regels nodig (rollen): eerst de regels, dan de app.

### Toegevoegd
- Gebruikers met rollen: beheerder, coördinator (past alleen de aangevinkte onderdelen aan) en lezer. Beheerders regelen dit bij Instellingen → Gebruikers (Paul, 18-12-2026).
- Gebruikers toevoegen in de app: de nieuwe gebruiker krijgt een e-mail om een wachtwoord te kiezen. Ingetrokken toegang kan een beheerder teruggeven (CK-227; Paul, 18-12-2026).
- Coördinator voor één of meer commissies: past alleen activiteiten en uitvoeringen van die commissies aan (CK-228; Paul, 18-12-2026).
- Mijn account: toont je rol.

### Opgelost
- Club: twee beheerders kunnen elkaars wijziging in het clubprofiel niet meer ongemerkt terugdraaien (CK-019).

## [0.54.0] – 2026-12-18

Nieuwe Firestore-regels nodig (periode Naseizoen): eerst de regels, dan de app.

### Toegevoegd
- Naseizoen: de juli na het seizoen, voor een toernooi of evenement dat nog bij het aflopende seizoen hoort. Je past de datums aan bij Seizoenen en kiest het bij een uitvoering onder Wanneer (Paul, 18-12-2026).
- Seizoenen: twee seizoenen overlappen elkaar alleen in het naseizoen. Dagen die bij geen enkel seizoen horen, geven een melding.

### Gewijzigd
- Seizoensplan: loopt van juli tot en met juli, met het naseizoen als groen vlak. Een uitvoering staat in precies één seizoen; projecten mogen over seizoenen heen (Paul, 18-12-2026).

### Opgelost
- Seizoen verwijderen kan niet meer als er nog uitvoeringen met een eigen datum in vallen.
- Seizoensdatums wijzigen kan niet meer als daardoor uitvoeringen buiten het seizoen vallen; de melding noemt ze.
- Club: de oude waarde van Huidig seizoen gaat bij Opslaan uit de gegevens.

## [0.53.3] – 2026-12-18

### Gewijzigd
- Projecten beheren: de tabel toont alleen project, status, doorlooptijd en eerstvolgende mijlpaal; het eerste aanspreekpunt staat in het bewerkvenster. Looptijd heet overal Doorlooptijd (Paul, 18-12-2026).
- Instellingen: twee tabbladen, Beheerpagina's (was Beheer, nu vooraan) en Keuzelijsten. Seizoenen is geen eigen tabblad meer, maar staat in de lijst van Beheerpagina's (Paul, 18-12-2026).

## [0.53.2] – 2026-12-18

### Toegevoegd
- Seizoensplan: klik je op een periode, dan toont het venster ook de peildagen van die periode met hun datum (Paul, 18-12-2026).

### Opgelost
- Uitvoeringen: het jaartal in Begin en Eind viel deels weg.

### Verwijderd
- Club: het veld Huidig seizoen. De seizoenen staan bij Instellingen → Seizoenen (Paul, 18-12-2026).

### Gewijzigd
- Activiteiten: een uitvoering valt binnen één seizoen; de datumkiezer en de weken voor of na een peildag gaan niet verder dan het seizoen. Projecten mogen over seizoenen heen lopen (Paul, 18-12-2026).
- Seizoenen: Zomerstop staat tussen Seizoen en Voorseizoen, ook in het Seizoensplan en bij het kiezen van een periode (Paul, 18-12-2026).

## [0.53.1] – 2026-12-18

### Opgelost
- Seizoensplan: geen schuifbalken meer door een uitvoering, mijlpaal of periode aan het einde van het seizoen. Alleen als het plan niet op het scherm past, is er een horizontale schuifbalk (Paul, 18-12-2026).

## [0.53.0] – 2026-12-18

### Gewijzigd
- Uitvoeringen staan in het bewerkvenster op één regel: titel, wanneer, ervoor of erna, begin, eind.
- Het inhoudsdeel is op alle pagina's maximaal 1280px breed (was 1100px), de bewerkvensters 960px (was 760px).

### Toegevoegd (CK-225)
- Instellingen → Seizoenen: seizoenen toevoegen en verwijderen, met per seizoen de datums van periodes en schoolvakanties.
- Uitvoeringen: kies een peildag (een overgang in het seizoen, zoals Competitiestart of Zaalstart, tot 12 weken ervoor of erna) of een hele periode; de datum volgt uit het seizoen en schuift mee zolang de uitvoering niet voorbij is.
- Seizoensplan: met het vinkje Periodes en peildagen zie je de periodes, schoolvakanties en peildagen van het seizoen.
- Seizoensplan: de maanden volgen de begin- en einddatum van het seizoen bij Instellingen → Seizoenen (zonder datums juli tot en met juni), met een lichte lijn op elke maand. Eén dag is een rondje in plaats van een vierkantje.
- Firestore-regels: nieuwe collectie `seizoenen`. Eerst de regels publiceren, dan de app.

### Toegevoegd (CK-224)
- Commissies: korte naam (optioneel) voor het organogram, het Seizoensplan en de telefoon; de volledige naam bij muisover.
- Uitvoeringen: eigen titel (optioneel), zichtbaar in het beheer en het Seizoensplan.

### Gewijzigd (CK-224)
- Commissies: "Eerste aanspreekpunt" heet Bestuursfunctie en is verplicht, net als het algemene e-mailadres.
- Activiteiten: een commissie is verplicht.

### Gewijzigd (CK-223)
- Organogram: toont standaard de commissies; met de keuze Domeinen zie je de domeinen (Paul, 18-12-2026).

## [0.52.1] – 2026-12-14

### Gewijzigd
- KOERS2030: het tabblad Visie en strategie staat nu vóór Projecten en het menu-item KOERS2030 opent Visie en strategie. Projecten heeft een eigen adres (`koers-projecten`); in Instellingen → Beheer staat Visie en strategie vóór Projecten (Paul, 14-12-2026).

## [0.52.0] – 2026-12-14

### Toegevoegd (CK-222a)
- KOERS2030 → Visie en strategie toont de ambities, strategische doelen en tactieken van de club als boom, met eigenaar, periode, domeinen en meetbaar resultaat, en wanneer en door wie de visie is vastgesteld (met eerdere versies). Beheerders beheren de onderdelen binnen de pagina en stellen de visie in één keer vast (ALV of bestuur); vastgestelde versies blijven bewaard. Ook bereikbaar via Instellingen → Beheer.
- Firestore-regels voor de nieuwe collecties `koers` en `visie`. Eerst de regels publiceren, dan de app.

## [0.51.0] – 2026-12-14

### Toegevoegd (CK-221)
- Soorten activiteiten en Soorten documenten zijn keuzelijsten van de club (Instellingen → Keuzelijsten): toevoegen, hernoemen, volgorde en verwijderen (alleen als niet in gebruik), alles in één keer opslaan. Bestaande activiteiten en documenten houden hun soort. De soorten bij Kaders liggen vast.
- Nieuwe Firestore-regels (collectie `keuzelijsten`): eerst publiceren in test en productie, dan pas de app.

### Gewijzigd (CK-221)
- Een activiteit of document met een soort die niet (meer) in de lijst staat, toont "Onbekende soort" (was: Overig).
- Instellingen → Beheer: de pijl > staat nu in dezelfde knop als de overige actieknoppen (zelfde maat en rand, tip "Beheren").
- De keuzelijsten heten nu **Clubrollen** (was Rollen), **Soorten activiteiten** en **Soorten documenten** (Paul, 14-12-2026).

## [0.50.0] – 2026-12-14

### Toegevoegd (CK-220)
- Instellingen heeft nu de tabbladen **Keuzelijsten** en **Beheer**. Beheer is een tabel met alle onderdelen die je kunt beheren (Club, Missie, Waarden, Kaders, Projecten, Domeinen en vermogens, Commissies, Activiteiten, Samenwerkingen, Documenten), met waar je ze vindt. Een regel opent het beheer binnen die pagina.

## [0.49.0] – 2026-12-14

### Gewijzigd (CK-219)
- Onze identiteit: het tabblad Afspraken heet nu **Kaders**. Het toont de vastgestelde kaderstukken van de club per soort (Statuten, Huishoudelijk reglement, Beleidsstukken, Gedragscodes, Protocollen, Overige documenten), met eigenaar, versienummer, vastgesteld op, herzien op en een knop Openen naar het stuk zelf.
- Beheren op Kaders opent "Onze documenten beheren". Een document benoem je één keer (titel, soort, eigenaar als rol of commissie, openbaar). Daaronder staan de versies van het echte stuk: nummer (vanzelf 1, 2, 3), concept, vastgesteld of vervallen, vastgesteld op en door, herzien op en een eigen link per versie (SharePoint of OneDrive van de club, het liefst een vaste PDF). Zodra een nieuwe versie is vastgesteld, vervalt de vorige vanzelf; die blijft bewaard.
- De soort "Afspraak" is vervallen. Bestaande afspraken gaan niet vanzelf over: voer ze opnieuw in als document (besluit Paul, 14-12-2026).
- Het oude adres van het tabblad Afspraken opent Kaders. De Bibliotheek is (nog) niet gekoppeld aan Kaders.
- Nieuwe Firestore-regels (collectie `kaders` met `versies`); de oude collectie `afspraken` kan alleen nog gelezen en verwijderd worden. Eerst de regels in test en productie publiceren, dan pas de app.
- Vensters: een foutmelding uit een eerder venster blijft niet meer staan als je meteen een ander venster opent.

### Gewijzigd (CK-218)
- Het clublogo rechtsboven staat 20px van boven en van rechts (was 16px).

## [0.48.0] – 2026-12-13

### Gewijzigd (CK-217)
- Menu: het menu Beheer is vervallen. Alles beheer je via de knop Beheren op de pagina zelf (Onze identiteit, KOERS2030, Verenigingsmodel, Bibliotheek). Oude adressen openen hetzelfde beheer binnen de pagina.
- Teksten in de app verwijzen nu naar de pagina, bijvoorbeeld "via Verenigingsmodel → Seizoensplan → Beheren".

### Gewijzigd (CK-216)
- KOERS2030: tabbladen Projecten en Visie en strategie. Projecten toont alle projecten met status, looptijd, eerstvolgende mijlpaal en eerste aanspreekpunt; beheerders beheren ze via de knop Beheren, binnen de pagina. Visie en strategie is nog in ontwikkeling.
- Verenigingsmodel: nieuw tabblad Samenwerkingen met de samenwerkingen en hun eerste aanspreekpunt; beheren via de knop Beheren, binnen de pagina.
- Menu Beheer: Projecten en Samenwerkingen zijn vervallen; de oude adressen openen de nieuwe tabbladen.
- Domeinoverzicht: de kerncijfers zijn nu Pijlers, Ondersteunende domeinen, Overkoepelende domeinen en Vermogens.

### Gewijzigd (CK-215)
- Onze identiteit: nieuw eerste tabblad Club met logo, clubnaam, afkorting en huidig seizoen. Beheerders passen het clubprofiel aan via de knop Beheren, binnen de pagina. Het maildomein staat alleen in het beheer.
- Menu Beheer: Club is vervallen; het clubprofiel staat nu onder Onze identiteit. Het oude adres opent het tabblad Club.

### Gewijzigd (CK-214)
- Verenigingsmodel: de tabbladen Domeinen en Vermogens zijn samengevoegd tot één tabblad Domeinoverzicht. Het staat in één blok "Domeinoverzicht", net als het Organogram en het Seizoensplan, met Pijlers, Ondersteunende en Overkoepelende domeinen als groepen. Met drie vinkjes bovenin het blok kies je wat je ziet: Vermogens, Eindverantwoordelijke en Projecten en samenwerkingen. De indeling blijft daarbij gelijk: drie pijlers naast elkaar, de ondersteunende domeinen in twee rijen van vijf en de overkoepelende domeinen met twee naast elkaar. Alles uit geeft alleen de koppen van de vakken (zonder de soort, die staat al in de groepskop), alles aan de volledige plaat. De app onthoudt je keuze op dit apparaat.
- De kerncijfers op Domeinoverzicht zijn één rij: Domeinen, Vermogens, Projecten, Samenwerkingen. Het aantal bestuursfuncties staat op het Organogram.
- Het oude adres van Vermogens opent Domeinoverzicht met de vermogens aan. Beheren op Domeinoverzicht opent het domeinbeheer; het aparte beheerscherm "Vermogens beheren" is vervallen.
- Verenigingsmodel: de balk met keuzes bovenin het blok is op alle drie de tabbladen even hoog (46px), zodat de inhoud overal op dezelfde hoogte begint.
- Verenigingsmodel: de kerncijfers zijn opgeschoond. Elk woord betekent op elk tabblad hetzelfde en staat maar op één tabblad. Organogram: Bestuursfuncties, Commissies, Rollen en Zonder bestuursfunctie. Seizoensplan: Activiteiten, Uitvoeringen, Mijlpalen en Nog te gaan van het getoonde seizoen. Bij 1 staat er het enkelvoud (1 Project).
- Hele app: keuzerondjes zijn rond, met een rond petrol stipje (waren vierkant). Vinkjes blijven vierkant.
- Organogram: het blok Overkoepelend onder het organogram is vervallen. Projecten en samenwerkingen zie je op het Domeinoverzicht; de kerncijfers op het Organogram blijven.
- Hele app: de ruimte voor de schuifbalk rechts blijft altijd vrij. Het beeld verspringt niet meer als je wisselt tussen een lange pagina (met schuifbalk) en een korte (zonder). De schuifbalk begint onder het kruimelpad, waarvan de lijn weer tot helemaal rechts loopt.

## [0.47.0] – 2026-12-13

### Toegevoegd (CK-211c)
- Onze identiteit → Afspraken: per soort (statuten, huishoudelijk reglement, beleidsstuk, gedragscode, protocol, afspraak) een tabel met de vastgestelde afspraken: titel, eigenaar (rol of commissie), vastgesteld op, herzien op (ruit met ! als herzien aan de beurt is) en Openen naar het document in de Bibliotheek.
- Beheren op het tabblad Afspraken (binnen de pagina): concept, vaststellen, nieuwe versie (de vorige vervalt en blijft bewaard) en laten vervallen.
- Bibliotheek: een document dat bij een concept of geldende afspraak hoort, kan niet verwijderd worden.
- Nieuwe collectie `afspraken` met Firestore-regels en tests (alleen beheerders schrijven, leden lezen).

## [0.46.0] – 2026-12-13

### Gewijzigd (CK-213)
- Verenigingsmodel: beheerders zien op elk tabblad rechtsboven de knop Beheren. Domeinen en Vermogens openen het domeinbeheer, Organogram de commissies en Seizoensplan de activiteiten. Het beheer staat binnen de pagina, met de knop Terug, net als bij Onze identiteit. De items in het menu Beheer blijven voorlopig ook werken.

## [0.45.1] – 2026-12-13

### Hersteld
- Onaf werk van CK-213 (Beheren op de tabbladen van het Verenigingsmodel) was per ongeluk meegegaan in 0.45.0. Dat is weer weggehaald; 0.45.1 bevat alleen CK-212.

## [0.45.0] – 2026-12-13

### Gewijzigd (CK-212)
- Menu: Identiteit en Bibliotheek staan niet meer dubbel in het menu. Ze staan alleen onder Overzicht; beheerders zien op die pagina's rechtsboven de knop Beheren, die het beheerscherm opent. Missie en Waarden hebben elk een eigen beheerscherm; Beheren opent dat van het open tabblad.
- Beheren gebeurt binnen de pagina: de titel en de tabbladen blijven staan en rechtsboven staat de knop Terug. Dit geldt voor Onze identiteit en de Bibliotheek.
- Onze identiteit: de missie staat in een wit blok, net als de waarden.
- Vensters van Missie, Waarden en Bibliotheek werken nu als de oudere vensters: de tips staan achter de knop "?" in plaats van onder de velden, zonder tellers, en de vrije velden hebben een voorbeeldtekst.

## [0.44.0] – 2026-12-13

### Toegevoegd (CK-211b)
- Bibliotheek: documenten per domein (in de volgorde van het Verenigingsmodel), met een zoekveld op titel en per document de soort en de knop Openen. Zonder link staat er "Link volgt".
- Beheer → Bibliotheek: documenten toevoegen, wijzigen en verwijderen (tabel en venster). Vaste lijst van 8 soorten (Statuten, Huishoudelijk reglement, Beleidsstuk, Gedragscode, Protocol, Jaarverslag, Handleiding, Overig); een link moet naar SharePoint of OneDrive van de club wijzen.
- Nieuwe collectie `documenten` met Firestore-regels en tests (alleen beheerders schrijven, leden lezen).

## [0.43.0] – 2026-12-13

### Toegevoegd (CK-211a)
- Onze identiteit: tabbladen Missie, Waarden en Afspraken (Afspraken nog in ontwikkeling). De missie staat in een lichtgroen blok en de waarden als kaartjes, elk met "vastgesteld door … op …" en de eerdere versies.
- Beheer → Identiteit: missie en waarden beheren als versies met de knop "Nieuwe versie". Een concept kun je aanpassen of verwijderen. Een vastgestelde versie blijft altijd bewaard; daarin kun je alleen typefouten herstellen en "openbaar" aanpassen.
- Nieuwe collectie `identiteit` met Firestore-regels en tests (alleen beheerders schrijven, leden lezen).

## [0.42.0] – 2026-12-13

### Toegevoegd (CK-210)
- Menu Overzicht: nieuwe pagina Bibliotheek, direct onder Verenigingsmodel, met een pictogram van boeken op een plank. De pagina is nog in ontwikkeling; hier komen straks alle publicaties en documenten van de club.

## [0.41.0] – 2026-12-13

### Gewijzigd (CK-209)
- Keuzelijsten: de opengeklapte lijst ziet eruit als een kleine tabel: vast onder het veld met een petrol lijn bovenaan, keuzes van 46px met dunne lijnen, groepskoppen als kolomkoppen en een petrol vinkje bij de gekozen keuze. De datumkiezer hangt op dezelfde manier onder het veld.

## [0.40.0] – 2026-12-13

### Toegevoegd (CK-204)
- Seizoensplan: lopende projecten onder het domein Projecten, als balk van begin- tot einddatum; mijlpalen als ruit (open = Tussenresultaat, oranje = Eindresultaat). Een blokje voor één dag heeft een groen verticaal streepje op de exacte dag dat boven en onder uitsteekt. Kerncijfers: Domeinen, Activiteiten, Projecten, Nog te gaan.

### Gewijzigd (CK-208)
- Vensters: alle foutmeldingen staan samen in het meldingenvlak onderaan het venster, met de naam van het veld ervoor (bijv. "Datum mijlpaal 3: …"). Het veld zelf krijgt de rode rand.

### Toegevoegd (CK-207)
- Keuzelijsten met meer dan 10 keuzes hebben bovenin een zoekveld; de lijst filtert terwijl je typt.

### Gewijzigd (CK-206)
- Beheerschermen: alle meldingen (gelukt, fout, let op, info) staan op één plek, onder de filterbalk en boven de tabel; losse hints en voetnoten zijn daarin opgegaan. Elke melding heeft een pictogram in de huisstijl: vinkje, vierkant met !, ruit met !, i in een cirkel.

### Gewijzigd (CK-205)
- Projectvenster: het Eindresultaat mag niet eerder zijn dan een Tussenresultaat van hetzelfde project (op dezelfde dag mag wel). Anders verschijnt een melding bij de datum van het Eindresultaat.

## [0.39.0] – 2026-12-12

### Gewijzigd (CK-203)
- Seizoensplan, Lijst: de maandkop is wit met een donkergroene lijn eronder, zoals de vaktitels (was lichtgrijs).

## [0.38.0] – 2026-12-12

### Gewijzigd (CK-202)
- Domeinkaartjes op het tabblad Domeinen: soort in gewone zwarte tekst, #hashtag rechts naast de titel, onderaan alleen de functie van het eerste aanspreekpunt, cursief en grijs.

## [0.37.0] – 2026-12-12

### Gewijzigd (CK-201)
- Vermogens: de #hashtag van een domein staat rechts in de titelregel van het vak.
- Zijmenu: Instellingen staat boven de gebruiker.
- Menupictogrammen van Projecten en Samenwerkingen zijn gelijk aan hun domeinpictogram.

## [0.36.0] – 2026-12-12

### Gewijzigd (CK-200: nieuwe menupictogrammen)
- Onze identiteit: ID-kaart. KOERS2030: pijl naar rechtsboven. Verenigingsmodel: negen vlakjes. Club: schild met hockeystick en bal. Domeinen: gebouw met pijlers.
- Domeinpictogram #HCADoet is nu een ster, zodat het niet meer lijkt op Commissies.

## [0.35.0] – 2026-12-12

### Gewijzigd (CK-199: Verenigingsmodel en app gelijkgetrokken)
- Eén ritme in de hele app: 20px tussen grote delen (titel, tabbladen, kerncijfers, blokken en de delen in een blok), 8px tussen tegels, kaarten en kolommen.
- Kerncijfers: op elk tabblad van het Verenigingsmodel vier, zonder link naar Beheer.
- Organogram: in een lichtgroen blok met titelbalk; kolommen als witte vlakken; Overkoepelend als eigen blok; lege kolom toont een streepje; geen rollen meer.
- Seizoensplanner heet nu Seizoensplan. Details van een balk in een klein venster; legenda met voorbeelden; alle regels 46px; domeinen als smalle kolom met pictogram (naam bij muisover), donkergroene lijnen tussen de domeinen en onder de kopregel; maandkoppen in Lijst lichtgrijs; tekst in de regels zwart; "Alle domeinen" in het filter zwart zoals op Beheer; geen rand om de planner.
- Vermogens: eerste aanspreekpunt als voetregel onderaan elk domeinvak; 20px tussen de rijen kaarten; kortere vakken lopen met lege regellijnen door tot onderen; bij Projecten en Samenwerkingen alleen de namen; donkergroene lijn onder de vaktitels en gestippeld boven "Eerste aanspreekpunt" (ook in het organogram onder de kolomtitels); lege regels met een streepje; laadtekst "De vermogens worden geladen...".
- Mijn account: een tabel zoals Club (Naam, E-mailadres, Wachtwoord); wijzigen in een venster.
- Tekst in de vakken "In ontwikkeling" en "Nog geen …" en de welkomsttekst gebruiken de volle breedte.

## [0.34.0] – 2026-12-11

### Gewijzigd (CK-198: organogram en seizoensplanner rustiger)
- Organogram: Leden is een wit blok zoals Bestuur, met een petrol rand van 2px, zonder "algemene ledenvergadering". Domeinen of Commissies kies je met keuzerondjes.
- Seizoensplanner: vier kerncijfers (activiteiten, keren, nog te gaan, domeinen); de planner staat in een lichtgroen blok met titelbalk Seizoensplanner; daaronder links het filter en de keuzerondjes Jaar en Lijst, rechts de seizoenskeuze op een wit vlak. De link naar Activiteiten beheren is weg.

## [0.33.0] – 2026-12-11

### Toegevoegd (CK-197: Seizoensplanner)
- Nieuw tabblad **Seizoensplanner** op Verenigingsmodel: alle activiteiten van het seizoen (1 juli – 30 juni) per domein. Weergave **Jaar** met balken op twaalf maanden en een oranje lijn voor vandaag, of **Lijst** per maand (standaard op de telefoon). Bladeren naar vorig en volgend seizoen, filteren op domein; klik op een balk voor datums, vermogen en commissie. Alleen lezen; beheren blijft in Beheer → Activiteiten.

## [0.32.0] – 2026-12-11

### Toegevoegd (CK-196: Onze identiteit en KOERS2030)
- Onder Overzicht staan nu de lagen van het clubKOMPAS: Home, **Onze identiteit**, **KOERS2030** en Verenigingsmodel. Onze identiteit en KOERS2030 zijn nog in ontwikkeling en tonen alleen een titel en een korte uitleg.

## [0.31.0] – 2026-12-11

### Gewijzigd (CK-195: pagina Verenigingsmodel)
- Onder Overzicht staat nu één pagina **Verenigingsmodel** (naar het clubKOMPAS) met drie tabbladen: Domeinen, Vermogens en Organogram. De losse menu-items Domeinenoverzicht, Vermogensoverzicht en Organogram zijn weg; links naar die pagina's openen het juiste tabblad.

## [0.30.0] – 2026-12-11

### Gewijzigd (CK-194: eigen onderdelen in plaats van die van de browser)
- Verwijderen vraagt nu om bevestiging in een eigen venster in de huisstijl (Annuleren en Verwijderen), in plaats van het grijze venster van de browser. Geldt voor domeinen, vermogens, commissies, projecten, samenwerkingen, activiteiten, uitvoeringen, rollen, thema's en mijlpalen. Esc of ✕ = Annuleren; de focus staat eerst op Annuleren.
- Schuifbalken zijn petrol op petrol-licht.
- Velden die de browser zelf invult (e-mail, wachtwoord) houden het grijze invoervlak in plaats van blauw of geel.
- De extra uitleg bij de versie in de voetregel is een eigen tooltip in petrol.
- De focusrand is overal alleen oranje, zonder zwarte rand erbinnen. In het bevestigvenster staat de focus bij openen op Annuleren, zonder zichtbare rand (CK-177).

## [0.29.0] – 2026-12-11

### Gewijzigd (CK-193: Instellingen met keuzelijsten)
- Nieuw menu-item Instellingen onderaan het zijmenu, tussen Mijn account en Uitloggen (alleen voor beheerders). Het tabblad Keuzelijsten onder Club is weg; Club toont alleen nog de clubgegevens.
- Instellingen → Keuzelijsten is een tabel met één regel per lijst (nu: Rollen, met het aantal). Welke lijsten er zijn, ligt vast in de app.
- Bewerken opent een venster met alle rollen: naam, vinkje Bestuursfunctie, ↑/↓, weghalen en de plusregel. Opslaan bewaart alles in één keer (alles of niets). Een rol in gebruik kan niet weg, en het vinkje kan niet uit zolang de rol ergens als bestuursfunctie gekozen is.
- Vinkjes en keuzerondjes hebben overal een eigen ontwerp in de huisstijl: rechte hoeken, petrol rand, aan = petrol met een wit vinkje (keuzerondje: petrol blokje). In het venster Rollen staat het vinkje recht onder de kolomtitel Bestuursfunctie.
- Geen nieuwe gegevens en geen nieuwe Firestore-regels. 264 regeltests (4 nieuw voor het opslaan van de lijst).

## [0.28.0] – 2026-12-11

### Gewijzigd (CK-192: uitleg achter een knop)
- Beheer: de vaste tips en gebruiksteksten in de vensters staan nu achter een knop "?" linksonder in de knoppenbalk, naast Annuleren en Opslaan. De uitleg klapt open boven de knoppen en staat bij elk nieuw venster dicht. Esc sluit eerst de uitleg.
- Uitleg in: Clubprofiel (maildomein), Rol in de keuzelijst (bestuursfunctie), Domein bewerken (vermogen verplaatsen), Commissie (clubadres en rollen) en Project (mijlpalen, ook "zonder namen"). Alle informatieve teksten staan in de uitleg, als gewone tekst. Vensters zonder vaste tips hebben geen knop.
- Blijven bij het veld: foutmeldingen en meldingen als iets niet geladen kon worden.

### Gewijzigd (venster Project)
- Het kopje "Periode (optioneel)" is weg; de datums hebben nu gewone labels: Startdatum (optioneel) en Einddatum (optioneel). De melding zegt "De einddatum ligt vóór de startdatum."

## [0.27.0] – 2026-12-11

### Nieuw (CK-191: mijlpalen bij projecten)
- Beheer → Projecten: het venster van een project heeft een blok Mijlpalen. Per mijlpaal een datum (verplicht), een soort (Tussenresultaat of Eindresultaat) en een korte beschrijving van wat er af moet zijn (één regel, maximaal 120 tekens, zonder namen). Toevoegen via de plusregel en weghalen; geen ↑/↓, want de mijlpalen staan op datum. Opslaan bewaart het project en al zijn mijlpalen in één keer.
- Een project heeft maximaal één Eindresultaat; een tweede geeft een melding bij het veld.
- De tabel Projecten heeft een kolom Eerstvolgende mijlpaal (datum en soort). Een project verwijderen haalt zijn mijlpalen mee weg, na één bevestiging met het aantal.
- Mijlpalen zijn alleen zichtbaar in Beheer. Organogram, Vermogensoverzicht, Samenwerkingen en Commissies veranderen niet.
- Firestore-regels: nieuwe collectie `mijlpalen` (projectId, soort, datum, beschrijving). Eerst de regels publiceren, dan de app. 260 regeltests.

## [0.26.0] – 2026-12-11

### Nieuw (CK-190: thema's bij samenwerkingen)
- Beheer → Samenwerkingen: het venster van een samenwerking heeft een blok Thema's. Per thema een naam en een eerste aanspreekpunt (een rol uit de lijst Rollen, mag leeg blijven). Toevoegen via de plusregel, ordenen met ↑/↓ en weghalen. Opslaan bewaart de samenwerking en al haar thema's in één keer. Een naam mag binnen een samenwerking maar één keer voorkomen.
- De tabel Samenwerkingen heeft een kolom Thema's met het aantal. Een samenwerking verwijderen haalt haar thema's mee weg, na één bevestiging met het aantal.
- Beheer → Club, Keuzelijsten: een rol die eerste aanspreekpunt is van een thema, is in gebruik en kan niet weg.
- Thema's zijn alleen zichtbaar in Beheer. Organogram, Vermogensoverzicht, Projecten en Commissies veranderen niet.
- Firestore-regels: nieuwe collectie `themas` (samenwerkingId, naam, rolId, volgorde). Eerst de regels publiceren, dan de app. 252 regeltests.

## [0.25.0] – 2026-12-10

### Nieuw (CK-187: organogram)
- Overzicht → Organogram (alleen lezen): Leden (ALV), Bestuur en per bestuursfunctie een kolom met de domeinen en commissies. Domeinen en commissies zonder bestuursfunctie staan in een grijze kolom.
- Bovenaan kerncijfers: Bestuursfuncties, Commissies, Rollen in commissies, Projecten en Samenwerkingen. Elk kerncijfer is een link naar Beheer.
- Tabbladen Domeinen en Commissies. Klik op een commissie om haar rollen te zien.
- De overkoepelende domeinen (Projecten, Samenwerkingen) staan in een eigen strook "Overkoepelend", met wie verantwoordelijk is.

### Gewijzigd (CK-188: koppen en tabellen)
- De sectiekop is een petrol balk met een oranje lijn van 3px, binnen een lichtgroen blok. Op beheerpagina's is die kop de paginatitel.
- Tabellen zijn wit op het lichtgroene vlak, zonder buitenrand. Kolomkop, rijen, plusregel, knoppen en invoervelden zijn allemaal 46px hoog.
- Het Vermogensoverzicht heeft dezelfde opbouw als het organogram: witte vlakken met de naam in petrol en regels met dunne lijnen.
- Geen wijziging in de data of de Firestore-regels.

## [0.24.0] – 2026-12-05

### Gewijzigd (CK-186: keuzelijsten onder Club)
- Beheer → Club heeft twee tabbladen: Clubgegevens (zoals het was) en Keuzelijsten. Onder Keuzelijsten staat de lijst Rollen, met het vinkje bestuursfunctie, ↑/↓, bewerken en verwijderen zoals voorheen. Later komen hier meer lijsten bij, zoals de soorten activiteiten.
- Beheer → Rollen staat niet meer in het menu. De hint bij een commissie zonder rollen wijst nu naar Club, tabblad Keuzelijsten.
- Geen wijziging in de data of de Firestore-regels.

## [0.23.0] – 2026-12-05

### Gewijzigd (CK-185: vermogens in het formulier van het domein)
- Beheer → Vermogens is weg. Je beheert de vermogens nu in het formulier van een domein (Beheer → Domeinen, potlood of Domein toevoegen), in het blok Vermogens: toevoegen, hernoemen, ordenen met ↑/↓ en weghalen. Opslaan bewaart het domein en al zijn vermogens in één keer, Annuleren draait alles terug. Het blok staat alleen bij een pijler of ondersteunend domein.
- Verplaatsen: kies bij een vermogen een ander domein. Het vermogen houdt zijn id, dus zijn activiteiten blijven gekoppeld.
- Een domein met vermogens verwijderen haalt die vermogens mee weg, na één bevestiging met het aantal. Heeft een van die vermogens nog activiteiten, dan kan het domein niet weg.
- De kolom Bevat telt de vermogens zelf; het Vermogensoverzicht (de plaat) blijft zoals het was.
- Firestore-regels: de teller `aantalVermogens` en `laatsteVermogenId` op domeinen vervalt, zodat meerdere vermogens in één batch kunnen. Oude tellervelden worden nog geaccepteerd en verdwijnen bij de eerste keer opslaan van het domein. Eerst de regels publiceren, dan de app. 243 regeltests.

## [0.22.0] – 2026-12-05

### Gewijzigd (CK-184: maildomein en duidelijker woorden)
- Commissies: "Primair e-mailadres" heet nu "Algemeen e-mailadres", en "Verdiepend e-mailadres" bij een rol heet "Eigen e-mailadres". Onder het blok Rollen staat dat je het eigen adres leeg laat als mail naar het algemene adres mag.
- Beheer → Club: nieuw veld Maildomein, zoals hcalphen.nl. Is het ingevuld, dan accepteert de app bij commissies en rollen alleen nieuwe of gewijzigde adressen die daarop eindigen. Al opgeslagen adressen blijven staan. Alleen de app controleert dit, de Firestore-regels niet.
- Firestore-regels: het clubprofiel mag een veld maildomein hebben. Eerst de regels publiceren, dan de app. 242 regeltests.

## [0.21.0] – 2026-12-04

### Gewijzigd (CK-183: één lijst Rollen)
- Beheer → Rollen vervangt Bestuursfuncties en Commissierollen. Met het vinkje "Is ook een bestuursfunctie" staat een rol in de keuzelijsten bij domeinen, commissies, projecten en samenwerkingen.
- Een rol kan niet weg zolang hij gebruikt wordt; het vinkje kan niet uit zolang de rol ergens als bestuursfunctie gekozen is.
- Vensters op de telefoon: de velden staan bovenaan in plaats van uitgerekt over het scherm.
- Uitrol: eerst de Firestore-regels, dan `npm run rollen:omzetten`, dan de app. 238 regeltests.

## [0.20.1] – 2026-12-04

### Gewijzigd (CK-182)
- Commissies: het primaire e-mailadres staat in een eigen kolom in plaats van onder de naam. Is de lijst smaller dan 921px, dan staan de gegevens per commissie onder elkaar.

## [0.20.0] – 2026-12-04

### Toegevoegd (CK-182: rollen en e-mailadressen bij commissies)
- Beheer → Commissierollen: een lijst met rollen die de club zelf beheert. Hernoemen werkt door bij elke commissie; een rol in gebruik kan niet weg.
- Commissies: een primair e-mailadres (optioneel), ook zichtbaar in de lijst, en een kolom met het aantal rollen.
- Blok Rollen in het venster van een commissie: rollen kiezen uit de lijst, elk met een eigen volgorde en eventueel een verdiepend e-mailadres. Opslaan bewaart alles in één keer.
- Een commissie verwijderen haalt haar rollen mee weg. Projecten en Samenwerkingen zijn niet veranderd.
- Nieuwe Firestore-regels: eerst de regels publiceren, dan de app. 229 regeltests.

## [0.19.5] – 2026-11-29

### Gewijzigd (CK-181: gelijkgetrokken met huisstijl v0.12)
- Lettertype: D-DIN staat vooraan in de lijst, daarna Barlow Semi Condensed en Arial. Wie D-DIN heeft geïnstalleerd, ziet die letter. DIN Alternate staat er bewust niet in: op Mac en iPhone is die letter er alleen in Bold.
- Kerncijfers: het getal is groter (28px) en blijft gewoon, niet vet.
- Foutkleur: donkerrood uit de huisstijl (#A33A2A) in plaats van #C0392B, in het lichte thema.
- Geen schaduwen meer: tooltips krijgen een dunne witte rand, het menupaneel op de telefoon een rand rechts.
- Rechte hoeken overal: invoervelden, vensters, het inlogvak, tooltips en de dagen in de kalender.
- Eigen kleuren opgeruimd: petrol-dark is vervangen door petrol, de ongebruikte rand-invoer is weg. Het invoervlak en de kleuren van de omgevingsbalk zijn nu officieel huisstijl.
- Meldingen: een wit vlak met links een lijn van 4px, petrol bij een bevestiging en donkerrood bij een fout.

## [0.19.4] – 2026-11-29

### Beveiliging (CK-180, punt L2 uit de beveiligingscontrole v0.19.2)
- Inloggen: bij een onbekend e-mailadres en bij een fout wachtwoord staat nu dezelfde melding: "E-mailadres of wachtwoord klopt niet." Zo kan niemand via het inlogscherm nagaan of een e-mailadres een account heeft. Nog te doen in de Firebase-console: Email enumeration protection aan en zelfregistratie uit, in test en productie.

## [0.19.3] – 2026-11-27

### Opgelost (CK-180: fixpakket uit de codereview v0.19.2)
- Datumvelden: een getypt jaartal onder 100 (zoals 01-03-0027) geeft nu de melding voor een ongeldige datum. Eerst werd het ongemerkt 1927.
- Keuzelijsten: een uitgeschakelde optie is ook met het toetsenbord (PageDown en Enter) niet meer te kiezen.
- Een lokale build (niet op Vercel) die naar de echte clubdata wijst, stopt nu, behalve met `npx vite build --mode productie`. Een ontbrekende Firebase-waarde in `.env.test.local` stopt een lokale build ook. Builds op Vercel veranderen niet. 200 regeltests.

## [0.19.2] – 2026-11-26

### Gewijzigd
- Club: de tabel lijnt uit zoals de andere beheertabellen. Elke kolom is zo breed als zijn langste waarde, met 30px ertussen, en de kolomkop Logo staat links boven het logo.

## [0.19.1] – 2026-11-26

### Opgelost
- Beheer → Domeinen verschijnt direct na een klik en laadt daarna de gegevens tegelijk. Eerst gebeurde er bij een trage verbinding na een klik niets, en kon de pagina later een andere pagina overschrijven.
- Bij snel wisselen van pagina horen de titel en de focus altijd bij de laatst gekozen pagina.

## [0.19.0] – 2026-11-26

### Gewijzigd (CK-179: verbeterwensen per pagina en geen omschrijvingen meer)
- Domeinenoverzicht: elk kaartje toont alleen pictogram, naam, soort en eindverantwoordelijke. Alles over vermogens, de omschrijving en de hashtag zijn weg.
- Vermogensoverzicht: geen tellingen meer in de sectiekoppen.
- Club: een overzicht met logo, clubnaam, afkorting en seizoen, en een knop Bewerken die een venster opent. Het logo hoort bij het clubprofiel en wordt bij Opslaan bewaard.
- Commissies, Projecten en Samenwerkingen: "Eigenaar" heet nu "Eerste aanspreekpunt".
- Domeinen (beheer): de kolom heet "Bevat" en linkt ook naar de projecten of samenwerkingen van een overkoepelend domein.
- Bij het openen van een venster wordt geen veld meer gekozen of geselecteerd. Soort en status staan er als gewone tekst, niet meer als rond label.
- Geen omschrijvingen meer bij domeinen, commissies, projecten en samenwerkingen. De regels weigeren een nieuwe of gewijzigde omschrijving; een oude gaat weg bij opslaan of met het opruimscript `npm run omschrijvingen:opruimen`. 198 regeltests.

## [0.18.0] – 2026-11-26

### Gewijzigd (CK-177: rustiger beheerschermen en formulieren)
- Tabellen: de kolomkop staat in een witte balk, kop, rijen en plusregel zijn overal even hoog, en de knopjes zijn even groot en staan recht onder elkaar. Toevoegen gaat met een plusknop in een regel onder de tabel; bij Vermogens per domein.
- Uitvoeringen staan als tabel in het venster, met keuzerondjes voor de volgorde.
- Het venster heeft twee vaste kolommen en de knoppen staan rechtsonder (Annuleren, dan Opslaan).
- Tekst is minimaal 16px (veldlabels en menukopjes 14px, titels 18px) en alleen het actieve menu-item, de huidige kruimel en KOMPAS zijn vet.
- Invoervelden zijn een lichtgrijs vlak zonder rand, met een licht kader bij hover en focus. Lege waarden zijn grijs, hints hebben één opzet en vrije velden hebben "(optioneel)" in het label.
- Filters heten overal "Alle …", tooltips verschijnen alleen bij muisover en na sluiten of opslaan blijft er geen focusrand hangen.
- Bewuste afwijking van WCAG 2.1 AA bij invoervelden en focus (besluit Paul, zie backlog CK-177). De regels zijn niet veranderd. 194 regeltests.

## [0.17.0] – 2026-11-26

### Gewijzigd (CK-176 en CK-175: toevoegen en bewerken in een venster)
- Op alle beheerschermen met een tabel gebeuren toevoegen en bewerken nu in een los venster bovenop de pagina: Domeinen, Vermogens, Activiteiten, Commissies, Projecten, Samenwerkingen en Bestuursfuncties. De tabel verschuift niet meer.
- Sluiten zonder opslaan gaat met Annuleren, ✕ of Esc. Een klik op de grijze achtergrond sluit het venster niet. Na Opslaan sluit het venster en staat de bevestiging boven de tabel. Bij een fout blijft het venster open.
- De velden staan naast elkaar als er ruimte is. Op een telefoon vult het venster het hele scherm.
- Nieuwe module `src/venster.js`. De regels zijn niet veranderd. 194 regeltests.

## [0.16.0] – 2026-11-25

### Gewijzigd (CK-174: uitvoeringen beheren in het formulier van de activiteit)
- De uitvoeringen van een activiteit beheer je nu in het formulier van de activiteit zelf. Het uitklapdeel in de lijst is weg. In het blok "Uitvoeringen" staat elke uitvoering op een eigen regel, met begindatum, einddatum, het label voorbij of bezig, en een prullenbak. Met "+ Uitvoering toevoegen" maak je een nieuwe regel. De knop Nieuwste eerst / Oudste eerst staat boven de regels.
- Opslaan bewaart de activiteit en alle uitvoeringen in één keer. Annuleren draait alles terug. Haal je opgeslagen uitvoeringen weg, dan vraagt de app één keer om bevestiging. Een lege regel en twee uitvoeringen op dezelfde dag geven een foutmelding.
- De regels zijn niet veranderd. 194 regeltests.

## [0.15.0] – 2026-11-25

### Toegevoegd (CK-172: uitvoeringen van een activiteit)
- Een activiteit kan nu meerdere uitvoeringen hebben, zoals de ALV een paar keer per jaar. Een uitvoering heeft een begindatum en eventueel een einddatum. Het vermogen en de commissie blijven bij de activiteit.
- Beheer → Activiteiten toont per activiteit het aantal uitvoeringen en de eerstvolgende datum (of "laatst: …"). Klap je een activiteit uit, dan zie je haar uitvoeringen. Je kunt ze toevoegen, bewerken en verwijderen, en met een knop kies je "Nieuwste eerst" of "Oudste eerst".
- Een nieuwe activiteit krijgt meteen haar eerste uitvoering. De lijst staat op volgorde: eerst bezig of komend, dan voorbij, dan zonder uitvoering.
- Een activiteit verwijder je samen met haar uitvoeringen, na één bevestiging met het aantal. Een naam van een activiteit is uniek in de club.
- Omzetscript `npm run uitvoeringen:omzetten` (`--droog`). In productie draait het alleen droog. Test is omgezet (2 activiteiten).

### Beveiliging
- Regels voor `clubs/{clubId}/uitvoeringen`: alleen een beheerder schrijft, elk lid leest, de velden liggen precies vast, de activiteit moet bestaan en `activiteitId` kan niet veranderen. Een activiteit heeft geen datumvelden meer. 177 regeltests. Gepubliceerd in test en productie op 25 november 2026.

## [0.14.0] – 2026-11-25

### Toegevoegd (CK-170: Beheer → Activiteiten)
- Nieuwe beheerpagina Activiteiten, direct na Vermogens in het zijmenu. Een activiteit heeft een naam, een soort, een begindatum, een optionele einddatum, een vermogen en een optionele commissie. De lijst staat op datum en heeft een filter op soort.
- Een vermogen of commissie met activiteiten kan niet worden verwijderd; de app telt vlak vóór de bevestiging.
- Nieuwe module `src/activiteiten.js` (zonder DOM) voor latere schermen.

### Beveiliging
- Regels voor `clubs/{clubId}/activiteiten`: alleen een beheerder schrijft, elk lid leest, exacte velden, vermogen en commissie moeten bestaan (152 regeltests). Gepubliceerd in test en productie op 25 november 2026.

## [0.13.4] – 2026-11-24

### Gewijzigd (CK-057: fixpakket uit de gerichte analyse van v0.13.3)
- Een overkoepelend domein dat projecten of samenwerkingen op de plaat toont, kun je weer omzetten naar pijler of ondersteunend domein. De koppeling `bevat` gaat dan weg.
- Snel weg en terug navigeren naar Domeinen of Bestuursfuncties geeft geen dubbele klikafhandeling meer.
- De melding bij een onzichtbaar teken in een naam noemt ook samengestelde emoji (zoals een gezin).

### Beveiliging
- Namen worden strenger gecontroleerd op onzichtbare tekens. Alle stuur- en opmaaktekens en regel- en alineascheidingen worden geweigerd (`\p{Cc}`, `\p{Cf}`, `\p{Zl}`, `\p{Zp}`), in de regels, de app en `p0d:controle` gelijk. Accenten, leestekens en gewone emoji blijven mogelijk.
- 133 regeltests, met een positieve controle bij de test voor een beheerder van een andere club.

## [0.13.2] – 2026-11-24

### Gewijzigd (CK-056: fixpakket uit de analyse van v0.13.0)
- Een lid (zonder Beheer) leest bij een lege lijst niet meer dat hij iets "via Beheer" moet toevoegen, maar dat een beheerder dat doet.
- Mijn account: de drie opslaanknoppen zijn primair (besluit 40). Verwijderen vraagt overal om bevestiging met dezelfde vaste zin, ook bij Vermogens, Projecten, Samenwerkingen, Commissies en het logo.
- De melding na automatisch uitloggen wordt door een schermlezer voorgelezen. De kalenderknop van de datumkiezer hoort niet meer bij de foutmelding van het veld.
- Na "Opnieuw laden" op het Domeinenoverzicht blijft de focus ook voor een lid op de pagina. Geen consolefout meer als je tijdens het laden van Domeinen of Bestuursfuncties wegklikt.
- Een naam met een onzichtbaar teken (bijvoorbeeld uit een gekopieerde tekst) geeft een duidelijke melding.

### Beveiliging
- Firestore-regels: het pictogram van een domein komt uit de vaste lijst; de namen van het profiel, de bestuursfuncties en de domeinen mogen geen stuur-, nul-breedte- of bidi-tekens bevatten; `bevat` staat alleen op een overkoepelend domein. Er is een test dat een beheerder van een andere club in geen enkele collectie kan schrijven (131 regeltests). `npm run p0d:controle` controleert de nieuwe regels mee.
- `vercel.json`: `Strict-Transport-Security` en `Permissions-Policy` erbij.
- Oude regelbestanden staan in `scripts/archief/`, met een waarschuwing. `migreer-club.mjs` toont alle data via `veilig()`.

## [0.13.1] – 2026-11-24

Alleen het versienummer is opgehoogd; de fixes van CK-056 staan in 0.13.2.

## [0.13.0] – 2026-11-24

### Beveiliging (P0d: Beheer alleen voor beheerders)
- Firestore-regels: alleen een lid met `rol: 'beheerder'` mag de clubgegevens wijzigen (profiel, bestuursfuncties, domeinen en `bevat`, vermogens, commissies, projecten en samenwerkingen). Veldcontrole met `hasOnly`, typen en lengtes op profiel, bestuursfuncties en domeinen. Een logo alleen als PNG, JPG of WebP, met een lengtegrens; de omschrijving van een domein maximaal 500 tekens.
- App: Beheer staat alleen in het zijmenu en is alleen te openen voor een beheerder. Een lid ziet de overzichten, met kerncijfers zonder link.
- De omgevingsguard staat in `src/omgeving.js` en is getest. Er zijn 30 nieuwe regeltests (130 van 130). Nieuw controlescript: `npm run p0d:controle`.
- De regels zijn op 24-11-2026 gepubliceerd in test en productie.

### Toegevoegd
- Automatisch uitloggen na 8 uur zonder klikken of typen (CK-052). Het tijdstip wordt gedeeld tussen tabbladen; ook een pagina die na 8 uur opnieuw wordt geopend, logt uit. Het inlogscherm zegt waarom.

### Gewijzigd (CK-048: laadfouten en toegankelijke formulieren)
- Mislukt het laden op het Domeinenoverzicht, in Beheer → Domeinen of in Bestuursfuncties, dan staat er een melding met "Opnieuw laden", net als bij Vermogens. Eén gedeelde helper (`laadfoutHTML`, `bindHerlaad`) voor alle pagina's.
- Inlogscherm: fouten staan bij het veld zelf, met `aria-invalid` en `aria-describedby`, en de focus gaat naar het veld. De knop blijft focusbaar tijdens het inloggen (`aria-disabled`).
- Datumkiezer: de focus komt nooit op een uitgeschakelde dag, zodat Escape blijft werken. "Vandaag" is uitgeschakeld als vandaag buiten de grenzen valt.
- De eigen keuzelijst en de datumkiezer krijgen een rode rand bij een fout.

### Gewijzigd (CK-050: beheertabellen gelijk)
- Dezelfde teksten in alle beheertabellen: bij verwijderen ("Domein X verwijderen? Dit kan niet ongedaan worden gemaakt."), bij validatie ("Vul een naam in.", "Een naam heeft minimaal 2 tekens."), bij een dubbele naam en bij een lege lijst. Alle validatieteksten eindigen op een punt.
- Enter in een tekstveld slaat op, nu ook bij Domeinen en Bestuursfuncties. De pijlknoppen heten overal "Omhoog: X" en "Omlaag: X".
- De omschrijving van een domein is een tekstvak, net als bij projecten, met een maximum van 500 tekens.
- Elke beheerpagina heeft een h1 en elke sectie is een regio voor de schermlezer. In een smalle tabel blijven de kolomkoppen voor de schermlezer bestaan; de bewerkrij van Domeinen en Bestuursfuncties heeft `role="cell"`.
- Opgeruimd: `src/counter.js`, `src/assets/`, `public/icons.svg`, een ongebruikte import en ongebruikte CSS. Oudere scripts tonen namen via `veilig()`; `scripts/firestore.rules.migratie` heeft een duidelijke waarschuwing.

### Gewijzigd (CK-052)
- Bij een lage viewport (onder 500 px hoog, zoals 400 % zoom) staat niets meer vast en scrolt de hele pagina.
- "+ Toevoegen" heeft dezelfde letterstijl als de andere knoppen.
- De kleuren van de omgevingsbalk staan als tokens in `:root`.

### Beveiliging
- Een logo moet een PNG, JPG of WebP zijn; een SVG wordt niet meer geaccepteerd of getoond. De bijbehorende Firestore-regel volgt met P0d.

## [0.12.2] – 2026-11-23

### Gewijzigd (CK-047)
- Invoervelden hebben een duidelijkere rand (eigen token `--rand-invoer`, 3,4:1 op wit en 3,7:1 in het donkere thema). Kaart- en tabelranden blijven licht (`--border`).
- Opslaan is in elk formulier de primaire knop (petrol vlak, besluit 40). Annuleren blijft secundair.
- Het logo verwijderen vraagt eerst om bevestiging: "Clublogo verwijderen? Dit kan niet ongedaan worden gemaakt." (besluit 41).
- Beheer → Domeinen: de hint zegt nu "De volgorde wijzig je bij Alle soorten." De naam van een domein is maximaal 200 tekens, net als in de regels.
- Inlogscherm: een onbekende fout toont een gewone tekst in plaats van een technische code.
- De toelichting in een petrol sectiekop heeft geen doorzichtigheid meer (4,9:1). Rijnummers zijn niet meer vet (besluit 21). Eindverantwoordelijke en Eigenaar zijn even groot (14 px).
- Het stipje bij de soort van een domein krijgt zijn kleur via een klasse in plaats van een `style`-attribuut (nodig voor de CSP).

### Beveiliging en privacy
- Het lettertype Barlow Semi Condensed staat lokaal in `public/fonts/` (latin, 400, 400 cursief, 500, 600, 700; OFL 1.1 van fontsource). Er gaat geen verzoek meer naar Google Fonts.
- Nieuw `vercel.json` met beveiligingsheaders: Content-Security-Policy (alleen eigen bestanden plus Firebase: Firestore, Identity Toolkit, Secure Token, firebaseio en de auth-domeinen van test en productie; `img-src 'self' data:` voor het logo), `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` en `Referrer-Policy: strict-origin-when-cross-origin`.

## [0.12.1] – 2026-11-23

### Gewijzigd
- Productie: de petrol omgevingsbalk zonder tekst onderaan is weg. Test, ontwikkel en productie lokaal houden hun balk.

## [0.12.0] – 2026-11-23

### Toegevoegd
- Beheer → Commissies (CK-041): commissies aanmaken, bewerken, ↑/↓ en verwijderen, met naam, omschrijving en eigenaar (een bestuursfunctie). De pagina staat in het zijmenu direct na Bestuursfuncties. Commissies staan alleen in Beheer, niet op de overzichten. Nieuwe collectie `commissies` met Firestore-regels en regeltests (100 van 100 groen).

### Gewijzigd
- Beheer → Bestuursfuncties: de kolom "Eindverantwoordelijk voor" en de verwijderblokkade tellen ook commissies.

## [0.11.3] – 2026-11-23

### Gewijzigd
- Vermogensoverzicht: de periode van een project staat achter de projectnaam in plaats van eronder.

## [0.11.2] – 2026-11-23

### Gewijzigd
- Vermogensoverzicht: het woord "Eindverantwoordelijke:" staat niet meer zichtbaar bij een domein; alleen de bestuursfunctie (voor schermlezers blijft het label).

## [0.11.1] – 2026-11-23

### Gewijzigd
- Omgevingsbalk staat nu onderaan, direct boven de footer (ook op inlog- en laadschermen). De titelbalk is 80px hoog (vroeger balk 52 + omgevingsbalk 28); titel en kompas staan er verticaal gecentreerd in. Het clublogo hangt nog steeds 11px over het kruimelpad; het mobiele paneel begint bovenaan.
- Clublogo 15% groter: 90px (telefoon 41px), 16px van boven en van rechts.
- Tekstschaal een stap groter (Barlow Semi Condensed is smal): lopende tekst 16px (was 14), bloknaam 16 (15), toelichting 14 (13), label 13 (12); regelhoogte lopende tekst 24px. Titelbalk afgerond op 32px (telefoon 26px). Zijmenu 192px breed (was 172), zodat "Vermogensoverzicht" past.

## [0.11.0] – 2026-11-23

### Toegevoegd
- Eigen keuzelijst en datumkiezer in de stijl van de app, in plaats van de lijst en kalender van de browser (`src/keuzelijst.js`). Het echte veld blijft verborgen de bron van de waarde. Keuzelijst: pijltjes, Home/End, typen om te zoeken, Enter/Spatie, Esc. Datumkiezer: typen als dd-mm-jjjj of kiezen in een kalender (maandag eerst, pijltjes, PageUp/PageDown, Vandaag, Leegmaken), met de bestaande foutmeldingen.

### Gewijzigd
- Titelbalk: titel en kompas nog eens 20% groter (titel 31,7px, kompas 35px).
- Home: de zin luidt nu "Bij het clubKOMPAS van <clubnaam>."
- Beheer → Projecten: de periode staat achter de projectnaam; de kolom Periode is weg.
- Beheer → Domeinen: kolomkop "Icon" boven de pictogrammen.
- Alle beheertabellen: de rijnummers zijn altijd zichtbaar (plaats in de hele lijst). Met een filter verdwijnen de pijlknoppen; alleen bij Vermogens blijven ze, want daar schuif je binnen één domein.
- Zijmenu Beheer in de volgorde Club, Bestuursfuncties, Domeinen, Vermogens, Projecten, Samenwerkingen.

## [0.10.1] – 2026-11-23

### Gewijzigd
- Titelbalk: de titel (clubKOMPAS · clubnaam) en het kompas zijn 20% groter (titel 26,4px, kompas 29px; op de telefoon 21,6px en 26px).
- Domeinenoverzicht: de knop "Beheer →" onder de domeinen is weg; beheer gaat via het zijmenu of de kerncijfers.
- Beheer → Vermogens: per domein geen soortlabel en geen aantal meer in de kop; elke tabel heeft zichtbare kolomkoppen (#, Vermogen).

## [0.10.0] – 2026-11-23

### Toegevoegd
- Projecten en samenwerkingen beheren (CK-046): nieuwe pagina's **Beheer → Projecten** en **Beheer → Samenwerkingen** (naam, omschrijving, eigenaar uit de bestuursfuncties; een project ook status en begin- en einddatum). Toevoegen, bewerken, ↑/↓, verwijderen, statusfilter bij projecten, lege staat en laadfout met **Opnieuw laden**.
- Vermogensoverzicht: in het overkoepelende domein met `bevat` staan kaartjes voor projecten en samenwerkingen in plaats van de omschrijving. Een project in voorbereiding is gestippeld (zonder zichtbare tekst; voor schermlezers staat "in voorbereiding" erbij), een afgerond project staat er niet op.
- Firestore-regels voor `projecten` en `samenwerkingen`, en het veld `bevat` op structuurelementen. Datums zijn `JJJJ-MM-DD` of leeg, met einddatum niet vóór begindatum.
- Vermogensoverzicht: kerncijfers bovenaan (Pijlers, Ondersteunende domeinen, Vermogens, Projecten, Samenwerkingen), in dezelfde vorm als op het Domeinenoverzicht. Projecten telt alleen wat op de plaat staat (lopend en in voorbereiding). Alle kerncijfers (ook op het Domeinenoverzicht) zijn doorklikbaar naar de beheerpagina; Pijlers, Ondersteunende en Overkoepelende domeinen openen Beheer → Domeinen met het juiste filter.
- Script `npm run projecten:import` (HCA, `--droog`, idempotent, één batch) dat de projecten en samenwerkingen aanmaakt en `bevat` zet.

### Gewijzigd
- Beheer → Bestuursfuncties: de kolom toont ook projecten en samenwerkingen waarvan de functie eigenaar is. Verwijderen is geblokkeerd zolang de functie ergens eindverantwoordelijke of eigenaar van is.
- Alle beheertabellen (Domeinen, Vermogens, Bestuursfuncties, Projecten, Samenwerkingen): de rijen staan als witte kaart met een rand op het grijze vlak, zoals in het prototype van CK-046. Alle lijnen zijn 1 px.
- Beheertabellen Domeinen, Bestuursfuncties, Projecten en Samenwerkingen: kolommen staan van links achter elkaar, zo breed als hun langste waarde, met 30 px ertussen; de knoppen blijven rechts. Geen vette waarden meer, nooit twee waarden onder elkaar (Domeinen krijgt een kolom Vermogens); omschrijvingen staan nooit in een tabel. Labels van soorten zijn rond, zoals de status van projecten. Het woord "Toon" voor de filters is weg (blijft als verborgen label voor schermlezers). De knoppen ↑/↓ zijn pictogrammen in dezelfde lijnstijl als bewerken en verwijderen.

## [0.9.0] – 2026-11-23

### Gewijzigd
- Home is een welkomspagina: "Welkom, naam" met "Welkom bij clubKOMPAS van clubnaam" (CK-045).
- Het vroegere Home heet nu **Domeinenoverzicht** en is een eigen pagina. Zijmenu Overzicht: Home, Domeinenoverzicht, Vermogensoverzicht; onder Beheer heet het item weer **Vermogens**.
- De accountregel in het zijmenu toont alleen de naam, zonder rol.
- Vermogensoverzicht: ondersteunende domeinen hebben dezelfde petrol bovenrand als de pijlers; de overkoepelende domeinen gebruiken de volle breedte.
- Paginatitels zijn niet meer deels vet.
- De titelbalk en de footer blijven in beeld; alleen de inhoud scrolt.
- Het kruimelpad blijft ook staan bij scrollen. Zijmenu op een raster van 44px (kopjes en items even hoog als het kruimelpad); naam en "Menu inklappen" 14px.
- Het clublogo staat hoger en steekt boven de titelbalk uit.
- De omgevingsbalk staat in elke omgeving: productie petrol zonder tekst, test grijs en ontwikkel oranje (beide met zwarte letters); lokaal tegen productie petrol met waarschuwing.

## [0.8.0] – 2026-11-23

### Toegevoegd
- De plaat (CK-021): nieuwe alleen-lezen pagina **Vermogens** (zijmenu, groep Overzicht, onder Home, pictogram tegels, kruimelpad Home › Vermogens). Pijlers als kolommen, daaronder de ondersteunende domeinen en de overkoepelende domeinen met omschrijving; per domein de eindverantwoordelijke en de vermogens in de vaste volgorde. Lege toestanden, laadfout met **Opnieuw laden**, en een voetnoot voor vermogens die niet bij een pijler of ondersteunend domein horen.

### Gewijzigd
- Home: het kerncijfer **Vermogens** is een link naar de plaat.
- Het beheeritem heet nu **Vermogens beheren** (zijmenu, kruimelpad, titel).

## [0.7.0] – 2026-11-23

### Toegevoegd
- Vermogens beheren (CK-020): nieuwe pagina **Beheer → Vermogens** (zijmenu tussen Domeinen en Bestuursfuncties, puzzelpictogram, kruimelpad Home › Beheer › Vermogens). Vermogens staan gegroepeerd per pijler en ondersteunend domein, in de domeinvolgorde; met **Toon** kies je één domein. Toevoegen, hernoemen, naar een ander domein verplaatsen, ↑/↓ binnen het domein en verwijderen (met bevestiging), met de CK-023-meldingen. Lege staat met uitleg, groep "Zonder geldig domein" voor vermogens bij een verdwenen of overkoepelend domein, en een nette melding als laden mislukt.
- Een vermogensnaam is uniek in de club (hoofdletters en spaties maken geen verschil) en heeft 2–100 tekens: letters (ook met accent), cijfers, spaties en `& ' - . , ( ) +`. De veldfout noemt het teken dat niet kan.
- Home: vierde kerncijfer **Vermogens** en per pijler- of ondersteunende kaart "n vermogens" of "Nog geen vermogens". Laden de vermogens niet, dan werkt Home gewoon, met "–" en een korte melding.
- Firestore-regels voor `vermogens` en `vermogensnamen`, en een teller `aantalVermogens` op domeinen. De regels dwingen af: unieke naam, vermogen alleen bij een pijler of ondersteunend domein, teller alleen ±1 samen met het vermogen, en een domein met vermogens kan niet weg en niet naar overkoepelend. Werkt ook met de huidige app (domeinen zonder teller = 0).
- Scripts `npm run vermogens:import` (58 HCA-vermogens, `--droog`, idempotent, één transactie per vermogen) en `npm run vermogens:controle` (controleert tellers en naamdocumenten, herstelt naamdocumenten, meldt de rest met de juiste waarde voor de console).
- Regeltests met de Firestore-emulator: `npm run test:regels` (geen login, project `demo-clubkompas`).

### Gewijzigd
- Beheer → Domeinen en Bestuursfuncties: de balk met **+ Domein toevoegen** / **+ Bestuursfunctie toevoegen** staat bovenaan, het formulier en de meldingen eronder, boven de lijst. Domeinen filter je met de keuzelijst **Toon** op soort (in plaats van vier knoppen); bij een andere soort dan "Alle soorten" legt een regel uit waarom ↑/↓ weg zijn.
- Bewerken en Verwijderen zijn op alle beheerlijsten pictogramknoppen (potlood, prullenbak) met tooltip en een naam voor de schermlezer ("Bewerken: Leden"); op de telefoon zijn alle rijknoppen 44×44px. Tijdens verwijderen blijft het pictogram staan.
- Domeinen: onder de naam staat "n vermogens" of "Nog geen vermogens", met een link naar de vermogens van dat domein. Een domein met vermogens verwijderen of overkoepelend maken geeft meteen een melding met de knop **Naar de vermogens van …**, ook als de database het weigert omdat iemand tegelijk iets toevoegde. Bij verwijderen gaat de focus naar die knop.
- Knoppen in lijsten en formulieren krijgen bij toetsenbordfocus naast de oranje rand een donkere binnenlijn (beter zichtbaar in het lichte thema). ↑/↓ heten voor de schermlezer "Omhoog: X" / "Omlaag: X", net als "Bewerken: X".
- Home: de vier kerncijfers staan tot 900px breed in een raster van 2×2. Velden in alle beheerformulieren zijn maximaal 480px breed. In donkere modus is het pijltje van keuzelijsten lichter.

### Beveiliging
- Regels: de volgorde van een vermogen is hoogstens 100000, en `laatsteVermogenId` op een domein is altijd een korte tekst. Scripts tonen stuurtekens uit clubdata als zichtbare code in de terminal, zodat een naam de uitvoer niet kan verstoren.

## [0.6.0] – 2026-11-23

### Gewijzigd
- Eén navigatie op elke ingelogde pagina (CK-044): Home, Domeinen, Bestuursfuncties, Club en Mijn account delen één app-shell met dezelfde petrol balk, hetzelfde zijmenu, kruimelpad en footer. Draait "Home zonder zijmenu" (CK-037) terug.
  - Zijmenu met de groepen **Overzicht** (Home) en **Beheer** (Domeinen, Bestuursfuncties, Club), onderaan "naam · rol" (naar Mijn account) en **Uitloggen** (zonder bevestiging), daaronder de knop Menu inklappen/uitklappen. Inklapbaar tot 44px; de stand blijft bewaard (`zijmenu-ingeklapt`), standaard uitgeklapt. Het zijmenu blijft in beeld bij scrollen. Actief item wit met oranje linkerrand, vet en `aria-current="page"`; ingeklapt verschijnt de naam als tooltip bij aanwijzen én bij toetsenbordfocus.
  - De witte titelbalk, het huisje en "Beheer" in de balk vervallen. De petrol balk (oranje onderrand, 52px) toont het kompas en "club**KOMPAS** · clubnaam" in wit op 22px (herziet de 30px-uitzondering uit CK-031); een lange clubnaam wordt afgekapt met "…". Het clublogo (78px, `alt=""`) staat half over de balk en half over het kruimelpad, met vrije ruimte rechts; op mobiel 36px binnen de balk.
  - Mobiel (≤700px): menuknop ☰ opent het zijmenu als uitschuifpaneel onder de omgevingsbalk, met gedimde achtergrond. Sluiten met ✕, Esc, een tik op de achtergrond of een keuze; focus gaat naar ✕ en terug naar ☰; de rest van de pagina is intussen onbereikbaar (`inert`) en scrollt niet.
  - Overslaglink "Direct naar inhoud" als eerste element.
  - Footer: links "clubKOMPAS · een product van SVN10", rechts omgeving · versie (tooltip met bouwdatum). Naam · rol en de uitlogknop zijn uit de footer verhuisd naar het zijmenu.
  - Opgeruimd: oude klassen en functies voor de bovenbalknavigatie, de footer-account en de uitlogknop.
  - Na een paginawissel via het menu, het kruimelpad of "Beheer →" krijgt het tabblad de paginanaam ("Domeinen · clubKOMPAS", met het omgevingsvoorvoegsel op Test/Ontwikkel) en gaat de focus naar de nieuwe inhoud.
  - Ingeklapt menu: de tooltip is met Esc weg te halen en met de muis te bereiken. Bij weinig schermhoogte scrolt het ingeklapte menu, zodat Uitloggen bereikbaar blijft. De lijsten in het menu blijven lijsten voor VoiceOver (`role="list"`).
  - Donker thema: balk, footer en sectiekoppen krijgen een donkere petrol (`--petrol-vlak`, wit erop 8,1:1). Het lichte thema is ongewijzigd.
  - Zonder ingestelde naam toont de accountregel alleen het deel van het e-mailadres vóór de @.
  - Huisstijl: het ☰-icoon heeft dezelfde lijndikte als de menupictogrammen; schaduwen en dimlaag lopen via tokens.
  - De lijsten op Domeinen en Bestuursfuncties passen naast het zijmenu: de kolommen geven mee met de breedte, de knoppen blijven in beeld, en is de lijst te smal dan staan de gegevens onder elkaar (container query). Voorheen vielen de knoppen bij een venster smaller dan ~1080px rechts buiten beeld.

### Beveiliging
- `esc()` escapet ook enkele aanhalingstekens. Navigatie zoekt alleen in een vaste tabel (`Map`), ids in het menu worden ge-escaped. Uitloggen buiten het menu om (bijv. in een ander tabblad) ruimt een open menupaneel op. Een mislukte uitlog wordt gelogd (alleen de foutcode).

## [0.5.0] – 2026-11-22

### Toegevoegd
- Meldingen bij opslaan (CK-023 + CK-025): elke schrijfactie in Beheer (domeinen, bestuursfuncties, clubprofiel, clublogo) en Mijn account (naam, e-mailadres, wachtwoord) toont een statusregel onder de knoppen: "✓ …" bij succes (`role="status"`, ook na opnieuw tekenen) en een foutmelding in klare taal bij een fout (`role="alert"`), met knop "Opnieuw inloggen" bij een verlopen sessie of als opnieuw inloggen nodig is. Invoer blijft staan; serverfouten die bij een veld horen (dubbele functienaam, e-mailadres in gebruik, zwak of onjuist wachtwoord) staan onder dat veld. Geen ruwe foutcodes meer in beeld (wel in de console).
- Tijdens opslaan staat de knop op "Bezig..." (`aria-disabled`, focus blijft) en doet een tweede klik niets; bij lijstacties zijn alle actieknoppen van de lijst tijdelijk inactief. Offline wordt niet geschreven; na 15 seconden zonder antwoord volgt een melding (geen automatische nieuwe poging).
- Token `--fout` (licht `#c0392b`, donker `#FF8A7A`) voor alle foutkleuren, ook in donkere modus.

### Opgelost
- Domein toevoegen, bewerken en verwijderen, bestuursfunctie verwijderen en logo verwijderen faalden stil bij een fout.
- ↑/↓ schrijft de nieuwe volgorde in één `writeBatch` (alles of niets), zodat een mislukte verplaatsing de nummering niet meer half kan beschadigen.
- Het vooraf lezen bij toevoegen (volgorde, dubbele-naamcheck) valt binnen de foutafhandeling.
- Hetzelfde logobestand opnieuw kiezen werkt na een fout; de logoknop is een echte, focusbare knop.
- Herstelronde CK-023 (bevindingen tester, huisstijl, beveiliging, compliance, toegankelijkheid):
  - Een late profiel- of logo-opslag (bijv. na een time-out en opnieuw inloggen bij een andere club) werkt het profiel in het geheugen alleen bij als dezelfde gebruiker nog in dezelfde club zit.
  - Profiel en logo schrijven alleen hun eigen velden (`merge`; logo verwijderen met `deleteField()`), zodat ze elkaar niet meer overschrijven. Geen regelwijziging nodig.
  - Logo: bestanden die geen afbeelding zijn of groter dan 10 MB worden geweigerd vóór het inlezen.
  - Console: bij opslagfouten alleen code en naam; het volledige foutobject alleen in de ontwikkelomgeving.
  - Focus valt terug op het eerste veld van het open toevoegformulier als "+ Toevoegen" verborgen is; ↑/↓ meldt de nieuwe plaats aan schermlezers via een verborgen statusregel.
  - Veldfouten bij de clientvalidatie zetten en wissen samen tekst, rode rand, `aria-invalid` en focus (eerste fout).
  - Focusring op knoppen (oranje), ook zichtbaar op een bezige knop; bezige Verwijderen-knop kleurt bij hover niet meer rood; lege meldingen nemen geen ruimte meer in.
  - "Neem contact op met SVN10" toont het supportadres als link; eigen time-outtekst bij e-mail en wachtwoord wijzigen.

### Gewijzigd
- Eigen adressen per omgeving (P0f): live op `clubkompas.svn10.nl`, online test op `tst.clubkompas.svn10.nl` (branch `test`, Vercel Preview, project `svn10-clubkompas-test`), lokaal "Ontwikkelomgeving". De omgeving wordt op één plek bepaald (`src/firebase.js`: lokaal de Vite-modus, online `VITE_OMGEVING` plus het project; Vercel Production altijd productie); nieuwe stop `test-met-productie` en `gemengde-config` voor online testbuilds (nooit op Vercel Production); melding "Inloggen is op dit adres nog niet toegestaan" bij een niet-toegestaan domein; README "Omgevingen" met werkwijze `test` → `main` en de inrichtingsstappen.
- Beveiliging omgevingen (P0f, herstel): elke online build buiten Vercel Production die naar het productieproject wijst, stopt met `test-met-productie`, ongeacht `VITE_OMGEVING`; `gemengde-config` controleert ook of `VITE_FIREBASE_APP_ID` bij `VITE_FIREBASE_MESSAGING_SENDER_ID` past (op live alleen een waarschuwing); een Vercel-build zonder `VERCEL_ENV` faalt, zodat de vorige deploy blijft staan.
- README: inrichtingsstappen aangescherpt (Authorized domains en API-keybeperking, `VITE_OMGEVING=Productie` alleen Production, Deployment Protection controleren en tester toevoegen, opheffen van `dev.` met eerst de DNS-regel weg, uitwijkroute bij uitval van Vercel).
- Technische documentatie: sectie "P0f" in `.claude/docs/P0e-technisch.md`.

## [0.4.1] – 2026-11-22

### Toegevoegd
- Aparte testomgeving (P0e): `npm run dev` draait tegen Firebase-project `svn10-clubkompas-test`; omgevingsbalk bij Test en Productie (lokaal); scripts kiezen hun omgeving met `--omgeving=test|productie` (standaard test, productie alleen na het intypen van de projectnaam); `scripts/seed-testclub.mjs`; regels publiceren met `npm run regels:test` en `npm run regels:productie`.
- Beveiliging omgevingen: de lokale app stopt bij een gemengde configuratie (ontbrekende of niet-passende Firebase-waarden) en bij productie zonder `npm run dev:productie`; scripts weigeren een ingevuld `.env.test.local.voorbeeld`; wachtwoordinvoer negeert pijl- en functietoetsen.
- Token `--on-orange` voor tekst op oranje vlakken.

### Gewijzigd
- Alle scripts gebruiken `scripts/lib/omgeving.mjs`; `scripts/import-hca.mjs` en `scripts/opschonen-dubbelen.mjs` kennen geen `--droog` en stoppen erop; `scripts/migrate.mjs` weigert altijd (verouderd).
- `npm run dev` start in modus `test`; productie lokaal kan alleen met `npm run dev:productie`.
- Technische documentatie: `.claude/docs/P0e-technisch.md`.
- Navigatie en vormgeving sinds 0.4.0 (CK-029 t/m CK-037): rustiger dashboard als Domeinenoverzicht met kerncijfers; uitgelijnde beheertabellen; #hashtag per domein (ook op het dashboard); tekstgroottes volgens de huisstijl; titelbalk 30px; omgeving, versie en rol in de footer; Instellingen opgeheven (Club onder Beheer, Mijn account via je naam); zijmenu en kruimelpad; Home als huisje in het hoofdmenu.

## [0.4.0] – 2026-11-20

### Toegevoegd
- Menu "Beheer" met tabbladen Domeinen en Bestuursfuncties (masterdata).
- Bestuursfuncties beheren; een domein kiest zijn eindverantwoordelijke uit deze lijst (`bestuursfunctieId`).
- Soort domein "overkoepelend" (Projecten, Samenwerkingen) en hun pictogrammen.
- Vaste volgorde en pictogram per domein (CK-027); één begrip "domein" met soorten (CK-026).

### Gewijzigd
- `firestore.rules`: collectie `bestuursfuncties` en type `overkoepelend` toegestaan.

## [0.3.1] – 2026-11-19

### Gewijzigd
- Supportadres `support@svn10.nl` ingevuld op de schermen "Geen club gekoppeld" en "Club laden lukt niet" (klikbare mail-link met onderwerp en account).

### Opgelost
- Clublogo wordt als favicon getoond (type volgt het logo; het element wordt vervangen). Bij logo verwijderen en uitloggen komt het kompas-icoon terug. Safari staat dynamische favicons niet toe en blijft het kompas tonen.

## [0.3.0] – 2026-11-19

### Toegevoegd
- Club is een zelfstandige tenant: `clubs/{clubId}` met lidmaatschap in `clubs/{clubId}/leden/{uid}` en een wijzer `gebruikers/{uid}.clubId`.
- `firestore.rules` in de repo, per collectie expliciet (`instellingen`, `structuurelementen`).
- Tussenschermen: laden, "Geen club gekoppeld" en "Club laden lukt niet" (met opnieuw proberen).
- `scripts/migreer-club.mjs` (eenmalig, `--droog` beschikbaar) en `scripts/firestore.rules.migratie` (overgangsregels).

### Gewijzigd
- `huidigClubId` komt uit `gebruikers/{uid}.clubId` in plaats van de Firebase-uid.
- `scripts/import-hca.mjs` en `scripts/opschonen-dubbelen.mjs` lezen het clubId uit `gebruikers/{uid}` en breken af zonder koppeling; `import-hca.mjs` leest het wachtwoord niet meer uit `argv`.
- Logo wordt alleen geaccepteerd als `data:image/`-string, in app én regels.

### Verwijderd
- Niets. De oude data onder `clubs/{oudeUid}` blijft staan als archief.
