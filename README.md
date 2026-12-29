# clubKOMPAS
Verenigingsbeheer voor sportclubs

## Omgevingen (ontwikkel, test en productie)

clubKOMPAS heeft twee Firebase-projecten en drie omgevingen:

| Omgeving | Adres | Vercel | Firebase-project | Balk bovenaan | Footer | Tabtitel |
|---|---|---|---|---|---|---|
| **Ontwikkel** | `localhost:5173` (`npm run dev`) | – | `svn10-clubkompas-test` | petrol: "Ontwikkelomgeving · op deze computer · project svn10-clubkompas-test · fictieve data" | Ontwikkel · Versie … | ONTWIKKEL · clubKOMPAS |
| **Test** (online) | `tst.clubkompas.svn10.nl` | Preview, branch `test` | `svn10-clubkompas-test` | petrol: "Testomgeving · online · project svn10-clubkompas-test · fictieve data" | Test · Versie … | TEST · clubKOMPAS |
| **Productie** (live) | `clubkompas.svn10.nl` | Production, branch `main` | `svn10-clubkompas` | **geen** | Productie · Versie … | clubKOMPAS |
| (oud) | `dev.clubkompas.svn10.nl` | stuurt tijdelijk (307) door naar live | – | – | – | – |

Lokaal tegen de echte data (`npm run dev:productie`, alleen bewust) toont een oranje balk "Let op: echte clubdata" en in de footer "Productie (lokaal)".

> **Vuistregel: geen balk = live.** Zie je op `tst.` geen balk, log dan niet in.

De app bepaalt zelf in welke omgeving hij draait: lokaal (`npm run dev`) altijd op basis van de Vite-modus, online op basis van `VITE_OMGEVING` en het Firebase-project. Elke build die niet naar het productieproject wijst, toont een balk. Een online build buiten Production (Preview) die naar het productieproject wijst, stopt altijd met "Gestopt: deze testomgeving wijst naar de echte clubdata", welk label er ook staat. Op Vercel Production start de app altijd (behalve zonder enige configuratie); een afwijkend label of een niet-passende configuratie geeft daar alleen een waarschuwing in de console. Een build op Vercel zonder `VERCEL_ENV` faalt bewust; dan blijft de vorige deploy staan.

Vercel publiceert automatisch vanaf GitHub: `main` naar live (Production), elke andere branch als Preview, en de branch `test` op `tst.clubkompas.svn10.nl`. Vercel haalt de instellingen uit zijn eigen dashboard (Project → Settings → Environment Variables), niet uit deze repo of van je laptop. Production heeft de productiewaarden, Preview de testwaarden (zie "Online test en werkwijze branch `test`").

> **Alleen fictieve data in test.** Zet nooit echte persoonsgegevens (namen, e-mailadressen, telefoonnummers, leeftijden, gegevens van jeugdleden) of een kopie van productiedata in het testproject. Dus geen Firestore-export of -import van productie naar test, en geen echte HCA-accounts als testgebruiker. Testaccounts krijgen alleen een functioneel of verzonnen adres (zoals `test-beheerder@svn10.nl`). Testdata maak je met de hand of met een seed-script met verzonnen gegevens.

### Dagelijks gebruik

| Wat | Commando | Gaat naar |
|---|---|---|
| App lokaal starten | `npm run dev` | **Testproject**. Bovenaan staat een petrol balk "Ontwikkelomgeving · op deze computer", in de footer "Ontwikkel · Versie …" |
| App lokaal tegen de echte data (alleen bewust) | `npm run dev:productie` | **Productie**. Oranje balk "Let op: echte clubdata" en in de footer "Productie (lokaal)" |
| Een script draaien | `node scripts/<naam>.mjs` | **Test** (standaard) |
| Een script tegen de echte data | `node scripts/<naam>.mjs --omgeving=productie` | **Productie**, pas nadat je `svn10-clubkompas` hebt ingetypt |
| Regels publiceren | `npm run regels:test`, daarna `npm run regels:productie` | eerst test, dan productie (zie "Firestore-regels") |
| Regels lokaal testen (emulator, geen login) | `npm run test:regels` | niets online: Firestore-emulator met project `demo-clubkompas` (Java nodig) |
| Vermogens van HCA inrichten (CK-020) | `npm run vermogens:import -- --droog`, daarna zonder `--droog` | **Test** (standaard); `-- --omgeving=productie` vraagt de projectnaam (met `--droog` niet) |
| Back-up maken van alle clubgegevens (CK-247) | `npm run backup:productie` (of `backup:test`) | leest alleen; het bestand komt in `clubKOMPAS-back-ups` in je persoonlijke map. Zie "Back-up" |
| Vermogens, naamdocumenten en tellers controleren | `npm run vermogens:controle -- --droog`, daarna zonder `--droog` om naamdocumenten te herstellen | **Test** (standaard) |

