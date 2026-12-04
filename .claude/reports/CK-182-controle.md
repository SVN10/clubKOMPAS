# CK-182 controle (werking, huisstijl, toegankelijkheid WCAG 2.1 AA)

Datum: 4 december 2026. Niet-gecommitte wijzigingen op branch `test`. Geen code gewijzigd, niet ingelogd, geen `regels:*` gedraaid. Geen browser gebruikt: alles wat uit beeld of gedrag in de browser blijkt staat onder "Alleen op tst".

## Testuitkomst
- `npm run build`: geslaagd (32 modules, 153 ms). Alleen de bestaande waarschuwing over chunk > 500 kB (766 kB).
- `npm run test:regels` (emulator): 226 tests, 226 geslaagd, 0 mislukt, 30 suites. De CK-182-suites: "pure functies" (7), "regels" (9), "bewaarCommissie en verwijderCommissie" (10).
- `npm run lint` bestaat niet in package.json.
- Er zijn geen DOM-tests: formulier, focus, labels en CSS zijn alleen door code te lezen.

## Acceptatiecriteria
| Criterium | Oordeel | Bewijs |
|---|---|---|
| S1 Menu Commissierollen na Commissies; toevoegen, hernoemen, ↑/↓, verwijderen | voldoet (flow), menu/uiterlijk alleen op tst | main.js:1386, 1411; renderCommissierollenBeheer ca. 3863-4080; test "commissierol via de app-functies" |
| S1 Naam uniek (hoofdletters/spaties) | voldoet | main.js `bewaar` naamBezet vers + code `dubbele-commissierol` (veldFouten); `naamBezet` hergebruikt |
| S1 Hernoemen werkt overal door zonder commissies op te slaan | voldoet | koppeling bewaart geen naam (commissierollen.js:11), naam via `rolNaam`; test hernoemen |
| S1 Rol in gebruik kan niet weg, melding noemt aantal | voldoet | main.js:4013-4030 (vers tellen, `commissiesTekst`); telling `telCommissiesPerRol` negeert wezen (test "tellen zonder wezen") |
| S1 Lege lijst met uitleg | voldoet in code, beeld alleen op tst | main.js ca. 3950 `.leeg-blok` met exacte tekst |
| S2 Veld Primair e-mailadres, bewaard na herladen | voldoet (opslag), veld alleen op tst | main.js:3262-3268 (veldenHTML), onderdelen.js:79-84; tests "commissie: zonder en met email" |
| S2 Ongeldig adres: fout bij veld, niets opgeslagen; leegmaken mag | voldoet | `emailFout` in leesVelden main.js:3489-3492; regels en app delen voorbeelden (test e-mailcontrole); firestore.rules geldigEmail |
| S2 Lijst toont adres onder naam, zonder adres niets | voldoet | main.js rijHTML (`cel-mail` alleen bij `x.email`) |
| S2 Oude commissie zonder adres openen/opslaan/verplaatsen/verwijderen | voldoet | rules `!('email' in d)`; test "oude commissie zonder email" |
| S3 Blok Rollen met keuzelijst, adres, ↑/↓, prullenbak | voldoet in code | main.js:3282-3310 |
| S3 Keuzelijst alleen uit Beheer, in die volgorde, geen vrij typen | voldoet | `<select>` met `commissierollen.map` (gesorteerd in laadCommissierollen) |
| S3 Eigen volgorde per commissie, andere lijsten ongemoeid | voldoet | volgorde op koppeling; tests "alleen de volgorde", "gemengd" |
| S3 Fouten: geen rol, dubbel (andere commissie mag) | voldoet | commissierollen.js:64-77; test rolRegelFouten |
| S3 Rol zonder adres mag, geen kopie van primair | voldoet | email '' standaard (rolRegelHTML), geen kopieerlogica |
| S3 Eén batch, alles of niets; Annuleren/✕/Esc slaan niets op | voldoet (batch), annuleren alleen op tst | commissierollen.js:219-248; test "alles of niets"; schrijft pas in bewaarCommissie |
| S3 Weghalen opgeslagen rol: één bevestiging met namen | voldoet | main.js:3439-3446, 3657 |
| S3 Lijst toont aantal rollen | voldoet | main.js rollenCelHTML |
| S4 Commissie met activiteiten blokkeert; anders met koppelingen in één batch; lijst rollen ongewijzigd | voldoet | main.js verwijder-tak (activiteitencontrole blijft eerst), commissierollen.js:256-265; test "verwijderen: de commissie met al haar koppelingen" |
| S4 Projecten en Samenwerkingen ongewijzigd | voldoet | zie Regressie |
| S4 Rechten lid/buitenstaander in regeltests | voldoet | test "rechten: beheerder schrijft, lid leest alleen, buitenstaander en niet-ingelogd niets" |

