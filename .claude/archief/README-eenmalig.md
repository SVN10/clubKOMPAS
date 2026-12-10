# Eenmalige stappen uit de README (gearchiveerd 10 december 2026)

Deze stappen zijn uitgevoerd. Ze blijven bewaard om terug te kijken of om een omgeving opnieuw in te richten. Open punt: stap 7 van "Online test" (`dev.clubkompas.svn10.nl` opheffen, op of na 20 december 2026).

## Eenmalig inrichten: testproject en lokale omgevingen (P0e)

Kijk in de Firebase-console bij elke stap eerst linksboven welk project open staat.

Tip: zet tweestapsverificatie aan op het Google-account dat eigenaar is van de Firebase-projecten (myaccount.google.com → Beveiliging), als dat nog niet zo is.

**1. Testproject aanmaken.** Gedaan: het testproject heeft project-ID `svn10-clubkompas-test` (dat staat al in `.firebaserc`). Opnieuw nodig? console.firebase.google.com → **Project toevoegen** → Google Analytics **uit** → Project maken, en zet de project-ID onder de naam in `.firebaserc` (regel `"test"`). Let op: de test-ID begint met de productie-ID `svn10-clubkompas`. Kijk dus altijd naar het achtervoegsel `-test`.

**1b. Verwerkersvoorwaarden accepteren.** In het testproject: tandwiel → **Projectinstellingen** → tabblad **Privacy** (of **Algemeen** → "Data Processing Terms" / voorwaarden voor gegevensverwerking) → accepteren namens SVN10. Controleer meteen in de **productie**console dat ze daar ook geaccepteerd zijn, en noteer de datum en het account.

**2. Web-app registreren.** Tandwiel → **Projectinstellingen** → onderaan **Je apps** → `</>` → bijnaam `clubKOMPAS test` → Firebase Hosting **niet** aanvinken → Registreren. Je ziet een blok `firebaseConfig` met zes waarden. Kopieer `.env.test.local.voorbeeld` naar `.env.test.local` (terminal: `cp .env.test.local.voorbeeld .env.test.local`) en zet de waarden in **de kopie**, nooit in het voorbeeldbestand:

```
VITE_FIREBASE_API_KEY=<apiKey>
VITE_FIREBASE_AUTH_DOMAIN=<authDomain>
VITE_FIREBASE_PROJECT_ID=<projectId>
VITE_FIREBASE_STORAGE_BUCKET=<storageBucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<messagingSenderId>
VITE_FIREBASE_APP_ID=<appId>
VITE_OMGEVING=Ontwikkel
```

Zolang dit bestand er niet is, toont `npm run dev` de melding "Gestopt: deze lokale app wijst naar de echte clubdata": de oude `.env` wijst nog naar productie en de veiligheidscontrole houdt de app tegen. Zodra `.env.test.local` gevuld is, gaan de testwaarden voor.

**3. Inloggen met e-mail en wachtwoord aanzetten.** **Build → Authentication** → Aan de slag → **Aanmeldmethode** → **E-mail/wachtwoord** → bovenste schakelaar aan → Opslaan. `localhost` staat al bij de geautoriseerde domeinen.

**4. Firestore aanmaken.** Zoek eerst in de **productie**console de locatie op (Projectinstellingen → "Standaardlocatie voor Google Cloud-resources"). Dan in het testproject: **Build → Firestore Database** → Database maken → editie **Standard** → locatie → **Starten in productiemodus**. Kies als locatie:
- **dezelfde als productie**, als productie in de EU staat (bijvoorbeeld `europe-west4` of `eur3`);
- **`europe-west4`** (Nederland) als je twijfelt of als productie buiten de EU staat. Een productieregio buiten de EU is dan een apart punt voor de backlog.

De locatie is daarna niet meer te wijzigen. Vastgesteld op 22 november 2026: productie staat in **`eur3`** (multiregio Europa), test daarom ook in **`eur3`**.

**5. Regels publiceren.** In de terminal in de projectmap:
- `npm ci` (als je dat na het bijwerken nog niet deed).
- `npx firebase login` — de browser opent; kies het Google-account waarmee je in de Firebase-console werkt. Eén keer per computer. Controleren welk account is ingelogd: `npx firebase login:list`.
- `npm run regels:test` → eindigt met `KLAAR  regels gepubliceerd naar svn10-clubkompas-test.` Controle: testconsole → Firestore → Regels toont dezelfde tekst als `firestore.rules`.
- Lukt de CLI niet: plak `firestore.rules` in de testconsole (Firestore → Regels → Publiceren).