Elk script toont als eerste regel waar het naartoe schrijft, bijvoorbeeld `DOEL: TEST — project svn10-clubkompas-test`. Met `--droog` laat een script alleen zien wat het zou doen. Het seed-script `scripts/seed-testclub.mjs` draait nooit tegen productie. Eenmalige scripts die klaar zijn, staan in `scripts/archief/`.

Wijst de lokale app per ongeluk naar productie (bijvoorbeeld door een achtergebleven `.env`), dan start Firebase niet en zie je de melding "Gestopt: deze lokale app wijst naar de echte clubdata". Er wordt dan niets gelezen of opgeslagen.

Ontbreekt er lokaal een van de zes Firebase-waarden in `.env.test.local`, of horen de waarden niet bij hetzelfde project (`VITE_FIREBASE_AUTH_DOMAIN` begint niet met de project-ID), dan start Firebase ook niet en zie je "Gestopt: de configuratie is onvolledig of gemengd". Reden: Vite vult een ontbrekende waarde stilletjes aan uit de oude `.env` (productie). Dan zou inloggen bij productie gebeuren terwijl de data uit test komt, en zou je je echte wachtwoord kunnen intypen in wat je voor de test-app houdt. De controle kijkt naar de waarden die echt in `.env.test.local` staan. Online testbuilds (Vercel Preview) hebben een eigen variant van deze controle; live (Vercel Production) valt er nooit onder.

Na het bijwerken van de code (`git pull`) eenmalig `npm ci` draaien. Dat installeert precies de versies uit `package-lock.json`, ook de Firebase CLI (`firebase-tools`).

Draai **niet** `npm audit fix --force`. Dat "repareert" meldingen door pakketten naar een andere hoofdversie te zetten (het zou `firebase-tools` terugzetten naar een oude versie) en kan daardoor de app of de scripts breken. Meldingen van `npm audit` pakken we bewust op via de backlog.

Wachtwoorden typ je altijd zelf in wanneer een script erom vraagt (je ziet dan niets op het scherm). Geef ze nooit mee als argument of via een pipe (`echo … |`): dan komen ze in je shellgeschiedenis terecht.

`npm run build` en `npm run preview` hebben lokaal geen configuratie (er is geen `.env`): de app toont dan "clubKOMPAS is tijdelijk niet beschikbaar". Dat is zo bedoeld en raakt Vercel niet. Wil je lokaal een build tegen test bekijken, gebruik dan `npx vite build --mode test` en `npx vite preview --mode test`.

### Configuratiebestanden (niet in git)

- `.env.test.local` — de zes `VITE_FIREBASE_*`-waarden van `svn10-clubkompas-test` plus `VITE_OMGEVING=Ontwikkel`. Staat er nog `VITE_OMGEVING=Test`, dan is dat onschuldig: `npm run dev` toont altijd "Ontwikkel". Advies: wijzig het naar `Ontwikkel`, dan toont ook een lokale `npx vite build --mode test` "Ontwikkel". Gebruik `.env.test.local.voorbeeld` als sjabloon: kopieer het naar `.env.test.local` en vul alleen die kopie in. Alle zes waarden zijn verplicht.
- `.env.test.local.voorbeeld` — **vul dit bestand nooit in.** Het staat in git en moet leeg blijven. Scripts en `npm run regels:*` stoppen als er toch waarden in staan.
- `.env.productie.local` — de huidige productiewaarden plus `VITE_OMGEVING=Productie`. Alleen voor scripts en `npm run dev:productie`. Staat al klaar.
- `.env` — gebruik je niet. Vite laadt `.env` in elke modus; een ontbrekende sleutel in het testbestand zou dan stilletjes een andere waarde overnemen. Staat er toch een `.env`, verwijder hem.

Alle `.local`-bestanden vallen onder `.gitignore`. De waarden zijn niet geheim (ze staan ook in de live app), maar horen niet in git.

### Online test en werkwijze branch `test`

#### Werkwijze: eerst `test`, dan `main`

Code gaat eerst naar de branch `test`, daarna naar `main`:

