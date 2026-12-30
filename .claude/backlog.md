# clubKOMPAS — Backlog

> **Nummering:** deze bouwbacklog is leidend voor de CK-nummers, omdat de commits ernaar verwijzen.
> De productbacklog-artifact op claude.ai is op 10-12-2026 opgeruimd; dit bestand is de backlog. Nummers lopen door (volgende: CK-291; CK-189 is gereserveerd voor de opruiming van `bestuursfuncties`).

> **Oude stukken:** verwijzingen hieronder en in `.claude/docs/` naar `.claude/reports/`, `.claude/specs/`, `.claude/archief/`, `scripts/archief/` en eenmalige scripts gaan over bestanden die op 30-12-2026 zijn verwijderd (CK-290). Terugkijken kan in git, in commit `5cfaba7`. Alleen `.claude/specs/CK-020-bron-vermogensoverzicht.md` bestaat nog.

## Sprint 1 — Fundament

### ✅ CK-010 — Pijlers aanmaken (Model-laag M0)
*Afgerond. Pijlers aanmaken met naam, slogan, eindverantwoordelijke. Opgeslagen in localStorage.*

---

### ✅ P0a — Firebase Authentication (Platform-laag P0)
**Status:** Afgerond

*Als bestuurder wil ik kunnen inloggen met e-mail en wachtwoord, zodat alleen geautoriseerde gebruikers toegang hebben tot het clubbeheer.*

**Acceptatiecriteria:**
- [ ] Inlogscherm met e-mail + wachtwoord
- [ ] Foutmelding bij verkeerde gegevens
- [ ] Na inloggen: doorsturen naar het dashboard
- [ ] Uitloggen-knop beschikbaar
- [ ] Niet-ingelogde gebruiker ziet alleen het inlogscherm

---

### ✅ P0b — Firestore datamodel (Platform-laag P0)
**Status:** Afgerond

*Als platform wil ik clubdata opslaan in Firestore met club als tenant-root, zodat data persistent is en multi-tenancy correct is ingericht.*

**Acceptatiecriteria:**
- [ ] Firestore-structuur: `clubs/{clubId}/pijlers/{pijlerId}`
  *(Later vervangen door `clubs/{clubId}/structuurelementen`, zie CK-015.)*
- [ ] Pijlers uit CK-010 lezen en schrijven via Firestore in plaats van localStorage
- [ ] Schrijfrechten beperkt tot ingelogde gebruiker van die club
- [ ] Bestaande functionaliteit (aanmaken, weergeven) blijft werken

**Afhankelijkheid:** P0a moet klaar zijn voor P0b start.

---

### ✅ CK-011 — Pijler bewerken en verwijderen (Model-laag M0)
**Status:** Afgerond

*Als bestuurder wil ik een zelf aangemaakte pijler kunnen bewerken of verwijderen.*

**Opmerkingen:** Hardcoded pijlers mogen niet verwijderd worden. Start na P0b.

---

## Sprint 2 — Clubstructuur

### ✅ P1 — Clubprofiel (Platform-laag P1)
**Status:** Afgerond

*Als bestuurder wil ik de basisinformatie van mijn club kunnen instellen, zodat het platform de juiste clubnaam en het juiste seizoen toont.*

**Acceptatiecriteria:**
- [x] Clubnaam en afkorting instelbaar (huidig seizoen vervallen, Paul 18-12-2026)
- [ ] Clubnaam zichtbaar in topbalk en footer in plaats van "clubKOMPAS"
  *(Footer toont sinds CK-016 weer altijd "clubKOMPAS · een product van SVN10".)*
- [ ] Opgeslagen in Firestore onder `clubs/{clubId}/profiel`
- [ ] Bewerken via een instellingenscherm

---

### ✅ CK-012 — Domeinen aanmaken (Model-laag M0)
**Status:** Afgerond

*Als bestuurder wil ik operationele domeinen kunnen aanmaken, zodat ik naast pijlers ook de domeinen van mijn club kan beheren.*

**Acceptatiecriteria:**
- [ ] Domein aanmaken met naam, omschrijving en type (Domein)
- [ ] Domeinen opgeslagen in Firestore: `clubs/{clubId}/domeinen/{domeinId}`
  *(Later vervangen door `clubs/{clubId}/structuurelementen`, zie CK-015.)*
- [ ] Domeinen weergegeven in het grid naast pijlers
- [ ] Hardcoded domeinen (Bestuur, Financiën, Communicatie) blijven zichtbaar maar zijn niet bewerkbaar
  *(Vervallen: de hardcoded voorbeeldkaarten zijn verwijderd in CK-016.)*

**Afhankelijkheid:** P0b

---

### ✅ CK-013 — Domeinen bewerken en verwijderen (Model-laag M0)
**Status:** Afgerond

*Als bestuurder wil ik een zelf aangemaakt domein kunnen bewerken of verwijderen.*

**Acceptatiecriteria:**
- [ ] Bewerken en verwijderen van dynamische domeinen (zelfde patroon als CK-011)
- [ ] Hardcoded domeinen zijn niet verwijderbaar

**Afhankelijkheid:** CK-012

---

## Sprint 2b — Afronding en opschoning
*Werk dat na Sprint 2 is gedaan, buiten de oorspronkelijke backlog om.*

### ✅ CK-014 — Versie, clublogo en vormgeving (v0.2.0)
**Status:** Afgerond

- [x] Versie-informatie zichtbaar in footer en instellingen
- [x] Clublogo uploaden, tonen in de topbalk en als favicon
- [x] clubKOMPAS-kompasicoon als standaard favicon
- [x] Titelbalk en footer opnieuw vormgegeven volgens de mockup
- [x] Accountbeheer in Instellingen: eigen naam, e-mail en wachtwoord (geen beheer van meerdere gebruikers)
- [x] Koppen en knoppen in hoofdletters
- [x] 8 bevindingen uit de code-review verwerkt

---

### ✅ CK-015 — Pijlers en domeinen samengevoegd (v0.2.1)
**Status:** Afgerond

*Pijlers en domeinen hebben dezelfde structuur en staan nu samen in één collectie.*

- [x] Firestore-structuur: `clubs/{clubId}/structuurelementen/{id}` met veld `type` (`pijler` of `domein`)
- [x] Eén beheerpagina "Pijlers & Domeinen" met filter Alles / Pijlers / Domeinen
- [x] Bestaande data overgezet met `scripts/migrate.mjs`

---

### ✅ CK-016 — HCA-gegevens en opgeschoond dashboard
**Status:** Afgerond