Dit moet vóór stap 7, anders weigert Firestore het seed-script.

**6. Testgebruiker en testclub koppelen** (in het **testproject**):
- **Authentication** → Gebruiker toevoegen: bijvoorbeeld `test-beheerder@svn10.nl` met een wachtwoord dat je in je wachtwoordmanager bewaart. Noteer de uid.
- **Firestore** → Collectie starten `clubs` → document-ID **Automatische ID** → veld `naam` (string) `Testclub clubKOMPAS` → Opslaan. Noteer het document-ID (= testclubId).
- In dat document: subcollectie `leden` → document-ID = de uid → velden `rol` (string) `beheerder`, `email` (string) het e-mailadres, `toegevoegdOp` (timestamp) nu.
- Collectie `gebruikers` → document-ID = de uid → veld `clubId` (string, hoofdletter I) = testclubId.

**7. Testclub vullen.**
```bash
node scripts/seed-testclub.mjs --droog   # laat zien wat er komt, schrijft niets
node scripts/seed-testclub.mjs           # log in met de testgebruiker, typ "ja"
```
Je ziet in de testconsole het clubprofiel, 6 rollen met het vinkje bestuursfunctie en 15 domeinen. Opnieuw draaien maakt geen dubbelen ("0 toegevoegd, 21 bijgewerkt").

**8. Lokale app controleren.** `npm run dev` → localhost:5173 → petrol balk "Ontwikkelomgeving · op deze computer · project svn10-clubkompas-test" bovenaan → inloggen met de testgebruiker → Home toont "Testclub clubKOMPAS" met 15 domeinen, footer "Ontwikkel · Versie …".

**9. Oude `.env` verwijderen** — pas nu, als stap 8 gelukt is. Verwijder het bestand `.env` uit de projectmap (Finder: Cmd+Shift+. toont verborgen bestanden; of in de terminal `rm .env`). `.env.productie.local` blijft staan. Start `npm run dev` opnieuw en controleer dat alles nog werkt. Scripts melden tot die tijd `LET OP  er staat nog een bestand .env in de projectmap.`

**10. Vercel, adressen en online test.** Zie "Online test en werkwijze branch `test`" hieronder (P0f).

## Eenmalig inrichten: adressen, Vercel en online test (P0f)

Kijk bij elke stap eerst welk project of welke omgeving openstaat (Firebase: linksboven; Vercel: projectnaam en Production/Preview). Live blijft op `dev.clubkompas.svn10.nl` werken tot het nieuwe adres bewezen werkt.

**0. Voorbereiden.** De DNS van `svn10.nl` staat bij **Hostnet** (ns01/ns02.hostnet.nl). Log in bij Mijn Hostnet → Domeinnamen → `svn10.nl` → DNS-beheer en bekijk de bestaande regel `dev.clubkompas` (CNAME naar Vercel). Vul bij nieuwe regels in het naamveld alleen het deel vóór `svn10.nl` in (`clubkompas`, `tst.clubkompas`) en neem de schrijfwijze van het doel (met of zonder punt aan het eind) over van de `dev.clubkompas`-regel. Maak in Vercel een schermafdruk van **Settings → Environment Variables** (terugvaloptie).

**1. Firebase Authorized domains en zelfregistratie.** Project **`svn10-clubkompas`** → Authentication → Settings → **Authorized domains** → Add domain → `clubkompas.svn10.nl`. Project **`svn10-clubkompas-test`** → idem → `tst.clubkompas.svn10.nl`. Laat `dev.clubkompas.svn10.nl` voorlopig staan. Let op: Authorized domains houden inloggen met e-mail en wachtwoord waarschijnlijk **niet** tegen; ze gelden vooral voor inloggen via Google e.d. (OAuth) en voor links in e-mails (bijv. wachtwoord herstellen). Toevoegen kan geen kwaad, maar het is geen afscherming.
- Wat inloggen wél per adres kan afschermen, is een websitebeperking op de API-key (Google Cloud Console → APIs & Services → Credentials → Browser key → "Website restrictions"). Kanttekening: de scripts (`scripts/`) gebruiken dezelfde key vanuit Node, zonder adres; die worden dan ook geblokkeerd, tenzij ze een eigen key krijgen. **Advies: nu niet instellen** (staat als punt op de backlog). Staat er al een lijst, voeg dan het nieuwe adres toe met `/*` erachter. Ligt het toch aan een beperking, dan toont het inlogscherm "Inloggen is op dit adres nog niet toegestaan" in plaats van "wachtwoord klopt niet".
- Controleer in beide projecten dat zelfregistratie uit staat: Authentication → Settings → User actions → "Enable create (sign-up)" **uit**.