## Extra controles
| Punt | Oordeel | Bewijs |
|---|---|---|
| Foutentabel (alle 6 rijen) | voldoet | leeg/dubbel/rol weg/adres: commissierollen.js:58-77; netwerkfout via metOpslaan; niet geladen: main.js rolBlokHTML (3315-3320) |
| Gelijktijdig: commissie weg, rol weg, koppeling weg, rol toegevoegd door ander | voldoet | commissierollen.js:196-247, `bepaalKoppelingEindstand`; test "gelijktijdig: ..." en "weggehaalde koppeling was al weg"; foutcodes niet in WEG_CODES (main.js:373) zodat het venster open blijft |
| Niet-geladen rollen laten koppelingen ongemoeid | voldoet | `oud = null` => `metRollen` false, regels genegeerd (commissierollen.js:203-209); test "koppelingen niet geladen (oud = null)"; blok zonder `data-rol-blok` en zonder invoer |
| Niets gewijzigd schrijft niets | voldoet in app, met kanttekening B1 | main.js:3649-3654 sluit zonder schrijven; commissierollen.js:216 geeft `rijen: []` zonder koppelingwijzigingen |
| Volgorde nummeren 1..n, alleen schrijven wat verandert | voldoet | commissierollen.js:134-137; test "bepaalKoppelingEindstand" |
| Verwijderen met koppelingen (telling mislukt = niets verwijderd, vraag met aantal) | voldoet | main.js verwijder-tak: `telRollenVanCommissie` met tijdslimiet, vraag "met n rollen", melding "en n rollen verwijderd" |
| Geen regressie projecten, samenwerkingen, bestuursfuncties, uitvoeringen | voldoet | zie Regressie |
| Focus en labels bij verplaatsen en weghalen | voldoet in code, gedrag alleen op tst | main.js:3352-3381 (labels, disabled, "(n)", weg-hint), 3383-3452 (focus, status) |
| Foutkoppeling met aria | voldoet | select `aria-describedby="{r}-rol-fout"`, adresvelden idem, primair adres naar `-fout` en `-clubadres`; `zetVeldFout` zet `aria-invalid`; keuzelijst.js:volgAttributen spiegelt describedby/invalid naar de knop |
| Alleen bestaande tokens | voldoet | nieuwe CSS (style.css:1372-1415) gebruikt alleen `--muted` en `--border`; geen kleuren, radius, schaduw of gradient; geen nieuw pictogram (`account` bestond, main.js:1355) |

## Regressiecheck
- Voldoet: Projecten en Samenwerkingen: `SOORT_ONDERDEEL` zet `email` en `rollen` alleen bij commissies (onderdelen.js:11); `onderdeelVelden` en `geldigOnderdeel` geven daar dezelfde velden (test "email alleen bij commissies"); rijklasse blijft `project-rij`/`samenwerking-rij` (main.js:3227 `rijKlasse`); kop, cellen en bewaarNieuw/bewaarBewerk onveranderd; de nieuwe event-listeners en `onderdeel-rollen-hint` staan achter `cfg.rollen`/`cfg.rollen ? ... : ''`.
- Voldoet: regels: `geldigeSamenwerking` ongewijzigd (alleen commentaarregel verwijderd, firestore.rules:177); `geldigeBasis` ongewijzigd.
- Voldoet: Bestuursfuncties en Activiteiten/uitvoeringen: geen wijziging in de renderfuncties of in `src/activiteiten.js`; `.uv-*` CSS niet gewijzigd, alleen overschreven binnen `.rol-blok` (hogere specificiteit, later in het bestand).
- Voldoet: alle 226 bestaande plus nieuwe tests groen.
- Niet te zien zonder browser: de nieuwe containerregels (`@container (max-width: 700px)`) raken alleen `.commissie-rij`/`.commissierol-rij`; `.samenwerking-rij` heeft zijn eigen 500px-regels en wordt niet meer door Commissies gebruikt.

