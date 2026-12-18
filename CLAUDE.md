# clubKOMPAS: afspraken voor Claude

clubKOMPAS is de webapp van SVN10 waarmee Hockey Club Alphen (HCA) haar organisatie beheert: domeinen, vermogens, commissies, rollen, activiteiten, projecten en samenwerkingen. Vite + vanilla JS (`src/main.js`), Firebase (Auth + Firestore), gehost op Vercel. Paul is de product owner.

Let op: deze repo is openbaar. Zet hier geen wachtwoorden, sleutels of persoonsgegevens in.

## Werkwijze

- Communiceer in het Nederlands: eenvoudig, zonder vakjargon.
- Werk op branch `test`. Committen, pushen, versie ophogen en live zetten alleen als Paul erom vraagt. Bij elke beslissing go/no-go vragen.
- Live zetten: werkmap schoon → `npm version` op `test` (Paul hoogt soms zelf een patchversie op) → push `test` met tag → `git merge --ff-only test` naar `main` → push. CHANGELOG.md bijwerken vóór de versieophoging.
- Na elke feature `.claude/backlog.md` bijwerken (nieuw CK-nummer, afvinken, besluiten van Paul met datum). Het backlog-artefact alleen bijwerken als daarom gevraagd wordt.
- Huisstijlregels: `.claude/huisstijl.md`; ontwerpsysteem "Huisstijl HCA" op claude.ai (https://claude.ai/artifact/15d8bvTvm223z6titLPwm4). Bij een huisstijlwijziging beide bijwerken.
- Inloggen, wachtwoorden en de Firebase-console doet Paul zelf. Datascripts draait Paul zelf, eerst met `--droog`.
- Nieuwe stand of besluiten: in dit bestand bijwerken (onder "Stand"), niet alleen in het lokale geheugen.

## Zuinig werken (Paul, 23-11-2026)

Credits zijn beperkt. Daarom:

1. Een nieuwe sessie per feature.
2. Eerst de grootte bepalen en aan Paul voorleggen; route volgens `.claude/pipeline.md`:
   - **Klein** (tekst, CSS, kleine fix): hoofdsessie bouwt zelf, `npm run build`, Paul test op tst.
   - **Middel** (één scherm of functie): intake + ontwerp in één agent, bouwer, één controle-agent, één doc. Geen beoordelaar.
   - **Groot** (nieuw datamodel of Firestore-regels): volledige straat zonder aparte ervaring-fase, met beoordelaar.
3. Routinewerk (docs, huisstijl, tester, toegankelijkheid, compliance) op een goedkoper model; bouwer en beveiliging op het sterkste.
4. Agents krijgen een korte opdracht met precies de bestanden die ze nodig hebben en geven een korte samenvatting.
5. Weinig meekijken in de browser; Paul doet de testlijst. Een prototype alleen als het scherm echt verandert.
6. Later: `src/main.js` opsplitsen in modules per pagina.

## Omgevingen

| Omgeving | Waar | Firebase-project |
| --- | --- | --- |
| Ontwikkel | lokaal, `npm run dev` | testproject |
| Test | tst.clubkompas.svn10.nl (branch `test`, achter Vercel-login) | `svn10-clubkompas-test` |
| Productie | clubkompas.svn10.nl (branch `main`) | `svn10-clubkompas` |

- Configuratie in `.env.test.local` en `.env.productie.local` (niet in git; voorbeeld: `.env.test.local.voorbeeld`). Een lokale build tegen productie stopt, behalve met `--mode productie`.
- Scripts kiezen met `--omgeving=test|productie` (standaard test; productie vraagt de projectnaam) en loggen in met e-mail + wachtwoord, dus de regels gelden. In productie met Pauls eigen account.
- `npm run regels:test` / `regels:productie` publiceert de Firestore-regels. `npm run test:regels` draait de regeltests in de emulator (Java via Homebrew).
- Uitrol met nieuwe regels: eerst regels in test en productie, dan pas de app. Regels nooit terugdraaien.
- `dev.clubkompas.svn10.nl` opheffen op of na 20 december 2026 (eerst de CNAME bij Hostnet weghalen).

## Begrippen en vaste besluiten

- **Domein** (pijler, ondersteunend of overkoepelend) bevat **vermogens**; overkoepelende domeinen (Projecten, Samenwerkingen) tonen projecten en samenwerkingen. Eigenaar heet "Eerste aanspreekpunt".
- **Commissies** hebben een volledige naam, een optionele korte naam, en verplicht een bestuursfunctie en een algemeen e-mailadres (CK-224). Ze hebben rollen uit één clublijst `commissierollen` (Instellingen → Keuzelijsten, CK-193), gekoppeld via `rolkoppelingen`. Voorzitter van bestuur en commissie is één rol. Een rol met het vinkje bestuursfunctie is een bestuursfunctie. Soorten activiteiten en documenten zijn keuzelijsten van de club (CK-221); de soorten bij Kaders liggen vast. Geen personen, alleen clubadressen (maildomein in het clubprofiel).
- **Activiteit**: heeft een datum (via **uitvoeringen**) en staat in de planner. Naam uniek in de club. **Werkproces**: begint bij een gebeurtenis, hoort bij een vermogen, geen datum. **Termijn**: vaste datum bij een werkproces (CK-173). Een lege einddatum betekent één dag; een seizoensactiviteit krijgt één uitvoering van begin tot eind van het seizoen. Een seizoen loopt van 1 juli t/m 30 juni (boekjaar), met daarna het **naseizoen** (de juli erna), het enige stuk waar twee seizoenen elkaar overlappen; een eigen datum in juli hoort bij het nieuwe seizoen (Paul, 18-12-2026). Een commissie is verplicht; een uitvoering mag een eigen titel hebben (CK-224). **Seizoenen** (CK-225, Instellingen → Seizoenen, collectie `seizoenen`): seizoenen toevoegen en verwijderen, met per seizoen de datums van periodes en schoolvakanties. De overgangen tussen periodes zijn **peildagen** met een eigen naam (Seizoensstart, Trainingsstart, Competitiestart, Zaalstart, Veldstart, Seizoenseinde); een schoolvakantie kies je alleen als periode. Alleen de uitvoering verwijst ernaar, de activiteit niet (Paul, 18-12-2026): een uitvoering valt binnen één seizoen (een project mag over seizoenen heen; Paul, 18-12-2026) en heeft een eigen datum of volgt een peildag (met weken ervoor of erna) of periode, en schuift dan mee zolang hij niet voorbij is.
- **Kaders** (CK-219, was Afspraken): kaderstukken van de club op Onze identiteit → Kaders. Twee lagen: het **document** (collectie `kaders`: titel, soort, eigenaar als rol of commissie, openbaar) en de **versies** van het echte stuk (`kaders/{id}/versies/{nummer}`: nummer 1, 2, 3, concept/vastgesteld/vervallen, vastgesteld op en door, herzien op, eigen link per versie). Een nieuwe vastgestelde versie laat de vorige vervallen. Geen uploads. De Bibliotheek wordt later het totaalplaatje en toont dan ook de kaders. De oude collectie `afspraken` gebruikt de app niet meer (opruimen later).
- Geen omschrijvingen bij domeinen, commissies, projecten en samenwerkingen (AVG en rust).
- **Visie en strategie** (CK-222a): op KOERS2030 → Visie en strategie, collectie `koers` met drie lagen: ambitie → strategisch doel → tactiek (bovenId, volgorde, titel, beschrijving, meetbaar resultaat als tekst, eigenaar als rol of commissie, domeinen, status, vanaf/tot). De visie (de ambities) wordt in één keer vastgesteld door ALV of bestuur: `visie/{nummer}` bewaart een kopie en ligt daarna vast. CK-222b koppelt tactieken aan projecten, CK-222c maakt er een document van.
- Beheerschermen: tabel + venster (`<dialog>`), toevoegen via de plusregel, alles 46px hoog. Geen menu Beheer meer (CK-217): alles beheer je via de knop Beheren op de pagina, binnen de pagina. Onze identiteit (Club, Missie, Waarden, Kaders), KOERS2030 (Visie en strategie, Projecten), Verenigingsmodel (Domeinoverzicht, Organogram, Seizoensplan, Samenwerkingen) en Bibliotheek. Een onderwerp staat één keer in het menu (CK-212). Onderaan het menu: Instellingen (alleen beheerders; tabbladen Beheerpagina's, een lijst naar alle beheeronderdelen waaronder Seizoenen, en Keuzelijsten (Clubrollen, Soorten activiteiten, Soorten documenten); CK-220, Paul 18-12-2026), Mijn account en Uitloggen.
- **Gebruikers** (CK-226, Instellingen → Gebruikers): drie rollen in `leden/{uid}`: beheerder (alles), coördinator (leest alles, past alleen aangevinkte onderdelen aan: Activiteiten, Projecten, Samenwerkingen, Bibliotheek) en lezer. Een coördinator geldt voor de hele club of alleen voor één of meer commissies (veld `commissies`, CK-228): dan alleen activiteiten en uitvoeringen van die commissies. Een beheerder wijzigt nooit zijn eigen rol. Een beheerder voegt gebruikers toe in de app en die kiezen een wachtwoord via een e-mail van Firebase; intrekken zet de rol op `geen` en is terug te draaien (CK-227; Paul, 18-12-2026).
- Bewuste WCAG-afwijking (CK-177): velden zonder rand in rust, geen focusring na sluiten van een venster. Tweede afwijking (Paul, 11-12-2026): de focusrand is alleen oranje (2px), zonder zwarte binnenrand, ook al haalt oranje op wit het contrast van 3:1 niet.

## Stand (18 december 2026)

- **Live: v0.55.0** (main = test): gebruikers met rollen, toevoegen in de app en coördinator per commissie (CK-226, CK-227, CK-228), clubprofiel veilig opslaan (CK-019); regels in test en productie. v0.54.0: naseizoen (Seizoensplan van juli t/m juli) en controles tegen losse seizoenen (CK-225); regels in test en productie. v0.53.3: Instellingen met tabbladen Beheerpagina's en Keuzelijsten, tabel Projecten beheren met project, status, doorlooptijd en eerstvolgende mijlpaal. v0.53.2: Zomerstop vóór Voorseizoen, peildagen in het venster van een periode, veld Huidig seizoen weg bij Club, uitvoeringen binnen één seizoen. v0.53.1: Seizoensplan zonder schuifbalken (alleen horizontaal als het niet past). v0.53.0: CK-223 (organogram opent op Commissies), CK-224 (korte naam van een commissie, titel van een uitvoering, verplichte velden), CK-225 (Instellingen → Seizoenen, peildagen en periodes bij uitvoeringen, Seizoensplan volgt het seizoen). Inhoudsdeel 1280px, vensters 960px breed. Seizoen 2026–2027 staat in productie (gekopieerd uit test met `scripts/kopieer-seizoen.mjs`, 18-12-2026).
- Volgende in de epic Visie en strategie: CK-222b tactieken koppelen aan projecten, CK-222c generator voor een visie- en strategiedocument. Paul voert de bestaande afspraken nog opnieuw in als kaders (CK-219).
- Eerder: v0.52.1 KOERS2030 opent op Visie en strategie, Projecten is het tweede tabblad (adres `koers-projecten`); v0.52.0 CK-222a Visie en strategie op KOERS2030 (collecties `koers` en `visie`); v0.51.0 CK-221 Soorten activiteiten en Soorten documenten als keuzelijst (collectie `keuzelijsten`), keuzelijsten Clubrollen; v0.50.0 CK-220 Instellingen met tabbladen Keuzelijsten en Beheer; v0.49.0 CK-219 Kaders op Onze identiteit (documenten met versies, collectie `kaders`; vervangt Afspraken) en CK-218 clublogo 20px van boven en rechts; v0.48.0 CK-214 Domeinoverzicht (Domeinen en Vermogens samen met vinkjes), CK-215 tabblad Club, CK-216 Projecten op KOERS2030 en Samenwerkingen op het Verenigingsmodel, CK-217 menu Beheer opgeheven; v0.47.0 CK-211c Afspraken op Onze identiteit (collectie `afspraken` met regels; epic CK-211 af); v0.46.0 CK-213 Beheren op de tabbladen van het Verenigingsmodel; v0.45.1 CK-212 beheer binnen de pagina bij Onze identiteit en Bibliotheek (knop Beheren/Terug, Missie en Waarden apart, uitleg achter de "?"; 0.45.0 had per ongeluk onaf CK-213-werk); v0.44.0 CK-211b Bibliotheek met documentlinks per domein; v0.43.0 CK-211a missie en waarden met historie op Onze identiteit, Beheer → Identiteit; v0.42.0 CK-210 dummypagina Bibliotheek; v0.41.0 CK-209 keuzelijst als kleine tabel; v0.40.0 CK-204 t/m CK-208 projecten in het Seizoensplan, Eindresultaat na Tussenresultaat, meldingen op één plek met pictogrammen, zoekveld in keuzelijsten, foutmeldingen van een venster samen; v0.39.0 CK-203 witte maandkop in het Seizoensplan en huisstijl v0.14; v0.38.0 CK-202 domeinkaartjes: soort zwart, #hashtag rechts, functie cursief grijs; v0.37.0 CK-201 hashtag in de vaktitel bij Vermogens, Instellingen boven de gebruiker, menupictogrammen Projecten en Samenwerkingen gelijk aan domein; v0.36.0 CK-200 nieuwe menupictogrammen (ID-kaart, pijl, negen vlakjes, schild met stick, pijlers) en ster voor #HCADoet; v0.35.0 CK-199 Verenigingsmodel en app gelijkgetrokken (ritme 20px/8px, kerncijfers zonder links, organogram en Seizoensplan in lichtgroene blokken, Mijn account als tabel); v0.34.0 CK-198 organogram en seizoensplanner rustiger; v0.33.0 CK-197 Seizoensplanner (`src/planner.js`, seizoen 1 juli – 30 juni, per domein); v0.32.0 CK-196 menu Overzicht volgens het clubKOMPAS (Onze identiteit, KOERS2030, Verenigingsmodel; hart = Vrijwilligers); v0.31.0 CK-195 pagina Verenigingsmodel met tabbladen Domeinen, Vermogens, Organogram; v0.30.0 CK-194 eigen bevestigvraag `bevestig()` (nooit `confirm()`), schuifbalken, autofill, tooltip, focusrand alleen oranje; v0.29.0 CK-193 Instellingen met keuzelijsten en eigen vinkje; v0.28.0 CK-192 uitleg achter een knop; v0.27.0 CK-191 mijlpalen bij projecten (collectie `mijlpalen`, max. één Eindresultaat, beschrijving max. 120 tekens zonder namen); v0.26.0 CK-190 thema's bij samenwerkingen; v0.25.0 CK-187 organogram en CK-188 koppen en tabellen; v0.24.0 CK-186 keuzelijsten onder Club; v0.23.0 CK-185 vermogens in het domeinformulier; v0.22.0 CK-184 maildomein; v0.21 CK-183 één rollenlijst; v0.20 CK-182 commissierollen. Volledige geschiedenis: CHANGELOG.md en git.
- Op 10-12-2026 opgeruimd: artefacten op claude.ai, dode links, eenmalige README-stappen en scripts (nu in `.claude/archief/` en `scripts/archief/`). Opnieuw opgebouwd: Huisstijl HCA. Huisstijlronde v0.14 (12-12-2026): Richtlijn (Word), Huisstijlboek (HTML en PDF) en pictogrammen in OneDrive Domein Communicatie, ontwerpsysteem bijgewerkt; projectdocument in Claude plakt Paul zelf. Nog op te bouwen: het backlog-artefact (bron `.claude/backlog.md`).

## Volgende stappen

- CK-178: tabelrijen op de telefoon te breed.
- Gebruikers (live in v0.55.0): de plusknop heeft zelfregistratie in Firebase nodig: aan in test (Paul, 18-12-2026), in productie zet Paul die zelf aan. Vóór de eerste echte extra gebruiker: de AVG-punten uit CK-049 en de tekst van de Firebase-e-mail. Open: projecten ook een commissie geven (CK-228)?
- P4: de plaat openbaar op www.hcalphen.nl (bewust publiceren + iframe).
- CK-049: AVG-basis (Paul), poort vóór ledendata; daarna eerste onderwerp sponsoren met contactgegevens, via de pipeline.
- Kandidaten: CK-173 (soort Termijn, ruit in de planner), CK-171 (activiteiten per vermogen), organogram-vervolg (commissie onder domein, status per rol, "Rollen open").
- Opruimen: oude collectie `bestuursfuncties` (eerst regels, tests en scripts aanpassen, dan pas de data); `omschrijving` uit hasOnly (omschrijvingen zijn op 10-12-2026 uit test en productie verdwenen).