1. Lokaal bouwen en proberen met `npm run dev` (balk "Ontwikkelomgeving").
2. Committen en pushen naar `test` (Claude doet dit alleen op verzoek). Na een minuut of twee staat de nieuwe versie op `tst.clubkompas.svn10.nl`. Eerste controle: het **versienummer in de footer**.
3. Is alles goed op `tst.`, dan live zetten met een fast-forward:
   ```bash
   git checkout main && git merge --ff-only test && git push
   ```
4. Controle live: `clubkompas.svn10.nl` toont geen balk en **hetzelfde versienummer als op `tst.`**.

Een spoedfix direct op `main` merge je daarna terug in `test` (`git checkout test && git merge main`), zodat `test` nooit achterloopt op `main`. Andere branches krijgen een eigen `…vercel.app`-adres met de balk "Testomgeving" en testdata.

Firestore-regels gaan niet mee met Vercel: die blijven via `npm run regels:test` en daarna `npm run regels:productie`.

#### Tester toevoegen

Moet een HCA-tester meekijken, geef dan liever een **Shareable Link** van Vercel voor die ene deploy (Deployments → deploy → Share) dan de bescherming uit te zetten; uitzetten geldt voor alle previews. Moet de bescherming toch uit, dan alleen onder deze voorwaarden:
- de tester krijgt een fictief testaccount (zoals `tester1@svn10.nl`), nooit zijn HCA-account of een kopie van HCA-data;
- zelfregistratie (Authentication → Settings → User actions → "Enable create (sign-up)"): **aan** in test en productie sinds 18-12-2026, omdat de app anders geen gebruikers kan toevoegen (CK-227). Wie zelf een account maakt, heeft geen toegang tot clubgegevens;
- na de testperiode zet je de bescherming weer aan, en je noteert in de backlog van wanneer tot wanneer hij uit stond.

#### Vacatures op de clubwebsite (CK-274)

De openbare pagina's (`/vacatures`) worden gemaakt door `api/website.js` en getoond door `api/vacatures.js`. Eenmalig instellen in Vercel, vóór de app met CK-274 op die omgeving komt:

1. Project → Storage → Create Storage → Blob. Toegang **Private**, regio Frankfurt (`fra1`). Koppel deze opslag alleen aan **Preview**.
2. Maak op dezelfde manier een tweede opslag en koppel die alleen aan **Production**. Test en productie delen nooit een opslag.
3. Settings → Environment Variables: `WEBSITE_CLUB_ID`, met voor Preview het id van de testclub en voor Production dat van HCA. Het id staat in een back-upbestand van die omgeving, achter `"clubId"`. Het is geen geheim.
4. Settings → Build and Deployment: Node.js-versie 22 of hoger.
5. Daarna opnieuw publiceren (Redeploy), anders kent de app de instellingen nog niet. Klik in de app bij Vacatures beheren op **Website bijwerken**.

"Nog niet ingesteld" na Website bijwerken: stap 3 of 5 ontbreekt. "Nog niet bijgewerkt": kijk in Vercel bij Logs en controleer de koppeling uit stap 1 of 2.

#### Uitwijkroute als Vercel uitvalt