## Randgevallen
| Geval | Oordeel | Detail |
|---|---|---|
| Lijst commissierollen leeg, geen koppelingen | voldoet | geen tabel, uitlegzin, geen plusknop (main.js:3322-3325) |
| Lijst leeg, wel koppelingen | voldoet | regels met fout "Deze rol staat niet meer in de lijst...", geen plusknop |
| Rol van koppeling bestaat niet meer bij openen | voldoet | `data-rol-weg`, fout via `zetVeldFout(..., false)` (main.js:3608); `rolRegelFouten` houdt ROL_WEG zonder keuze |
| Koppeling intussen verwijderd, alleen plek veranderd | voldoet | regel vervalt zonder fout (commissierollen.js:118-120) |
| Dezelfde adressen in meerdere rollen/commissies | voldoet | geen uniekheidscontrole |
| 30 rollen in één batch | voldoet | test; regels controleren bestaan van rol bewust niet |
| Adres met hoofdletters/spaties | voldoet | `normaliseerEmail` trim + lowercase vóór controle |
| Adres > 254 tekens | voldoet | geen `maxlength`, fout via `geldigEmail`; lengte wordt vóór de regex gecontroleerd (geen backtrackingrisico) |

## Bevindingen
Geen blokkerende bevindingen. Vier lage punten.

### B1 (laag): commissiedocument wordt met verouderde waarden herschreven bij alleen rolwijzigingen
- Plek: src/commissierollen.js:225-228 (en main.js:3649-3654 voor de snelle uitgang).
- Scenario 1: een commissie van vóór CK-182 heeft geen `email`. Beheerder voegt alleen een rol toe. `data.email` is `''`, `bestaand.email` is `undefined`, dus `data[k] !== bestaand[k]` is waar en het commissiedocument wordt ook geschreven (met `email: ''`). Onschadelijk, maar niet "alleen wat verandert".
- Scenario 2: beheerder A opent commissie "Kas"; beheerder B hernoemt haar naar "Kascommissie"; A voegt alleen een rol toe en slaat op. `data.naam` ("Kas") wijkt af van de verse `bestaand.naam`, dus A zet de naam ongemerkt terug. Past onder "laatste wint", maar A heeft de naam niet gewijzigd.
- Voorstel: vergelijk met `bestaand[k] ?? ''` voor `email`, en schrijf alleen de velden die ten opzichte van de commissie bij het openen (`x`) zijn gewijzigd. Of accepteer en leg vast in de spec.

### B2 (laag): telling "Gebruikt door" en verwijderblokkade leest commissies met `getDocs`
- Plek: src/main.js:3901 (`telGebruik`) met `laadOnderdelen` (onderdelen.js:124, `getDocs`), naast `getDocsFromServer` voor koppelingen.
- Scenario: `getDocs` mag uit de cache komen. Een commissie die in een andere sessie is aangemaakt en nog niet in de cache staat, wordt dan niet als bestaand gezien; haar koppelingen tellen als wees (niet meegeteld) en een rol in gebruik kan verwijderd worden. Kans klein, want `getDocs` online gaat naar de server, maar het commentaar in commissierollen.js:155 noemt precies dit risico voor de koppelingen.
- Voorstel: in `telGebruik` de commissies ook van de server lezen (bijv. `getDocsFromServer` op de collectie, of een kleine `laadCommissiesVanServer`).

### B3 (laag, toegankelijkheid): fout bij een verdwenen rol wordt bij openen niet aangekondigd
- Plek: src/main.js:3608.
- Scenario: beheerder opent een commissie waarvan een rol uit de lijst is verwijderd. De fout staat zichtbaar en gekoppeld (`aria-describedby`, `aria-invalid`) bij de keuzelijst, maar er is geen focus en geen statusmelding. Een schermlezergebruiker hoort het pas als hij naar dat veld tabt of op Opslaan drukt. WCAG 3.3.1 is voldaan (tekst en koppeling); er is geen harde 4.1.3-eis want het is geen statusverandering door een handeling.
- Voorstel: bij openen één `zetStatus(el(`${p}-status`), 'Let op: bij een of meer rollen is de rol niet meer in de lijst. Kijk bij de regels met een melding.')`.

### B4 (laag, gedrag): bevestigingsvraag volgt elke klik op Opslaan
- Plek: src/main.js:3657.
- Scenario: na een gelijktijdigheidsfout blijft het venster open met dezelfde weggehaalde rollen; de volgende klik op Opslaan vraagt opnieuw om bevestiging. De spec zegt "bij Opslaan één keer"; dat lijkt bedoeld als één vraag per klik, maar hier toch even vastleggen.
- Voorstel: laten zoals het is, of de spec verduidelijken.