- [x] HCA-pijlers (#HCASpeelt, #HCAGroeit, #HCADoet) en -domeinen (Bestuur, Communicatie, Financiën) geïmporteerd met `scripts/import-hca.mjs` (slaat bestaande items over)
- [x] Dubbele items verwijderd met `scripts/opschonen-dubbelen.mjs` (6 dubbel, 6 over)
- [x] Hardcoded voorbeeldkaarten (#JouwClub… en standaarddomeinen) van het dashboard verwijderd; zonder items verschijnt een melding
- [x] Footer toont altijd "clubKOMPAS · een product van SVN10"
- [x] Scripts vragen het wachtwoord zonder het op het scherm te tonen

**Open punten:**
- [x] Omschrijvingen van de HCA-pijlers overgenomen uit "De missie van HCA"
- [x] Eindverantwoordelijken ingevuld: #HCASpeelt = Bestuurslid Hockey, #HCAGroeit = Voorzitter, #HCADoet = Voorzitter

---

## Sprint 3 — Voorstel (nog in te plannen)

### ✅ P0c — Club loskoppelen van gebruiker (Platform-laag P0)
**Status:** ✅ Live sinds 19 november 2026 (v0.3.0), migratie en rookproef geslaagd · **Prioriteit:** Must

**Logboek:** `.claude/reports/P0c-migratielogboek.md`

**Eindoordeel:** `.claude/reports/P0c-eindoordeel.md`

**Specificatie:** `.claude/specs/P0c-club-loskoppelen.md` · **Gebruikersreis:** `.claude/specs/P0c-gebruikersreis.md`

*Als bestuurder wil ik met mijn eigen account toegang krijgen tot de club waar ik lid van ben, zodat meerdere bestuurders samen in dezelfde club kunnen werken.*

**Acceptatiecriteria:**
- [ ] Koppeling gebruiker → club (bijv. `gebruikers/{uid}.clubId` of `clubs/{clubId}/leden/{uid}` met rol); `huidigClubId` komt uit die koppeling en niet meer uit `uid`
- [ ] Firestore-regels: alleen leden van een club mogen `clubs/{clubId}/**` lezen en schrijven
- [ ] Firestore-regels opgenomen in de repo (`firestore.rules`)
- [ ] Migratie van de bestaande data van `clubs/{uid}` naar een echte clubId (HCA)
- [ ] Profiel, logo en structuurelementen blijven werken

---

### ✅ CK-017 — Dashboardcijfers uit echte gegevens
**Status:** Afgerond

*Als bestuurder wil ik dat de cijfers op het dashboard kloppen met de gegevens van mijn club.*

**Acceptatiecriteria:**
- [x] Aantal strategische pijlers en operationele domeinen wordt geteld uit `structuurelementen` (was vast "3" en "12")

---

### ✅ CK-026 — Eén begrip: domein, met twee soorten
**Status:** Gebouwd (19 november 2026)

*Pijlers en domeinen heten voortaan allemaal **domein**. Er zijn twee soorten: **pijler** (strategisch domein: waar de club voor staat) en **ondersteunend domein** (wat nodig is om de club te laten draaien). Sluit aan op het Verenigingsmodel.*

- [x] Menu en koppen: "Domeinen" in plaats van "Pijlers & Domeinen"; filters Alles / Pijlers / Ondersteunend
- [x] Kaarten: "Pijler · strategisch domein" en "Ondersteunend domein"; dashboardcijfers "Pijlers" en "Ondersteunende domeinen"
- [x] Eindverantwoordelijke (bestuursfunctie) verplicht voor beide soorten
- [x] Technisch ongewijzigd: veld `type` blijft `pijler` / `domein`, geen migratie, geen wijziging in `firestore.rules`

**Opgelost:** eindverantwoordelijken en omschrijvingen van Bestuur, Communicatie en Financiën ingevuld.

---

### ✅ CK-027 — Alle HCA-domeinen, vaste volgorde en pictogrammen
**Status:** Gebouwd (19 november 2026) · bron: Vermogensoverzicht HCA v1.4 en Huisstijl HCA (pictogrammen)

- [x] 7 ontbrekende domeinen toegevoegd: Leden, Vrijwilligers, Relaties, Accommodatie, Hospitality, Materiaal, Digitaal (13 in totaal: 3 pijlers, 10 ondersteunend)
- [x] Eindverantwoordelijken met de officiële titels: Voorzitter, Secretaris, Penningmeester, Bestuurslid Hockey, Bestuurslid Accommodatie, Bestuurslid Hospitality
- [x] Vaste volgorde (veld `volgorde`, 1 t/m 13), aan te passen met ↑/↓ in Domeinen (filter Alles); nieuw domein komt onderaan
- [x] Vast pictogram per domein (veld `icoon`), te kiezen bij toevoegen en bewerken; pijler groot boven de naam, ondersteunend domein klein ervoor
- [x] Data ingericht met `scripts/inrichten-domeinen-hca.mjs` (droogtest + bevestiging)

**Open:**
- Omschrijvingen van de 7 nieuwe domeinen zijn samengesteld uit hun vermogens; door de PO te controleren.
- Projecten en Samenwerkingen (Vermogensoverzicht) zijn geen domein; plek in het model nog te bepalen.
- De pictogrammen zijn de HCA-set in `public/pictogrammen/`; bij een tweede club is een eigen set per club nodig.

---

### ✅ CK-028 — Beheer: bestuursfuncties als masterdata en overkoepelende domeinen
**Status:** Gebouwd (20 november 2026, v0.4.0)

- [x] Menu "Beheer" (masterdata) met tabbladen Domeinen en Bestuursfuncties
- [x] Bestuursfuncties: toevoegen, naam wijzigen, volgorde (↑/↓), verwijderen; niet te verwijderen zolang een domein eraan hangt; dubbele namen geweigerd
- [x] Domein kiest zijn eindverantwoordelijke uit een keuzelijst (veld `bestuursfunctieId`); het oude tekstveld `verantwoordelijke` is opgeruimd
- [x] Derde soort domein: overkoepelend (Projecten op 14, Samenwerkingen op 15, eindverantwoordelijke Voorzitter), met eigen filter en pictogram
- [x] `firestore.rules`: collectie `bestuursfuncties` (naam 2–100 tekens) en type `overkoepelend`
- [x] Data ingericht met `scripts/inrichten-beheer-hca.mjs`: 6 bestuursfuncties, 2 domeinen, 15 koppelingen

**Later:** alleen de rol `beheerder` mag masterdata wijzigen (P0d); domein niet verwijderen zolang er vermogens aan hangen (CK-020).

---

### ✅ CK-029 — Layout: rustiger dashboard en uitgelijnde beheertabellen
**Status:** Gebouwd (20 november 2026)

- [x] Dashboard: drie domeinen per rij (twee op tablet, één op telefoon), alle kaarten even hoog en gelijk opgebouwd (pictogram naast de naam, omschrijving max. 3 regels, label onderaan)
- [x] Beheer → Domeinen: tabel met vaste kolommen (#, pictogram, domein, soort, eindverantwoordelijke, acties) en kolomkoppen; omschrijving niet meer in de tabel
- [x] Beheer → Bestuursfuncties: zelfde tabelopbouw (#, bestuursfunctie, eindverantwoordelijk voor, acties)
- [x] Keuzelijsten even hoog als tekstvelden (38px), met eigen pijltje
- [x] Opgelost: een filter kiezen haalde de markering van het tabblad Domeinen weg

---

### ✅ CK-030 — #Hashtag per domein en strakkere formulieren en tabellen
**Status:** Gebouwd (20 november 2026)

- [x] Optioneel veld `hashtag` per domein (bijv. #HCASpeelt), zodat de naam los kan staan (bijv. "Hockey"); controle: begint met #, geen spaties, max. 50 tekens
- [x] Titel "Soort" boven de keuzerondjes, in toevoegen én bewerken
- [x] Beheertabellen: smallere, vaste kolommen die op elkaar aansluiten; vrije ruimte vóór de knoppen

**Opgelost in CK-032:** de hashtag staat op het dashboard.

---

### ✅ CK-031 — Tekstgroottes volgens de huisstijl
*Herzien in CK-044: de titelbalk-uitzondering van 30px vervalt; de titel staat nu op 22px in de petrol balk.*
**Status:** Gebouwd (20 november 2026)

- [x] Vaste schaal als CSS-variabelen: titel 40, hoofdstuk 24, paragraaf 18, bloknaam 15, lopende tekst 14, toelichting 13, label 12
- [x] Alle groottes in de app op die schaal: app-titel, cijfers en inlogtitel naar 24; kopbalken naar 15 (bloknaam); introtekst en tussenkaart-tekst naar 14; veldlabels en footer van 11 naar 12
- [x] Bewuste uitzondering: titelbalk (titel "clubKOMPAS · Hockey Club Alphen" en kompaslogo) op 30px (20 november 2026)

---

### ✅ CK-032 — Hashtag zichtbaar op het dashboard
**Status:** Gebouwd (20 november 2026)

- [x] Op de domeinkaart rechts naast het soortlabel, vet in petrol (bijv. Hockey · #HCASpeelt); kaarten blijven even hoog

---

### ✅ CK-033 — Omgeving en rol in de footer
**Status:** Gebouwd (20 november 2026)

- [x] Midden: OMGEVING · VERSIE, bijv. "ONTWIKKEL · VERSIE 0.4.0"; rechtsonder: NAAM · ROL, bijv. "PAUL ALBREGT · BEHEERDER"
- [x] Omgeving via de build-instelling `VITE_OMGEVING` (bijv. "Productie"); zonder instelling "Ontwikkel"
- [x] Rol uit `clubs/{clubId}/leden/{uid}.rol`; kan de rol niet geladen worden, dan wordt hij weggelaten

---

### ✅ CK-034 — Dashboard: Domeinenoverzicht met kerncijfers
**Status:** Gebouwd (20 november 2026)

- [x] Het introblok (verkooptekst, knoppen "Kom met ons in contact" / "Meer informatie", vulcijfers ∞ en 1) is weg
- [x] Paginatitel "Domeinen**overzicht**" (huisstijl: titel 40, kernwoord vet), met het seizoen rechts als toelichting
- [x] Eén rij kerncijfers uit de echte gegevens: pijlers, ondersteunende domeinen, overkoepelende domeinen, bestuursfuncties
- [x] Daaronder het blok Domeinen met de kaarten

---

### ✅ CK-035 — Vereenvoudiging: kopbalken, overzicht en Instellingen
**Status:** Gebouwd (20 november 2026)

- [x] Kopbalken alleen met de titel links; de toelichting rechts (bijv. "De structuur van jouw club") is weg
- [x] Domeinenoverzicht: kerncijfer Bestuursfuncties en het seizoen weg; drie kerncijfers
- [x] Domeinkaart: soort "Pijler" in plaats van "Pijler · strategisch domein"
- [x] Opslaan-knoppen in Instellingen en Beheer wit (niet meer oranje); knoppen even hoog (35px); Verwijderen kleurt rood bij aanwijzen; logoblok even breed als de formulieren en links uitgelijnd

---

### ✅ CK-036 — Instellingen opgeheven: Club onder Beheer, Mijn account via je naam
**Status:** Gebouwd (22 november 2026)

- [x] Menu: Home · Beheer (Instellingen vervalt)
- [x] Beheer krijgt het tabblad **Club** (clubprofiel en clublogo) naast Domeinen en Bestuursfuncties
- [x] **Mijn account** (naam, e-mailadres, wachtwoord) via een klik op "NAAM · ROL" in de footer; na het opslaan van je naam wordt de footer bijgewerkt inclusief rol
- [x] Blok "Over clubKOMPAS" vervalt; de bouwdatum staat als tooltip bij "ONTWIKKEL · VERSIE" in de footer

**Later (P0d):** Beheer alleen tonen voor de rol `beheerder`; tabblad Toegang voor bestuurders en rollen.

---

### ✅ CK-037 — Zijmenu en kruimelpad (volgens de mockup)
*Herzien in CK-044: het zijmenu staat nu op elke pagina, ook Home; het huisje en het menu in de petrol balk vervallen.*
**Status:** Gebouwd (22 november 2026)

- [x] Beheer: zijmenu links met Domeinen · Bestuursfuncties · Club (lijnpictogram + naam); actief item petrol met witte tekst; vervangt de knoppen bovenaan
- [x] Zijmenu in te klappen tot pictogrammen (44px); de keuze wordt onthouden in de browser
- [x] Kruimelpad boven de inhoud: Home › Beheer › Domeinen, en Home › Mijn account; klikbaar
- [x] Telefoon: zijmenu als horizontale rij bovenaan
- [x] Home blijft zonder zijmenu en kruimelpad (volle breedte)
- [x] Home in het hoofdmenu als huisje (pictogram, met "Home" voor schermlezers en als tooltip)

---

### ✅ P0e — Aparte testomgeving (Platform-laag P0)
**Status:** Afgerond en live in v0.4.1 (22 november 2026) · Vercel: `VITE_OMGEVING=Productie` op Production, live footer "Productie · Versie 0.4.1" · Spec: `.claude/specs/P0e-testomgeving.md` · Bouwverslag: `.claude/reports/P0e-bouwverslag.md` · Hosting: Vercel

*Als ontwikkelaar en PO wil ik lokaal en met scripts testen op een apart Firebase-project, zodat de echte HCA-gegevens niet geraakt worden.*

**Acceptatiecriteria (samengevat, zie spec):**
- [x] Tweede Firebase-project `svn10-clubkompas-test` (gratis Spark), zelfde regio als productie (eur3)
- [x] `npm run dev` draait standaard tegen test; footer toont "Test"
- [x] Lokaal tegen productie alleen bewust (`dev:productie`), met waarschuwing in de footer (gebouwd en getest op de code; nog niet in de browser bekeken)
- [x] Scripts kiezen een omgeving (`--omgeving=test|productie`), tonen het project en vragen extra bevestiging voor productie
- [x] Seed-script maakt een testclub met 15 domeinen en 6 bestuursfuncties
- [x] Regels publiceren via de Firebase CLI: eerst test, dan productie (test gedaan; productie bij de volgende regelwijziging)

---

### ✅ P0f — Eigen adressen voor live en online test (Platform-laag P0)
**Status:** Afgerond en live (22 november 2026) · live `clubkompas.svn10.nl`, test `tst.clubkompas.svn10.nl` (branch `test`, achter Vercel-login), lokaal Ontwikkel · Vercel-variabelen gescheiden (Preview = testproject) · `dev.` stuurt met 307 door · **nog: `dev.` opheffen op of na 20 december 2026** (eerst CNAME bij Hostnet weg, `dig` leeg, dan Vercel-domein en Firebase authorized domain) · Spec: `.claude/specs/P0f-adressen.md` · Eindoordeel: `.claude/reports/P0f-eindoordeel.md`

*Als PO wil ik dat het adres zegt welke omgeving erachter zit, zodat niemand per ongeluk op live test of op test werkt.*

Nu wijst `dev.clubkompas.svn10.nl` naar de **live** app (`svn10-clubkompas`) en gebruikt Vercel Preview de productiewaarden.

**Acceptatiecriteria:**
- [x] Live op **`clubkompas.svn10.nl`** (besluit Paul, 22 november 2026) als Production-domein in Vercel
- [x] **`tst.clubkompas.svn10.nl`** = online test: vaste branch (bijv. `test`) in Vercel met Preview-waarden van `svn10-clubkompas-test` en `VITE_OMGEVING=Test`
- [x] Testbalk ook zichtbaar op de online test (nu alleen lokaal)
- [x] Labels zeggen waar je bent: **lokaal "Ontwikkel"** (balk bijv. "Ontwikkelomgeving · project svn10-clubkompas-test", footer "Ontwikkel · Versie …"), **online test "Test"**, **live "Productie"**. Lokaal en tst delen voorlopig het testproject `svn10-clubkompas-test`; een eigen ontwikkelproject of de emulator kan later.
- [x] Firebase Authentication → Authorized domains: live adres in `svn10-clubkompas`, `tst.` in `svn10-clubkompas-test`
- [x] `dev.clubkompas.svn10.nl` tijdelijk doorsturen naar het live adres (307, sinds 22 november 2026)
- [x] `dev.clubkompas.svn10.nl` opgeheven (30-12-2026)
- [x] DNS-records bij svn10.nl volgens Vercel

---

### Na CK-023 — vervolgpunten (nog te nummeren)
**Status:** Open · uit de kwaliteitscontroles van CK-023 (22 november 2026)

- [x] **Firebase-console (Paul):** Email enumeration protection aan in beide projecten (29-11-2026)
- [ ] **Firebase-console (Paul):** e-mailsjabloon "E-mailadreswijziging" (met terugdraailink) aan en in het Nederlands, test en productie
- [ ] **↑/↓ in één transactie** (`runTransaction`) tegen dubbele volgordenummers bij twee tabbladen tegelijk
- [ ] **Geen dubbel item na time-out:** document-id vooraf vastleggen en bij een nieuwe poging hergebruiken
- [ ] **`aria-describedby` en `aria-invalid`** ook op `structuur-naam`, `profiel-naam`, `profiel-afkorting`, `geb-naam`
- [ ] **Groottelimiet logo in de Firestore-regels**
- [ ] **Club vastleggen vóór het vooraf lezen** bij Domeinen en Bestuursfuncties (nu pas erna; clubwissel in die fractie kan het item bij de andere club zetten — bijna onmogelijk)
- [ ] Optioneel: ✕-kenmerk bij foutmeldingen; `aria-describedby` altijd aanwezig

---

### CK-044 — Eén navigatie: zijmenu op elke pagina (Platform-laag)
**Status:** ✅ Live als v0.6.0 (23 november 2026) · op tst gevonden en opgelost: domeinenlijst te breed naast het zijmenu · eindoordeel en testlijst: `.claude/reports/CK-044-eindoordeel.md` · Bouwverslag: `.claude/reports/CK-044-bouwverslag.md` · **MoSCoW:** Should · **Laag:** Platform (app-shell, generiek voor elke club) · Besluiten: `.claude/specs/CK-044-besluiten.md` (Paul, 22 november 2026) · Draait CK-037 "Home zonder zijmenu" terug en herziet de 30px-uitzondering uit CK-031

*Als bestuurder wil ik op elke pagina hetzelfde zijmenu met overzicht, beheer en mijn account, zodat ik altijd op één plek navigeer en weet waar ik ben.*

**Acceptatiecriteria:**
- [ ] **Zijmenu op elke pagina, ook Home**, met kopjes **Overzicht** (Home; later Vermogens, Activiteiten, Seizoensplanner, Documenten — pas zichtbaar als gebouwd) en **Beheer** (Domeinen, Bestuursfuncties, Club); inklapbaar tot 44px (alleen pictogrammen), stand onthouden in localStorage `zijmenu-ingeklapt`; kruimelpad blijft (Home › Beheer › Domeinen)
- [ ] **Onderaan het zijmenu:** "naam · rol" → Mijn account, en **Uitloggen**; de footer houdt omgeving en versie in het midden (naam · rol verhuist uit de footer)
- [ ] **Witte titelbalk vervalt;** de petrol balk (oranje onderrand) toont het kompas + "club**KOMPAS** · Hockey Club Alphen" in wit (ca. 22px, CK-031-uitzondering herzien); huisje en Beheer verdwijnen uit de balk; omgevingsbalk (P0e/P0f) blijft boven alles
- [ ] **Clublogo** 78px rechtsboven, half over de petrol balk en half over de pagina (absoluut); titel, kruimelpad en eerste inhoud laten rechtsboven ruimte vrij; op mobiel kleiner en binnen de balk
- [ ] **Mobiel:** menuknop (☰) in de petrol balk opent het zijmenu als uitschuifpaneel (vervangt de horizontale rij uit CK-037); toegankelijk: `aria-expanded`/`aria-controls` op de knop, focus naar het paneel en terug naar de knop bij sluiten, sluiten met Esc en met een klik op de achtergrond, geen focus achter het paneel

**Risico's:**
- Bestaande layout-klassen (`.top-bar`, `.top-nav`, `.app-lijf`, `.zijmenu`, `.kruimelpad`) worden omgebouwd: Home krijgt nu ook `.app-lijf` met zijmenu; controleer dat Beheer, Mijn account en de foutmeldingen/bevestigingen uit CK-023/CK-025 niet verschuiven of dubbel renderen. Eerst inventariseren waar deze klassen gebruikt worden; oude klassen echt opruimen, geen dode CSS.
- Clublogo met absolute positie kan over titel of kruimelpad vallen bij smalle schermen en ingeklapt/uitgeklapt menu; testen op ca. 400px, 768px en desktop.
- Uitschuifpaneel: focusbeheer en Esc zijn de grootste kans op een toegankelijkheidsfout; ook ingeklapt menu heeft namen voor schermlezers en tooltips nodig.
- Groep Beheer wordt later rolafhankelijk (P0d): nu al als aparte groep opbouwen, zodat verbergen één voorwaarde is.

---

### Na CK-044 — vervolgpunten (nog te nummeren)
**Status:** Open · uit de kwaliteitscontroles van CK-044 (22 november 2026)

- [x] **Harde eis voor P0d (Beheer alleen voor beheerders):** *✅ live in v0.13.0 (24-11-2026); regels gepubliceerd in test en productie; doc en testlijst: `.claude/docs/P0d.md`* verbergen in het zijmenu (`zichtbaar()`) is géén beveiliging. Nodig: `isBeheerder(clubId)` op `leden/{uid}.rol` in `firestore.rules` voor schrijven op `instellingen`, `bestuursfuncties`, `structuurelementen`, `vermogens`, `vermogensnamen` (CK-020), `projecten` en `samenwerkingen` (CK-046), `commissies` (CK-041), en voor het zetten of weghalen van `bevat` op structuurelementen; controle in de navigatie (`NAV_DOEL`) én een guard bovenaan elke beheer-render
  - [x] **Aanvulling uit de app-analyse v0.12.1** (`.claude/reports/APP-0.12.1-eindoordeel.md`, M1/M2), in dezelfde regelronde:
    - veldcontrole (`hasOnly`, typen, lengtes) op `instellingen`, `bestuursfuncties` en `structuurelementen` (`firestore.rules:192-228`);
    - een maximale lengte voor het logo, en een domeinnaam die niet leeg mag zijn;
    - regeltests voor de P0c-regels: zelf `gebruikers/{uid}` schrijven, zelf `leden/{uid}` aanmaken, je rol ophogen, `clubs/{id}` schrijven en het document van een ander lezen;
    - een test voor de omgevingsguard in `src/firebase.js`;
    - het logo alleen als `data:image/(png|jpeg|webp)` in `geldigLogo` (CK-052, besluit van 24-11-2026);
    - de omschrijving van een domein maximaal 500 tekens, net als in de app sinds v0.13.0.
- [ ] **Eén `h1` per pagina** (nu alleen Home)
- [x] **Domeinenlijst te breed** naast het zijmenu (op tst gezien tot ~1080px): opgelost 23 november 2026 met meegevende kolommen en een container query (domeinen stapelen onder 760px lijstbreedte, functies onder 590px)
- [ ] **Lege strook onder het zijmenu** bij omgevingsbalk na scrollen (beoordelen op tst)
- [ ] **Ongebruikte CSS opruimen:** `.functie-label`, `.picto-groot`, `.structuur-rij-info`, `.volgorde-nr`
- [ ] **Uitloggen mislukt:** nu alleen een melding in de console; zichtbare melding voor de gebruiker
- [ ] **Laadsignaal bij navigeren** naar Domeinen/Bestuursfuncties (en geen shell terug over het inlogscherm bij uitloggen tijdens laden)
- [ ] **Donker thema: `.filter-knop.active`** (Domeinen) haalt 2,38:1; ook `--petrol-vlak` gebruiken

---

### CK-019 — Clubprofiel veilig opslaan met meerdere bestuurders
**Status:** gebouwd met CK-226, live in v0.55.0 (18-12-2026)

*Als bestuurder wil ik dat mijn wijziging in het clubprofiel de wijziging van een andere bestuurder niet ongemerkt terugdraait.*

**Acceptatiecriteria:**
- [x] Opslaan van het profiel schrijft alleen de gewijzigde velden (of controleert op een nieuwere versie)
- [x] Scenario: A wijzigt de afkorting, B uploadt daarna een logo zonder te herladen → de afkorting van A blijft staan

---

### ✅ CK-025 — Bevestiging na opslaan clubprofiel
**Status:** Afgerond en live in v0.5.0 (22 november 2026), gebouwd met CK-023

*Als bestuurder wil ik na het opslaan van het clubprofiel zien dat het gelukt is.*

**Acceptatiecriteria:**
- [ ] Na opslaan verschijnt "✓ Profiel opgeslagen." (het element bestaat al, maar wordt na het opnieuw tekenen van de pagina nooit getoond)
- [ ] Hetzelfde voor "✓ Logo opgeslagen.", "✓ Naam opgeslagen.", "✓ E-mailadres gewijzigd." en "✓ Wachtwoord gewijzigd." (geen van deze meldingen wordt nu ooit zichtbaar)

---

### ✅ CK-023 — Melding bij mislukt opslaan
**Status:** Afgerond en live in v0.5.0 (22 november 2026), samen met CK-025 en token `--fout` · getest op tst (o.a. geen toegang met tijdelijke regels in het testproject, teruggezet)

*Als bestuurder wil ik een duidelijke melding krijgen als opslaan bij Pijlers & Domeinen mislukt, zodat ik niet denk dat mijn wijziging bewaard is.*

**Acceptatiecriteria:**
- [ ] Bij een fout tijdens aanmaken, bewerken of verwijderen verschijnt een foutmelding en blijft de invoer staan
- [ ] Geldt ook voor geweigerde toegang (bijv. een oud tabblad na de migratie van P0c)

---

### CK-024 — Oude kopie van de clubdata opruimen (na P0c)
**Status:** Open · **Gepland:** 26 november 2026, na een week probleemloos gebruik (besluit PO, 19 november 2026)

**Uitvoering:** via de Firebase-console (de regels sluiten de oude plek af): document `clubs/{oudeUid}` verwijderen inclusief subcollecties, en in `clubs/{clubId}` het veld `gemigreerdVan` weghalen. Definitief, geen back-up.

*Als platform wil ik de oude kopie onder `clubs/{oudeUid}` verwijderen zodra de migratie van P0c bewezen goed werkt, zodat er geen dubbele persoonsgegevens blijven staan.*

**Acceptatiecriteria:**
- [ ] Opruimen na minimaal één sprint zonder problemen, met apart script en expliciet akkoord van de PO
- [ ] Ook `gemigreerdVan` opruimen
- [ ] Tot die tijd: de oude kopie meenemen bij verzoeken om inzage of verwijdering

---

### Na P0e — vier vervolgpunten (nog te nummeren)
**Status:** Open · uit de kwaliteitscontroles van P0e (22 november 2026), zie `.claude/docs/P0e-technisch.md`

- [x] **Vercel Preview naar testwaarden** (opgelost in P0f, 22 november 2026): vastgesteld 22 november 2026: de zes `VITE_FIREBASE_*`-variabelen gelden voor **Production én Preview**, dus elke preview-deploy praat nu met de echte HCA-data. Oplossing: in Vercel per variabele aparte Preview-waarden van `svn10-clubkompas-test` plus `VITE_OMGEVING=Test` voor Preview. (`VITE_OMGEVING=Productie` staat sinds 22 november 2026 alleen op Production.)
- [ ] **Firebase SDK bijwerken + audit:** 4 high-meldingen in `firebase`/`@grpc/grpc-js` (bestonden al); geen `npm audit fix --force`
- [ ] **Foutkleur in donkere modus:** `.form-fout` haalt maar 2,73:1; token `--fout` per modus (bv. `#FF8A7A` in donker)
- [ ] **Besluit Vercel Pro:** Hobby is alleen voor niet-commercieel gebruik en heeft geen verwerkersovereenkomst (DPA alleen Pro/Enterprise). Vóór een tweede club of betaalde afspraak overstappen; tot dan Vercel als subverwerker melden aan HCA (uit P0f-compliance)
- [ ] **Deployment Protection van tst.:** staat hij open voor een HCA-tester, noteer begin- en einddatum en zet hem daarna weer aan (liever een Shareable Link)
- [ ] **Verwerkingsregister (AVG art. 30):** Vercel (IP-adressen/logs, VS/DPF), Firebase live en test (test alleen fictieve data), Hostnet (DNS), acceptatiedata verwerkersvoorwaarden
- [ ] **Websitebeperking op de Firebase API-key overwegen:** echte poort tegen gebruik vanaf andere sites; vraagt een aparte key voor de scripts (Node, zonder Referer)
- [ ] **Productieregio en verwerkersvoorwaarden vastleggen:** regio noteren; Firebase-verwerkersvoorwaarden geaccepteerd in beide projecten; Google als subverwerker in de verwerkersovereenkomst met HCA

---

### Randvoorwaarde voor stories met ledendata
Voordat er gegevens van leden, jeugdleden (onder 16) of de vertrouwenspersoon worden opgeslagen: rollen écht afdwingen in de Firestore-regels, en elke nieuwe collectie expliciet in de regels opnemen (advies compliance P0c).

---

### CK-020 — Vermogens onder een pijler of domein (Model-laag M1)
**Status:** ✅ Live als v0.7.0 (23 november 2026) · 58 HCA-vermogens geïmporteerd in productie, controle "Alles klopt" · eerder getest op tst (open: twee tabbladen, devtools, offline, consoleschade, VoiceOver — zie vervolgpunten) · Specs: `.claude/specs/CK-020-*.md` (besluiten 1–22) · Eindoordeel: `.claude/reports/CK-020-eindoordeel.md`

*Beheer → Vermogens, regels met unieke naam (naamdocument) en domein-guard (teller), import van 58 HCA-vermogens, Home met vier kerncijfers, filter en pictogramknoppen op alle beheerpagina's. De plaat volgt in CK-021.*

**Vervolgpunten na CK-020:**
- [ ] **Gevoelige vermogens** (Lief & Leed, Sociale veiligheid, Tuchtzaken, Jongerenparticipatie, G-hockey): zodra M2/P1 personen of notities koppelt eerst P0d, geen vrije notities zonder besluit, verwerkingsregister bijwerken, DPIA beoordelen (compliance).
- [ ] **Back-up/export** van Firestore (Spark-plan heeft geen back-up), als herstelmogelijkheid.
- [x] (opgelost 30-12-2026, CK-288) **npm audit:** 19 meldingen (5 high) uit bestaande pakketten (`firebase-tools`, `@grpc/grpc-js`); niet `npm audit fix --force`, apart bijwerken.
- [ ] Huisstijl: oranje hoofdactie per pagina (nu gestippelde "+ … toevoegen")? Besluit Paul.
- [ ] Huisstijl: puzzelstuk-pictogram herkenbaarder maken (inkeping).
- [ ] Vermogen later naar een bestuursfunctie laten verwijzen, niet naar een persoon (compliance).
- [ ] Nog op tst te testen: twee tabbladen tegelijk, devtools-scenario's, offline, consoleschade en VoiceOver (eindoordeel punten 4, 11, 12, 15, 16, 20).
- [ ] Bevestigingsvraag "Item verwijderen?" bij een domein zonder vermogens vervangen door een duidelijke tekst.
- [ ] `permission-denied` door de teller-guard ook in Vermogens met een eigen melding afhandelen.
- [ ] 13 `section`-landmarks in de vermogenslijst → `div`; één `h1` per pagina.
- [ ] ↑/↓ via een transactie in plaats van writeBatch.

---

### CK-021 — De plaat: vermogensoverzicht (Model-laag M1/M2-weergave)
**Status:** ✅ Live als v0.8.0 (23 november 2026) · getest op tst, testlijst geslaagd · Spec: `.claude/specs/CK-021-de-plaat.md` · Doc: `.claude/docs/CK-021.md` · Controle: `.claude/reports/CK-021-controle.md`

*Alleen-lezen pagina Vermogens (pijlers, ondersteunende en overkoepelende domeinen met eindverantwoordelijke en vermogens), Home-kerncijfer als link, beheeritem heet Vermogens beheren.*

**Vervolgpunten na CK-021:**
- [ ] Afdrukweergave of PDF-export van de plaat.
- [x] Leesrechten voor niet-beheerders meenemen bij P0d. *Lezen blijft voor elk lid; schrijven alleen voor de beheerder (P0d, 24-11-2026).*

---

### CK-045 — Home als welkomspagina, Domeinenoverzicht apart (Platform-laag P0, app-shell)
**Status:** ✅ Live als v0.9.0 (23 november 2026) · route klein · getest op tst

*Home begroet de ingelogde gebruiker ("Welkom, naam" en "Welkom bij clubKOMPAS van clubnaam"). Het oude Home wordt de pagina Domeinenoverzicht. Zijmenu Overzicht: Home, Domeinenoverzicht, Vermogensoverzicht; onder Beheer heet het item weer Vermogens. Accountregel zonder rol. Plaat: ondersteunende domeinen petrol bovenrand, overkoepelende domeinen over de volle breedte. Paginatitels niet meer half vet. Titelbalk, kruimelpad en footer blijven staan; alleen de inhoud scrolt. Zijmenu op 44px-raster, clublogo hoger, omgevingsbalk in elke omgeving (productie petrol zonder tekst, test grijs, ontwikkel oranje).*

**Vervolgpunten na CK-045:**
- [ ] Home later uitbreiden: laatst gewijzigd, taken voor de gebruiker.

---

### CK-046 — Projecten en samenwerkingen beheren (Platform-laag P0, masterdata)
**Status:** ✅ Live als v0.10.0 (23 november 2026) · route groot · getest op tst, met bijstellingen van Paul (besluiten 19–27: beheertabellen, kerncijfers, plaat) · eindoordeel en testlijst: `.claude/reports/CK-046-eindoordeel.md`

*Twee beheerpagina's onder Beheer: Projecten (met status en periode) en Samenwerkingen, met eigenaar uit de bestuursfuncties. Ze verschijnen als kaartjes op het Vermogensoverzicht, in het overkoepelende domein met `bevat`. Technisch: `.claude/docs/CK-046.md`.*

- [x] Collecties `projecten` en `samenwerkingen` met Firestore-regels en regeltests (94 van 94 groen)
- [x] Beheer → Projecten en Samenwerkingen: toevoegen, bewerken, ↑/↓, verwijderen, statusfilter, lege staat en laadfout
- [x] Plaat: kaartjes in plaats van de domeinomschrijving; gestippeld bij in voorbereiding, afgerond verborgen
- [x] Bestuursfuncties: kolom en verwijderblokkade tellen ook projecten en samenwerkingen
- [x] Inrichtscript HCA (`npm run projecten:import`, `--droog`, idempotent) — nog niet gedraaid
- [ ] Testlijst op tst afwerken (lay-out 1200/768/375px, datumkiezer, schermlezer)
- [ ] Regels en import op productie (niet op 26 november 2026)

**Vervolgpunten na CK-046:**
- [ ] Keuze voor `bevat` in het domeinformulier (nu zet alleen het inrichtscript het veld)
- [ ] Bestaan van de bestuursfunctie (eigenaar) afdwingen in de regels, samen met de domeinen
- [x] Restrisico P0d: elk lid kan projecten en samenwerkingen schrijven en verwijderen, en `bevat` zetten of weghalen *(opgelost in P0d, 24-11-2026)*

---

### CK-041 — Commissies beheren (Platform-laag P0, masterdata)
**Status:** ✅ Live als v0.12.0 (23 november 2026) · getest op tst · route groot, ingekort (geen intake, ontwerp en prototype: het scherm bestaat al) · besluiten: `.claude/specs/CK-041-besluiten.md` · controles: geen bevindingen open · doc en testlijst: `.claude/docs/CK-041.md`

*Als beheerder wil ik commissies aanmaken, zodat activiteiten een verantwoordelijke hebben. Het is een beheerpagina zoals Samenwerkingen: naam, omschrijving en eigenaar uit de bestuursfuncties. Er is geen koppeling aan domeinen of vermogens en er komen geen personen in. De commissies staan alleen in Beheer, in het zijmenu direct na Bestuursfuncties.*

- [x] Collectie `commissies` met Firestore-regels en regeltests (100 van 100 groen)
- [x] Beheer → Commissies: toevoegen, bewerken, ↑/↓, verwijderen, lege staat en laadfout
- [x] Bestuursfuncties: de kolom en de verwijderblokkade tellen ook commissies
- [x] Regels op test gepubliceerd en de testlijst op tst afgewerkt
- [ ] Regels op productie (`npm run regels:productie`) vóór de merge naar main

**Vervolgpunten na CK-041:**
- [ ] Leden in een commissie: alleen na P0d (`isBeheerder`) en een compliance-controle (AVG)
- [x] Restrisico P0d: elk lid kan commissies schrijven en verwijderen *(opgelost in P0d, 24-11-2026)*

---

## Uit de app-brede kwaliteitsanalyse v0.12.1 (23 november 2026)
Rapporten: `.claude/reports/APP-0.12.1-*.md`, eindoordeel in `APP-0.12.1-eindoordeel.md`. Met Paul besproken op 23 november 2026. Het P0d-deel (veldcontrole en tests) staat bij de harde eis voor P0d.

### ✅ CK-047 — Fixpakket v0.12.2 en beveiligingsheaders
**Status:** ✅ Live in v0.12.2 (23-11-2026) · route klein

- [x] Rand van invoervelden naar minstens 3:1 contrast (`--border`, `src/style.css:9`). Nu is het 1,48:1 (WCAG 1.4.11)
- [x] Verkeerde hint "De volgorde wijzig je bij Toon: Alle soorten" aanpassen (`src/main.js:1491`)
- [x] Inlogscherm: gewone tekst in plaats van `Fout: <code>` (`src/main.js:707`), volgens het criterium van CK-023
- [x] Maximum van 200 tekens op de domeinnaam in de app (`src/main.js:1647`), gelijk aan de regels
- [x] `.toel` op petrol zonder opacity, zodat het 4,5:1 haalt (`src/style.css:152`)
- [x] `.cel-nr` niet vet (besluit 21, `src/style.css:564`); Eindverantwoordelijke en Eigenaar even groot
- [x] Lettertype Barlow Semi Condensed lokaal in `public/` in plaats van via Google Fonts (`src/style.css:1`). Gewicht 500 laden of niet meer gebruiken
- [x] Bevestiging bij het verwijderen van het logo (`src/main.js:3056`)
- [x] Opslaan als primaire knop in elk formulier (besluit 40)
- [x] `vercel.json` met beveiligingsheaders: CSP, `frame-ancestors`, `nosniff` en `Referrer-Policy`. De CSP eerst op tst testen, ná het lokaal zetten van het lettertype

### ✅ CK-048 — Laadfouten en toegankelijke formulieren
**Status:** ✅ Live in v0.13.0 (24-11-2026) · route middel

- [x] Een laadfout op Domeinen, Bestuursfuncties en het Domeinenoverzicht toont een melding met "Opnieuw laden", net als Vermogens (`src/main.js:593`, `:988`, `:1558`, `:2813`)
- [x] Inlogscherm: fouten via `zetVeldFout` met `aria-invalid`/`aria-describedby` en een live-region (`src/main.js:667-690`)
- [x] Datumkiezer: de focus blijft op een geldige dag, en Escape blijft werken (`src/keuzelijst.js:183`, `:226-232`)
- [x] Een foutrand op de eigen keuzelijst en de datumkiezer (`src/keuzelijst.js:50-58`)

### CK-049 — AVG-basis vóór ledengegevens
**Status:** Open · grotendeels zonder code (Paul) · **harde poort vóór ledengegevens, naast P0d**

- [ ] Verwerkingsregister (zie ook het punt bij "Na P0e"), met het e-mailadres in `leden/{uid}`
- [ ] Verwerkersovereenkomst met HCA, met Google en Vercel als subverwerkers. Kiezen tussen Vercel Pro (met DPA) en een alternatief
- [ ] Procedure voor inzage, export en verwijdering van een account
- [ ] Datalekprocedure
- [ ] Back-up van Firestore
- [ ] Bewaartermijnen vastleggen
- [ ] Afweging over een DPIA
- [ ] Regio van Firebase Auth noteren (Firestore staat in eur3)
- [ ] Daarna een korte privacyverklaring, met een link in de footer van de app
- [ ] Procedure voor het toekennen en intrekken van de rol `beheerder` (wie mag dat, wanneer intrekken, vastleggen). Nieuw door P0d (analyse v0.13.0, C-2)
- [ ] Hulptekst "geen namen of contactgegevens" bij de omschrijvingsvelden (C-3)
- [ ] De localStorage-sleutel `clubkompas-laatst-actief` (automatisch uitloggen) opnemen in het register (C-5)

### ✅ CK-050 — Beheertabellen gelijktrekken en opruimen
**Status:** ✅ Live in v0.13.0 (24-11-2026) · route middel · het opsplitsen van `main.js` blijft apart (zie `pipeline.md`)

- [x] Dezelfde teksten bij verwijderen, lege toestand en validatie, hetzelfde Enter-gedrag en dezelfde labels op de pijlknoppen in alle beheertabellen (gedeelde helpers)
- [x] Region-landmarks (`<section aria-labelledby>`) en een `h1` per beheerpagina (zie ook "Na CK-044")
- [x] Kolomkoppen blijven voor de schermlezer bestaan in een smalle tabel; de bewerkrij van Domeinen krijgt `role="cell"`
- [x] Kleuren via klassen in plaats van inline `style=` (`SOORT_KLEUR`). Was al gedaan in CK-047
- [x] Dode code weg: `src/counter.js`, `src/assets/*`, `public/icons.svg`, de ongebruikte import, en dode of dubbele CSS. `huidigeRol`/`laadRol` blijven bewust staan: P0d heeft ze nodig voor `zichtbaar()`
- [x] Oudere scripts tonen namen via `veilig()`. `scripts/firestore.rules.migratie` verwijderen of er een waarschuwing in zetten

### ✅ CK-051 — Huisstijlbesluiten (Paul)
**Status:** ✅ Besloten op 23 november 2026 · vastgelegd als besluiten 39–41 in `.claude/specs/CK-046-besluiten.md`

- [x] Kaarten en knoppen blijven vierkant (0–6 px, geen schaduw, lichte rand). De huisstijlregel volgt het ontwerp
- [x] Opslaan wordt een primaire knop (petrol vlak). Gebouwd in CK-047 (v0.12.2)
- [x] Verwijderen blijft `confirm()` met één vaste tekst. De teksten worden gelijkgetrokken in CK-050

### CK-052 — Restpunten uit de analyse v0.12.1
**Status:** Codepunten live in v0.13.0 (24-11-2026); open: console-check en bundelgrootte · toegevoegd op 24 november 2026 · stonden in het eindoordeel maar nog niet in de backlog

- [x] Bij 320 px breed en 400 % zoom laat de vaste paginahoogte weinig ruimte over (M16, `src/style.css:781`, WCAG 1.4.10)
- [x] Het logo mag een SVG zijn. Besloten (Paul, 24-11-2026): SVG weren. De app accepteert en toont alleen PNG, JPG en WebP. De regel in `geldigLogo` is aangepast in P0d (24-11-2026)
- [x] Sessies blijven onbeperkt open. Besloten (Paul, 24-11-2026): automatisch uitloggen na 8 uur zonder klikken of typen, ook over tabbladen heen
- [x] Firebase-console (Paul): zelfregistratie staat uit in test en productie (29-11-2026)
- [x] Hardgecodeerde hex-kleur in de omgevingsbalk via een token laten lopen (`src/style.css:858-860`)
- [x] Besluit 2, tweede deel: `.btn-toevoegen` krijgt dezelfde letterstijl als `.btn` (Paul, 24-11-2026); vorm en kleur blijven
- [ ] De bundel is 659 kB (Vite waarschuwt boven 500 kB). Kleiner maken bij het opsplitsen van `main.js` (zie `pipeline.md`)

## Uit de app-brede kwaliteitsanalyse v0.13.0 (24 november 2026)
Rapporten: `.claude/reports/APP-0.13.0-beveiliging.md` en `APP-0.13.0-analyse.md`, eindoordeel in `APP-0.13.0-eindoordeel.md`. Er zijn geen kritieke en geen hoge bevindingen. De AVG-punten (C-2, C-3, C-5) staan bij CK-049.

### ✅ CK-056 — Fixpakket v0.13.2
**Status:** ✅ Live in v0.13.2 (24-11-2026; v0.13.1 was alleen een versieophoging) · route middel · regels gepubliceerd in test; productie: na `npm run p0d:controle -- --omgeving=productie --droog` door Paul `regels:productie`

- [x] T-1: teksten "via Beheer" alleen voor een beheerder; een lid krijgt "Vraag een beheerder …" (`src/main.js:724`, `:1242`, `:1248`)
- [x] T-2: geen `bindHerlaad` of `enterSlaatOp` met `null` als de gebruiker tijdens het eerste laden wegnavigeert (`src/main.js:1733-1744`, `:3010-3016`)
- [x] T-3: na "Opnieuw laden" op het Domeinenoverzicht gaat de focus naar `#inhoud` als er geen kerncijfer-link is (lid) (`src/main.js:1130`)
- [x] T-5: `bevestigVerwijderen` ook bij Vermogens, onderdelen en het logo (`src/main.js:2378`, `:2841`, `:3260`)
- [x] A-1: de uitlogmelding na 8 uur pas na het tekenen in de live-region zetten, zodat de schermlezer hem voorleest (`src/main.js:833-836`)
- [x] A-2: de datumknop krijgt geen `aria-describedby` of `aria-invalid` terug via `volgAttributen` (`src/keuzelijst.js:40-50`, `:261-262`)
- [x] HS-1: de knoppen in Mijn account worden primair (besluit 40) (`src/main.js:3319`, `:3339`, `:3358`)
- [x] HS-4: `--paneel-top` niet meer inline zetten (`src/main.js:1491`)
- [x] Regels L1: test "beheerder van een andere club" voor alle zeven collecties (`tests/regels.test.mjs:1135-1141`)
- [x] Regels L2: `icoon` alleen uit de vaste lijst; geen stuur-, nul-breedte- of bidi-tekens in de namen van profiel, bestuursfuncties en domeinen (`firestore.rules:194-219`)
- [x] Regels L3: `bevat` alleen op een overkoepelend domein (`firestore.rules:178-180`)
- [x] Headers L4: `Permissions-Policy` en `Strict-Transport-Security` in `vercel.json`. `frame-src` en `firebaseio` blijven staan tot een test van inloggen en e-mail wijzigen zonder die twee is gedaan
- [x] Scripts L8/L9: `firestore.rules.migratie`, `.voor-P0c` en `.voor-P0d` naar `scripts/archief/`; drie regels in `migreer-club.mjs` via `veilig()`
- [x] Firebase-console (Paul, L6): zelfregistratie uit en bescherming tegen e-mailenumeratie aan, in test en productie (29-11-2026). De aparte melding voor `auth/user-not-found` is weg (CK-180, 29-11-2026)
- [x] Google Cloud-console (Paul, L6): de API-key in test en productie beperkt tot Cloud Firestore API, Identity Toolkit API en Token Service API; Application restrictions bewust op None, want de datascripts loggen vanaf de Mac in met dezelfde key (29-11-2026)

Later, bij het opsplitsen van `main.js`: de bundel (712 kB), HS-2/3/5/6, A-3 t/m A-6, T-6 en T-7 (zie `APP-0.13.0-analyse.md`).

### ✅ CK-057 — Fixpakket uit de gerichte analyse van v0.13.3
**Status:** ✅ Live in v0.13.4 (24-11-2026), regels gepubliceerd in test en productie · route klein (de regels veranderen: regeltests draaien, en Paul publiceert opnieuw) · rapport: `.claude/reports/APP-0.13.3-analyse.md` (geen kritieke punten; CK-056 loste 12 van de 15 punten volledig op)

- [x] N-4 (procedure, belangrijk; droge controle in test: alles klopt): de regels toetsen het hele document. Een oud domein met een afwijkend pictogram of een onzichtbaar teken in de naam is daardoor niet meer te bewerken. Draai in productie `npm run p0d:controle -- --omgeving=productie --droog` (de regels staan daar al) en herstel afwijkingen. Doe dit vóór elke volgende `regels:productie`
- [x] N-2: een overkoepelend domein met `bevat` omzetten naar pijler of ondersteunend geeft "geen toestemming". Haal `bevat` bij die wijziging weg (`deleteField`) (`src/main.js:~1985`, `firestore.rules:233`)
- [x] N-1: de regex sluit nog niet alles uit: U+2028/2029, U+FEFF, C1 (0080–009F), U+00AD, U+2060–2064 en U+061C komen erdoor. Gebruik `[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}]*` in de regels, de app en het controlescript (in de emulator getest)
- [x] N-5: de melding voor emoji met een ZWJ (zoals 👨‍👩‍👧) noemt dat zo'n emoji niet kan
- [x] N-3: snel weg en terug (A→B→A) bindt de oude render zijn listeners op de nieuwe lijst. Leg het lijst-element vast vóór de eerste `await` (`src/main.js:1741`, `:3018`)
- [x] N-6: de L1-test krijgt een positieve controle: de eigen beheerder mag het wel (`tests/regels.test.mjs`)
- [x] N-7: `.claude/docs/CK-044-technisch.md:55`, `:72` (`--paneel-top`) en het commentaar in `src/keuzelijst.js:38` bijwerken

---

### ✅ CK-170 — Beheer → Activiteiten
**Status:** ✅ getest op tst (25 november 2026), versie 0.14.0, regels in test en productie · route groot (nieuw datamodel en nieuwe regels) · docs: `.claude/docs/CK-170.md` · spec: `.claude/specs/CK-170-activiteiten.md`

- [x] Collectie `activiteiten` met `naam`, `soort`, `begindatum`, `einddatum`, `vermogenIds` (lijst, nu precies 1) en `commissieId`; regels en 152 regeltests groen
- [x] Beheerpagina met filter op soort, module `src/activiteiten.js`, pictogram `kalender`
- [x] Verwijderblokkade in Vermogens en Commissies (alleen in de app; restrisico aanvaard)
- [ ] Paul: regels publiceren met `npm run regels:test`, dan app op tst controleren, daarna `npm run regels:productie`
- [ ] Browsercontrole: 320-400 px (kolomafstand in het smalle raster), toetsenbord, zoom 200%

**Vervolgpunten:**
- Meerdere vermogens per activiteit (Paul twijfelt; het model is er klaar voor, de regels en de keuzelijst moeten dan verruimd worden)
- Activiteiten toevoegen vanaf andere schermen (de module is daarvoor bedoeld)
- CK-171: activiteiten per vermogen bekijken (`laadActiviteitenVanVermogen` bestaat al)
- Een omschrijving bij een activiteit, pas na een AVG-besluit en compliance-controle
- `geldigeDatum` laat datums toe die niet bestaan (zoals 2027-02-31) en jaar 0000; aanscherpen in de regels en `onderdelen.js`
- `aria-required` in de hele app (WCAG 3.3.2)
- Kleine punten uit de controle: groene melding wissen bij een geblokkeerde verwijdering, `aria-describedby` op de uitgeschakelde toevoegknop, unittests voor `activiteitBezet`, `sorteerActiviteiten` en `geldigeActiviteit`, extra regeltests uit het beveiligingsrapport (bevinding 3)

---

### ✅ CK-172 — Uitvoeringen van een activiteit
**Status:** ✅ live in v0.15.0 (25 november 2026), regels in test en productie, test omgezet · route groot (nieuw datamodel, nieuwe regels, omzetscript) · docs: `.claude/docs/CK-172.md` · spec: `.claude/specs/CK-172-uitvoeringen.md`

- [x] Een activiteit heeft geen datums meer; die staan per keer in `clubs/{clubId}/uitvoeringen` (`activiteitId`, `begindatum`, `einddatum`). Uitklappaneel in Beheer → Activiteiten, nieuwe volgorde van de lijst, mee verwijderen; regels en 177 regeltests groen
- [x] Omzetscript `npm run uitvoeringen:omzetten` (alleen `--droog` in productie)
- [x] Paul: `npm run regels:test`, omzetscript op test (droog, echt, droog: "Niets te doen"), `npm run regels:productie`
- [ ] Browsercontrole: 320 px, toetsenbord, zoom 200%

**Voor CK-160 (seizoensplanner):** uitvoeringen opvragen uit `clubs/{clubId}/uitvoeringen` op `begindatum`, en wezen (een uitvoering zonder activiteit) overslaan.

**Doorlopende activiteiten (Paul, 25-11-2026):** iets wat het hele seizoen loopt, krijgt één uitvoering per seizoen, van de start tot het eind van het seizoen. Er komt geen apart soort, en een lege einddatum blijft "één dag" betekenen. Later komt er eventueel een knop "Hele seizoen", die de datums uit het seizoen invult (bij CK-161). Kijk eerst of zoiets niet eigenlijk een vermogen is, zoals trainingen of de competitie.

---

### Begrippen: activiteit, werkproces, termijn (Paul, 25-11-2026)
Dit is een afspraak voor het model, geen bouwwerk:
- **Activiteit** (M2): iets wat de club organiseert op een datum of in een periode, zoals de ALV, een open dag, een toernooi of een clinicreeks. Een activiteit heeft uitvoeringen en staat in de seizoensplanner.
- **Werkproces** (P2 Workflows, CK-053–055; F0, CK-150–152): een vaste reeks stappen die begint bij een gebeurtenis, zoals een lid inschrijven of uitschrijven, of een vrijwilliger aanmelden. Een werkproces heeft geen datum en staat dus niet in de planner. Het hoort bij een vermogen, zoals Ledenadministratie.
- **Termijn**: een vaste datum die bij een werkproces hoort, zoals de uiterste opzegdatum of het moment dat de contributie wordt geïnd. Een termijn is een activiteit van de soort "Termijn", met één uitvoering. Zo staat hij in de planner. Bij P2 koppel je later een termijn aan het werkproces, bijvoorbeeld "Uiterste opzegdatum" aan "Lid uitschrijven".

### ✅ CK-174 — Uitvoeringen beheren in het formulier van de activiteit
**Status:** ✅ live in v0.16.0 (25 november 2026), getest op tst · route middel (er veranderen geen regels en er is geen nieuw datamodel) · docs: `.claude/docs/CK-174.md` · spec: `.claude/specs/CK-174-uitvoeringen-in-formulier.md`

- [x] Het blok Uitvoeringen staat in het formulier voor een nieuwe activiteit en in het bewerkformulier. Daar staan ook de volgordeknop en één Opslaan, die alles in één batch bewaart. Annuleren draait alles terug.
- [x] Het uitklappaneel is weg.
- [x] Haal je opgeslagen uitvoeringen weg, dan vraagt de app één bevestiging.
- [x] Een lege regel geeft een fout.
- [x] 194 regeltests zijn groen.
- [x] Paul: getest op tst, alles werkt.

---

### CK-179 — Verbeterwensen per pagina en geen omschrijvingen meer
**Status:** ✅ live in v0.19.0 (26 november 2026), getest op tst door Paul · regels in test en productie · route groot (regels veranderen, opruimscript voor bestaande data) · wensen en besluiten van Paul in de sessie van 26-11-2026

- [x] Domeinenoverzicht: elk kaartje toont alleen pictogram, naam, soort en eindverantwoordelijke. Het kerncijfer Vermogens, de vermogenstelling, de omschrijving en de hashtag zijn weg.
- [x] Vermogensoverzicht: de tellingen ("12 vermogens", "zonder vermogens") staan niet meer in de sectiekoppen.
- [x] Club: overzicht als tabel (logo, clubnaam, afkorting, seizoen) met een Bewerken-knop; bewerken in het venster, het logo hoort bij het clubprofiel en wordt pas bij Opslaan bewaard.
- [x] Commissies, Projecten en Samenwerkingen: "Eigenaar" heet nu "Eerste aanspreekpunt" (het veld blijft `bestuursfunctieId`).
- [x] Domeinen (beheer): de kolom "Vermogens" heet "Bevat"; een overkoepelend domein met `bevat` linkt naar Projecten of Samenwerkingen, met het aantal.
- [x] Bij het openen van een venster staat de focus op het venster zelf; er wordt geen veld gekozen of geselecteerd.
- [x] Waarden tonen als gewone tekst, niet als rond label (soort, status, activiteitsoort, voorbij/bezig).
- [x] Geen omschrijvingen meer bij domeinen, commissies, projecten en samenwerkingen (besluit Paul: data zo veel mogelijk in vaste velden, zonder willekeur). De regels weigeren een nieuwe of gewijzigde omschrijving; een oude mag alleen ongewijzigd blijven staan en gaat weg zodra je in de app opslaat.
- [x] Opruimscript `npm run omschrijvingen:opruimen -- --droog` (`scripts/ruim-omschrijvingen-op.mjs`) haalt de oude omschrijvingen definitief weg; de droogtest toont de teksten.
- [x] 198 regeltests groen (4 nieuwe voor CK-179); build groen. Niet in de browser gecontroleerd (inloggen doet Paul).
- [x] Paul: regels gepubliceerd in test en productie (26-11-2026).
- [x] Paul: `npm run omschrijvingen:opruimen -- --droog`, daarna zonder `--droog`, in test en daarna in productie. (gedaan op 10-12-2026)
- [x] Paul: getest op tst, tevreden.
- [ ] Later (na het opruimen in test en productie): `omschrijving` uit `hasOnly` in de regels halen.

---

### CK-177 — Rustiger beheerschermen en formulieren
**Status:** ✅ live in v0.18.0 (26 november 2026); op verzoek van Paul live gezet vóór een test op tst · route klein (alleen vormgeving, geen regels of datamodel) · besluiten van Paul in de sessie van 26-11-2026

- [x] Tabellen: kolomkop in een witte balk, kop/rij/plusregel overal 49px, knopjes 32×32 recht onder elkaar, toevoegen via een plusregel onder de tabel (Vermogens: per domein, met dat domein al ingevuld).
- [x] Uitvoeringen als tabel in het venster, met keuzerondjes Nieuwste/Oudste eerst.
- [x] Venster: twee vaste kolommen (760px, één veld: 480px), knoppen rechtsonder (Annuleren, dan Opslaan), titel 18px.
- [x] Tekst minimaal 16px; veldlabels en de menukopjes OVERZICHT/BEHEER 14px; sectiekoppen en venstertitels 18px. Geen vet, behalve het actieve menu-item, de huidige kruimel en KOMPAS.
- [x] Invoervelden: lichtgrijs vlak zonder rand, licht kader bij hover en focus, rood kader bij een fout, lege waarde grijs.
- [x] Hints: tekstveld "Bijv. …", keuzelijst "Kies een …" (verplicht) of "Geen …" (mag leeg), "(optioneel)" in het label van vrije velden; verplichte velden krijgen vanzelf `aria-required`.
- [x] Filters heten "Alle <onderdeel>"; tooltips alleen bij muisover; geen focusring na sluiten of opslaan (`stilFocus`).
- [ ] Paul: nog nalopen op live/tst, ook in Safari.

**Bewuste afwijking van WCAG 2.1 AA (besluit Paul, 26-11-2026), vastleggen bij CK-049/toegankelijkheid:**
- Invoervelden hebben geen rand met 3:1 contrast (1.4.11); het lichtgrijze vlak en het label maken het veld herkenbaar.
- Het focuskader van een veld is licht (2.4.7): goed te zien met de muis, zwak met het toetsenbord, vooral bij keuzelijsten (geen cursor).
- Na sluiten of opslaan staat de focus zonder ring op het knopje; bij de volgende toets komt de ring terug.
- Labels en kolomkoppen onderscheiden zich alleen nog door hoofdletters en kleur (geen vet, weinig verschil in grootte).
Bij een toegankelijkheidscontrole of klacht dit besluit opnieuw bekijken.

---

### CK-178 — Rij-kaartjes op de telefoon passen niet
**Opgelost in CK-229, live in v0.56.0 (19-12-2026).**
**Status:** nieuw (26 november 2026) · route klein · bestond al in v0.17.0, niet veroorzaakt door CK-177

- [ ] Op een telefoon (375px) zijn de rijen in Domeinen, Activiteiten, Projecten en Bestuursfuncties breder dan het scherm (bijv. 390px in een ruimte van 303px); de prullenbak valt half buiten beeld.
- [ ] In die kaartjes staat veel lege ruimte tussen de naam en de regel eronder.
- [ ] Controleren op 320px en 375px, ook Vermogens, Commissies en Samenwerkingen.

---

### CK-176 — Toevoegen en bewerken in een venster (met CK-175)
**Status:** ✅ live in v0.17.0 (26 november 2026), getest op tst · route middel (er veranderen geen regels en er komt geen nieuw datamodel) · docs: `.claude/docs/CK-176.md` · spec: `.claude/specs/CK-176-venster.md`

- [x] Op alle vijf de beheerschermen gebeuren toevoegen en bewerken in een `<dialog>`-venster. Je sluit het met Esc, ✕ of Annuleren. Een klik op de achtergrond sluit het niet. Op een telefoon vult het venster het hele scherm.
- [x] CK-175: de velden staan naast elkaar, in kolommen van minstens 280px.
- [x] 194 regeltests zijn groen. In de browser is gecontroleerd: Activiteiten (ook op de telefoon) en Domeinen.
- [ ] Paul: op tst Vermogens, Projecten, Commissies en Bestuursfuncties testen, plus Safari.

---

### CK-173 — Soort "Termijn" voor activiteiten
**Status:** nog in te plannen · route klein tot middel (de vaste lijst in de regels en in de app verandert, maar er komt geen nieuw datamodel)

- [ ] De soort `termijn` ("Termijn", voor deadlines en vaste momenten) komt in `ACTIVITEIT_SOORTEN` (`src/activiteiten.js`) en in de vaste lijst van `geldigeActiviteit` (`firestore.rules`). Er komen regeltests bij.
- [ ] De regels gaan eerst naar test en daarna naar productie, vóór de app.
- [ ] Later, bij P2: een termijn koppelen aan een werkproces.

---

## Uit de codereview van src/ v0.19.2 (27 november 2026)
Rapporten: `.claude/reports/APP-0.19.2-codereview.md` (vijf bevindingen in code die er al was) en `APP-0.19.2-beveiliging.md` (geen kritieke, hoge of middelzware punten, 3 lage: L1 nieuw, L2 staat al bij CK-052, L3 is geaccepteerd).

### CK-180 — Fixpakket uit de codereview v0.19.2
**Status:** gebouwd (27-11-2026) · route klein · open: Paul test op tst · toegevoegd op 27 november 2026

- [x] ~~Na een time-out (15 s) zegt de app "mislukt", terwijl het opslaan toch kan lukken~~ (`src/main.js:481`). Geen wijziging nodig (27-11-2026): de melding bij `tijd-op` zegt al dat je eerst moet kijken of je wijziging is opgeslagen, voordat je het opnieuw probeert
- [x] ~~Twee beheerders die tegelijk iets toevoegen, krijgen hetzelfde volgnummer~~ (`src/vermogens.js:145`). Geen wijziging nodig (27-11-2026): de pijlknoppen wisselen op plaats en nummeren de hele lijst opnieuw van 1 tot n. Een dubbel nummer verdwijnt dus bij de eerste keer verschuiven, en tot dan staan de twee items op naam
- [x] ~~Herordenen loopt vast bij meer dan 500 items~~ (`src/main.js:214`). Geen wijziging nodig (27-11-2026): een pijlknop wisselt twee buren en schrijft alleen de nummers die veranderen, meestal 2. Meer dan 500 schrijfacties komen in de praktijk niet voor
- [x] Klein: in de keuzelijst kun je met PageDown en Enter een uitgeschakelde optie kiezen. Opgelost (27-11-2026): `kies()` slaat een uitgeschakelde optie over (`src/keuzelijst.js:179`)
- [x] Klein: in de datumkiezer wordt een jaartal onder 100 ongemerkt 19xx. Opgelost (27-11-2026): `leesTekst` controleert ook het jaar, dus 01-03-0027 geeft nu de melding voor een ongeldige datum (`src/keuzelijst.js:231`)
- [x] Beveiliging L1 (laag): een lokale build met productiegegevens startte als "Productie", zonder balk en zonder stop. Opgelost (27-11-2026, besluit Paul: laten stoppen): een lokale build (niet op Vercel) tegen productie stopt nu met het scherm "Gestopt: deze testbuild wijst naar de echte clubdata", behalve met `--mode productie`. Een ontbrekende sleutel in `.env.test.local` stopt ook. Builds op Vercel veranderen niet (`src/omgeving.js`, 4 nieuwe tests, 200/200 groen)
- [x] Beveiliging L2 (laag): het inlogscherm meldde apart "Geen account gevonden met dit e-mailadres" en "Wachtwoord klopt niet". Opgelost (29-11-2026): bij `auth/user-not-found`, `auth/wrong-password` en `auth/invalid-credential` staat nu steeds "E-mailadres of wachtwoord klopt niet." (`src/main.js`, inloggen). In de Firebase-console (Paul, 29-11-2026): Email enumeration protection aan, zelfregistratie en zelf verwijderen uit, in test en productie

## Huisstijl v0.12 (29 november 2026)

### CK-181 — App en huisstijl gelijktrekken (v0.11 → v0.12)
Per verschil gekozen welke versie leidend is (Paul, 29-11-2026).
- [x] Huisstijl aangepast naar de app (concept v0.12 in het ontwerpsysteem Huisstijl HCA): zijmenu met oranje lijn bij het gekozen item, kruimelpad, KOMPAS vet in de titel, kopbalk zonder toelichting, tekst op schermen minimaal 16px, veldlabels 14px, kopbalknaam 18px in hoofdletters, niets vet, hoofdletters op knoppen en labels, opslaanknop petrol, verwijderknop rood bij aanwijzen, witte vensterkop, invoervlak en omgevingskleuren, bevestigingsmelding petrol
- [x] App aangepast naar de huisstijl (v0.19.5): lettertypelijst met D-DIN, kerncijfers 28px niet vet, foutkleur donkerrood, geen schaduwen, rechte hoeken, eigen kleuren opgeruimd, meldingen als wit vlak met lijn van 4px
- [x] ~~Nog open: titel (plek en kleur), voetregel (slogan, datum), menupictogrammen (eigen set of HCA-pictogrammen)~~ Vervallen: alle drie niet meer actueel (Paul, 11 december 2026). Titel, voetregel en de eigen set menupictogrammen blijven zoals ze nu zijn
- [ ] Richtlijn Huisstijl in Word bijwerken naar v0.12 (domein Communicatie). Die is leidend; het ontwerpsysteem loopt nu voor
- [x] HCA Huisstijlboek (artifact) van v0.6 naar v0.12; huisstijlregels voor de pipeline-agents in `.claude/huisstijl.md`, ontwerp- en huisstijl-medewerker verwijzen ernaar (29-11-2026)
- [ ] Projectdocument Richtlijn Huisstijl in het Claude-project Hockey Club Alphen vervangen door de README van het ontwerpsysteem Huisstijl HCA (https://claude.ai/artifact/15d8bvTvm223z6titLPwm4); de oude tekst v0.12 staat in `.claude/archief/` (Paul)
- [ ] PDF van het Huisstijlboek opnieuw maken

## Nieuwe wensen (december 2026)

### CK-182 — Rollen en e-mailadressen bij commissies (Platform-laag P0, masterdata)
**Status:** uitgewerkt, besluiten genomen (4 december 2026) · **live in v0.20.2 (4 december 2026), regels in test en productie** (testlijst: `.claude/reports/CK-182-eindoordeel.md`) · route groot, ingekort (twee nieuwe collecties, nieuwe regels, e-mailadressen) · spec en besluiten: `.claude/specs/CK-182-commissierollen.md` · docs: `.claude/docs/CK-182.md`

*Als beheerder wil ik bij een commissie een primair e-mailadres en rollen uit een eigen clublijst vastleggen, met eventueel een eigen adres per rol, zodat duidelijk is welke taken er zijn en hoe je ze bereikt. Het werkt zoals uitvoeringen bij activiteiten: een blok in het formulier en één keer Opslaan.*

Besluiten van Paul: een verdiepend e-mailadres is een specifieker adres voor die rol en mag leeg blijven; geen persoon bij een rol; alleen clubadressen, elk lid mag ze technisch lezen; de rolnaam komt uit een lijst die de club zelf beheert; elke commissie heeft een eigen volgorde van haar rollen.

- [x] Paul: de inhoudelijke keuzes gemaakt (4 december 2026)
- [x] Paul: akkoord op de route en de bouw (4 december 2026)
- [x] Beheer → Commissierollen: lijst zoals Bestuursfuncties (collectie `commissierollen`: `naam`, `volgorde`); een rol in gebruik kan niet weg
- [x] Commissie: primair e-mailadres (optioneel), in de lijst in een eigen kolom (v0.20.1)
- [x] Collectie `rolkoppelingen` (`commissieId`, `commissierolId`, `email`, `volgorde`): de rol bij een commissie, met een verwijzing in plaats van een gekopieerde naam
- [x] Blok Rollen in het venster: kiezen uit de lijst, wijzigen, ordenen met ↑/↓ en weghalen, samen met de commissie in één batch
- [x] Een commissie verwijderen haalt haar koppelingen mee weg; een commissie met activiteiten blijft geblokkeerd
- [x] Projecten en Samenwerkingen veranderen niet (eigen regelfunctie voor commissies, met tests)
- [x] Regeltests, met 30 verschillende rollen in één batch (229 tests groen)
- [ ] Op tst 11 nieuwe rollen tegelijk opslaan
- [x] Regels in test gepubliceerd (4 december 2026)
- [x] Uitrol productie: regels vóór de app (4 december 2026); geen omzetscript nodig, de club vult de lijst zelf

### CK-183 — Eén lijst Rollen (Platform-laag P0, masterdata)
**Status:** **live in v0.21.0 (4 december 2026), getest op tst door Paul; regels en omzetscript in test en productie gedraaid** · route middel (veld erbij, regels, omzetscript) · spec en besluiten: `.claude/specs/CK-183-rollen.md` · docs, uitrol en testlijst: `.claude/docs/CK-183.md`

*Als beheerder wil ik alle rollen van de club in één lijst beheren en per rol aangeven of het ook een bestuursfunctie is, zodat ik niet twee bijna gelijke lijsten bijhoud.*

Besluiten van Paul: Bestuursfuncties en Commissierollen worden Beheer → Rollen, met het pictogram van Bestuursfuncties; een vinkje per rol voor bestuursfunctie; de keuzelijst bestuursfunctie blijft overal bestaan; Voorzitter van het bestuur en van een commissie is dezelfde rol.

- [x] Paul: één rol bij dezelfde naam (4 december 2026)
- [x] Paul: akkoord op de specificatie en de bouw
- [x] Scherm Rollen met vinkje; oude schermen en menu-items weg
- [x] Keuzelijsten bestuursfunctie tonen alleen rollen met vinkje
- [x] Verwijderen en uitvinken geblokkeerd zolang de rol in gebruik is
- [x] Regels en regeltests
- [x] Omzetscript `npm run rollen:omzetten` (met `--droog`), voegt dubbele namen samen
- [x] Uitrol per omgeving: regels, script, app (4 december 2026)
- [ ] Later: oude collectie `bestuursfuncties` opruimen

### CK-184 — Maildomein van de club en duidelijker woorden bij e-mailadressen (Platform-laag P0)
**Status:** live in v0.22.0 (5 december 2026), getest op tst door Paul, regels in test en productie · route klein (één veld, kleine regelwijziging)

*Als beheerder wil ik dat e-mailadressen bij commissies en rollen op het domein van de club eindigen, zodat er geen privéadressen in clubKOMPAS komen.*

Besluiten van Paul: "Algemeen e-mailadres" (commissie) en "Eigen e-mailadres" (rol); het domein is een instelling per club, niet vast in de app.

- [x] Teksten in het venster van een commissie aangepast
- [x] Beheer → Club: veld Maildomein (`instellingen/profiel.maildomein`, leeg = geen controle)
- [x] App weigert nieuwe of gewijzigde adressen buiten het domein; opgeslagen adressen blijven toegestaan
- [x] Regels en regeltests (242 groen)
- [x] Uitrol: regels en app in test en productie (5 december 2026)
- [x] Paul: in productie bij Beheer → Club het maildomein `hcalphen.nl` invullen (5 december 2026)
- Bewust niet: controle in de Firestore-regels (kost bij elke schrijfactie een extra documentlezing)

### CK-187 — Organogram onder Overzicht (Platform-laag P0, alleen lezen)
**Status:** gebouwd op `test` (5 december 2026), nog niet getest door Paul · route middel (één scherm, geen nieuwe gegevens of regels)

*Als lid wil ik in één plaat zien welke bestuursfunctie welke domeinen en commissies aanstuurt, en welke rollen een commissie heeft.*

Bron: mockup "Het organogram HCA" (schets 4; artifact opgeruimd 10-12-2026). Besluit Paul: eerst bouwen met de gegevens die er al zijn.

- [x] Overzicht → Organogram: Leden (ALV) → Bestuur → per bestuursfunctie een kolom met zijn domeinen en commissies; per commissie uitklapbaar de rollen
- Geen kerncijfers en geen aantallen onder de bestuursfuncties (besluit Paul)
- [x] Vermogensoverzicht: domeinblokken als de witte vlakken in het organogram; titel zoals Projecten/Samenwerkingen (pictogram, naam in petrol hoofdletters, verantwoordelijke rechts in grijs), geen petrol balk; vermogens en onderdelen als regels met dunne lijntjes; "in voorbereiding" achter de projectnaam (Paul, 9 december 2026)
- [x] Kerncijfers bovenaan het organogram (eerder weggehaald, nu terug met andere cijfers): Bestuursfuncties, Commissies, Rollen in commissies, Projecten (lopend en in voorbereiding), Samenwerkingen; elk een link naar Beheer (Paul, 9 december 2026)
- Idee voor later: kerncijfer "Rollen open" zodra rollen aan personen gekoppeld zijn (nu niet te tellen)
- [x] Overzichten gelijk aan Beheer: regels 46px en 12px binnenruimte; 8px tussen de blokken; onder titels en tabelkoppen de dunne lichte lijn (2px en petrol geprobeerd, teruggezet); verantwoordelijke onder de titel; lijntje onder de laatste regel alleen bij lege ruimte eronder (Paul, 9 december 2026)
- [x] Tabbladen Domeinen en Commissies (zelfde stijl als op Beheer → Club; eerst knoppen "Tonen tot"): Domeinen óf Commissies, nooit samen; standaard Domeinen; rollen via klik op een commissie (Paul, 9 december 2026; was Commissies of Rollen)
- [x] Overkoepelende domeinen (Projecten, Samenwerkingen) niet in een kolom maar in een eigen strook "Overkoepelend" onder de boom; per domein de lopende projecten (en die in voorbereiding) of de samenwerkingen, elk met wie verantwoordelijk is; alleen bij Domeinen (Paul, 9 december 2026)
- [x] Kolomkoppen zonder het woord "Bestuurslid" (Hockey, Accommodatie, Hospitality), zodat ze even hoog blijven; de schermlezer hoort de volledige naam (Paul, 9 december 2026)
- [x] Domeinen in de kolommen rustig: gewone letters, zwarte tekst (Paul, 9 december 2026)
- [x] Domeinen en commissies zonder (bestaande) bestuursfunctie in een grijze kolom "Zonder bestuursfunctie"
- [x] Alle bestuursfuncties naast elkaar; per kolom een lichtgroen blok met de naam in een witte balk en de inhoud op een wit vlak daaronder (zoals de tabel op Beheer → Club) (zoals de tabel op Beheer → Club)
- Huisstijlbesluit Paul (5 december 2026): de petrol balk met oranje streep niet voor herhaalde elementen zoals kaartjes of kolommen. Later in CK-188 aangescherpt: alleen nog de titelbalk. Varianten wit, lichtgrijs en grijs met witte letters voor alle sectiekoppen bekeken en afgewezen
- [x] Oranje lijn onder de titelbalk en de sectiekoppen van 4 naar 3 pixels (Paul, 5 december 2026)
- [x] Paul test op tst (12 december 2026), live in v0.36.0
- Later (eigen CK, route groot, nieuwe velden en regels): commissie onder een domein in plaats van direct onder een bestuursfunctie; lijn en teamsoort per rol met filters; status per rol (bezet, vacature, waarneming); "naam is voorstel"; commissies van de ALV (zoals de kascommissie)

### CK-188 — Rustiger koppen en tabellen (huisstijl)
**Status:** gebouwd op `test` (5 december 2026), nog niet getest door Paul · route klein (alleen CSS)

*Als gebruiker wil ik minder herhaling van de petrol balk met oranje streep, zodat het scherm rustiger is en de inhoud opvalt.*

Besluit Paul na voorbeelden (wit, lichtgrijs, grijs met witte letters, alleen organogram): koppen als witte balk in het lichtgroene vlak, zoals de kolommen van het organogram.

- [x] Sectieblok helemaal lichtgroen; sectiekop een witte balk met petrol tekst en petrol onderlijn van 2px, groen erboven en ernaast
- [x] Sectiekop als paginatitel (h1 op de beheerpagina's) groter: 24px
- [x] Tabellen zonder buitenrand; lijnen tussen de rijen, onder de kolomkop en boven de plusregel blijven
- [x] Telefoon: smallere groene rand (12px)
- [x] Organogram in dezelfde opbouw: kolomkop wit met petrol onderlijn, groen ertussen, inhoud op wit zonder buitenrand met lijntjes tussen de regels; Leden en Bestuur alleen met onderlijn
- [x] Onderlijn sectiekop 2px (Paul)
- [x] Sectiekop 50px; kolomkop, rijen en plusregel van de tabellen 46px (was 49px), gemeten op alle beheerpagina's (Paul)
- [x] Invoervelden, keuzelijsten en datumvelden 46px (was 38px); velden in de tabel met uitvoeringen blijven 32px (Paul)
- [x] Sectiekop en kolomkoppen van het organogram uiteindelijk weer petrol met oranje lijn van 3px, binnen het lichtgroene blok (Paul, 9 december 2026; varianten wit en lichtgroen met petrol onderlijn bekeken); ook Leden in het organogram. Bestuur als wit blok met dunne rand, zoals de knop Rollen
- [x] Knoppen 46px (Annuleren, Opslaan, Inloggen, Opnieuw laden, Tonen tot); pictogramknopjes in de rijen blijven 32px (Paul)
- [x] Huisstijlregels voor de agents (`.claude/huisstijl.md`) bijgewerkt
- [x] Gecontroleerd: Club, Domeinen, Domeinenoverzicht, Vermogensoverzicht, donker thema, telefoon (375px)
- [x] Paul test op tst (12 december 2026), live in v0.36.0
- [ ] Ontwerpsysteem Huisstijl HCA en de Word-richtlijn bijwerken (sectiekop, tabel zonder buitenrand, oranje lijn 3px)
- Niet opgelost: op de telefoon lopen de rijen nog buiten het vlak; dat is CK-178 en bestond al

### CK-190 — Thema's bij samenwerkingen (Platform-laag P0, masterdata)
**Status:** live in v0.26.0 (11 december 2026) · route groot (nieuwe collectie en Firestore-regels)

*Als beheerder wil ik bij een samenwerking haar thema's (onderdelen) vastleggen, elk met een eerste aanspreekpunt, omdat elke samenwerking andere onderdelen kent.*

Besluiten van Paul (11 december 2026): thema's bestaan alleen binnen één samenwerking, zoals uitvoeringen bij een activiteit (geen clublijst onder Keuzelijsten); een thema heeft een naam en een eerste aanspreekpunt (een rol uit de clublijst Rollen); geen omschrijving; thema's zijn alleen zichtbaar in Beheer, niet op het organogram of het Vermogensoverzicht. Het eerste aanspreekpunt van een thema mag leeg blijven, net als bij een samenwerking.

- [x] Paul: patroon, gegevens en zichtbaarheid gekozen (11 december 2026)
- [x] Paul: go voor de bouw (11 december 2026)
- [x] Onderliggende collectie per samenwerking (`naam`, eerste aanspreekpunt als verwijzing naar een rol, `volgorde`), zoals `uitvoeringen` bij activiteiten
- [x] Blok Thema's in het venster van een samenwerking: tabel met plusregel, toevoegen, wijzigen, ordenen met ↑/↓ en weghalen, samen met de samenwerking in één batch opslaan (alles 46px)
- [x] Tabel Samenwerkingen: kolom met het aantal thema's
- [x] Een samenwerking verwijderen haalt haar thema's mee weg; een rol die als aanspreekpunt van een thema in gebruik is, kan niet weg
- [x] Firestore-regels (alleen beheerder schrijft, elk lid leest) en regeltests in de emulator (9 nieuw, 252 groen); Projecten en Commissies veranderen niet
- [x] Regels eerst in test en productie (gepubliceerd 11 december 2026), dan de app
- [x] Doc `.claude/docs/CK-190.md`, CHANGELOG
- [x] Paul test op tst (11 december 2026), live in v0.26.0

### CK-191 — Mijlpalen bij projecten (Platform-laag P0, masterdata)
**Status:** live in v0.27.0 (11 december 2026) · route groot

*Als beheerder wil ik bij een project mijlpalen vastleggen, elk als tussenresultaat of eindresultaat met een datum en een korte beschrijving, zodat ik zie wat er wanneer af moet zijn.*

Besluiten van Paul (11 december 2026): de onderliggende onderdelen van een project heten **Mijlpalen** (niet Termijn, dat is al de vaste datum bij een werkproces, CK-173; niet Uitvoeringen, dat zijn de data van een activiteit). Een mijlpaal heeft een **soort** (**Tussenresultaat** of **Eindresultaat**; niet "deadline", omdat het gaat om wat af moet zijn), een **datum** en een **beschrijving**. Een project heeft **maximaal één Eindresultaat**. Mijlpalen bestaan alleen binnen één project, net als thema's bij een samenwerking (CK-190). De tabel Projecten krijgt een kolom met de **eerstvolgende mijlpaal** (datum en soort).

Ook besloten door Paul (11 december 2026):
- Beschrijving: één korte regel van maximaal 120 tekens, zonder namen of persoonsgegevens. Dit is een uitzondering op "geen omschrijvingen bij projecten"; vastleggen als besluit (AVG en rust).
- Datum verplicht; volgorde in het venster op datum (geen ↑/↓).
- Mijlpalen alleen zichtbaar in Beheer, net als thema's; niet op het organogram of het Vermogensoverzicht.
- Geen eerste aanspreekpunt per mijlpaal.

- [x] Paul: naam Mijlpalen gekozen (11 december 2026)
- [x] Paul: soorten Tussenresultaat en Eindresultaat, maximaal één Eindresultaat, kolom eerstvolgende mijlpaal (11 december 2026)
- [x] Paul: beschrijving max. 120 tekens, datum verplicht, volgorde op datum, alleen in Beheer, geen aanspreekpunt (11 december 2026)
- [x] Paul: go voor de bouw (11 december 2026)
- [x] Onderliggende collectie per project (`projectId`, `soort` tussenresultaat|eindresultaat, `datum`, `beschrijving`), zoals `themas` bij samenwerkingen
- [x] Blok Mijlpalen in het venster van een project: tabel met plusregel, toevoegen, wijzigen en weghalen, samen met het project in één batch opslaan (alles 46px)
- [x] Tabel Projecten: kolom met de eerstvolgende mijlpaal (datum en soort)
- [x] Maximaal één Eindresultaat per project: controle in het venster (melding bij het veld); de regels kunnen dit niet afdwingen, de app wel
- [x] Een project verwijderen haalt zijn mijlpalen mee weg (bevestiging noemt het aantal)
- [x] Firestore-regels (alleen beheerder schrijft, elk lid leest, vaste velden, soort tussenresultaat of eindresultaat, geldige datum, beschrijving begrensd) en regeltests in de emulator; Samenwerkingen en Commissies veranderen niet (260 regeltests groen)
- [x] Regels eerst in test en productie (gepubliceerd 11 december 2026), dan de app
- [x] Doc `.claude/docs/CK-191.md`, CHANGELOG
- [x] Paul test op tst (11 december 2026), live in v0.27.0

### CK-192 — Uitleg achter een knop in de vensters van Beheer (UX)
**Status:** live in v0.28.0 (11 december 2026) · route middel

*Als beheerder wil ik de tips en gebruiksteksten van een venster pas zien als ik erom vraag, zodat het venster rustig blijft.*

Besluiten van Paul (11 december 2026):
- De vaste tips en gebruiksteksten per venster gaan naar een uitleg achter een knop **"?"** (naam voor schermlezers: "Uitleg").
- De knop staat **linksonder in de knoppenbalk**, aan de andere kant van Annuleren en Opslaan (niet naast het sluitkruis). De uitleg klapt open boven de knoppenbalk en staat bij elk nieuw venster dicht.
- Alle informatieve teksten gaan naar de uitleg, ook "zonder namen" (mijlpalen) en "gebruik een adres van de club" (commissies en rollen). Bij het veld blijven alleen foutmeldingen en meldingen als iets niet geladen kon worden.
- De uitleg is gewone tekst: geen vet en geen gekleurde woorden.
- Venster Project: geen kopje "Periode (optioneel)"; de datums hebben gewone labels Startdatum (optioneel) en Einddatum (optioneel). Begindatum heet daar Startdatum.
- Vensters zonder vaste hulptekst (Activiteiten, Samenwerkingen, Domein toevoegen) krijgen geen knop.

- [x] Paul: go voor de bouw, knop linksonder (11 december 2026)
- [x] Gedeelde helper in `beheerVenster` (`uitleg` bij `open`), geen kopieën per scherm
- [x] Teksten verplaatst: Clubprofiel (maildomein), Rol (bestuursfunctie), Domein bewerken (vermogen verplaatsen), Commissie (rollen), Project (mijlpalen)
- [x] Esc sluit eerst de uitleg, focus terug op de knop zonder focusring (CK-177); telefoon: "?" naast Annuleren
- [x] Paul: alle informatieve teksten naar de uitleg, als gewone tekst (11 december 2026)
- [x] Paul: labels Startdatum en Einddatum bij projecten (11 december 2026)
- [x] Doc `.claude/docs/CK-192.md`, CHANGELOG
- [x] Paul test op tst (11 december 2026), live in v0.28.0

### CK-193 — Instellingen met keuzelijsten (UX)
**Status:** live in v0.29.0 (11 december 2026) · route middel (geen nieuwe data, geen nieuwe regels)

*Als beheerder wil ik de keuzelijsten van de club op één vaste plek beheren, in dezelfde opzet als de andere beheerschermen.*

Besluiten van Paul (11 december 2026):
- Nieuw menu-item **Instellingen** onderaan het zijmenu, bij Mijn account en Uitloggen; alleen voor beheerders. Het tabblad Keuzelijsten onder Club verdwijnt.
- Instellingen → **Keuzelijsten** is een tabel met één regel per lijst (naam en aantal opties). Welke lijsten er zijn, ligt vast in de app.
- De opties van een lijst beheer je in het **venster** van die lijst (plusregel, ↑/↓, weghalen); Opslaan bewaart alles in één keer.
- Rollen: per rol de naam en het vinkje Bestuursfunctie. De kolommen "Eindverantwoordelijk voor" en "Rol bij" vervallen; ook de korte opsomming van het gebruik mag weg (Paul, 11-12-2026). Waar een rol gebruikt wordt, staat alleen nog in de melding als je hem wilt weghalen.

- [x] Paul: voorstel en go (11 december 2026)
- [x] Menu-item Instellingen (tandwiel) tussen Mijn account en Uitloggen; oude pagina `rollen` leidt naar Instellingen
- [x] Tabel Keuzelijsten en venster Rollen; `bewaarRollen` in één batch met verse controle (in gebruik, vinkje, intussen weg, dubbele naam)
- [x] Teksten "Beheer → Club → Keuzelijsten" aangepast (organogram, blok Rollen bij commissies), kerncijfer Bestuursfuncties linkt naar Instellingen
- [x] Regeltests: 4 nieuw, 264 groen (en één verouderde tekst uit CK-192 rechtgezet)
- [x] Doc `.claude/docs/CK-193.md`, CHANGELOG, CLAUDE.md
- [x] Paul (11-12-2026): vinkje onder de kolomtitel; eigen vinkje en keuzerondje in de huisstijl, overal (`.claude/huisstijl.md`)
- [x] Ontwerpsysteem Huisstijl HCA bijgewerkt: component Vinkje en de klassen in bundle.css (11 december 2026)
- [x] Controle (test, huisstijl, toegankelijkheid): geen blokkers; gebruik wordt vers geteld bij openen, smalle tabel, focus bij melding
- [x] Paul test op tst (11 december 2026), live in v0.29.0

### CK-194 — Eigen onderdelen in plaats van die van de browser (UX, huisstijl)
**Status:** live in v0.30.0 (11 december 2026) · route middel (geen nieuwe data, geen nieuwe regels)

*Als gebruiker wil ik dat alle onderdelen van clubKOMPAS in de huisstijl van HCA staan, ook de vragen en balken die de browser nu zelf tekent.*

Besluiten van Paul (11 december 2026): punt 1 tot en met 4 uit de inventarisatie. Niet: tekstselectie, cursor en een eigen knop "wachtwoord tonen". Al eigen waren keuzelijst, datumkiezer, vinkje, keuzerondje, focusrand, logoknop en de uitklapblokjes van het organogram. Niet te vervangen: meldingen van de browser zelf ("Pagina verlaten?", wachtwoordmanager) en het datumwiel op de iPhone.

- [x] Paul: inventarisatie en keuze punt 1–4 (11 december 2026)
- [x] Eigen bevestigvraag (`bevestig` in `src/venster.js`) op alle 9 plekken met `confirm()`
- [x] Schuifbalken in petrol op petrol-licht
- [x] Ingevulde velden (autofill) houden het invoervlak
- [x] Tooltip bij de versie in de voetregel in plaats van `title`
- [x] Paul (11-12-2026): focusrand alleen oranje, zonder zwarte binnenrand (bewuste WCAG-afwijking, contrast < 3:1); focus bij openen van het bevestigvenster zonder rand
- [x] Controle (test, huisstijl, toegankelijkheid): tweede vraag direct na een eerste hersteld, ✕ heet Sluiten, geen tooltip op de telefoon, schuifbalk gewone breedte
- [x] Doc `.claude/docs/CK-194.md`, CHANGELOG, huisstijl
- [x] Ontwerpsysteem Huisstijl HCA bijgewerkt: bevestigvraag bij Venster, focus alleen oranje bij Knop en in bundle.css (11 december 2026)
- [x] Paul test op tst (11 december 2026), live in v0.30.0

### CK-195 — Pagina Verenigingsmodel met tabbladen (UX)
**Status:** live in v0.31.0 (11 december 2026) · route klein (geen nieuwe data, geen nieuwe regels)

*Als lid van het bestuur wil ik onder Overzicht het verenigingsmodel uit het clubKOMPAS terugzien, met domeinen, vermogens en organisatie bij elkaar.*

Besluiten van Paul (11 december 2026): onder Overzicht één pagina Verenigingsmodel met de tabbladen Domeinen, Vermogens en Organogram; de losse menu-items vervallen. Identiteit en Koers2030 uit het clubKOMPAS komen (nog) niet in het menu.

- [x] Menu Overzicht: Home en Verenigingsmodel
- [x] Pagina met titel Verenigingsmodel en tabbladen; elk tabblad houdt zijn eigen adres, oude links openen het juiste tabblad
- [x] Kruimelpad Home › Verenigingsmodel › tabblad
- [x] Doc `.claude/docs/CK-195.md`, CHANGELOG
- [x] Paul test op tst (11 december 2026), live in v0.31.0

### CK-196 — Pagina's Onze identiteit en KOERS2030 (in ontwikkeling)
**Status:** live in v0.32.0 (11 december 2026) · route klein

*Als lid van het bestuur wil ik alle drie de lagen van het clubKOMPAS in het menu zien, ook als ze nog niet zijn uitgewerkt.*

Besluit van Paul (11 december 2026): alvast twee pagina's met titel en de tekst dat ze in ontwikkeling zijn. Volgorde in het menu zoals het clubKOMPAS: Onze identiteit (missie, waarden, statuten), KOERS2030 (visie, strategie, tactiek), Verenigingsmodel.

- [x] Menu Overzicht: Home, Onze identiteit, KOERS2030, Verenigingsmodel; eigen pictogrammen schild en roos van een doelbord zonder pijl (Paul: het hart is van Vrijwilligers; KOERS2030 in hoofdletters)
- [x] Pagina's met titel en blok "In ontwikkeling"
- [x] CHANGELOG
- [x] Paul test op tst (11 december 2026), live in v0.32.0
- [ ] Later: inhoud uitwerken (eigen story per laag)

### CK-197 — Seizoensplanner in het verenigingsmodel (eerste stap van CK-160)
**Status:** live in v0.33.0 (11 december 2026) · route middel (nieuw scherm, geen nieuw datamodel, geen nieuwe regels: leden mogen activiteiten en uitvoeringen al lezen)

*Als lid van de club wil ik in één beeld zien welke activiteiten er dit seizoen zijn en wanneer, per domein.*

Besluiten van Paul (11 december 2026): vierde tabblad **Seizoensplanner** op Verenigingsmodel ("Wat wij doen en wanneer" in het clubKOMPAS); seizoen loopt van **1 juli tot en met 30 juni**; groeperen **per domein**. Schets in het gesprek van 11-12-2026.

- [x] Tabblad Seizoensplanner (route `seizoensplanner`), alleen lezen; voor beheerders een link naar Beheer → Activiteiten
- [x] Paul (11-12-2026): bouwen in deze sessie
- [x] Kop "Seizoen 2026–2027": het seizoen waarin vandaag valt (1 juli – 30 juni); bladeren naar vorig en volgend seizoen met ‹ en ›
- [x] Weergave **Jaar**: twaalf kolommen juli t/m juni, per domein een petrol kopbalk, per activiteit een regel; uitvoering van meer dagen = balk, één dag = blokje; oranje lijn = vandaag; klik/Enter op een balk toont naam, datums, vermogen en commissie
- [x] Weergave **Lijst**: uitvoeringen op datum, per maand een kopje; standaard op de telefoon
- [x] Filter op domein; uitvoeringen die over de seizoensgrens lopen worden afgekapt getoond
- [x] Wezen (uitvoering zonder activiteit) overslaan; activiteit zonder uitvoering in dit seizoen niet tonen
- [x] Toegankelijk: de lijst is de tekstversie van het jaaroverzicht; balken met naam en datums voor de schermlezer
- [x] Controle (één agent): filter blijft staan bij bladeren, maandnamen passen, groter aanraakvlak, seizoen voorgelezen, gekozen balk met aria-pressed, laadtekst bij opnieuw laden
- [x] Doc `.claude/docs/CK-197.md`, CHANGELOG
- [x] Paul test op tst (11 december 2026), live in v0.33.0
- Later: ruit voor termijnen (CK-173), seizoensdatums instelbaar (CK-161), groeperen per commissie

### CK-198 — Organogram en seizoensplanner rustiger (layout)
**Status:** live in v0.34.0 (11 december 2026) · route klein (alleen opmaak)

Besluiten van Paul (11 december 2026), eerst in de ontwikkelomgeving bekeken:
- Organogram: balk Leden zoals Bestuur (wit, petrol hoofdletters) met een petrol rand van 2px; "algemene ledenvergadering" weg; keuzerondjes Domeinen / Commissies in plaats van schakelknoppen.
- Seizoensplanner: link "Activiteiten beheren" weg; kerncijfers Activiteiten, Keren, Nog te gaan, Domeinen; planner in een lichtgroen sectieblok met titelbalk "Seizoensplanner"; onder de titelbalk links het domeinfilter (wit) en keuzerondjes Jaar / Lijst, rechts de seizoenskeuze op een wit vlak met dezelfde letter als de keuzelijst.

- [x] Gebouwd en met Paul bekeken in de ontwikkelomgeving
- [x] CHANGELOG, huisstijl
- [x] Paul test op tst (11 december 2026), live in v0.34.0
- [x] Ontwerpsysteem bijgewerkt: Seizoensplanner in sectieblok met bediening onder de titelbalk (11 december 2026); het organogram staat niet in het ontwerpsysteem

### CK-199 — Verenigingsmodel en app gelijkgetrokken (layout)
**Status:** live in v0.35.0 (12 december 2026) · route klein (opmaak; Mijn account zonder nieuwe regels)

Besluiten van Paul (11 december 2026):
- Ritme in de hele app: 20px tussen grote delen, 8px tussen tegels, kaarten en kolommen.
- Kerncijfers: overal vier op het Verenigingsmodel, zonder links naar Beheer.
- Organogram: lichtgroen blok met titelbalk, witte kolommen, Overkoepelend als eigen blok, streepje in lege kolommen, rollen weg.
- Seizoensplan (was Seizoensplanner): details in een venster, legenda met voorbeelden, regels 46px, domeinen als smalle kolom met pictogram en muisover (optie A, 12-12-2026; na donkergrijs, wit en lichtgrijs geprobeerd), donkergroene lijnen tussen domeinen en onder de kopregel, maandkoppen in Lijst lichtgrijs, geen rand.
- Vermogens: "Eerste aanspreekpunt:" met daaronder de functie, cursief en grijs, onderaan het vak. 20px tussen de rijen kaarten; kortere vakken krijgen lege regellijnen tot onderen. Projecten en Samenwerkingen: alleen de namen (geen periode, status of aanspreekpunt).
- Mijn account: tabel zoals Club, wijzigen in een venster.
- Geen leesbreedte-grens (60 tekens) meer bij korte teksten; wel bij invoervelden en logo.
- Domeinen-tabblad blijft één blok (punt 1 uit de review: niets doen); kopbalken blijven; telefoon apart (CK-178).

- [x] Gebouwd en met Paul bekeken in de ontwikkelomgeving
- [x] CHANGELOG, huisstijl
- [x] Paul test op tst (12 december 2026), live in v0.35.0
- [x] Ontwerpsysteem bijgewerkt: Seizoensplan en Kerncijfers (12 december 2026); organogram en Mijn account staan niet als onderdeel in het ontwerpsysteem

### CK-200 — Nieuwe menupictogrammen
**Status:** live in v0.36.0 (12 december 2026) · route klein (alleen pictogrammen)

Besluiten van Paul (12 december 2026):
- Onze identiteit: ID-kaart (optie C).
- KOERS2030: pijl naar rechtsboven (optie B).
- Verenigingsmodel: negen vlakjes.
- Club: het schild, met hockeystick en bal erin.
- Domeinen: gebouw met pijlers (optie A).
- Domeinpictogram #HCADoet: ster (optie C), omdat het groepje mensen gelijk was aan Commissies. Commissies houdt het groepje mensen.

- [x] Gebouwd in de ontwikkelomgeving
- [x] Huisstijl en ontwerpsysteem (Zijmenu) bijgewerkt
- [x] Paul test op tst (12 december 2026), live in v0.36.0

### CK-201 — Hashtag in de vaktitel, Instellingen hoger, menupictogrammen gelijk aan domein
**Status:** live in v0.37.0 (12 december 2026) · route klein

Besluiten van Paul (12 december 2026):
- Vermogens: de #hashtag van een domein rechts in de titelregel van het vak (stond eronder); in een smal vak op de regel eronder.
- Zijmenu: Instellingen boven de gebruiker (volgorde onderaan: Instellingen, Mijn account, Uitloggen).
- Menupictogrammen Projecten en Samenwerkingen zijn dezelfde tekening als het domeinpictogram.

- [x] Gebouwd en bekeken in de ontwikkelomgeving
- [x] Huisstijl, CHANGELOG
- [x] Ontwerpsysteem (Zijmenu)
- [x] Paul test op tst (12 december 2026), live in v0.37.0

### CK-202 — Domeinkaartjes gelijk aan Vermogens
**Status:** live in v0.38.0 (12 december 2026) · route klein

Besluiten van Paul (12 december 2026):
- Tabblad Domeinen: de soort (Pijler, Ondersteunend domein, Overkoepelend domein) in gewone zwarte tekst.
- #hashtag rechts naast de titel, zoals bij Vermogens.
- Onderaan alleen de functie van het eerste aanspreekpunt (bijv. Bestuurslid Hockey), cursief en grijs; zonder de tekst "Eerste aanspreekpunt:".

- [x] Gebouwd en bekeken in de ontwikkelomgeving
- [x] Huisstijl, CHANGELOG, ontwerpsysteem (Overzichtvlak)
- [x] Paul test op tst (12 december 2026), live in v0.38.0

### CK-203 — Witte maandkop in het Seizoensplan (Lijst) en huisstijl v0.14
**Status:** live in v0.39.0 (12 december 2026) · route klein

Besluiten van Paul (12 december 2026):
- Maandkop in de Lijst-weergave wit met petrol hoofdletters en een donkergroene lijn eronder, zoals de vaktitels bij Vermogens; het invoervlak blijft alleen voor invoervelden.
- Alle adviezen uit de vergelijking met Richtlijn Huisstijl v0.13 overnemen: Richtlijn v0.14 met de stand van de app (kerncijfers zonder link, ritme 20/8, vaktitel met #hashtag, aanspreekpunt onderaan, domeinkaartje, ster voor #HCADoet, keuzerondjes, vinkje, bevestigvenster, tweede focusafwijking, paginatitel bij tabbladen, Seizoensplan).

- [x] Maandkop gebouwd
- [x] Richtlijn v0.14 (Word), Huisstijlboek (HTML en PDF) en pictogrambestanden #HCADoet in Teams (12 december 2026); v0.13 naar Archief; ontwerpsysteem bijgewerkt
- [ ] Paul plakt de tekst van het projectdocument (v0.14) in het Claude-project; domein Communicatie keurt de ster goed
- [x] Paul test op tst, live in v0.39.0

### CK-204 — Lopende projecten in het Seizoensplan
**Status:** live in v0.40.0 (13 december 2026) · route middel (geen datamodel- of regelwijziging)

Vraag van Paul: "kunnen we de projecten ook opnemen in het Seizoensplan?"

Besluiten van Paul (13 december 2026):
- Alleen **lopende** projecten, onder het domein **Projecten** (ook in het domeinfilter).
- Project als **balk** van begin- tot einddatum; een lege datum wordt aangevuld met de eerste of laatste mijlpaal; zonder datums en mijlpalen staat een project niet in het plan.
- **Mijlpalen als ruit** op hun datum: open = Tussenresultaat, gevuld = Eindresultaat. De ruit is daarmee in de planner voor mijlpalen; een termijn (CK-173) krijgt later een andere vorm.
- Lijst: project in de maand waarin het begint, elke mijlpaal als eigen regel.
- Aanvulling 13-12-2026: de ruit voor een **Eindresultaat is oranje** (uitzondering op "oranje alleen als lijn"); een blokje voor **één dag** krijgt een verticaal streepje op de exacte dag dat boven en onder uitsteekt; uiteindelijk (13-12-2026): het streepje helemaal groen (petrol).
- Vier kerncijfers: **Domeinen, Activiteiten, Projecten, Nog te gaan** (Keren vervalt; Nog te gaan telt keren en mijlpalen vanaf vandaag).

- [x] Gebouwd (`src/planner.js` projectRegels, Seizoensplan in `src/main.js`, `.pl-ruit` in `src/style.css`), `npm run build`
- [x] Controle (test, huisstijl, toegankelijkheid, beveiliging) en doc `.claude/docs/CK-204.md`
- [x] Paul test op tst, live in v0.40.0
- [x] Huisstijl en ontwerpsysteem: ruit voor mijlpalen bij het Seizoensplan (bij live zetten)

### CK-205 — Eindresultaat niet vóór een Tussenresultaat
**Status:** live in v0.40.0 (13 december 2026) · route klein

Besluit van Paul (13 december 2026): binnen een project mag een Eindresultaat nooit eerder zijn dan een Tussenresultaat. Op dezelfde dag mag wel (in die volgorde getoond).

- [x] Controle in `mijlpaalRegelFouten` (`src/mijlpalen.js`): melding bij de datum van het Eindresultaat met het regelnummer van het laatste Tussenresultaat; test in `tests/regels.test.mjs`
- [x] Paul test op tst, live in v0.40.0
- Niet in de Firestore-regels: die zien één mijlpaal tegelijk. Bestaande mijlpalen in de verkeerde volgorde krijgen de melding bij de volgende keer opslaan.

### CK-206 — Meldingen op één plek, met pictogrammen
**Status:** live in v0.40.0 (13 december 2026) · route middel (zuinig: hoofdsessie bouwt, één controle-agent)

Vraag van Paul: "kunnen we alle meldingen zoals een foutmelding op de zelfde locatie tonen in een beheerscherm? En kunnen we pictogrammen inzetten die passen bij onze huisstijl?"

Besluiten van Paul (13 december 2026):
- Eén meldingenvlak per beheerscherm, onder de filterbalk en boven de tabel; losse hints en voetnoten gaan erin op. Laadtekst blijft in de tabel; veldfouten blijven onder het veld.
- Vier soorten met pictogram: gelukt (vinkje, petrol), fout (vierkant met !, donkerrood), let op (ruit met !, petrol), info (i in cirkel, petrol). Geen oranje.

- [x] Gebouwd: `meldingenHTML(…, extra)` en `meldingHTML()` in `src/main.js`; pictogrammen als mask in `src/style.css`; hints van Domeinen, Activiteiten, Projecten/Samenwerkingen/Commissies en Keuzelijsten verhuisd
- [x] `.claude/huisstijl.md` bijgewerkt
- [x] Ontwerpsysteem: voorbeeld Meldingen (bij live zetten)
- [x] Paul test op tst, live in v0.40.0

### CK-207 — Zoekveld in lange keuzelijsten
**Status:** live in v0.40.0 (13 december 2026) · route klein

Besluit van Paul (13 december 2026): heeft een keuzelijst meer dan 10 waarden, dan verschijnt er een zoekbalk.

- [x] Zoekveld (combobox) bovenin het paneel van de eigen keuzelijst (`src/keuzelijst.js`, `ZOEK_VANAF = 10`); filtert op een stukje tekst, groepskoppen zonder treffer verdwijnen, "Niets gevonden." bij geen treffer; pijltjes, Enter, Escape en Tab vanuit het zoekveld
- [x] Proef in de browser: zoeken, kiezen met Enter, korte lijst zonder zoekveld
- [x] Paul test op tst, live in v0.40.0

### CK-208 — Alle meldingen van een venster op één plek
**Status:** live in v0.40.0 (13 december 2026) · route klein (één centrale wijziging)

Besluit van Paul (13 december 2026): ook de foutmeldingen bij velden in een venster (bijv. "Datum mijlpaal 3: Het Eindresultaat kan niet eerder zijn …") staan in het meldingenvlak, niet onder het veld. Keuze "Alle meldingen" (niet alleen meldingen over meer regels). Vervangt het besluit bij CK-206 dat veldfouten onder het veld blijven.

- [x] `verzamelVeldfouten` in `src/venster.js`: kijkt mee met alle `.form-fout` in het venster en toont ze in `.venster-veldfouten` bovenaan het laatste meldingenvlak, met de naam van het veld (label, zonder "(optioneel)"); in `src/style.css` is de fout bij het veld alleen nog voor de schermlezer
- [x] Proef in de browser met een proefvenster (één en twee fouten)
- [x] Paul test op tst, live in v0.40.0
- Niet aangepast: het inlogscherm (geen venster)

### CK-209 — Keuzelijst in de stijl van de app
**Status:** live in v0.41.0 (13 december 2026) · route klein (alleen CSS)

Vraag van Paul: "ik vind het uiterlijk van de dropdownlijsten niet passen bij het uiterlijk van de applicatie."

Besluit van Paul (13 december 2026), na een proef naast elkaar (nu/voorstel): de lijst als kleine tabel: keuzes 46px met dunne lijnen, vast aan het veld met een petrol lijn bovenaan, groepskop als kolomkop, aanwijzen lichtgrijs, petrol vinkje in pictogramstijl bij de gekozen keuze, zoekveld over de volle breedte. Het pijltje in het veld blijft zoals het is.

- [x] `src/style.css` (`.eigen-paneel`, `.eigen-optie`, `.eigen-groep`, `.eigen-zoek`); datumkiezer hangt ook direct onder het veld
- [x] Proef in de browser
- [x] `.claude/huisstijl.md`
- [x] Ontwerpsysteem (bij live zetten)
- [x] Paul test op tst, live in v0.41.0

### CK-210 — Dummypagina Bibliotheek
**Status:** live in v0.42.0 (13 december 2026) · route klein

Vraag van Paul: "kun je onder verenigingsmodel een nieuwe dummie pagina Bibliotheek maken. Bibliotheek is waar alle publicaties, documenten enz straks een plek moeten krijgen."

- [x] Menu Overzicht: Bibliotheek direct onder Verenigingsmodel, pictogram boeken op een plank (`boeken` in `MENU_ICOON`)
- [x] Pagina "in ontwikkeling" via `renderInOntwikkeling` (titel, kruimelpad, uitleg); geen data, geen Firestore, geen regels
- [x] `.claude/huisstijl.md` (menupictogrammen)
- [x] Paul keurt het pictogram goed en test op tst (live in v0.42.0)

### CK-211 — Onze identiteit: missie, waarden en afspraken (epic)
**Status:** CK-211a live in v0.43.0 (13 december 2026); CK-211b live in v0.44.0; CK-211c live in v0.47.0; epic af · route groot (nieuwe collecties en Firestore-regels) · in drie stappen, elk een eigen sessie

Vraag van Paul (13 december 2026): missie, waarden en afspraken opnemen in Onze identiteit. Missie verandert bijna nooit, maar met historie; waarden net zo, met meer wijzigingen; afspraken zijn alle afspraken, beleidsstukken en de statuten.

Besluiten van Paul (13 december 2026):
- Vaststellen door ALV, bestuur of commissie.
- Waarden als één set: één versie voor alle waarden samen.
- Soorten afspraken: statuten, huishoudelijk reglement, beleidsstuk, gedragscode, protocol, afspraak.
- De documenten komen uiteindelijk in de Bibliotheek (CK-210); een afspraak verwijst naar het document daar.
- Typefouten in een vastgestelde versie mogen hersteld worden (alleen de tekst; datum en besluit blijven gelijk).
- Openbaar (P4) per item te kiezen; concepten en vervallen versies nooit openbaar.

Opzet:
- Pagina Onze identiteit met tabbladen Missie, Waarden, Afspraken. Missie in een lichtgroen blok met "vastgesteld door … op …" en "Eerdere versies"; waarden als witte kaartjes (naam + korte uitleg); afspraken als tabel per soort met eigenaar (rol of commissie), vastgesteld op, herzien op (aandachtsteken als voorbij) en knop naar het document.
- `clubs/{clubId}/identiteit/{id}`: soort (missie|waarden), tekst (missie, max. 500) of waarden (max. 10 × naam max. 40 + uitleg max. 200), status (concept|vastgesteld), geldigVanaf, vastgesteldDoor (alv|bestuur|commissie), besluitdatum, reden (optioneel, max. 120, zonder namen), openbaar. Geldend = vastgestelde versie met de laatste geldigVanaf ≤ vandaag. Vastgesteld: niet verwijderen; alleen de tekst nog aanpassen.
- `clubs/{clubId}/documenten/{id}` (Bibliotheek): titel, soort, link (https naar OneDrive/SharePoint van de club), openbaar. Uploaden in clubKOMPAS nog niet (open).
- `clubs/{clubId}/afspraken/{id}`: soort, titel, status (concept|vastgesteld|vervallen), vastgesteldOp, vastgesteldDoor, herzienOp, eigenaar {soort: rol|commissie, id} (nooit een persoon), documentId, vervangt (vorige versie), openbaar. Geen omschrijving.
- Alleen beheerders schrijven, leden lezen. Beheer in een nieuw menu-item Beheer → Identiteit (tabel + venster, knop "Nieuwe versie"); Instellingen blijft voor keuzelijsten.
- Geen persoonsgegevens: raakt CK-049 niet hard; hulptekst "zonder namen" bij vrije tekst.

Stappen:
- [x] **CK-211a** Missie en waarden: collectie `identiteit`, regels + tests (274/274), tabbladen Missie, Waarden en Afspraken (in ontwikkeling), Beheer → Identiteit · live in v0.43.0 (13-12-2026) · doc `.claude/docs/CK-211a.md`
  - Besluiten Paul (13-12-2026): tabblad Afspraken tonen als "in ontwikkeling"; `openbaar` blijft na vaststellen wijzigbaar, `reden` niet; bij vastgestelde waarden aantal en volgorde vast; missie één alinea; "op [besluitdatum]"; pictogram `idkaart` in Beheer; waardenaam niet vet (huisstijl) maar als vaktitel; Beheer in twee groepen zonder kolom Soort.
  - [x] Paul: regels publiceren in test, testlijst op tst, daarna regels in productie en live (13-12-2026)
- [x] **CK-211b** Bibliotheek: collectie `documenten` (links), pagina Bibliotheek per domein met zoekveld, Beheer → Bibliotheek, regels + tests (279/279) · live in v0.44.0 (13-12-2026) · doc `.claude/docs/CK-211b.md`
  - Besluiten Paul (13-12-2026): vaste lijst van 8 soorten (Statuten, Huishoudelijk reglement, Beleidsstuk, Gedragscode, Protocol, Jaarverslag, Handleiding, Overig; geen notulen); link voorlopig optioneel ("Link volgt"), en als hij er is alleen https naar *.sharepoint.com; eigen Beheer → Bibliotheek; pagina ingedeeld op domeinen (elk document precies één domein).
  - [x] Paul: regels publiceren in test, testlijst op tst, daarna regels in productie en live (13-12-2026)
- [x] **CK-211c** Afspraken: collectie `afspraken` (versies; nieuwe versie vaststellen laat de vorige vervallen), tabblad Afspraken per soort, beheer via Beheren op het tabblad (vaktitel "Onze afspraken beheren"), regels + tests (284/284) · live in v0.47.0 (13-12-2026) · doc `.claude/docs/CK-211c.md`
  - Besluiten Paul (13-12-2026): soorten als vaste lijst (6); de 5 gedeelde soorten heten gelijk aan de Bibliotheek, bij een afspraak kies je elk document; document optioneel ("Document volgt"); na vaststellen nog te wijzigen: titel, eigenaar, document, herzien op en openbaar
  - [x] Paul: regels publiceren in test, testlijst op tst, daarna regels in productie en live (13-12-2026)
- [ ] Later: "herzien op" als termijn in het Seizoensplan; openbaar tonen via P4
- [ ] Later: rol of commissie verwijderen met de afspraken meetellen (nu toont de eigenaar dan een streep)
- Open: documenten zelf uploaden (nu alleen links, CK-211b)

### CK-212 — Geen dubbele menu-items: knop Beheren op de pagina
**Status:** live in v0.45.0 (13 december 2026) · route klein

Vraag van Paul: "wat vind je van de dubbele dingen tussen overzicht en beheer?" Identiteit en Bibliotheek stonden onder Overzicht én Beheer, met dezelfde naam en hetzelfde pictogram.

Besluit Paul (13 december 2026): elk onderwerp één plek in het menu. Beheer is voor de inrichting van de club (Club, Domeinen, Commissies, Activiteiten, Projecten, Samenwerkingen). Waar de Overzicht-pagina zelf het onderwerp is, beheert een beheerder via een knop Beheren op die pagina.

- [x] Identiteit en Bibliotheek uit het menu Beheer
- [x] Knop Beheren rechts in de paginakop van Onze identiteit en Bibliotheek, alleen voor beheerders
- [x] Besluit Paul (13-12-2026): per item een eigen beheerscherm. Op Onze identiteit opent Beheren het scherm van het open tabblad: Missie beheren of Waarden beheren (kruimelpad Home › Onze identiteit › Missie › Beheren). Op Afspraken nog geen knop (CK-211c).
- [x] Beheerschermen: menu-item van de pagina blijft gemarkeerd; kruimelpad Home › Onze identiteit › Missie/Waarden › Beheren en Home › Bibliotheek › Beheren
- [x] Links in de lege toestand: "Missie vastleggen", "Waarden vastleggen", "Document toevoegen"
- [x] Missie als wit blok in het lichtgroene vak, zoals de waarden (Paul, 13-12-2026)
- [x] Beheer binnen de pagina (Paul, 13-12-2026): titel en tabbladen blijven staan, knop Terug in plaats van Beheren, vaktitel "… beheren"; in beheer leiden de tabbladen naar het beheer van dat tabblad. Bibliotheek op dezelfde manier.
- [x] Nieuwe vensters gelijk met de oudere (Paul, 13-12-2026): tips van Missie, Waarden en Bibliotheek achter de "?"; geen tellers, grijze hints of losse info-meldingen; voorbeelden ("Bijv. …") in de vrije velden. Regel in `.claude/huisstijl.md`.
- [x] `.claude/huisstijl.md`, CLAUDE.md
- [x] Paul test op tst (live in v0.45.0)
- [x] Ontwerpsysteem (Zijmenu) bij het live zetten

### CK-213 — Beheren binnen de pagina bij het Verenigingsmodel
**Status:** live in v0.46.0 (13 december 2026) · route klein (besluit Paul, 13-12-2026)

Zelfde patroon als CK-212, nu voor het Verenigingsmodel. Geen nieuwe gegevens of regels; het beheer zelf is gelijk gebleven, alleen de schil (kop, tabbladen, knop, kruimelpad) verandert.

Besluiten Paul (13 december 2026):
- [x] Elk tabblad krijgt voor beheerders rechts in de paginakop de knop Beheren: Domeinen → domeinen beheren; Vermogens → het domeinbeheer (vermogens beheer je in het venster van een domein), vaktitel "Vermogens beheren"; Organogram → commissies beheren; Seizoensplan → activiteiten beheren
- [x] Beheer binnen de pagina: titel "Verenigingsmodel" en tabbladen blijven staan, rechts de knop Terug, vaktitel "… beheren"; in beheer leiden de tabbladen naar het beheer van dat tabblad
- [x] Kruimelpad Home › Verenigingsmodel › tabblad › Beheren; menu-item Verenigingsmodel blijft gemarkeerd
- [x] Menu Beheer (Domeinen, Commissies, Activiteiten) blijft voorlopig staan als tweede weg naar hetzelfde beheer (daar de gewone beheerpagina, kruimelpad Home › Beheer › …)
- [x] Projecten in het Seizoensplan blijven onder Beheer → Projecten
- [x] `.claude/huisstijl.md`
- [x] Paul test op tst (live in v0.46.0)
- [x] Later (Paul): kunnen Domeinen, Commissies en Activiteiten uit het menu Beheer? Ja, in CK-217 (13-12-2026)

### CK-214 — Domeinen en Vermogens samen in één tabblad Domeinen
**Status:** live in v0.48.0 (13 december 2026) · route middel (besluit Paul, 13-12-2026)

Het Verenigingsmodel had twee tabbladen die hetzelfde lieten zien op een andere manier. Nu één tabblad Domeinen waarin je zelf kiest wat je ziet. Geen nieuwe gegevens of regels.

Besluiten Paul (13 december 2026):
- [x] Eén tabblad Domeinen; het tabblad Vermogens verdwijnt. Het Verenigingsmodel houdt Domeinen, Organogram en Seizoensplan. Het oude adres `vermogens` opent Domeinen met de vermogens aan.
- [x] Balkje "Weergave" boven de kaarten met drie vinkjes (eigen vinkje uit CK-193): Vermogens, Eindverantwoordelijke (eerst: Eerste aanspreekpunt), Projecten en samenwerkingen. Alles uit: alleen de koppen van de plaatvakken (pictogram, naam, #hashtag). Alles aan: de volledige plaat.
- [x] Zonder Vermogens en zonder Projecten en samenwerkingen blijven het compacte kaartjes (met Eerste aanspreekpunt: het oude tabblad Domeinen); staat een van die twee aan, dan de plaat met alleen de gekozen onderdelen.
- [x] De keuze wordt per apparaat onthouden (localStorage `clubkompas-domeinen-weergave`); zonder eerdere keuze staat alles aan.
- [x] Kerncijfers één rij: Domeinen, Vermogens, Projecten, Samenwerkingen. Bestuursfuncties staat op het Organogram (stond daar al).
- [x] Eén knop Beheren naar het domeinbeheer binnen de pagina (CK-213); het beheerscherm "Vermogens beheren" is vervallen.
- [x] Opbouw gelijk aan Organogram en Seizoensplan (Paul, 13-12-2026): één sectieblok (titel Domeinoverzicht), de vinkjes bovenin het blok zonder los kopje, Pijlers, Ondersteunende domeinen en Overkoepelende domeinen als groepskoppen in dat blok (geen aparte secties), voor de kaartjes en de plaat
- [x] Vaste indeling bij elke combinatie van vinkjes (Paul, 13-12-2026): pijlers 1×3, ondersteunend 2×5, overkoepelend 1×2; op de telefoon onder elkaar
- [x] Titelbalk en tabblad heten Domeinoverzicht (eerst Domeinmodel), zoals Organogram en Seizoensplan; het beheer blijft "Domeinen beheren" (Paul, 13-12-2026)
- [x] Compacte kaartjes zonder de soort (Pijler enz.): die staat al in de groepskop (Paul, 13-12-2026)
- [x] Gelijkgetrokken met Organogram en Seizoensplan (Paul, 13-12-2026): zonder vinkjes de kop van het plaatvak (wit, 46px, geen rand) in plaats van de oude kaartjes met rand; de keuzebalk bovenin het blok overal 46px
- [x] Erbij (Paul, 13-12-2026): de ruimte voor de schuifbalk rechts blijft altijd vrij, zodat het beeld niet verspringt tussen pagina's met en zonder schuifbalk; de schuifbalk begint onder de lijn van het kruimelpad en die lijn loopt tot rechts (hele app)
- [x] Kerncijfers zonder dubbelingen (Paul, 13-12-2026): elk woord betekent overal hetzelfde, bij 1 het enkelvoud. Organogram: Bestuursfuncties, Commissies, Rollen, Zonder bestuursfunctie (was … Projecten, Samenwerkingen). Seizoensplan: Activiteiten, Uitvoeringen, Mijlpalen, Nog te gaan (was Domeinen, Activiteiten, Projecten, Nog te gaan)
- [x] Keuzerondjes zijn rond, met een rond petrol stipje (Paul, 13-12-2026; waren vierkant); huisstijl en ontwerpsysteem bijgewerkt
- [x] Organogram: het blok Overkoepelend onder de boom is vervallen; projecten en samenwerkingen staan op het Domeinoverzicht (Paul, 13-12-2026)
- [x] Vinkje heet Eindverantwoordelijke; de tekst "Eerste aanspreekpunt:" staat niet meer in het overzicht, alleen de functie (Paul, 13-12-2026)
- [x] `.claude/huisstijl.md`, CHANGELOG
- [x] Paul test op tst (live in v0.48.0)
- [ ] Later (P4): de openbare plaat kan dezelfde weergave met een vaste keuze gebruiken

### CK-215 — Club onder Onze identiteit
**Status:** live in v0.48.0 (13 december 2026) · route klein (besluit Paul, 13-12-2026)

Zelfde patroon als CK-212 en CK-213: geen dubbele menu-items, beheer binnen de pagina. Geen nieuwe gegevens of regels.

Besluiten Paul (13 december 2026):
- [x] Onze identiteit krijgt een eerste tabblad Club, vóór Missie, Waarden en Afspraken. Leden zien er logo, clubnaam, afkorting en huidig seizoen (tabel Gegeven/Waarde, zoals Mijn account).
- [x] Beheerders: knop Beheren opent "Club beheren" binnen de pagina (knop Terug, kruimelpad Home › Onze identiteit › Club › Beheren). Het bewerkvenster is ongewijzigd.
- [x] Het maildomein is een instelling voor beheerders: alleen zichtbaar in Club beheren, niet op het tabblad.
- [x] Club is weg uit het menu Beheer. Het oude adres `club` opent het tabblad Club; het menu-item Onze identiteit opent nu Club (Missie heeft het adres `identiteit-missie`).
- [x] CK-019 (clubprofiel veilig opslaan) bewust niet meegenomen
- [x] `.claude/huisstijl.md`, CLAUDE.md, CHANGELOG
- [x] Paul test op tst (live in v0.48.0)

### CK-216 — Projecten onder KOERS2030, Samenwerkingen onder Verenigingsmodel
**Status:** live in v0.48.0 (13 december 2026) · route middel (besluit Paul, 13-12-2026)

Vervolg op CK-212, CK-213 en CK-215: elk onderwerp staat op zijn eigen pagina, beheer binnen de pagina, geen dubbele menu-items. Geen nieuwe gegevens of regels.

Besluiten Paul (13 december 2026):
- [x] KOERS2030 krijgt tabbladen: Projecten (adres `koers2030`) en Visie en strategie (nog in ontwikkeling). Projecten toont een tabel zonder knoppen: project, status, looptijd, eerstvolgende mijlpaal, eerste aanspreekpunt. Kerncijfers: Lopend, In voorbereiding, Afgerond, Komende mijlpalen.
- [x] Verenigingsmodel krijgt een vierde tabblad Samenwerkingen: tabel met samenwerking en eerste aanspreekpunt (thema's blijven alleen in het beheer). Kerncijfers: Samenwerkingen, Thema's, Met eerste aanspreekpunt, Zonder eerste aanspreekpunt.
- [x] Beheren binnen de pagina: Projecten beheren en Samenwerkingen beheren (knop Terug, kruimelpad … › Beheren); het beheer zelf is ongewijzigd.
- [x] Projecten en Samenwerkingen zijn weg uit het menu Beheer; de oude adressen openen de nieuwe tabbladen. De link vanuit Domeinen beheren gaat naar het nieuwe beheer.
- [x] Kerncijfers Domeinoverzicht nu Pijlers, Ondersteunende domeinen, Overkoepelende domeinen, Vermogens (een cijfer staat op één tabblad; Projecten en Samenwerkingen hebben nu een eigen plek)
- [x] `.claude/huisstijl.md`, CLAUDE.md, CHANGELOG
- [x] Paul test op tst (live in v0.48.0)

### CK-217 — Menu Beheer opgeheven
**Status:** live in v0.48.0 (13 december 2026) · route klein (besluit Paul, 13-12-2026)

Na CK-215 en CK-216 stonden in het menu Beheer alleen nog Domeinen, Commissies en Activiteiten, en die waren ook bereikbaar via de knop Beheren op het Verenigingsmodel.

Besluiten Paul (13 december 2026):
- [x] Het menu Beheer verdwijnt; het menu heeft alleen Overzicht en onderaan Instellingen, Mijn account en Uitloggen
- [x] Oude adressen (beheer, domeinen, commissies, activiteiten) openen hetzelfde beheer binnen het Verenigingsmodel; een filter (bijv. pijler) blijft werken
- [x] Teksten in de app verwijzen naar de pagina ("via Verenigingsmodel → Seizoensplan → Beheren") in plaats van "Beheer → …"
- [x] `.claude/huisstijl.md`, CLAUDE.md, CHANGELOG
- [x] Paul test op tst (live in v0.48.0)
- [x] Ontwerpsysteem Huisstijl HCA (Zijmenu) bijgewerkt bij het live zetten

### CK-218 — Clublogo 20px van boven en van rechts
**Status:** live in v0.49.0 (14 december 2026) · route klein

Vraag van Paul (14-12-2026): het clublogo groter, zodat het een stukje over de lijn van het kruimelpad valt, met 20px ruimte boven en 20px rechts.

- [x] Logo blijft 90px hoog (124px en 100px geprobeerd, Paul koos 90px), 20px van boven en van rechts (was 16px); onderkant op 110px. Max. breedte 184px, ruimte rechts in balk en kruimelpad 224px. Telefoon ongewijzigd.
- [x] `.claude/huisstijl.md`
- [x] Live gezet op verzoek van Paul (14-12-2026)
- [x] Ontwerpsysteem bij het live zetten

### CK-219 — Kaders: documenten benoemen en versies van het echte stuk
**Status:** live in v0.49.0 (14 december 2026) · route groot (nieuwe gegevensopbouw en Firestore-regels)

Vraag van Paul (14 december 2026): het tabblad Afspraken op Onze identiteit wordt Kaders. Het gaat om de kaderstukken van de club: statuten, huishoudelijk reglement, beleidsstukken, gedragscode, protocollen.

Besluiten van Paul (14 december 2026):
- Naam van het tabblad: **Kaders**. Knop **Document toevoegen**, beheer **Onze documenten beheren**.
- Twee lagen: 1) **identificatie** van het document (één keer: titel, soort, eigenaar als rol of commissie, openbaar); 2) **versiebeheer van het echte stuk** (per versie: nummer, status concept/vastgesteld/vervallen, vastgesteld op en door, herzien op, link naar het stuk). Een nieuwe vastgestelde versie laat de vorige vervallen.
- De soort "Afspraak" vervalt; het gaat om documenten. Soorten: Statuten, Huishoudelijk reglement, Beleidsstuk, Gedragscode, Protocol, Overig.
- De **Bibliotheek** wordt later het totaalplaatje van alle stukken, documenten, beschrijvingen, platen enz.; Kaders is daar één onderdeel van. Nu niets uit de Bibliotheek halen; de Bibliotheek kan de collectie `kaders` later tonen.
- **Per versie een eigen link**, bij voorkeur naar een vaste PDF van die versie (bevestigd 14-12-2026).
- Bestaande afspraken **opnieuw invoeren**, geen script (14-12-2026).
- Route groot, **zuinig**: intake en ontwerp in de hoofdsessie, zelf bouwen, daarna beveiliging, één controle-agent en de beoordelaar (14-12-2026).
- Geen upload van bestanden (bewust uitgesteld).

Gebouwd (zie `.claude/docs/CK-219.md`):
- [x] Collectie `kaders` met subcollectie `versies` (id = nummer); regels met op elkaar volgende nummers, hoogstens één concept en één vastgestelde versie
- [x] `src/kaders.js`, tabblad Kaders en "Onze documenten beheren" in `src/main.js`; oude adressen leiden naar Kaders
- [x] Regeltests (groep "CK-219 Kaders")
- [x] Herstel na controles: oude collectie `afspraken` alleen nog lezen en verwijderen; `src/afspraken.js` weg; tabellen eerder stapelen; oude foutmelding in een hergebruikt venster gewist (`src/venster.js`)
- [x] Gecontroleerd in de ontwikkelomgeving (toevoegen met concept, versievenster, linkcontrole, verwijderen, oud adres)
- [x] Regels eerst in test en productie (Paul, 14-12-2026), dan de app
- [x] Live gezet op verzoek van Paul (14-12-2026)
- [ ] Paul: bestaande afspraken opnieuw invoeren als kaders, daarna collectie `afspraken` leegmaken
- [x] Ontwerpsysteem bij het live zetten

Later:
- Opruimen: collectie `afspraken` in test en productie leeg maken (de regels laten alleen nog lezen en verwijderen toe; `src/afspraken.js` is al weg), daarna het `match /afspraken`-blok en de functies uit `firestore.rules` en de test.
- Link alleen naar de SharePoint-omgeving van de club (domein in het clubprofiel, past bij CK-019).
- Bij P4 (openbaar): concepten en vervallen versies in de regels tegenhouden.
- Bibliotheek als totaalplaatje: kaders daar tonen.
- Leden een eerdere versie laten zien (nu alleen in het beheer).
- Een rol of commissie verwijderen met de kaders meetellen (nu een streep bij de eigenaar).
- "Herzien op" als termijn in het Seizoensplan.

### CK-220 — Instellingen: tabblad Beheer met alle beheeronderdelen
**Status:** live in v0.50.0 (14 december 2026) · route klein (geen gegevens, geen regels)

Vraag van Paul (14-12-2026): bij Instellingen een tabblad Beheer met een lijst van alle items die je kunt beheren, zoals vroeger onder het menu Beheer; vanuit de tabel naar het juiste beheeronderdeel.

- [x] Instellingen krijgt een paginakop met tabbladen Keuzelijsten en Beheer (`instShell`, adres `instellingen-beheer`)
- [x] Tabel in de stijl van Keuzelijsten: #, Onderdeel (link), Te vinden op, pijl; elke regel opent het beheer binnen de pagina
- [x] Gecontroleerd in dev (tabbladen, Commissies → Commissies beheren, geen consolefouten)
- [x] Live gezet op verzoek van Paul (14-12-2026)

### CK-221 — Soorten activiteiten en Soorten documenten als keuzelijst
**Status:** live in v0.51.0 (14 december 2026) · route groot (nieuwe collectie en Firestore-regels)

Vraag van Paul (14-12-2026): de kandidaat-keuzelijsten opnemen in Instellingen.

Besluiten van Paul (14-12-2026):
- Beide lijsten door de club te beheren; de soorten bij Kaders blijven vast.
- Ontwerp met standaardlijst akkoord: zonder opgeslagen lijst gelden de oude soorten met dezelfde sleutels; geen omzetscript.
- Hernoemen houdt de sleutel; er blijft minstens één soort.
- Namen van de keuzelijsten: Clubrollen (was Rollen; in de lijst staan de rollen zelf, geen soorten), Soorten activiteiten en Soorten documenten (meervoud na "soorten"). Alleen de naam in Instellingen; elders blijft het "rol"/"Rollen".

- [x] Collectie `keuzelijsten` (één document per lijst), regels + tests (295/295), doc `.claude/docs/CK-221.md`
- [x] Regels gepubliceerd in test (14-12-2026)
- [x] Regels in productie (Paul, 14-12-2026), daarna live gezet op verzoek van Paul
- Later: de standaardlijsten in de regels kunnen weg zodra test en productie een eigen lijst hebben opgeslagen (eerst regels, dan app).

### CK-222 — Visie, strategie en tactiek op KOERS2030 (epic)
**Status:** CK-222a live in v0.52.0 (14 december 2026); CK-222b en CK-222c nog te doen · route groot (nieuwe gegevens en Firestore-regels) · elke stap een eigen sessie

Vraag van Paul (14-12-2026): visie, strategie en tactiek itemwijs vastleggen (titel, korte beschrijving, metadata), zodat een generator er later een visie- en strategiedocument van kan maken.

Opbouw (voorstel, akkoord Paul 14-12-2026): drie lagen die aan elkaar hangen. **Ambitie** (visie: waar staan we in 2030) → **Strategisch doel** (hoort bij één ambitie) → **Tactiek** (hoort bij één doel). Per onderdeel: titel, korte beschrijving (geen namen), bovenliggend onderdeel en volgorde, eigenaar (rol of commissie), domeinen die het raakt, status (concept, vastgesteld, vervallen), periode (vanaf, tot). Strategisch doel en tactiek ook een meetbaar resultaat. Op KOERS2030 → Visie en strategie als boom; beheren binnen de pagina.

Besluiten van Paul (14-12-2026):
1. De visie krijgt vaststellen met historie (wanneer en door wie, ALV of bestuur, oude versies bewaard), zoals missie en waarden. Strategie en tactiek niet.
2. Meetbaar resultaat eerst alleen als tekst (geen streefwaarde of stand).
3. Namen: Ambitie, Strategisch doel, Tactiek.

- [x] **CK-222a** de drie lagen vastleggen en tonen (koppeling aan domeinen en eigenaar): gebouwd 14-12-2026, collecties `koers` en `visie`, regels in test, doc `.claude/docs/CK-222a.md`. Besluit Paul 14-12-2026: de visie (de set ambities) in één keer vaststellen; versies liggen vast; een gewijzigde vastgestelde ambitie wordt weer concept. Paul accepteert (14-12-2026): regels toetsen niet of een visieversie gelijk is aan de ambities; "De visie is nog niet vastgesteld" blijft tekst in de pagina (geen melding).
  - [x] Regels in productie (Paul), live gezet op verzoek van Paul (14-12-2026)
- Later (klein): rol, commissie of domein verwijderen houdt nog geen rekening met onderdelen van de koers.
- [x] Besluit Paul (14-12-2026): op KOERS2030 staat Visie en strategie vóór Projecten; het menu opent Visie en strategie.
- [ ] **CK-222b** tactieken koppelen aan projecten
- [ ] **CK-222c** generator voor een visie- en strategiedocument

### CK-223 — Organogram standaard op Commissies
**Status:** live in v0.53.0 (18 december 2026)

- [x] Vraag van Paul (18-12-2026): het organogram opent op Commissies, Domeinen is de keuze ernaast (Commissies staat nu vooraan)

### CK-224 — Commissies, activiteiten en uitvoeringen: nieuwe en verplichte velden
**Status:** live in v0.53.0 (18 december 2026), regels in test en productie · route groot · de maanden ("Standaard in het seizoen") zijn vervallen met CK-225

Besluiten van Paul (18-12-2026, akkoord op het voorstel):
- **Commissie:** volledige naam (verplicht; de huidige naam) en korte naam (niet verplicht; gebruikt waar weinig ruimte is, anders de volledige naam). "Eerste aanspreekpunt" heet bij commissies **Bestuursfunctie** en is verplicht; bij projecten en samenwerkingen verandert niets. Algemeen e-mailadres verplicht.
- **Activiteit:** **Standaard in het seizoen** verplicht: één of meer maanden, met eventueel een korte toelichting. Commissie verplicht ("Geen commissie" vervalt).
- **Uitvoering:** titel, niet verplicht; leeg = de naam van de activiteit.
- **Bestaande gegevens** blijven zichtbaar; wat ontbreekt vul je in bij de eerstvolgende bewerking. De app controleert de verplichte velden; de regels laten de oude vorm voorlopig toe, zodat de live-app blijft werken tussen regels en app.

- [x] Ontwerp, bouw, controles en beoordelaar (doc: `.claude/docs/CK-224.md`)
- [x] Regels en app op test (18-12-2026)
- [x] Regels in productie, dan de app (samen met CK-225; 18-12-2026)
- [ ] Vóór een tweede beheerder: gelijktijdig bewerken van een activiteit (nu wint de laatste), samen met CK-019
- [ ] Later: regels aanscherpen als alle gegevens compleet zijn; tonen welke uitvoeringen nog niet gepland zijn

### CK-225 — Seizoensbeheer: momenten, periodes en vakanties, en uitvoeringen daaraan koppelen
**Status:** live in v0.53.0 (18 december 2026), regels in test en productie · doc: `.claude/docs/CK-225.md` · route groot (nieuwe gegevens en Firestore-regels)

Vraag van Paul (18-12-2026): maanden zeggen niet zoveel. Leg per seizoen de momenten en periodes met hun datums vast en koppel de uitvoeringen daaraan.

Besluiten van Paul (18-12-2026):
- **Seizoensbeheer:** een beheerscherm waarin je per seizoen de datums vastlegt. Drie soorten:
  - **Momenten** (één datum): start seizoen, eerste competitiedag, laatste competitiedag, einde seizoen.
  - **Periodes** (begin en eind): voorseizoen, eerste competitiehelft, zaalseizoen, tweede competitiehelft, zomerstop.
  - **Schoolvakanties** (begin en eind): herfst, kerst, voorjaar, mei, zomer.
- Nieuwjaarsreceptie, ALV en seizoensopening zijn activiteiten, geen momenten.
- **Uitvoering:** per uitvoering kies je in een keuzelijst het gewenste moment of de gewenste periode; de datum volgt uit het seizoensbeheer.
- **Activiteit:** geen moment of periode; alleen de uitvoering verwijst ernaar (Paul, 18-12-2026; de standaardkeuze uit de eerste testversie is weggehaald). De maanden uit CK-224 vervallen, vóórdat die live gaan.

Zo gebouwd, als voorstel aan Paul voorgelegd (nog te bevestigen bij het testen):
- [x] Een uitvoering mag ook een eigen datum houden
- [x] Bij een periode kies je de hele periode of zelf een dag erin
- [x] Bij een moment kies je 0 tot 12 weken ervoor of erna
- [x] Verandert het seizoen, dan schuiven uitvoeringen mee die nog niet voorbij zijn
- [x] De lijsten liggen vast; later eventueel zelf aan te passen
- [x] Het scherm staat bij Instellingen → Seizoenen
- [x] Peildagen in plaats van momenten: elk begin en einde van een periode (Paul, 18-12-2026)
- [x] Seizoen toevoegen en verwijderen; competitiehelften heten Najaarscompetitie en Lentecompetitie (Paul, 18-12-2026)
- [x] Seizoensplan: vinkje Periodes en peildagen, aan en uit (Paul, 18-12-2026); peildagen alleen als streepje bij de periode, geen verticale lijn op een dag; wel een lichte lijn op elke maand
- [x] Seizoensplan: geen regel voor het hele seizoen; de maanden volgen de datums van "Seizoen" bij Instellingen → Seizoenen, zonder datums juli t/m juni (Paul, 18-12-2026; vult het besluit van 11-12-2026 aan)
- [x] Seizoensplan: één dag is een rondje in plaats van een vierkantje (Paul, 18-12-2026)
- [x] Schoolvakanties niet als peildag, alleen als periode; aansluitende periodes delen één peildag met een eigen naam: Seizoensstart, Trainingsstart, Competitiestart, Zaalstart, Veldstart, Seizoenseinde (Paul, 18-12-2026; namen voorgesteld door Claude)
- [x] Inhoudsdeel op alle pagina's 1280px breed, was 1100px; bewerkvensters 960px, was 760px (Paul, 18-12-2026; gaat mee met CK-225)
- [x] Uitvoeringen in het venster op één regel met een kopregel: titel, wanneer, ervoor of erna, begin, eind (Paul, 18-12-2026)
- [ ] Later, als Paul het mist: zelf extra peildagen toevoegen
- [x] Regels in test, dan de app op test (18-12-2026)
- [x] Regels in productie en live in v0.53.0, samen met CK-223 en CK-224 (Paul, 18-12-2026)
- [x] Seizoen 2026–2027 in productie (Paul, 18-12-2026): gekopieerd uit test met `scripts/kopieer-seizoen.mjs`
- [x] Seizoensplan zonder schuifbalken; alleen een horizontale als het plan niet past (Paul, 18-12-2026; live in v0.53.1)
- [x] Zomerstop tussen Seizoen en Voorseizoen (Paul, 18-12-2026; live in v0.53.2)
- [x] Seizoensplan: het venster van een periode toont ook de peildagen van die periode (Paul, 18-12-2026; live in v0.53.2)
- [x] Veld Huidig seizoen weg bij Club: het Seizoensplan volgt Instellingen → Seizoenen (Paul, 18-12-2026; live in v0.53.2). Een oude waarde in `instellingen/profiel` blijft ongebruikt staan; `seizoen` later uit de regels
- [x] Uitvoeringen vallen binnen één seizoen; projecten mogen over seizoenen heen (Paul, 18-12-2026; live in v0.53.2). Alleen de app controleert dit; bestaande uitvoeringen met dezelfde datums houden het opslaan niet tegen
- [x] Instellingen: tabbladen Beheerpagina's en Keuzelijsten; Seizoenen staat onder Beheerpagina's (Paul, 18-12-2026; live in v0.53.3)
- [x] Projecten beheren: tabel met project, status, doorlooptijd en eerstvolgende mijlpaal (Paul, 18-12-2026; live in v0.53.3)
- [x] Naseizoen (Paul, 18-12-2026; live in v0.54.0): het seizoen blijft 1 juli t/m 30 juni, gelijk aan het boekjaar; de juli erna is het naseizoen van het ene en de start van het volgende seizoen. Het Seizoensplan loopt van juli t/m juli. Een eigen datum in juli hoort bij het nieuwe seizoen; voor het aflopende seizoen kies je Naseizoen. Een uitvoering staat in precies één plan
- [x] Geen losse seizoenen (Paul, 18-12-2026; live in v0.54.0): geen overlap buiten het naseizoen, melding bij een gat, een seizoen met uitvoeringen kan niet weg en nieuwe datums laten geen uitvoering buiten het seizoen vallen
- [x] Regels met naseizoen in test en productie (18-12-2026), daarna de app live in v0.54.0
- [x] `seizoen` uit de regels van het clubprofiel (Paul, 18-12-2026); de oude waarde is in test en productie weg
- [x] Die regels staan in test en productie (18-12-2026)
- Vervult CK-161 (seizoensdatums instelbaar).

### CK-226 — Gebruikers met rollen: beheerder, coördinator en lezer
**Status:** live in v0.55.0 (18 december 2026) · doc: `.claude/docs/CK-226.md` · route groot (Firestore-regels)

Vraag van Paul (18-12-2026): meerdere gebruikers in het systeem. Besluiten (Paul, 18-12-2026, akkoord op het voorstel):
- [x] Rechten per onderdeel: Activiteiten, Projecten, Samenwerkingen, Bibliotheek. Per domein of commissie eventueel later
- [x] Alleen voor beheerders: Club, Missie, Waarden, Kaders, Visie en strategie, Domeinen, Commissies, Instellingen
- [x] Tabblad Gebruikers bij Instellingen: rol en onderdelen wijzigen en toegang intrekken, niet van jezelf
- [x] Accounts maakt Paul eerst nog zelf aan in de Firebase-console *(dezelfde dag vervangen door CK-227)*
- [x] CK-019 als eerste stap
- [ ] Testlijst met drie testaccounts (Paul)
- [x] Regels in test (18-12-2026)
- [x] Regels in productie, dan live (v0.55.0)
- [ ] Vóór de eerste echte extra gebruiker (Paul, CK-049): verwerkingsregister, verwerkersovereenkomst, korte privacyverklaring, en wie toegang geeft en intrekt
- [x] Uitnodigen per e-mail vanuit de app: CK-227

### CK-227 — Gebruikers toevoegen vanuit de app
**Status:** live in v0.55.0 (18 december 2026) · doc: `.claude/docs/CK-226.md` · route groot (Firestore-regels), gaat samen met CK-226 live

Vraag van Paul (18-12-2026): gebruikers in de applicatie aanmaken in plaats van in de Firebase-console.
- [x] Plusknop bij Instellingen → Gebruikers: e-mailadres, rol en onderdelen
- [x] De gebruiker kiest zelf een wachtwoord via een e-mail van Firebase; opnieuw sturen kan
- [x] Toegang intrekken is terug te draaien (rol `geen`); account echt weghalen doet SVN10
- [ ] Tekst en afzender van de e-mail instellen in de Firebase-console (Paul)
- [x] Regels in test (18-12-2026)
- [x] Zelfregistratie in Firebase weer aan in test (Paul, 18-12-2026); stond bewust uit sinds 29-11-2026, maar de plusknop heeft het nodig. Toevoegen werkt daarna
- [x] Besluit Paul (18-12-2026): zelfregistratie ook aan in productie, geen eigen server
- [x] Testlijst (Paul), regels in productie, dan live (18-12-2026)
- [x] "Wachtwoord vergeten" op het inlogscherm: CK-229

### CK-228 — Coördinator voor één of meer commissies
**Status:** live in v0.55.0 (18 december 2026) · doc: `.claude/docs/CK-226.md` · route groot (Firestore-regels), voorstel: samen live met CK-226 en CK-227

Vraag van Paul (18-12-2026): een commissie toewijzen aan een coördinator, die dan alleen gegevens van die commissie wijzigt. Eén of meer commissies (Paul, 18-12-2026).
- [x] Bij een coördinator kies je Hele club of Alleen voor commissies
- [x] Alleen activiteiten en uitvoeringen van de eigen commissies; overzetten alleen tussen eigen commissies; de regels bewaken dit
- [x] Een activiteit zonder commissie is voor een beheerder of een coördinator voor de hele club
- [ ] Besluit Paul: ook projecten een commissie geven (nieuw veld, zelf invullen)? Samenwerkingen en Bibliotheek gelden voor de hele club
- [x] Regels in test (18-12-2026)
- [x] Testlijst (Paul), regels in productie, dan live (18-12-2026)

## Analyse van v0.55.0: vijf pakketten (19 december 2026)

Paul (19-12-2026): alle vijf na elkaar bouwen op `test`, elk een eigen commit. Dezelfde dag live in v0.56.0. Gebouwd door Claude zonder aparte beveiligings- of beoordelingsronde. Gecontroleerd met nepgegevens (telefoon, tablet, computer; beheerder, coördinator, lezer) en met de regeltests (351 geslaagd).

### CK-229 — Telefoon en inloggen
**Status:** live in v0.56.0 (19 december 2026)
- [x] Beheertabellen stapelen op de telefoon (sluit CK-178)
- [x] Wachtwoord vergeten op het inlogscherm; de melding verraadt niet of een adres bestaat
- [x] Vraag bij sluiten met niet-opgeslagen invoer
- [x] Melding met Opnieuw laden als de rechten niet laden

### CK-230 — Schermen gelijkgetrokken
**Status:** live in v0.56.0 (19 december 2026)
- [x] Woordkeuze (Paul, 19-12-2026): Eindverantwoordelijke bij een domein; Eerste aanspreekpunt bij projecten, samenwerkingen en thema's; Eigenaar bij Kaders en bij Visie en strategie
- [x] Prullenbak in de regel, één vorm voor de bevestigvraag, meldingen en venstertitels met de naam
- [x] Kolom # in elke beheertabel, één streepje voor leeg, lege pagina's met een link
- [x] Altijd van de server laden: zonder verbinding een foutmelding, geen lege lijst

### CK-231 — Navigeren
**Status:** live in v0.56.0 (19 december 2026)
- [x] Eigen adres per pagina (`#/organogram`), Terug en Vooruit van de browser, verversen blijft op de pagina
- [x] Keuzes onthouden: Organogram en Seizoensplan Jaar/Lijst op dit apparaat, het domeinfilter in dit tabblad

### CK-232 — Home en lezers
**Status:** live in v0.56.0 (19 december 2026)
- [x] Home: Binnenkort (8 eerstvolgende) en Nog te doen (alleen onderdelen die je mag beheren)
- [x] Organogram: rollen en e-mailadres van een commissie in een venster, geen personen (Paul, 19-12-2026)
- [x] Thema's bij Samenwerkingen, alle mijlpalen bij Projecten, details in de lijst van het Seizoensplan
- [x] Zoekveld bij beheerlijsten vanaf 8 regels; knop Seizoenen bij Activiteiten beheren (weer weg, Paul, 20-12-2026: Seizoenen staat bij Instellingen)
- [ ] Contrast van petrol op het invoervlak is 4,22 waar 4,5 nodig is: kleurkeuze voor Paul

### CK-233 — Concepten afschermen
**Status:** app live in v0.56.0 (19 december 2026) · regels in test en productie
- [x] Alleen een beheerder leest concepten van missie, waarden, kaderversies en koers, en vervallen kaderversies; andere leden alleen wat is vastgesteld (Paul, 19-12-2026)
- [x] De app vraagt voor wie geen beheerder is alleen om vastgestelde stukken
- [x] Volgorde: eerst de app, dan de regels, omdat deze regels strenger zijn (Paul, 19-12-2026)
- [x] Regels in productie (Paul, 19-12-2026)
- [ ] Bekend: titel, soort en eigenaar van een kader met alleen een concept blijven technisch leesbaar (niet zichtbaar in de app); afschermen vraagt een extra veld bij elk kader
- [x] Opgelost met CK-254: wijzigt een beheerder een vastgestelde ambitie, dan blijft de tekst van nu zichtbaar tot de nieuwe is vastgesteld

---

### CK-234 — Knoppen en tabbladen op elke pagina gelijk
**Status:** live in v0.57.0 (19 december 2026)

**Besluiten (Paul, 19-12-2026):**
- [x] Knoppen in de rijen van beheertabellen zonder lijn eromheen, overal 6px ertussen.
- [x] Elke rij heeft dezelfde knoppen, tegen de rechterkant. Wat in een rij niet kan, is inactief, met de reden in de tooltip (ook bij Activiteiten, Gebruikers en Mijn account).
- [x] Beheren en Terug: pictogram met tekst, rechts op de regel van de tabbladen; op de telefoon naast de paginatitel.
- [x] Elke pagina heeft minstens één tabblad: Home Overzicht, Bibliotheek Documenten, Mijn account Mijn gegevens.
- [x] Opgelost: de ruimte tussen de tabbladen en de kerncijfers bij het Domeinoverzicht was te klein (sinds v0.56.0).
- [x] Welkomstzin op Home weg; de clubnaam staat al in de balk.
- [x] Plusregel overal tegen de tabel aan, ook bij lijsten met een zoekveld.

### CK-235 — Clublogo voor donkere modus
**Status:** live in v0.58.0 (19 december 2026)

**Besluiten (Paul, 19-12-2026):**
- [x] Donkere versie van het logo: wit wordt zwart, groen wordt wit, het mannetje blijft oranje.
- [x] In het clubprofiel kun je twee logo's uploaden: het gewone en een voor donkere modus (veld `logoDonker`). Zonder tweede logo blijft het gewone logo staan.
- [x] Regels: zelfde eisen als het gewone logo, samen hooguit 1.000.000 tekens (een document mag 1 MiB zijn).
- [x] Regels gepubliceerd in test en productie (19-12-2026).
- [ ] Donkere logo uploaden in productie (Paul).
- [x] Ruimte boven en onder het logo in het venster gelijk (8px).
- [ ] Akkoord van Communicatie: de donkere versie staat als voorstel in Richtlijn en Huisstijlboek v0.16 (in Teams sinds 19-12-2026).

### CK-236 — Oprichtingsdatum in het clubprofiel
**Status:** live in v0.58.0 (19 december 2026)

- [x] Optioneel veld Oprichtingsdatum (`oprichtingsdatum`), niet in de toekomst; op de pagina Club als Opgericht (Paul, 19-12-2026).
- [x] Regels gepubliceerd in test en productie (19-12-2026).

### CK-237 — Vanzelfsprekende tooltips weg
**Status:** live in v0.59.0 (19 december 2026)

- [x] Geen tooltip meer bij Bewerken, Verwijderen, Toevoegen (ook Nieuwe versie) en Beheren: het pictogram zegt genoeg (Paul, 19-12-2026). De namen voor schermlezers blijven.
- [x] Tooltips met extra informatie blijven, zoals de reden bij een inactieve knop.
- [x] Opgelost: de plus bij Visie vaststellen toonde "Toevoegen".
- [x] Opgelost: is het maximum aan soorten bereikt, dan toont de plus nu de reden, en die is niet meer vervaagd.
- [x] Ontwerpsysteem Huisstijl HCA op claude.ai bijgewerkt (19-12-2026).

### CK-238 — Vaste volgorde in het clubprofiel
**Status:** live in v0.59.0 (19 december 2026)

- [x] Club beheren, het bewerkvenster en de pagina Club: clubnaam, afkorting, opgericht, maildomein, logo (Paul, 19-12-2026). De pagina Club toont geen maildomein, zoals eerder.
- [x] Op de telefoon staan de gegevens bij Club beheren onder elkaar.

### CK-239 — Beheren en Terug oranje bij aanwijzen
**Status:** live in v0.59.0 (19 december 2026)

- [x] Geen vlak meer achter Beheren en Terug bij muisover; tekst en pictogram worden oranje (Paul, 19-12-2026). In rust blijven ze petrol.
- [x] Bewuste uitzondering op de regel "nooit oranje tekst": oranje op wit haalt het contrast voor tekst (4,5:1) niet.
- [x] Ontwerpsysteem Huisstijl HCA op claude.ai bijgewerkt (19-12-2026).

### CK-240 — Pictogrammen naast het logo
**Status:** live in v0.59.0 (19 december 2026)

- [x] Clubprofiel bewerken: geen knoppen meer onder het logo, maar pictogrammen ernaast zoals in de tabellen: potlood (vervangen) en prullenbak (verwijderen), zonder logo een plus (Paul, 19-12-2026).
- [x] Logo en pictogrammen staan samen in een vlak zo hoog en breed als een invoerveld, in lijn met de velden erboven (Paul, 19-12-2026).

### CK-241 — Venster blijft open bij annuleren van de bestandskiezer
**Status:** live in v0.59.0 (19 december 2026)

- [x] Opgelost: koos je een logo en drukte je in de bestandskiezer op Annuleren, dan sloot het hele venster van het clubprofiel (gemeld door Paul, 19-12-2026).

### CK-242 — Geen ✓ meer in de tekst van meldingen
**Status:** live in v0.59.0 (19 december 2026)

- [x] Meldingen dat iets gelukt is tonen alleen nog het standaardpictogram; het losse teken ✓ in de tekst is weg (Paul, 19-12-2026).

### CK-243 — Meldingen met een gekleurd vlak
**Status:** live in v0.59.0 (19 december 2026)

- [x] Meldingen hebben een achtergrondkleur: groen = gelukt, oranje = let op, rood = fout (Paul, 19-12-2026). De tekst is zwart (donkere modus: lichtgrijs), de lijn en het pictogram hebben de kleur van de soort.
- [x] Uitleg (info) is blauw, met een i in een ruit (Paul, 19-12-2026).
- [x] Fout heeft een kruis in een vierkant in plaats van een uitroepteken, zodat het verschilt van let op (Paul, 19-12-2026).
- [x] Het vinkje bij gelukt staat in een cirkel, zodat elk pictogram een vorm eromheen heeft (Paul, 19-12-2026).
- [x] De vier pictogrammen zijn even hoog als breed en even groot (Paul, 19-12-2026).
- [x] Let op heeft een driehoek in plaats van een ruit, ook bij Kaders als de herziening aan de beurt is (Paul, 19-12-2026).
- [x] Ontwerpsysteem Huisstijl HCA op claude.ai bijgewerkt (19-12-2026).
- [x] Richtlijn en Huisstijlboek v0.17 in Teams (CK-237 t/m CK-246; 19-12-2026).

### CK-244 — Opslaan pas actief na een wijziging
**Status:** live in v0.59.0 (19 december 2026)

- [x] In een venster om te bewerken is Opslaan inactief zolang er niets is gewijzigd; zet je alles terug, dan wordt de knop weer inactief (Paul, 19-12-2026).
- [x] Bij toevoegen, vaststellen, toegang teruggeven en het wijzigen van e-mailadres of wachtwoord blijft Opslaan actief: een klik laat zien welke velden nog ontbreken.
- [x] Een ander logo en een andere volgorde van regels tellen ook als wijziging, ook bij de vraag of je wilt sluiten zonder op te slaan.
- [x] Een seizoen waarvan begin of einde nog een voorstel is, kun je zonder wijziging opslaan.

### CK-245 — Meldingen sluiten
**Status:** live in v0.59.0 (19 december 2026)

- [x] Elke melding heeft rechts een kruisje om hem zelf te sluiten (Paul, 19-12-2026).
- [x] Een groene melding verdwijnt na 8 seconden vanzelf (Paul, 19-12-2026). Zolang de muis of de toetsenbordfocus erop staat, blijft hij staan.
- [x] Rood, oranje en blauw blijven staan. Ook een groene melding waar nog iets voor te doen of te weten is, blijft staan: wachtwoord vergeten, bevestigingsmail bij een nieuw e-mailadres, en "Let op" na het opslaan van een seizoen.
- [x] De melding vervaagt en de inhoud eronder schuift zacht omhoog; zonder beweging als dat op de computer zo is ingesteld.
- [x] Foutmelding in een venster weggeklikt en weer op Opslaan: dezelfde fout komt terug.

### CK-246 — Meldingen op één vaste plek
**Status:** live in v0.59.0 (19 december 2026)

- [x] Meldingen staan op elke pagina tussen de tabbladen en de inhoud, ook op Domeinoverzicht en Seizoensplan (Paul, 19-12-2026; was onder de filterbalk en boven de tabel).
- [x] Visie en strategie beheren: de twee tabellen delen één plek voor meldingen.
- [x] Is de pagina naar beneden gescrold, dan komt een melding dat iets gelukt of mislukt is in beeld.
- [x] "Je rechten konden niet worden geladen" staat ook onder de tabbladen (was boven de paginatitel).
- [x] Uitzonderingen: in een venster onderaan boven de knoppen; "laden mislukt" met de knop Opnieuw laden op de plek van de inhoud die ontbreekt; bij Home in het blok waar de melding bij hoort.

### CK-247 — Back-up van de clubgegevens
**Status:** live in v0.60.0 (19 december 2026) · gevraagd door Paul, 19-12-2026

- [x] Knop Back-up maken bij Instellingen → Back-up, alleen voor beheerders: de browser downloadt één bestand (Paul, 19-12-2026).
- [x] Als reserve een script, `npm run backup:productie` en `backup:test`: alle gegevens van de club in één bestand op Pauls computer, buiten de projectmap. Leest alleen, alleen voor een beheerder, met `--droog` om te tellen.
- [x] Alles of niets: mislukt één onderdeel of ontbreekt een nieuwe collectie, dan komt er geen bestand.
- [x] Test in de emulator (`npm run test:backup`): volledig, en teruggezet precies gelijk.
- [ ] Eerste echte back-up van test en productie (Paul draait het zelf).
- [ ] Bewaartermijn van back-ups vastleggen (CK-049).

### CK-248 — Gegevens herstellen uit een back-up
**Status:** live in v0.60.0 (19 december 2026) · go van Paul, 19-12-2026

- [x] Instellingen → Back-up: een back-upbestand kiezen, alleen van dezelfde club en omgeving.
- [x] De app vergelijkt het bestand met nu en toont wat weg of gewijzigd is. Je vinkt aan wat terug moet; er is geen knop om alles aan te vinken.
- [x] Herstellen verwijdert niets: wat nieuwer is dan de back-up blijft staan. Vooraf downloadt de browser een back-up van de stand van nu.
- [x] Wat bij elkaar hoort gaat samen terug, en wat nodig is (zoals de commissie bij een activiteit) gaat mee; de bevestigvraag noemt dat.
- [x] Wat niet kan, krijgt een reden, bijvoorbeeld als de naam nu door iets anders wordt gebruikt. Heeft iemand intussen iets gewijzigd, dan wordt dat niet overschreven.
- [x] Niet te herstellen: gebruikers en hun rechten, en vastgestelde visies. Die kunnen in de app ook niet worden verwijderd.
- [x] Geen nieuwe Firestore-regels; getest in de emulator met de echte regels (`npm run test:backup`).
- [x] Huisstijl: Richtlijn en Huisstijlboek v0.18 in Teams, ontwerpsysteem bijgewerkt (19-12-2026).
- [ ] Testen door Paul: een echt bestand downloaden, kiezen en iets herstellen in test.

### CK-249 — Missie schrijven en vaststellen in twee stappen
**Status:** live in v0.61.0 (19 december 2026) · go van Paul, 19-12-2026

- [x] Missie beheren toont de tekst zelf in blokken: Geldt nu, Gaat in op, Nieuwe missie (concept) en Eerdere versies. De tabel is weg.
- [x] Schrijven (alleen de tekst) en Vaststellen (wie, wanneer, vanaf wanneer, reden) zijn aparte vensters. Een nieuwe missie begint met de tekst van nu.
- [x] Geldig vanaf loopt mee met de besluitdatum. Twee missies met dezelfde ingangsdatum kan niet.
- [x] Een beheerder mag ook een vastgestelde missie of set waarden verwijderen (Paul, 19-12-2026); de bevestigvraag zegt wat er daarna geldt. Nieuwe regel in `firestore.rules`.
- [x] Heeft iemand de tekst intussen gewijzigd, dan wordt dat niet overschreven.
- [x] Het vinkje Openbaar is bij Missie uit beeld; wat was aangevinkt, blijft bewaard.
- [x] Regels gepubliceerd in test (Paul, 19-12-2026).
- [x] Regels gepubliceerd in productie (Paul, 19-12-2026).

### CK-250 — Waarden per stuk vaststellen
**Status:** live in v0.62.0 (20 december 2026) · go van Paul, 19-12-2026

- [x] Elke waarde staat op zichzelf, met een eigen concept, besluit en eerdere versies (soort `waarde` in `identiteit`, versies bij elkaar via `waardeId`).
- [x] Vaststellen per waarde, met een knop in de rij (Paul, 19-12-2026; was: concepten aanvinken en samen vaststellen). Bij de volgende waarde staan wie en wanneer al ingevuld.
- [x] De oude set zet een beheerder zelf om met één knop; elke waarde houdt het besluit. De oude sets blijven bewaard en gelden alleen zolang er geen losse waarde is vastgesteld.
- [x] Volgorde met pijlen, typefout herstellen en verwijderen per waarde; de bevestigvraag zegt wat er daarna geldt. Twee waarden met dezelfde naam kan niet; hoogstens 10 waarden.
- [x] Leden: zijn de waarden niet samen vastgesteld, dan staat het besluit bij elke waarde.
- [x] Home ("Nog te doen") en herstellen uit een back-up kennen losse waarden. Missie en Waarden delen de vensters.
- [x] Regels gepubliceerd in test (Paul, 19-12-2026).
- [x] Regels gepubliceerd in productie (Paul, 20-12-2026).
- [ ] Na de uitrol: waarden omzetten in productie (Paul; test is gedaan), vooraf een back-up.
- [x] Nieuw patroon (rijen in groepen) in huisstijlronde v0.19 (20-12-2026).

### CK-251 — Pictogrammen bij Missie en Waarden beheren
**Status:** live in v0.62.0 (20 december 2026) · vraag van Paul, 19-12-2026

- [x] Typefout herstellen, Wijzigen en Verder schrijven zijn pictogrammen met een tooltip, zoals in de tabellen; nieuw schrijven via de plusregel.
- [x] Rijen in groepen, met de kop op het lichtgroene vlak en zo min mogelijk lijnen; in de rij de tekst boven, het besluit eronder en de pictogrammen rechts (Paul, 19-12-2026).
- [x] Vaststellen is een vinkje met tooltip (Paul, 19-12-2026); daarna komt altijd eerst het venster met het besluit. Alleen Omzetten (eenmalig) is een knop met tekst.
- [x] Missie beheren heeft dezelfde opzet als Waarden beheren (Paul, 19-12-2026): groepen Geldt nu, Gaat nog in, Concept en Eerdere versies. Het potlood begint met de tekst van nu, de plus met een leeg veld; staat er al een concept, dan zijn beide inactief.
- [x] Nieuwe pictogrammen (letter A met golflijn, vinkje) in huisstijlronde v0.19 (20-12-2026).

### CK-252 — Besluit wijzigen zolang een missie of waarde nog niet is ingegaan
**Status:** live in v0.62.0 (20 december 2026) · vraag van Paul, 19-12-2026

- [x] Bij Gaan nog in (Waarden) en Gaat in op (Missie) een vinkje Besluit wijzigen (Paul, 19-12-2026: vinkje, geen potlood): wie, wanneer, geldig vanaf en reden. Zodra de versie geldt, ligt het besluit vast, zoals eerst.
- [x] Nieuwe regel in `firestore.rules`, met tests.
- [x] Regels gepubliceerd in test (Paul, 19-12-2026).
- [x] Regels gepubliceerd in productie (Paul, 20-12-2026).

### CK-253 — Vensterknoppen zonder omlijning
**Status:** live in v0.63.0 (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Het kruisje, de "?", Annuleren en de andere knoppen in de kop en de onderste balk van elk venster hebben geen omlijning; bij aanwijzen een licht vlak. Opslaan blijft een petrol vlak.
- [x] Richtlijn en Huisstijlboek v0.19 (20-12-2026).
- [x] Ontwerpsysteem Huisstijl HCA bijgewerkt (20-12-2026).

### CK-254 — Ambities per stuk schrijven en vaststellen
**Status:** live in v0.63.0 (20 december 2026) · besluit van Paul, 20-12-2026: elke ambitie apart vaststellen (was: de visie in één keer)

- [x] Elke ambitie heeft een eigen concept, besluit en eerdere versies (soort `ambitie` in `identiteit`, versies bij elkaar via `ambitieId`). Alleen de ALV of het bestuur stelt vast.
- [x] Visie en strategie beheren in de opzet van Waarden beheren: een groep per ambitie, met de doelen en tactieken eronder. Een doel of tactiek vaststellen gaat met het vinkje.
- [x] Laten vervallen en Weer gebruiken in het venster; het veld Status is weg.
- [x] Oude visie omzetten met een knop; de oude visies blijven bewaard.
- [x] Tabblad Visie en strategie, Home en Herstellen aangepast; tests.
- [x] Regels gepubliceerd in test (Paul, 20-12-2026).
- [x] Regels gepubliceerd in productie (Paul, 20-12-2026).
- [ ] Ambities omzetten in test en productie (Paul), in productie eerst een back-up.
- [x] Richtlijn en Huisstijlboek v0.19 (20-12-2026).
- [x] Ontwerpsysteem Huisstijl HCA bijgewerkt (20-12-2026).

### CK-255 — Visie en strategie: verwijderen in plaats van laten vervallen
**Status:** live in v0.64.0 (20 december 2026) · vraag van Paul, 20-12-2026: de prullenbak is genoeg

- [x] De knop Laten vervallen is weg bij ambities, doelen en tactieken. De prullenbak verwijdert ook wat is vastgesteld, zolang er niets onder hangt; de vraag vooraf zegt wat leden daarna zien.
- [x] De enige vastgestelde tekst van een ambitie weg: met een concept ernaast wordt de ambitie weer concept, anders gaat de hele ambitie weg.
- [x] Wat eerder is vervallen, staat nog onder Vervallen en kun je weer gebruiken of verwijderen.
- [x] Herstellen zet een verwijderde vastgestelde ambitie met zijn tekst terug, ook weer als vastgesteld.
- [x] Nieuwe regel in `firestore.rules` (een beheerder verwijdert elk onderdeel), met tests.
- [x] Regels gepubliceerd in test (Paul, 20-12-2026).
- [x] Regels gepubliceerd in productie (Paul, 20-12-2026).
- [x] Ontwerpsysteem bijgewerkt: Laten vervallen staat niet meer bij Visie en strategie (20-12-2026).

### CK-256 — Waarden met versienummers, alles per waarde bij elkaar
**Status:** live in v0.65.0 (29 december 2026) · eerder: op test (20 december 2026), nog niet live · vraag en go van Paul, 20-12-2026

- [x] Waarden beheren: per waarde één wit blok met de titels Geldt nu, Concept (hoogstens één) en Eerder.
- [x] Versie 1, 2, 3 per waarde, geteld op datum en niet opgeslagen; een concept krijgt het volgende nummer. Alleen de nieuwste vastgestelde versie en een concept kunnen weg, zodat nummers niet verschuiven.
- [x] Vaststellen met twee velden: Vastgesteld (datum van de ALV) en Reden (optioneel). Altijd door de ALV, geldig vanaf die datum; niet in de toekomst en na de vorige versie (Paul, 20-12-2026).
- [x] Pagina Waarden: versienummer en datum in elk kaartje, Eerdere versies per waarde; oude sets achter een eigen knop.
- [x] Pictogrammen op de hoogte van de onderste regel, letter A met een vinkje bij Typefout herstellen, en een pictogram bij de knop Eerdere versies (Paul, 20-12-2026).
- [x] Geen nieuwe regels. Tests: `npm run test:waarden`.
- [ ] Testlijst door Paul op de testomgeving.
- [x] Richtlijn, Huisstijlboek en ontwerpsysteem bijgewerkt (ronde v0.20, 30-12-2026).

### CK-257 — Waarden: hele waarde archiveren en rustiger leespagina
**Status:** live in v0.65.0 (29 december 2026) · eerder: op test (20 december 2026), nog niet live · vraag en go van Paul, 20-12-2026

- [x] Waarden beheren: knop Archiveren bij de naam van een waarde. Alle versies gaan mee en blijven bewaard, leden zien de waarde niet meer; onderaan staat de groep Gearchiveerd met Terugzetten (komt dan achteraan).
- [x] De tekst "Alleen beheerders zien dit" weg bij Waarden beheren.
- [x] Pagina Waarden: dezelfde opzet als Waarden beheren, met alleen de huidige tekst en de eerdere versies ingeklapt, zonder concept (Paul, 20-12-2026; was: kaartjes even hoog met een pictogram).
- [x] Nieuwe regel: veld `gearchiveerd` (datum) bij soort `waarde` in `identiteit`, met tests.
- [x] Regels gepubliceerd in test (20-12-2026, go van Paul).
- [x] Regels publiceren in productie, vóór de app.
- [x] Andere opzet van Waarden beheren (Paul koos B, 20-12-2026): per waarde de tekst die nu geldt, een concept met een oranje lijn links, en de eerdere versies ingeklapt.
- [ ] Testlijst door Paul op de testomgeving.
- [x] Fout hersteld: een nieuwe versie vaststellen lukte niet als de vorige later inging dan haar besluit (besluit 19, geldig vanaf 20 december); gemeld door Paul, 20-12-2026.
- [x] Twee versies van een waarde op dezelfde dag vaststellen mag (Paul, 20-12-2026): veld `nummer` bij het vaststellen, de laatste geldt. Nieuwe regel, met tests.
- [x] Regels met `nummer` gepubliceerd in test (20-12-2026, go van Paul).

### CK-258 — Missie in dezelfde opzet als Waarden
**Status:** live in v0.65.0 (29 december 2026) · eerder: op test (20 december 2026), nog niet live · vraag en go van Paul, 20-12-2026

- [x] Pagina Missie en Missie beheren: één wit blok met de tekst die nu geldt, een concept met een oranje lijn (alleen bij beheren) en de eerdere versies ingeklapt.
- [x] Versie 1, 2, 3; alleen de nieuwste vastgestelde versie en een concept kunnen weg.
- [x] Vaststellen met Vastgesteld (datum van de ALV) en Reden; twee versies op dezelfde dag mag.
- [x] Nieuwe regel: veld `nummer` ook bij soort `missie`, met tests.
- [x] Regels gepubliceerd in test (20-12-2026, go van Paul).
- [x] Regels publiceren in productie, vóór de app.
- [ ] Testlijst door Paul op de testomgeving.

### CK-259 — Eigenaar weg en invoervelden in een logische volgorde
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Geen eigenaar meer bij Visie en strategie en bij Kaders (Paul, 20-12-2026). Een bestaande eigenaar verdwijnt uit de gegevens zodra iemand het onderdeel opslaat; Herstellen zet hem niet terug.
- [x] Domein: Soort, Naam, Eindverantwoordelijke, Hashtag, Pictogram. Doel of tactiek: Laag, Hoort bij, Titel, Beschrijving, Meetbaar resultaat, Vanaf, Tot en met, Domeinen, Volgorde.
- [x] Titel en link op de volle breedte (Kaders, Bibliotheek, Visie en strategie); een oude opmaakregel hield dat tegen.
- [x] Nieuwe regels: `eigenaar` is niet meer verplicht bij `kaders` en `koers`, met tests.
- [x] Regels publiceren in test, en daarna in productie, vóór de app.
- [ ] Testlijst door Paul op de testomgeving.

### CK-260 — Visie en strategie in dezelfde opzet als Missie en Waarden
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026)

Besluiten van Paul, 20-12-2026: de ALV stelt altijd vast, en elke ambitie is met haar doelen en tactieken één blok dat in één keer wordt vastgesteld.

- [x] Go op de schets en de aanpak (Paul, 20-12-2026).
- [x] Eén versie (soort `ambitie` in `identiteit`) bevat de ambitie met `volgorde`, `vanaf`, `tot`, `domeinen` en `onderdelen` (doelen en tactieken, met vaste ids voor CK-222b; hoogstens 40).
- [x] Wijzigen maakt een concept van het hele blok; daarin per regel bewerken, verplaatsen en verwijderen. Vaststellen: alleen Vastgesteld en Reden.
- [x] Typefout herstellen per regel; een doel erbij of eraf kan alleen via een nieuwe versie.
- [x] Archiveren en terugzetten van een hele ambitie, zoals bij Waarden (kwam er bij het bouwen bij).
- [x] Omzetten met een knop bij Beheren. Vóór het omzetten staat alles al als blok op de pagina. De collecties `koers` en `visie` blijven bewaard; vervallen doelen en tactieken gaan niet mee.
- [x] Home en Herstellen uit een back-up aangepast.
- [x] Nieuwe regels in test, daarna gepusht (20-12-2026).
- [x] Nieuwe regels in productie, vóór de app.
- [ ] Paul zet de ambities om in test, en later in productie (vooraf een back-up).

### CK-261 — Periode en domeinen weg bij Visie en strategie
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Vanaf, Tot en met en Domeinen weg bij ambities, doelen en tactieken: in de vensters, op de pagina en bij het omzetten.
- [x] Wat al is omgezet, blijft werken; de oude velden vallen weg bij de volgende keer opslaan. Herstellen zet ze niet terug.
- [x] Nieuwe regels in test, daarna gepusht (20-12-2026).
- [x] Nieuwe regels in productie, vóór de app.

### CK-262 — Visie en strategie: minder lijnen en geen dubbele teksten
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Geen horizontale lijnen meer binnen een blok; alleen de lijn boven de eerdere versies blijft, zoals bij Missie en Waarden.
- [x] Een concept herhaalt geen teksten die niet zijn veranderd: alleen de titel, in grijs.

### CK-263 — Eén rij pictogrammen per waarde en per ambitie
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] De knoppen van de versie die nu geldt (of van het concept, als er nog niets is vastgesteld) staan naast de naam, bij de pijlen en Archiveren. Missie had al één rij.
- [x] Visie en strategie: de plus staat bij het vinkje van het concept, zonder eigen regel.
- [x] De prullenbak heeft de tooltip "Deze versie verwijderen", omdat Archiveren (de hele waarde of ambitie) ernaast staat.

### CK-264 — Witruimte in de blokken van Missie, Waarden en Visie en strategie
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Meer ruimte tussen de naam, de tekst en het versienummer met het besluit, op de pagina's en in het beheer.

### CK-265 — Pictogrammen op de versieregel
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Bij Waarden en bij Visie en strategie staat de rij pictogrammen rechts op de versieregel, zoals bij Missie (was: naast de naam, CK-263).
- [x] Vraag van Paul: krijgt de missie ook een titel? Nee; de club krijgt een slogan (CK-266).

### CK-266 — Slogan in het clubprofiel
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · besluit van Paul, 20-12-2026

- [x] Veld Slogan (optioneel, hoogstens 100 tekens) op het tabblad Club en bij Club beheren. De slogan is: Samen Spelen. Samen Groeien. Samen Doen.
- [x] Nieuwe regels in test, vóór de app (20-12-2026).
- [x] Nieuwe regels in productie, vóór de app.
- [ ] Paul vult de slogan in.

### CK-267 — Toevoegbalken overal gelijk
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] De balk staat in elk scherm en venster los van de tabel, zonder lijnen, met tekst erin ("Domein toevoegen").
- [x] De hele balk is klikbaar (vervallen met CK-268).

### CK-268 — Toevoegbalk: tekst links, alleen de plus is een knop
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] De tekst staat links in de balk en is gewone tekst; alleen de plus rechts is een knop.

### CK-269 — Lege blokken zonder rand
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Meldingen als "Er is nog geen missie." staan op elke pagina en in elk venster zonder rand.

### CK-270 — Te lange tekst in een tabelrij afkappen
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Te lange tekst eindigt op één regel met "…", in alle tabellen op de computer; de hele tekst staat in een labeltje bij aanwijzen.
- [x] Korte gegevens (aantal, status, datum) worden niet afgekapt. Op de telefoon loopt de tekst door.
- [x] Tabellen met één of twee knoppen geven de tekst meer ruimte.

### CK-271 — Ambities uitklappen op de pagina Visie en strategie
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Elke ambitie staat ingeklapt, met titel en beschrijving. Uitgeklapt zie je ook de doelen, de tactieken, het versienummer en de eerdere versies.
- [x] Beheren blijft zoals het was: daar staat alles open.
- [x] Zijn er nog geen doelen vastgesteld, dan staat dat er; een beheerder ziet ook dat er een concept is.

### CK-272 — Leespagina's tonen alleen de actuele versie
**Status:** live in v0.65.0 (29 december 2026) · eerder: op `test`, nog niet live (20 december 2026) · vraag van Paul, 20-12-2026

- [x] Missie, Waarden en Visie en strategie tonen alleen wat nu geldt. Eerdere versies staan onder Beheren.
- [x] De knop Oude visies staat onderaan Visie en strategie beheren; de knop Oude sets is weg (Waarden beheren heeft die lijst al).

## Epic — Modules en Vacaturebank

Besluiten van Paul (29-12-2026), op basis van zijn schets Vacaturebank:
- Nieuw menudeel **MODULES**: digitale ondersteuning voor de club, naar verwachting per domein een module. De eerste is **Vrijwilligers**, met het tabblad **Vacatures**.
- **Publiceren** mogen beheerders en coördinatoren met het vinkje Vacatures.
- Bij elke versie staat het **account van de maker**, alleen zichtbaar bij Beheren en nooit openbaar (persoonsgegeven: hoort bij de AVG-punten van CK-049).
- **Clubwebsite**: een lijst met alle open vacatures, en per vacature een eigen link om te delen.
- Vacatures staan **ook in de Bibliotheek**.
- **Overal ordenen op domein**: vaste structuur voor leden, vrijwilligers en bezoekers (CK-275).

### CK-273 — Vacatures beheren en tonen in de app
**Status:** live in v0.65.0 (29 december 2026) · eerder: gebouwd op 29-12-2026 volgens `.claude/docs/CK-273.md`; op `test`, wacht op de test van Paul. In productie eerst de regels, dan de app · route groot (nieuwe gegevens en regels)

- [x] Menudeel MODULES met Vrijwilligers → Vacatures; Beheren en Terug zoals op de andere pagina's.
- [x] Velden: naam van de rol, domein (verplicht), commissie, beschrijving, Wat ga je doen?, Iets voor jou?, Hoeveel tijd kost het?. Contact ("Interesse of eerst even sparren?") is het e-mailadres van de commissie. Geen namen van personen.
- [x] Versies 1, 2, 3 met datum, maker en status. Een gepubliceerde versie blijft zichtbaar tot de volgende is gepubliceerd.
- [x] Een vervulde vacature sluiten en later opnieuw openen; verwijderen alleen als er nooit een versie is gepubliceerd.
- [x] Vacatures en Vacatures beheren: per domein een groep, in de volgorde van het Verenigingsmodel.
- [x] Bibliotheek: gepubliceerde vacatures in de groep van hun domein, tussen de documenten, met soort Vacature. Openen gaat naar de vacature zelf; er is geen kopie.
- [x] Leden zonder beheer lezen alleen gepubliceerde versies en nooit de maker: afdwingen in de regels, dus de maker apart bewaren.
- [x] Nieuwe collecties ook in back-up en herstel.
- [x] Een coördinator voor bepaalde commissies beheert alleen vacatures van die commissies, maar leest wel alle concepten (akkoord Paul, 29-12-2026).
- [x] Een domein of commissie met vacatures kan niet weg.
- [x] Feedback van Paul op het invoerscherm (29-12-2026): beschrijving 500 tekens, vanzelf bolletjes bij Wat ga je doen?, Iets voor jou? en Hoeveel tijd kost het? als tekst van 300 tekens, een pictogram per vraag, contact als gesloten veld, Publiceren naast Concept opslaan. De nieuwe regels staan in test (29-12-2026).

### CK-276 — Vacatures: naam van de maker, open sinds, pdf en delen
**Status:** live in v0.65.0 (29 december 2026) · eerder: gebouwd op 29-12-2026; op `test`, regels in test, wacht op de test van Paul. In productie eerst de regels, dan de app · route middel

- [x] Maker van een versie: de naam uit Mijn account, anders het e-mailadres. Bestaande versies houden wat er stond.
- [x] Open sinds met datum bij Vacatures, bij Beheren en in de pdf. Heropenen begint opnieuw, een nieuwe versie van een open vacature niet (Paul, 29-12-2026).
- [x] Bibliotheek: een vacature downloaden als pdf (A4, huisstijl, clublogo), gemaakt in de browser.
- [x] Bibliotheek: delen met de pdf (voor iedereen) of een link `#/vacatures/{id}` (voor wie kan inloggen) (Paul, 29-12-2026).
- [x] Heropenen kon al en blijft zoals het is (Paul, 29-12-2026).

### CK-277 — Openen als pictogram
**Status:** live in v0.65.0 (29 december 2026) · eerder: gebouwd op 29-12-2026; op `test`, wacht op de test van Paul · route klein, geen nieuwe regels

- [x] Bibliotheek en Kaders: pictogram in plaats van de tekstknop Openen, met tooltip.

### CK-278 — Lezen in de Bibliotheek zelf
**Status:** live in v0.65.0 (29 december 2026) · eerder: vacatures gebouwd op 29-12-2026; op `test`, wacht op de test van Paul · route klein, geen nieuwe regels. Documenten: Paul kiest later

- [x] Een vacature opent in een leesvenster; je blijft in de Bibliotheek (Paul, 29-12-2026).
- [ ] Documenten: SharePoint weigert gewone links in een venster van een andere website. Met een insluitlink kan het soms, maar dan moet de lezer bij Microsoft zijn ingelogd en onder meer Safari blokkeert die inlog. Betrouwbaar kan alleen met een pdf die in clubKOMPAS zelf staat; dat wijkt af van "geen uploads".

### CK-279 — Een link mag elk webadres zijn
**Status:** live in v0.65.0 (29 december 2026) · eerder: gebouwd op 29-12-2026; op `test`, wacht op de test van Paul · route klein, wel nieuwe regels (in test sinds 29-12-2026; in productie eerst de regels, dan de app)

- [x] Bij documenten en kaderversies mag de link naar elke website gaan, niet meer alleen SharePoint (Paul, 29-12-2026).
- [x] Zonder https:// ervoor zet de app dat er zelf voor. Alleen http en https; geen gebruikersnaam in het adres.
- [x] Bestaande links blijven werken en openen in een nieuw tabblad.

### CK-274 — Vacatures op de clubwebsite
**Status:** gebouwd op 29-12-2026 (go van Paul) volgens `.claude/docs/CK-274.md`; live in v0.67.0 (29-12-2026). Het HTML-blok werkt op de clubwebsite (Paul, 29-12-2026); Paul voert de overige vacatures nog in · route groot (eerste openbare deel van clubKOMPAS)

- [x] Openbare pagina, zonder inloggen: alle open vacatures met het vinkje "Ook op de clubwebsite", geordend op domein, om in te sluiten op de clubwebsite.
- [x] Per vacature een eigen link om te delen.
- [x] Alleen de gepubliceerde tekst is openbaar; concepten, eerdere versies en de maker nooit.
- [x] Insluiten toestaan voor alleen deze pagina en alleen vanaf de clubwebsite; de rest van de app blijft geblokkeerd (`vercel.json`).
- [x] Paul: Vercel instellen (README) en het HTML-blok plaatsen.
- [ ] Paul: de overige vacatures van de clubwebsite invoeren en de oude daar weghalen.
- Keuzes bij het ontwerp (Paul, 29-12-2026):
  - Sluiten zet het vinkje uit; bij opnieuw openen kies je opnieuw.
  - De openbare pagina's worden gemaakt bij publiceren, wijzigen en sluiten. De database blijft dicht voor wie niet is ingelogd.
  - De lijst wordt ingesloten op de clubwebsite; de url hoeft er maar één keer op. Een vacature opent als eigen pagina.
  - Adres: `clubkompas.svn10.nl/vacatures`.
  - Het e-mailadres van de commissie is openbaar.
  - Per vacature een vinkje "Ook op de clubwebsite", standaard uit. Dit vervangt "alle open vacatures" uit het eerste besluit.
  - Gesloten: "Deze vacature staat niet meer open", met een link naar alle open vacatures.
  - Niet vindbaar in Google.
  - De knop Delen geeft de openbare link als de vacature op de clubwebsite staat, anders de link voor leden.

### CK-280 — Openbare vacaturepagina's mooier
**Status:** live in v0.67.1 (29-12-2026) · route klein, geen nieuwe regels

- [x] Lijst en losse vacature in de opmaak van hcalphen.nl/welkom-v2 (Paul, 29-12-2026): petrol kop met oranje lijn, witte kaarten, oranje knop.
- [x] Na het live zetten één keer Website bijwerken: de pagina's worden dan opnieuw gemaakt. Het HTML-blok op de clubwebsite blijft hetzelfde.

### CK-281 — Vacature lezen binnen de clubwebsite
**Status:** live in v0.67.3 (29-12-2026) · route klein, geen nieuwe regels

- [x] Een vacature opent in het ingesloten blok zelf, met boven- en onderaan een link terug naar de lijst (Paul, 29-12-2026; vervangt "opent als eigen pagina" uit CK-274). Daarom mogen nu ook de losse vacatures worden ingesloten, alleen op www.hcalphen.nl. De gedeelde link blijft werken als eigen pagina.
- [x] Boven de lijst de titel Vacatures en een korte introductie. De tekst staat vast in `src/website-html.js`.
- [x] Na het live zetten één keer Website bijwerken.

### CK-282 — Vacatureblok groeit mee
**Status:** live in v0.67.5 (29-12-2026) · route klein, geen nieuwe regels

- [x] Geen eigen scrollbalk meer in het blok op de clubwebsite; het scrollen gaat via de clubwebsite zelf (Paul, 29-12-2026).
- [x] Paul: na het live zetten Website bijwerken, en daarna het HTML-blok op de clubwebsite vervangen (staat in `.claude/docs/CK-274.md`).

### CK-283 — Website bijwerken vanzelf na een uitrol
**Status:** live in v0.67.7 (29-12-2026) · route klein, geen nieuwe regels

- [x] Opent iemand die vacatures beheert de app na een nieuwe uitrol, dan worden de openbare vacaturepagina's vanzelf opnieuw gemaakt (Paul, 29-12-2026). Eén keer per apparaat per uitrol; mislukt het, dan volgt een nieuwe poging bij de volgende keer openen. De knop Website bijwerken blijft.

### CK-284 — Vacaturepagina rustiger
**Status:** live in v0.68.0 (29-12-2026) · route klein, geen nieuwe regels

- [x] Een regel wit onder de titel Vacatures en iets meer wit onder de naam van een rol (Paul, 29-12-2026).
- [x] Losse vacature zonder petrol balk; het domein staat vóór de commissie in de regel onder de titel (Paul, 29-12-2026). De clubnaam staat alleen boven de titel als de vacature buiten de clubwebsite wordt geopend.
- [x] Eén link terug, alleen bovenaan: "← Alle vacatures" (voorstel).

### CK-290 — Oude bestanden opruimen
**Status:** klaar (30-12-2026) · route klein, geen nieuwe regels, de app verandert niet

Op verzoek van Paul (30-12-2026: alles opruimen).

- [x] Weg uit de repo: 77 oude rapporten, 34 oude specificaties, beide archiefmappen en 9 eenmalige scripts en hulpbestanden, met hun opdrachten in `package.json`.
- [x] De tests van die scripts zijn vervallen; de namen van HCA die andere tests als voorbeeld gebruiken, staan in `tests/hca-namen.mjs`. De voorbeelden van goede en foute velden toetsen nog steeds de regels.
- [x] Blijft: `kopieer-seizoen.mjs`, `controleer-vermogens.mjs`, de scripts voor back-up, regels en testclub, en de bron van de vermogens (CK-020).
- [x] Weg van de Mac: `AGENTS.md` en `.codex/` (Codex), `firestore-debug.log` en `.DS_Store`.
- [x] Besluit Paul (30-12-2026): de geschiedenis van git blijft staan en wordt niet herschreven. Er zijn geen sleutels in gevonden.

### CK-289 — Verbeterpunten uit de UX-analyse
**Status:** live in v0.70.0 (30-12-2026; go van Paul: alles in één keer) · geen nieuwe regels

- [x] Vensters: de knoppen blijven onderin in beeld, met de foutenlijst erboven.
- [x] Telefoon: kerncijfers klein achter elkaar, de voetregel scrolt mee, knoppen van een venster naast elkaar.
- [x] Seizoensplan: de lijst begint bij deze maand; eerdere maanden zijn ingeklapt. Nieuw filter op commissie (projecten vallen dan weg).
- [x] Activiteiten beheren: datum in een eigen kolom; de kolom Uitvoeringen heet Aantal.
- [x] Home: blok Open vacatures (hoogstens vijf, nieuwste eerst), hele naam van de commissie op de computer.
- [x] Home, Nog te doen: Openen gaat naar de rij waar het om gaat, met een oranje lijn links.
- [x] Telefoon: tekst bij pictogrammen die uitleg nodig hebben.
- [x] Bibliotheek: ook de kaders met een vastgestelde versie.
- [x] Organogram: namen passen in hun kolom; "Zonder bestuursfunctie" telt alleen wat je ziet.
- [x] Onbekend adres of geen toegang: melding op Home.
- [x] Alleen voor wie het kan beheren: Logo donkere modus, "Zonder eerste aanspreekpunt" en "Zonder bestuursfunctie".
- [x] Toevoegbalk: de hele balk is klikbaar (herziet CK-268).
- [ ] Paul: testen, ook op een echte telefoon. Staat een kader ook als document in de Bibliotheek, dan staat het er nu dubbel: het document weghalen.
- [x] Ontwerpsysteem "Huisstijl HCA" op claude.ai bijgewerkt tot en met v0.70.0 (CK-256 t/m CK-289; nieuw onderdeel Tekstblok, 30-12-2026).
- [x] Richtlijn en Huisstijlboek v0.20 (30-12-2026), in Teams; v0.19 staat in Archief.

### CK-288 — Verbeterpunten uit de veiligheidscontrole
**Status:** live in v0.69.2 (30-12-2026), instellingen nagelopen (30-12-2026) · route klein, geen nieuwe regels

Controle van v0.69.1 op verzoek van Paul (29-12-2026): code, regels, openbare kant en openbare repo. Geen ernstige lekken gevonden.

- [x] Pakketten van de app bijgewerkt (Firebase 13.5.1); `npm audit --omit=dev` geeft geen meldingen. In het hulpmiddel `firebase-tools` (alleen op de Mac) resteren meldingen; die vragen versie 16.
- [x] De openbare pdf wordt bij dezelfde gegevens niet steeds opnieuw gemaakt.
- [x] Ook de adressen onder `/api/` vragen Google om ze niet te tonen.
- [x] GitHub: Dependabot alerts, Secret scanning en Push protection aan (gecontroleerd 30-12-2026; geen gelekte sleutels, open meldingen gaan alleen over bouw- en testhulpmiddelen).
- [x] Firebase: wachtwoord minimaal 8 tekens in test en productie; oude adressen weg uit de toegestane domeinen van productie (gecontroleerd 30-12-2026).
- [x] `dev.clubkompas.svn10.nl` opgeheven bij Hostnet en Vercel (gecontroleerd 30-12-2026).
- [x] Tweestapsverificatie aan bij GitHub, Google, Vercel en Hostnet (volgens Paul, 30-12-2026).
- [x] Besluit Paul (30-12-2026): de repository blijft voorlopig openbaar. Vercel staat op Hobby; privé kan daar het uitrollen blokkeren.
- [x] `firebase-tools` naar versie 16 (30-12-2026): `npm audit` geeft nul meldingen. Heeft Java 25 of hoger nodig voor de regeltests. In `package.json` staat onder `overrides` een nieuwere `glob` voor `archiver-utils` en `exegesis`; weghalen zodra `firebase-tools` die zelf meebrengt.
- [ ] Regels publiceren met versie 16 nog niet geprobeerd: eerst op test (`npm run regels:test`, Paul).
- [ ] Apart, vraagt nieuwe regels: de oude collectie `afspraken` afsluiten voor leden (opruimen CK-219).

### CK-287 — Vacature voor een betaalde functie
**Status:** live in v0.69.0 (29-12-2026) · route middel, regels in test en productie

- [x] Vinkje "Dit is een betaalde functie" in het venster van een vacature, standaard uit (Paul, 29-12-2026). Hoort bij de inhoud: na publiceren alleen in een nieuwe versie te wijzigen.
- [x] "Betaalde functie" in de regel onder de titel en het kopje "Wat krijg je ervoor?" met één vaste tekst, zonder bedrag (tekst gekozen door Paul, 29-12-2026): in de app, op de clubwebsite en in de pdf. De tekst staat in `BETAALD_TEKST` in `src/vacatures.js`.
- [x] De introductie op de clubwebsite krijgt een zin erbij zolang er een betaalde functie openstaat.
- [x] Regels gepubliceerd in test en productie (Paul, 29-12-2026).
- [ ] Bestuur: vergoeding en minimumleeftijd voor barhoofden nakijken vóór het publiceren van die vacature.

### CK-286 — Openbare vacature: middenpunten en één rij links
**Status:** live in v0.68.2 (29-12-2026) · route klein, geen nieuwe regels

- [x] Alle vacatures staat in de rij met delen en downloaden, niet meer bovenaan (Paul, 29-12-2026; vervangt de plek uit CK-284).
- [x] Middenpunten (·) als scheiding, ook in de lijst; op een losse vacature "Domein Leden · Ledenwervingscommissie · Open sinds ..." (Paul, 29-12-2026).

### CK-285 — Openbare vacature delen en downloaden
**Status:** live in v0.68.0 (29-12-2026) · route klein, geen nieuwe regels

- [x] Onder een vacature: Deel via WhatsApp, Deel via e-mail en Download als pdf (Paul, 29-12-2026). Gewone links, zonder script of volgers.
- [x] De pdf is dezelfde als in de app en wordt op de server gemaakt (`api/vacature-pdf.js`, adres `/vacatures/{id}/pdf`), alleen uit de openbare gegevens. Van een gesloten vacature is er geen pdf.
- [x] De pdf werkt ook op Vercel, met clublogo (live gecontroleerd, 29-12-2026).

### CK-275 — Overal ordenen op domein
**Status:** gebouwd op `test` (29-12-2026, go van Paul), live in v0.66.0 (29-12-2026), getest door Paul; ontwerp in `.claude/docs/CK-275.md` · route groot (nieuwe velden en regels)

Vaste vorm: per domein een groep met pictogram en naam, in de volgorde van het Verenigingsmodel; lege domeinen vallen weg. Zo doet de Bibliotheek het al.

- Al op domein: Domeinoverzicht, Seizoensplan, Bibliotheek → Documenten.
- [x] Domein is bekend, nu in groepen: Documenten beheren, Activiteiten beheren (domein via het vermogen).
- [x] Kaders en Projecten krijgen een verplicht domein (Paul, 29-12-2026): nieuw veld en nieuwe regels. Er komt geen groep "Hele club": ook een kader voor de hele club hoort bij een domein, zoals de statuten bij Bestuur.
- [x] Kaders: groepen per domein in plaats van per soort; de soort wordt een kolom.
- [ ] In productie: bestaande projecten krijgen eenmalig een domein (Paul kiest; kaders zijn daar nog leeg); tot die tijd staan ze onder "Zonder domein".
- [x] Keuzes bij het ontwerp (Paul, 29-12-2026):
  - Domeinoverzicht en Seizoensplan blijven zoals ze zijn: projecten staan daar samen onder het overkoepelende domein Projecten.
  - Bij een kader of project kun je uit alle domeinen kiezen, ook de overkoepelende.
  - Bestaande kaders en projecten: Paul kiest het domein per stuk met het potlood; Home meldt wat er nog geen heeft. Geen script.
  - Een domein kan pas weg als er geen kaders, projecten, documenten of vacatures meer bij horen (nieuw: ook documenten).
  - Een coördinator met Projecten blijft alle projecten beheren en kiest elk domein.
  - Projecten beheren houdt de pijltjes; ze werken binnen het domein.
- Samenwerkingen en Commissies blijven voorlopig zoals ze zijn (voorstel, geen bezwaar van Paul): samenwerkingen gaan vaak over meer domeinen, het Organogram gaat uit van bestuursfuncties.
- Buiten de ordening, want van de hele club: Club, Missie, Waarden, Visie en strategie (domeinen daar weggehaald met CK-261), Instellingen.
- [x] Vastgelegd in `.claude/huisstijl.md`.
- [x] Ontwerpsysteem "Huisstijl HCA" bijgewerkt (29-12-2026): nieuw onderdeel Domeingroepen.
- [x] Regels gepubliceerd in test (Paul, 29-12-2026).
- [x] Regels gepubliceerd in productie (Paul, 29-12-2026).