Schort Vercel het account op (bijvoorbeeld vanwege de niet-commercieel-voorwaarde van het Hobby-plan) of is het langdurig onbereikbaar, dan kan de app naar een andere host, want het is een statische Vite-build (behalve de openbare vacaturepagina's van CK-274: die vallen dan weg). Bouw met de productiewaarden (`npm run build` met de `VITE_FIREBASE_*` en `VITE_OMGEVING=Productie` als omgevingsvariabelen), zet de map `dist/` bij de nieuwe host (bijvoorbeeld Firebase Hosting of Netlify), zet bij Hostnet de CNAME `clubkompas` om naar de waarde die de nieuwe host opgeeft, en voeg het eventuele nieuwe adres van de host toe aan de Authorized domains van `svn10-clubkompas`. De data staat in Firebase en blijft daar ongemoeid.

#### Als `tst.` niet klopt

| Wat je ziet op `tst.` | Waarschijnlijke oorzaak | Wat te doen |
|---|---|---|
| Geen balk, footer "Productie" (HCA-account werkt wel of niet) | Domein aan **Production** gekoppeld | **Niet inloggen, dit is live.** Domains → `tst.` → Edit → Preview, branch `test`. |
| "Gestopt: deze testomgeving wijst naar de echte clubdata" | Onder Preview staan productiewaarden, met welk `VITE_OMGEVING` dan ook (leeg, `Test` of `Productie`) | Vercel-variabelen nakijken (archief, stap 3) (ook `VITE_OMGEVING=Productie` alleen Production), daarna Redeploy van `test`. Er is niets gelezen of opgeslagen. |
| Balk "Testomgeving", maar oude versie | Nog niet opnieuw gedeployd of browsercache | Redeploy, daarna Cmd+Shift+R. |
| Balk "Ontwikkelomgeving" online | `VITE_OMGEVING=Ontwikkel` bij Preview | Wijzig naar `Test`. |
| Vercel-inlogscherm | Deployment Protection (zo gewild) | Inloggen bij Vercel. |
| "Inloggen is op dit adres nog niet toegestaan" | Meestal een websitebeperking op de API-key zonder dit adres; soms Authorized domains | Authorized domains en API-key nakijken (archief, stap 1) voor het project dat in de melding staat. |

### Meldingen

Elke melding zegt wat er aan de hand is, dat er niets is geschreven of gepubliceerd, en wat je nu moet doen. De meest voorkomende:

| Melding | Betekenis |
|---|---|
| `GESTOPT  het bestand .env.test.local ontbreekt.` | Stap 2 nog doen. |
| `GESTOPT  het voorbeeldbestand .env.test.local.voorbeeld is ingevuld …` | Waarden naar `.env.test.local` verplaatsen en het voorbeeld weer leegmaken. |
| App: "Gestopt: de configuratie is onvolledig of gemengd" | Niet alle zes waarden staan in `.env.test.local`, of ze horen bij verschillende projecten. |
| App online: "Gestopt: deze testomgeving wijst naar de echte clubdata" | Op een preview of `tst.` staan productiewaarden; zie "Als `tst.` niet klopt". |
| App online: "Gestopt: de instellingen van deze testomgeving zijn onvolledig of passen niet bij elkaar" | Onder Preview in Vercel ontbreekt een `VITE_FIREBASE_*`, of ze horen bij verschillende projecten (authDomain past niet bij de project-ID, of het projectnummer in `VITE_FIREBASE_APP_ID` verschilt van `VITE_FIREBASE_MESSAGING_SENDER_ID`). |
| App: "Inloggen is op dit adres (…) nog niet toegestaan" | Meestal staat het adres niet in de websitebeperking van de API-key, soms niet in Authorized domains (zie `.claude/archief/README-eenmalig.md`, stap 1 online test). |
| `GESTOPT  je koos TEST, maar .env.test.local wijst naar het productieproject …` | In het testbestand staan productiewaarden. |
| `GESTOPT  ingelogd als …, maar er is geen document gebruikers/<uid> …` | Het document `gebruikers/<uid>` ontbreekt; zie "Beheer: gebruiker aan club koppelen". |
| `GESTOPT  Firestore weigert het schrijven in svn10-clubkompas-test.` | Meestal zijn de regels nog niet gepubliceerd (`npm run regels:test`), of de testgebruiker is geen beheerder. |
| `GESTOPT  je bent op deze computer nog niet ingelogd bij Firebase.` | `npx firebase login` draaien. |
| `GESTOPT  het Google-account … heeft geen toegang tot dit project.` | Verkeerd Google-account; zie `npx firebase login:list`. |

## Back-up

In de app: Instellingen → Back-up → **Back-up maken** (alleen beheerders); de browser downloadt het bestand. Als reserve, bijvoorbeeld als de app niet werkt, is er een script.

`npm run backup:productie` leest alle gegevens van de club en zet ze in één bestand op je eigen computer. Log in met een account dat beheerder is; andere gebruikers mogen niet alles lezen. Het script schrijft nooit in de database.

- **Waar:** `clubKOMPAS-back-ups/clubkompas-productie-<datum>-<tijd>.json` in je persoonlijke map. Andere map: `npm run backup:productie -- --map=/pad/naar/map` (nooit in de projectmap; dan stopt het script).
- **Eerst proberen:** `npm run backup:productie -- --droog` telt alleen en bewaart niets.
- **Wanneer:** vóór een datascript of een grote wijziging, en verder bijvoorbeeld elke maand.
- **Let op:** het bestand bevat e-mailadressen van gebruikers. Niet delen, en oude back-ups zelf weggooien.
- **Niet in de back-up:** inlogaccounts en wachtwoorden (Firebase), de documenten achter de links (Teams) en de Firestore-regels (die staan in git).
- **Herstellen:** Instellingen → Back-up → **Back-upbestand kiezen**. De app toont wat sinds de back-up weg of gewijzigd is; je vinkt aan wat terug moet. Er wordt nooit iets verwijderd, en vooraf downloadt de browser een back-up van de stand van nu. Gebruikers en vastgestelde visies doen niet mee.

Een nieuwe collectie in `firestore.rules` hoort ook in `COLLECTIES` in `src/backup.js`; het script stopt als er een ontbreekt. Testen: `npm run test:backup` (emulator).

## Firestore-regels

De beveiligingsregels staan in `firestore.rules` in de root van deze repo. De repo is de bron: wijzig de regels hier en publiceer ze met de Firebase CLI, **altijd eerst naar test**:

1. `npm run regels:test` — publiceert naar `svn10-clubkompas-test`.
2. Controleren in test: de app (`npm run dev`) en de **Rules Playground in de testconsole**.
3. `npm run regels:productie` — vraagt of je eerst in test hebt gecontroleerd en laat je `svn10-clubkompas` intypen. Controleer daarna in de productieconsole de publicatietijd.

`firebase.json` bevat alleen de regels (geen hosting). `.firebaserc` kent de aliassen `test` en `productie` en bewust geen standaardproject, zodat een kale `firebase deploy` nooit per ongeluk productie raakt.

Terugval als de CLI niet werkt: plak de volledige inhoud van `firestore.rules` in de console (Firestore → Regels → Publiceren), eerst in test, dan in productie.

De regels staan per collectie expliciet toe (zoals `instellingen`, `structuurelementen`, `vermogens` en `commissierollen`, de lijst met alle rollen; `bestuursfuncties` is de oude lijst van vóór CK-183). Elke nieuwe collectie moet bewust aan `firestore.rules` worden toegevoegd; zonder regel is ze dicht.

Vermogens (CK-020): een naam is uniek per club via een naamdocument `vermogensnamen/{sleutel}`, en elk domein houdt een teller `aantalVermogens` bij. Alles loopt via transacties (`src/vermogens.js`); de regels weigeren een vermogen zonder naamdocument of tellerstap, een tweede vermogen met dezelfde naam, en het verwijderen of overkoepelend maken van een domein met vermogens. `npm run test:regels` toetst dat in de emulator (`tests/regels.test.mjs`) vóór je publiceert.

Test wijzigingen vóór publicatie naar productie in de **Rules Playground** van de **testconsole** (met de testclub in plaats van HCA). Minimaal:

| Scenario | Verwacht |
|---|---|
| HCA-lid: lezen `clubs/{hcaClubId}/structuurelementen/x` | toegestaan |
| HCA-lid: schrijven `structuurelementen/x` met `type: "pijler"`, `naam: "Test"` | toegestaan |
| HCA-lid: schrijven `structuurelementen/x` met `type: "anders"` of zonder `naam` | geweigerd |
| HCA-lid: verwijderen `clubs/{hcaClubId}/structuurelementen/x` | toegestaan |
| HCA-lid: lezen `clubs/{hcaClubId}/instellingen/profiel` | toegestaan |
| HCA-lid: schrijven `instellingen/profiel` met `logo: "data:image/png;base64,..."` of zonder `logo` | toegestaan |
| HCA-lid: schrijven `instellingen/profiel` met `logo: "javascript:alert(1)"` of een getal | geweigerd |
| HCA-lid: schrijven `clubs/{hcaClubId}/instellingen/iets-anders` | geweigerd |
| HCA-lid: schrijven `clubs/{hcaClubId}/willekeurig/x` | geweigerd |
| HCA-lid: lezen `clubs/{hcaClubId}/leden/{eigenUid}` | toegestaan |
| HCA-beheerder: lezen `clubs/{hcaClubId}/leden/{anderUid}` | toegestaan |
| HCA-lezer of -coördinator: lezen of schrijven `clubs/{hcaClubId}/leden/{anderUid}` | geweigerd |
| HCA-beheerder: schrijven `clubs/{hcaClubId}/leden/{eigenUid}` | geweigerd |
| HCA-lid: schrijven `gebruikers/{eigenUid}` | geweigerd |
| HCA-lid: lezen `gebruikers/{anderUid}` | geweigerd |
| Ingelogde niet-lid: lezen `clubs/{hcaClubId}/structuurelementen/x` | geweigerd |
| Niet ingelogd: alles | geweigerd |

## Beheer: gebruiker aan club koppelen

Een beheerder voegt gebruikers toe in de app: Instellingen → Gebruikers → plusknop (CK-227). Die krijgen een e-mail van Firebase om een wachtwoord te kiezen; de tekst en afzender staan in de Firebase-console bij Authentication → Templates. Aanmelden met e-mail en wachtwoord moet in Firebase aan staan, ook het aanmaken van accounts.

Met de hand in de Firebase-console is alleen nodig voor de eerste beheerder van een club, en nooit om een bestaand account te koppelen.

**Meldt de app dat er al een account met het adres bestaat?** Koppel dat account niet: iemand anders kan het hebben aangemaakt, met een eigen wachtwoord. Zoek in Authentication de uid op. Is er geen document `gebruikers/{uid}`, verwijder het account dan en laat de beheerder de gebruiker opnieuw toevoegen in de app. Is dat document er wel, dan hoort de persoon al bij een club: overleg eerst. Een account zonder documenten kan ook overblijven als de verbinding tijdens het toevoegen wegviel. Schrijfacties in de console vallen niet onder de beveiligingsregels.

Koppel alleen op verzoek van de club (de verantwoordelijke) en noteer het in het logboek (zie onder).

1. **Authentication** → Gebruiker toevoegen: e-mailadres en een willekeurig, lang wachtwoord dat je niet bewaart of deelt. Noteer de uid van het nieuwe account.
2. **Firestore** → maak document `clubs/{clubId}/leden/{uid}` met:
   - `rol` (string): `lezer` (een beheerder geeft daarna in de app de juiste rol: Instellingen → Gebruikers, CK-226). Alleen bij de eerste gebruiker van een club: `beheerder`
   - `email` (string): het e-mailadres
   - `toegevoegdOp` (timestamp): nu
3. **Firestore** → maak document `gebruikers/{uid}` met alleen:
   - `clubId` (string): het clubId (zie `gebruikers/{uid van de eerste bestuurder}.clubId`)
4. **Authentication** → bij de nieuwe gebruiker: menu (⋮) → **Wachtwoord opnieuw instellen**. De bestuurder krijgt een mail met een link en kiest zelf een wachtwoord. SVN10 kent het wachtwoord dus nooit.
5. Laat de bestuurder weten (los van de resetmail) dat de mail eraan komt, met de link naar clubKOMPAS.

Maak altijd **beide** documenten uit stap 2 en 3 aan. Ontbreekt er één, of staat er een typfout in het clubId, dan ziet de gebruiker het scherm "Geen club gekoppeld". Staat dat scherm al open, laat de gebruiker dan de pagina herladen.

Wijzigt een bestuurder zijn e-mailadres via Instellingen, werk dan het veld `email` in `clubs/{clubId}/leden/{uid}` met de hand bij (de app mag dat veld niet wijzigen).

Heeft een club geen beheerder meer? Zet dan in **Firestore** bij `clubs/{clubId}/leden/{uid}` het veld `rol` op `beheerder` en haal `onderdelen` weg.

## Beheer: gebruiker ontkoppelen of verwijderen

Bij een bestuurswisseling of op verzoek van de club. De club geeft vertrek van een bestuurder door aan SVN10.

1. **In de app** (beheerder): Instellingen → Gebruikers → Toegang intrekken. De rol wordt `geen` en de toegang tot de clubdata stopt direct. Een beheerder kan de toegang teruggeven.

Moet het account echt weg (bijvoorbeeld op verzoek, AVG)? Dan daarna in de console:

1. **Firestore** → verwijder `clubs/{clubId}/leden/{uid}`.
2. **Firestore** → verwijder `gebruikers/{uid}`.
3. **Authentication** → verwijder het account. Doe altijd alle drie, anders kan een beheerder de toegang nog teruggeven of blijft het e-mailadres bewaard.
4. Noteer in het logboek: datum, wie het heeft uitgevoerd, op verzoek van wie, welk account (uid/e-mail) en welke club.

Een open sessie van de vertrokken bestuurder krijgt na het intrekken bij elke lees- of schrijfactie een weigering.

## Eenmalige stappen (archief)

De eenmalige inrichting van test en productie, de adressen en Vercel (P0e/P0f) en de migratie P0c zijn klaar. Die stappen staan in `.claude/archief/README-eenmalig.md`. Daar staat ook hoe `dev.clubkompas.svn10.nl` wordt opgeheven (op of na 20 december 2026).