**2. Live-domein en Hostnet-CNAME.** Vercel → Settings → **Domains** → Add → `clubkompas.svn10.nl` → **Production**. Neem de CNAME-waarde die Vercel toont **exact** over in Hostnet: nieuw record, type CNAME, naam `clubkompas`, TTL laag als dat kan. Open het adres pas als Vercel "Valid Configuration" en een certificaat toont. Controle: `dig @ns01.hostnet.nl clubkompas.svn10.nl CNAME +short` toont de Vercel-waarde; `https://clubkompas.svn10.nl` toont geen balk, footer "Productie · Versie …", inloggen met je eigen account lukt, HCA-data zichtbaar. `dev.` werkt nog.

**3. Vercel-variabelen scheiden (Preview = test, alle branches).** Vercel → Settings → Environment Variables:
- Bij elk van de zes `VITE_FIREBASE_*` **én** bij `VITE_OMGEVING=Productie`: Edit → **Preview** en **Development** uitvinken, alleen **Production** blijft aan. Waarden niet wijzigen.
- Voeg de zes `VITE_FIREBASE_*` opnieuw toe met de waarden van **`svn10-clubkompas-test`** (dezelfde als in `.env.test.local`), alleen **Preview**, voor **alle Preview-branches**. Let op: Production staat bij toevoegen soms standaard aangevinkt.
- Voeg `VITE_OMGEVING=Test` toe, alleen **Preview**, voor alle Preview-branches.
- Controle: elk van de zeven sleutels staat twee keer in de lijst: één regel "Production" (productiewaarden, `VITE_OMGEVING=Productie`) en één regel "Preview" (testwaarden, `VITE_OMGEVING=Test`). Nergens Production en Preview (of Development) op dezelfde regel. Production niet opnieuw deployen.
- Controleer ook dat "Automatically expose System Environment Variables" aan staat (Settings → Environment Variables). Staat dit uit, dan faalt de build bewust en blijft de vorige deploy staan.

**4. Code en branch `test` (Claude, op verzoek).** De P0f-code gaat naar `main` (controle live: geen balk, footer "Productie"). Daarna maakt Claude de branch `test` vanaf `main` en pusht die. Omdat stap 3 al gedaan is, gebruikt de eerste build van `test` meteen de testwaarden. Controle live: in de browserconsole staat geen waarschuwing die begint met `[clubKOMPAS]`.

**5. Testdomein koppelen en Deployment Protection.** Vercel → Domains → Add → `tst.clubkompas.svn10.nl` → **Preview** → Git branch **`test`** (niet Production). Hostnet: CNAME, naam `tst.clubkompas`, met de waarde die Vercel toont. Settings → **Deployment Protection**: "Vercel Authentication" blijft aan, dus `tst.` vraagt eerst om een Vercel-login. Controle: petrol balk "Testomgeving · online · project svn10-clubkompas-test · fictieve data", footer "Test · Versie …", tabtitel "TEST · clubKOMPAS"; inloggen met `test-beheerder@svn10.nl` geeft "Testclub clubKOMPAS". Je eigen HCA-account werkt hier niet, en dat is goed. Controleer de bescherming in een **privévenster**: je moet eerst het Vercel-inlogscherm zien.

**Tester toevoegen.** Moet een HCA-tester meekijken, geef dan liever een **Shareable Link** van Vercel voor die ene deploy (Deployments → deploy → Share) dan de bescherming uit te zetten; uitzetten geldt voor alle previews. Moet de bescherming toch uit, dan alleen onder deze voorwaarden:
- de tester krijgt een fictief testaccount (zoals `tester1@svn10.nl`), nooit zijn HCA-account of een kopie van HCA-data;
- zelfregistratie staat uit in beide Firebase-projecten (stap 1);
- na de testperiode zet je de bescherming weer aan, en je noteert in de backlog van wanneer tot wanneer hij uit stond.

**6. `dev.` doorsturen (307, 4 weken).** Pas als stap 2 en 5 werken, en nadat HCA bericht heeft gekregen (nieuw adres, bladwijzer aanpassen, één keer opnieuw inloggen). Vercel → Domains → `dev.clubkompas.svn10.nl` → Edit → **Redirect to** `clubkompas.svn10.nl`, statuscode **307 (tijdelijk)**. Controle: `https://dev.clubkompas.svn10.nl` en `https://dev.clubkompas.svn10.nl/#/iets` komen uit op `clubkompas.svn10.nl`. Zet de opheffingsdatum (4 weken na het bericht) in de backlog.