## Huisstijl (v0.12)
- Kleuren, vorm, typografie: voldoet. Alleen `var(--muted)` en `var(--border)`; geen hardcoded kleuren, geen `border-radius`, geen schaduw, niets vet. "Geen ..." cursief in `--muted` volgt "toelichtingen cursief".
- Knoppen: voldoet. Gewone pictogramknoppen, prullenbak met `gevaar`; `.btn.opslaan` ongewijzigd; geen nieuwe knopsoort.
- Venster: voldoet. Labels boven de velden, voorbeeld alleen als placeholder ("Bijv. Voorzitter", "Bijv. kascommissie@voorbeeld.nl").
- Taal: voldoet. Nederlands, je-vorm, geen emoji.
- Afwijking van het ontwerp, verdedigbaar: een extra containerregel zet de tabel zelf op één kolom onder 700 px (style.css:1385-1387) tegen overschrijding (CK-178). Niet in `CK-182-ontwerp.md` §4, wel verstandig; ontwerpdocument bijwerken.
- Contrast: `--muted` (#6F6E6E) op wit is ca. 5,0:1, voldoet. Donker thema niet gemeten.

## Toegankelijkheid (WCAG 2.1 AA), uit de code
- 1.3.1 / 4.1.2: elk veld in een regel heeft een eigen label met rolnummer ("Rol 2", "Verdiepend e-mailadres (optioneel) rol 2"); knopnamen bevatten nummer en rolnaam en worden bijgewerkt bij verplaatsen, weghalen en een andere keuze; fieldset met legend "Rollen (n)".
- 3.3.1 / 3.3.3: foutteksten noemen het probleem en de oplossing; fout bij het veld, focus naar de eerste fout (`valideerVelden`).
- 2.4.3 / 3.2.2: focus na toevoegen (keuzelijst nieuwe regel, via microtaak na de MutationObserver van keuzelijst.js), weghalen (volgende regel, anders plusknop, anders primair adres) en verplaatsen (zelfde pijl, anders de andere pijl van dezelfde regel). De buurregel wordt verplaatst, niet de regel zelf.
- 4.1.3: `role="status"` bij toevoegen/weghalen/verplaatsen (`zetStatus`), bij hints en na opslaan (`toonOk`).
- 1.4.3, 1.4.10, 1.4.12: contrast in orde; reflow alleen op tst.
- 2.1.1: alles met knoppen en selects; Enter in een e-mailveld slaat op (`type="text"`), Esc sluit eerst de keuzelijst (keuzelijst.js stopt de propagatie).
- 2.5.5 (doelgrootte) is AAA en geen eis; knoppen zijn 44 px tot 700 px, 32 px erboven, zoals de rest van de app.

## Alleen op tst te zien
1. 11 nieuwe rollen tegelijk opslaan in een nieuwe commissie, zonder cache (documentlezingen; de emulatortest met 30 bewijst alleen de regelzijde).
2. Reflow en geen zijwaarts schuiven op 320, 375, 700, 701, 1024 en 1280 px, met adres van 60 tekens zonder streepje en rolnaam van 100 tekens, ook met de keuzelijst open (CSS-containerregels, subgrid, `:has()`).
3. Toetsenbord: een regel van onder naar boven verplaatsen (focus op ↓ bij plaats 1, andersom ↑); verplaatsen van een regel met een geopende of net gekozen keuzelijst; Esc sluit eerst de keuzelijst, dan het venster.
4. VoiceOver: "Rol 1" bij het veld na verplaatsen, statusmelding met de nieuwe plek, aankondiging bij weghalen en toevoegen, uitspraak van de keuzelijstknop ("Rol 2 Voorzitter") en de foutkoppeling.
5. Annuleren, ✕ en Esc slaan niets op; de bevestiging bij weghalen (één vraag met namen).
6. Beide schermen (Samenwerkingen, Projecten, Bestuursfuncties, Activiteiten met uitvoeringen) openen, item toevoegen, bewerken en verplaatsen: zelfde uiterlijk als vóór CK-182.
7. Menupictogram `account` naast `groep` en `persoon`: herkenbaar en onderscheidend.
8. Echte regels op tst na `npm run regels:test`, daarna Commissies in de oude app op productie controleren vóór de merge (uitrolvolgorde in de spec).
9. Gelijktijdig wijzigen met twee browsers (commissie of rol intussen verwijderd, dezelfde rol door een ander toegevoegd): het gedrag is op logica- en emulatorniveau getest, de teksten en focus bij de regel alleen in de browser.

## Eindoordeel
Voldoet. Geen blokkerende bevindingen; B1 tot en met B4 zijn laag en mogen ook later. Alles in "Alleen op tst te zien" moet nog door Paul of de tester worden bevestigd.