**7. Opheffen (na 4 weken), in deze volgorde.**
1. Hostnet: CNAME `dev.clubkompas` verwijderen.
2. Controleer met `dig @ns01.hostnet.nl dev.clubkompas.svn10.nl CNAME +short` dat de uitvoer **leeg** is.
3. Daarna pas Vercel: domein `dev.clubkompas.svn10.nl` verwijderen. (Andersom zou een CNAME naar Vercel blijven wijzen zonder project, waardoor iemand anders het adres in theorie kan claimen.)
4. Firebase productie: `dev.clubkompas.svn10.nl` uit Authorized domains halen.
5. Staat er een websitebeperking op de API-key, haal daar ook `dev.clubkompas.svn10.nl/*` weg.

## Migratie P0c: club loskoppelen van gebruiker (eenmalig)

Doel: de HCA-data kopiëren van `clubs/{uid}` naar `clubs/{clubId}` en de nieuwe regels publiceren. De oude data blijft staan. Kies een rustig moment en vraag de HCA-bestuurder(s) vooraf uit te loggen en na afloop de pagina te herladen.

### Logboek
Houd tijdens de migratie een kort logboek bij (bijv. in het opleververslag):
- datum en uitvoerder
- tijdstip overgangsregels **aan** en tijdstip **uit** (= nieuwe regels gepubliceerd)
- clubId
- resultaat van het script (`OK` of de gemelde verschillen) en van de rookproef
- of de oude regels (stap 0) open waren (`if true` of alleen `request.auth != null`)

### Stap 0 — Huidige regels veiligstellen (verplicht)
Kopieer de huidige regels uit de console (Firestore → Regels) naar `scripts/archief/firestore.rules.voor-P0c` en commit dat bestand. Zonder deze kopie is terugdraaien van de regels niet mogelijk.

### Stap 1 — Overgangsregels publiceren
Plak de inhoud van `scripts/archief/firestore.rules.migratie` in de console en vervang daar `<HCA-UID>` door de uid van het HCA-account (Authentication → Gebruikers). Publiceer. Zet de echte uid nooit in een gecommit bestand.

### Stap 2 — Migratiescript draaien
```bash
node scripts/migreer-club.mjs --droog   # alleen samenvatting, schrijft niets
node scripts/migreer-club.mjs           # echte run, vraagt bevestiging met "ja"
```
Sinds P0e gaan scripts standaard naar test. Voor deze (historische) productiemigratie zou `--omgeving=productie` nodig zijn.
Log in met het HCA-account. Controleer in de samenvatting de clubnaam, het aantal pijlers en domeinen, of er een logo is en eventuele LET OP-meldingen. Na de echte run moet het script eindigen met `OK`, gevolgd door de herinnering om direct stap 3 uit te voeren. Het script schrijft in `gebruikers/{uid}` alleen het `clubId`. Opnieuw draaien is veilig: het hergebruikt het clubId uit `gebruikers/{uid}` en maakt geen duplicaten.

Ga daarna zo snel mogelijk door naar stap 3: de overgangsregels geven het HCA-account toegang tot de hele database.

### Stap 3 — Nieuwe regels en nieuwe app-versie
1. Plak de inhoud van `firestore.rules` in de console en publiceer (dit vervangt de overgangsregels).
2. Zet direct daarna de nieuwe app-versie live.

### Stap 4 — Rookproef
Log in als HCA-bestuurder en controleer: clubnaam, logo, favicon, seizoen en alle pijlers en domeinen zijn zichtbaar. Sla één testwijziging op en draai die terug.

### Terugdraaien
- Zet de vorige app-versie terug en plak `scripts/archief/firestore.rules.voor-P0c` terug in de console. Alles werkt dan weer op `clubs/{uid}`.
- De nieuwe documenten (`clubs/{clubId}`, `gebruikers/{uid}`) mogen blijven staan; ze storen de oude versie niet.
- Wijzigingen die ná de migratie in de nieuwe locatie zijn gedaan, staan niet in de oude locatie en moeten zo nodig met de hand worden nagezet.

De oude data onder `clubs/{oudeUid}` blijft staan. Opruimen gebeurt pas na minimaal één sprint zonder problemen, met een apart script en expliciet akkoord van de PO.
