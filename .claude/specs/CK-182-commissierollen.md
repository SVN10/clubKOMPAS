# CK-182 — Rollen en e-mailadressen bij commissies

Uitwerking van 4 december 2026, versie bij start: 0.19.5, branch `test`. **Status: akkoord van Paul op de route en de bouw (4 december 2026), gebouwd, nog te testen op tst.**
Bouwt voort op CK-041 (commissies), CK-172 en CK-174 (uitvoeringen) en CK-176 (venster). De lijst met rollen volgt het scherm Bestuursfuncties.

**Laag:** platform-laag P0, masterdata. Elke club vult zelf de rollen en commissies in. Er staan geen vaste rollen of adressen van HCA in de code.

**Wens van Paul:** "Ik wil bij commissies ook rollen toevoegen, ik wil dat dit vergelijkbaar opgezet wordt zoals uitvoeringen bij activiteiten. Verder wil ik ook nog een primair email adres voor de commissie opnemen. Per rol moet ook de mogelijkheid komen om een verdiepend email adres op te nemen."

## Besluiten van Paul (4 december 2026)
1. Een **verdiepend e-mailadres** is een specifieker adres voor die rol, naast het adres van de commissie. Het mag leeg blijven.
2. Bij een rol hoort **geen persoon**.
3. Alleen **adressen van de club**, geen privéadressen. Elk lid mag ze technisch lezen; in de app staan ze alleen in Beheer.
4. De naam van een rol komt uit een **lijst die de club zelf beheert**, niet uit vrije tekst.
5. Elke commissie heeft een **eigen volgorde** van haar rollen, los van de volgorde van de clublijst.

## Doel
Per commissie vastleggen welke rollen er zijn en op welk adres je de commissie of een rol bereikt. Rollen heten overal hetzelfde, en de gegevens blijven kloppen als iemand stopt.

## Begrippen

| Begrip | Betekenis | Waar |
|---|---|---|
| **Commissierol** (nieuw) | Een soort taak die in commissies voorkomt, zoals voorzitter of secretaris. Staat één keer in de lijst van de club. | Beheer → Commissierollen |
| **Rol bij een commissie** (nieuw) | Een commissierol die deze commissie heeft, eventueel met een eigen adres. In de code een koppeling. | Blok Rollen in het formulier van de commissie |
| **Bestuursfunctie** | Een functie in het bestuur van de club, zoals Penningmeester. | Beheer → Bestuursfuncties |
| **Eerste aanspreekpunt** | De bestuursfunctie waar de commissie onder valt (`bestuursfunctieId`). Geen commissierol. Blijft zoals het is. | Veld van de commissie |
| **Toegangsrol** | `beheerder` of `lid`: wat iemand in de app mag (`leden/{uid}.rol`). Een commissierol geeft **geen** rechten. | Firebase, later tabblad Toegang |
| **Primair e-mailadres** (nieuw) | Het algemene adres van de commissie. | Veld van de commissie |
| **Verdiepend e-mailadres** (nieuw) | Een specifieker adres voor één rol bij één commissie. | Blok Rollen |

## User stories

### Story 1: lijst met commissierollen
*Als beheerder wil ik één lijst met commissierollen beheren, zodat een rol in elke commissie dezelfde naam heeft.*

- [ ] Beheer → Commissierollen staat direct na Commissies. Ik kan een rol toevoegen, hernoemen, verplaatsen met ↑/↓ en verwijderen.
- [ ] Een naam komt maar één keer voor (hoofdletters en extra spaties tellen niet).
- [ ] Na hernoemen toont elke commissie met die rol de nieuwe naam, zonder dat ik de commissies opsla.
- [ ] Een rol die nog bij een commissie hoort, kan niet weg. De melding noemt het aantal commissies.
- [ ] Een nieuwe club begint met een lege lijst en een korte uitleg.

### Story 2: primair e-mailadres
*Als beheerder wil ik een primair e-mailadres bij een commissie vastleggen, zodat duidelijk is hoe je de commissie bereikt.*

- [ ] Het formulier (toevoegen en bewerken) heeft het veld "Primair e-mailadres (optioneel)". Na opslaan en herladen staat het adres er nog.
- [ ] Een ongeldig adres geeft een fout bij het veld en er wordt niets opgeslagen. Leegmaken mag.
- [ ] De lijst toont het adres in een eigen kolom E-mailadres. Zonder adres staat daar een streepje.
- [ ] Een bestaande commissie zonder adres kun je openen, opslaan, verplaatsen en verwijderen zonder fout.

### Story 3: rollen bij een commissie
*Als beheerder wil ik in het formulier van een commissie rollen uit de lijst kiezen, met eventueel een eigen adres, zodat een vraag direct bij de juiste taak terechtkomt.*

- [ ] Het blok "Rollen (n)" heeft per regel een keuzelijst Rol, het veld "Verdiepend e-mailadres (optioneel)", pijlen ↑/↓ en een prullenbak.
- [ ] De keuzelijst toont alleen rollen uit Beheer → Commissierollen, in die volgorde. Vrij typen kan niet.
- [ ] Met ↑ en ↓ bepaal ik de volgorde van de rollen in deze commissie. Na opslaan en herladen staan ze in die volgorde. De clublijst en andere commissies veranderen niet mee.
- [ ] Een regel zonder gekozen rol en twee keer dezelfde rol in één commissie geven een fout bij het veld. Dezelfde rol in twee commissies mag.
- [ ] Een rol zonder adres mag. Het primaire adres wordt niet gekopieerd.
- [ ] Opslaan bewaart de commissie en alle wijzigingen aan de rollen in één batch: alles of niets. Annuleren, ✕ en Esc slaan niets op.
- [ ] Haal je opgeslagen rollen weg, dan vraagt de app bij Opslaan één keer om bevestiging, met de namen.
- [ ] De lijst met commissies toont per commissie het aantal rollen.

### Story 4: veilig verwijderen en ongewijzigde andere schermen
*Als beheerder wil ik dat een commissie samen met haar rolkoppelingen verdwijnt en dat de rest gelijk blijft, zodat er geen losse gegevens achterblijven.*

- [ ] Een commissie met activiteiten kan niet weg, zoals nu. Zonder activiteiten gaat ze weg met al haar koppelingen, in één batch. De lijst met commissierollen blijft gelijk.
- [ ] Projecten en Samenwerkingen hebben dezelfde velden, kolommen, meldingen en regels als vóór CK-182.
- [ ] Een lid zonder beheerrol kan geen commissie, commissierol of koppeling schrijven. Iemand buiten de club kan ze ook niet lezen. Dit staat in de regeltests.

## Gegevens

### Lijst: `clubs/{clubId}/commissierollen/{id}` (nieuw, automatisch id)

| Veld | Verplicht | Regels |
|---|---|---|
| `naam` | ja | 2–100 tekens, dezelfde naamregels als een commissie. Uniek in de club. |
| `volgorde` | ja | geheel getal van 1 tot 100000 |

### Rol bij een commissie: `clubs/{clubId}/rolkoppelingen/{id}` (nieuw, automatisch id)

| Veld | Verplicht | Regels |
|---|---|---|
| `commissieId` | ja | 1–100 tekens, de commissie moet bestaan. Kan na aanmaken niet veranderen. |
| `commissierolId` | ja | 1–100 tekens, het id uit `commissierollen`. Uniek binnen de commissie. Mag wijzigen. |
| `email` | mag leeg zijn | `''` of een geldig adres, maximaal 254 tekens. Het veld staat er altijd. |
| `volgorde` | ja | geheel getal van 1 tot 100000, de plek binnen deze commissie |

Precies deze velden. De koppeling bewaart **geen naam**: die komt uit de lijst, dus hernoemen werkt overal door. De plek hoort wel bij de koppeling (besluit 5). Verplaatsen in de clublijst verandert alleen de volgorde van de keuzelijst, niet die van bestaande commissies.

### Commissie: `clubs/{clubId}/commissies/{id}`

| Veld | Verplicht | Regels |
|---|---|---|
| `naam`, `bestuursfunctieId`, `volgorde` | zoals nu | ongewijzigd |
| `email` (nieuw) | nee | `''` of een geldig adres, maximaal 254 tekens. **Het veld mag ook ontbreken.** |

### Waarom een rol maar één keer per commissie
Zonder persoon betekent twee keer "Voorzitter" in één commissie niets extra's. Wil een club twee adressen voor verschillende taken, dan zijn dat twee rollen in de lijst, zoals "Inkoop" en "Verkoop". Komen er later personen bij, dan kunnen er meer personen aan één koppeling.

### E-mailcontrole
- De app haalt spaties aan het begin en eind weg en zet het adres in kleine letters.
- Het adres heeft één @, geen spaties en een domein met een punt. De app en de regels gebruiken hetzelfde patroon, met een gedeelde set goede en foute voorbeelden in de tests. Voorstel: `[a-z0-9][a-z0-9._%+-]*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}`.
- Adressen met accenten, meer adressen in één veld en de vorm "Naam \<adres\>" worden geweigerd.
- Een adres hoeft **niet uniek** te zijn: twee rollen of commissies mogen een postbus delen.
- De app controleert alleen de vorm, niet of de postbus bestaat.

### Opslagkeuze
De koppelingen krijgen een **eigen collectie**, net als uitvoeringen. De regels kunnen dan elk veld controleren, en het patroon is al getest. Een lijst in het commissiedocument valt af: regels kunnen niet door een lijst lopen en twee beheerders overschrijven elkaars hele lijst. Een subcollectie valt af om dezelfde reden als bij CK-172.

### Regels (`firestore.rules`)
- **Commissies** krijgen een eigen functie `geldigeCommissie`: de velden van nu plus `email`, dat mag ontbreken. `geldigeSamenwerking` blijft ongewijzigd en geldt daarna alleen nog voor samenwerkingen. Aan de gedeelde `geldigeBasis` komt niets bij.
- `email` blijft ook later optioneel. De pijlen schrijven alleen `volgorde`; met een verplicht `email` zou verplaatsen bij oude commissies mislukken.
- De oude `omschrijving` (CK-179) houdt dezelfde overgangsregel als nu.
- **`commissierollen`**: elk lid leest, alleen een beheerder schrijft. Naam via `geldigeOnderdeelnaam`.
- **`rolkoppelingen`**: elk lid leest, alleen een beheerder schrijft. Aanmaken en wijzigen controleren met `existsAfter` of de commissie bestaat, zodat een nieuwe commissie en haar koppelingen in één batch kunnen. Bij verwijderen geen controle op de commissie, zodat je een wees kunt opruimen.
- De regels controleren van `commissierolId` **alleen de vorm, niet het bestaan** (zie de limiet hieronder). Zo werkt `bestuursfunctieId` nu ook. De app controleert het bestaan vers, vlak vóór het opslaan.
- Uniek zijn en de verwijderblokkade controleert alleen de app, net als bij bestuursfuncties.

### Limiet op documentlezingen
Firestore staat in één batch 20 lezingen door de regels toe, en 10 per schrijfactie ([bron](https://firebase.google.com/docs/firestore/quotas)). Daarboven wordt de hele batch geweigerd. Hetzelfde document kan uit de cache komen en telt dan niet opnieuw mee.

| Opzet | Verschillende documenten bij n rollen | Gevolg |
|---|---|---|
| Regels controleren ook of de commissierol bestaat | 1 (ledendocument) + 1 (commissie) + n | Maximaal **18** rollen per keer opslaan |
| **Gekozen:** bestaan van de commissierol niet in de regels | 1 + 1 = **2**, hoe groot n ook is | Geen grens door de regels |

Nagemeten in de emulator met een kleine losse proef (4 december 2026): met controle lukken 18 rollen en worden 19 geweigerd; zonder controle lukken 200. Firebase zegt dat lezingen uit de cache "kunnen" komen en belooft dat niet hard. Zonder cache kost elke nieuwe koppeling 2 lezingen. Daarom staat op de testlijst voor tst: sla **11 nieuwe rollen** tegelijk op (zonder cache 22 lezingen, dus boven de 20). Uitvoeringen hebben dezelfde opzet.

## Gedrag: Beheer → Commissierollen
Een klein eigen scherm naar het voorbeeld van Bestuursfuncties. Het hoort niet in `SOORT_ONDERDEEL`, want een commissierol heeft geen eerste aanspreekpunt.

- **Kolommen:** #, Commissierol, Gebruikt door ("2 commissies" of "Geen commissies"), acties (↑, ↓, potlood, prullenbak).
- **Venster:** één veld, Naam, met "Bijv. Voorzitter" als voorbeeld in het veld.
- **Lege lijst:** "Nog geen commissierollen" met de uitleg "Een commissierol is een taak in een commissie, zoals voorzitter of secretaris. Maak hier de rollen van je club. Daarna kies je ze bij een commissie."
- **Beginnen:** de club vult de lijst zelf. Er komt geen script en geen vooraf ingevulde lijst.
- **Dubbele naam:** "Er is al een commissierol met deze naam."
- **Verwijderen:** vers tellen hoeveel commissies de rol hebben. Is dat meer dan 0: "Commissierol Secretaris hoort nog bij 2 commissies. Haal de rol daar eerst weg, in Beheer → Commissies." Anders de gewone bevestiging. Na de bevestiging telt de app nog een keer, vlak vóór het verwijderen. Is de rol intussen in gebruik, dan komt dezelfde melding en blijft de rol staan. Mislukt het tellen, dan wordt er niets verwijderd.
- **Tellen mislukt:** de kolom toont een streepje met een hint. Verwijderen kan dan niet, en de app zegt dat.
- Alleen koppelingen van **bestaande** commissies tellen mee. Een wees zou anders een rol onzichtbaar blokkeren. De app laadt daarom koppelingen én commissies.
- **Laadfout, intussen verwijderd en verplaatsen:** zoals bij Bestuursfuncties.

## Gedrag: Beheer → Commissies

### Lijst
- Kolommen: #, Commissie, **E-mailadres** (eigen kolom: nooit twee waarden onder elkaar, CK-046 besluit 21), **Rollen**, Eerste aanspreekpunt, acties. De pijlen voor de volgorde van commissies blijven.
- Rollen toont "1 rol", "3 rollen" of "Geen rollen". De rij klapt niet uit; de rollen zie je in het venster.
- Het adres is gewone tekst en breekt af op een smal scherm. Commissies krijgen een eigen rasterklasse, want `.samenwerking-rij` is nu gedeeld met Samenwerkingen. Let op CK-178: op 320 en 375 px mag niets buiten beeld vallen.
- **Geen commissies:** het bestaande lege blok blijft.
- **Koppelingen niet geladen:** de commissies staan er gewoon, met een streepje bij Rollen en de zin "De rollen konden niet worden geladen. Herlaad de pagina."

### Formulier (venster)
```
Naam [Kascommissie         ]   Eerste aanspreekpunt (optioneel) [Penningmeester ▾]
Primair e-mailadres (optioneel) [kascommissie@voorbeeld.nl ]
Gebruik een adres van de club, geen privéadres of adres met een persoonsnaam.

ROLLEN (2)
 #  Rol               Verdiepend e-mailadres (optioneel)
 1  [Voorzitter  ▾]   [voorzitter.kas@voorbeeld.nl ]   [↑] [↓] [🗑]
 2  [Secretaris  ▾]   [                            ]   [↑] [↓] [🗑]
 [+]
Gebruik een adres van de club, geen privéadres of adres met een persoonsnaam.
Bij Opslaan wordt 1 rol verwijderd.
                                          [Annuleren] [Opslaan]
```
- Zelfde vorm als het blok Uitvoeringen: nummer, velden, prullenbak, plusregel (de pijlen zijn nieuw), hernummeren, een eigen label per veld voor de schermlezer ("Rol 2") en een statusmelding bij elke actie. Op een smal scherm staan de velden onder elkaar.
- **Toevoegen:** een lege regel onderaan met "Kies een rol", en de focus in de keuzelijst.
- **Weghalen:** de regel verdwijnt, de focus gaat naar de volgende regel of de plusknop. Pas Opslaan verwijdert echt.
- **Volgorde:** met ↑ en ↓ per regel, vastgelegd bij Opslaan. De bovenste ↑ en de onderste ↓ staan uit. De focus blijft bij de verplaatste regel en de statusmelding noemt de nieuwe plek. Een nieuwe rol komt onderaan.
- **Geen rollen bij de commissie:** "Geen rollen." met de plusknop. Dat mag. Een **nieuwe commissie begint zonder lege regel** (anders dan een nieuwe activiteit), zodat je niets hoeft weg te halen.
- **Lijst met commissierollen nog leeg:** geen plusknop, wel de zin "Er zijn nog geen commissierollen. Maak ze eerst aan in Beheer → Commissierollen." De commissie zelf kun je gewoon opslaan. De zin is geen link, want die zou de invoer in het venster wissen.
- **Niets gewijzigd:** Opslaan sluit het venster zonder te schrijven. Een andere rolvolgorde telt als wijziging.
- **Na opslaan:** "Commissie Kascommissie opgeslagen (1 rol toegevoegd, 1 verwijderd)."

### Fouten

| Situatie | Wat er gebeurt |
|---|---|
| Regel zonder gekozen rol, ook als de hele regel leeg is | Bij het veld: "Kies een rol, of haal deze regel weg." |
| Twee keer dezelfde rol in het formulier | Bij de onderste: "Deze rol staat al op regel 1." |
| De rol van een opgeslagen koppeling bestaat niet meer | De regel blijft staan met "Kies een rol" en de fout "Deze rol staat niet meer in de lijst. Kies een andere rol, of haal deze regel weg." Opslaan kan pas als dat is opgelost. |
| Ongeldig adres (commissie of rol) | Bij het veld: "Dit is geen geldig e-mailadres. Vul één adres in, zoals naam@voorbeeld.nl." |
| Netwerkfout, time-out of geen rechten | De bestaande melding in het venster. Het venster blijft open met de invoer. |
| Koppelingen of lijst met commissierollen niet geladen | Het blok zegt "De rollen konden niet worden geladen. Herlaad de pagina om ze te wijzigen." De commissie zelf kan worden opgeslagen; de koppelingen blijven ongemoeid. |

Bij meer fouten gaat de focus naar de eerste.

### Commissie verwijderen
1. Eerst de bestaande controle op activiteiten. Zijn die er, dan stopt het met de melding van nu.
2. Dan vers het aantal koppelingen tellen. Mislukt dat, dan wordt er niets verwijderd en zegt de app dat.
3. Vraag: "Commissie Kascommissie met 3 rollen verwijderen? Dit kan niet ongedaan worden gemaakt." Zonder rollen blijft de vraag van nu.
4. De koppelingen en de commissie gaan samen weg in één batch. De lijst met commissierollen verandert niet.
5. Daarna leest de app de koppelingen van deze commissie nog één keer en verwijdert wat een ander net toevoegde. De gebruiker wacht daar niet op. Mislukt deze nacontrole, dan is de commissie toch verwijderd en komt er geen foutmelding.

### Gelijktijdig wijzigen
De app leest de commissie, haar koppelingen en de lijst met commissierollen opnieuw, vlak vóór het opslaan.
- **Commissie intussen verwijderd:** "Deze commissie bestaat niet meer." Er wordt niets geschreven.
- **Gekozen commissierol intussen verwijderd:** de fout "Deze rol staat niet meer in de lijst…" bij die regel. Er wordt niets geschreven.
- **Gewijzigde koppeling intussen verwijderd:** melding bij die regel. Nog een keer Opslaan voegt hem opnieuw toe. Was alleen de plek veranderd, dan geeft dat geen fout en vervalt de regel.
- **Weggehaalde koppeling was al weg:** overslaan, geen fout.
- **Een ander voegde een rol toe aan de commissie:** die blijft bestaan en komt onderaan. Koos jij dezelfde rol, dan krijg je een fout bij die regel.
- **Nummeren:** de app nummert de eindstand van 1 tot n en schrijft alleen de koppelingen die veranderen, in dezelfde batch.
- **Beiden wijzigen dezelfde koppeling of hetzelfde veld van de commissie:** de laatste wint, zoals nu overal. Van een bestaande commissie schrijft de app alleen de velden die je zelf wijzigde sinds het openen. Een naam die een ander intussen wijzigde, blijft dus staan. De app controleert een dubbele naam alleen als je de naam wijzigt.
- **Precies tegelijk** een rol uit de lijst verwijderen en bij een commissie kiezen kan heel soms toch lukken. De commissie toont dan de fout uit de tabel bij openen, en je kiest een andere rol. Er gaat niets anders stuk.

## Projecten en samenwerkingen blijven gelijk
De modellaag, het scherm en een deel van de regels zijn gedeeld. Daarom:
- Het veld `email` en het blok Rollen staan in `SOORT_ONDERDEEL` alleen aan bij `commissies`.
- `onderdeelVelden` en `geldigOnderdeel` geven voor projecten en samenwerkingen precies dezelfde velden als nu.
- De lijst en de koppelingen krijgen een eigen module zonder DOM, zoals `src/activiteiten.js`. Voorstel: `src/commissierollen.js`.
- Het blok neemt de vorm en CSS van Uitvoeringen over. De werkende code voor uitvoeringen en bestuursfuncties wordt hiervoor niet omgebouwd.
- Controle op tst: beide schermen openen, een item toevoegen, bewerken en verplaatsen.

## Tests
- **Commissie:** zonder en met `email`, foute adressen, en een oud document verplaatsen.
- **Project en samenwerking** met `email`: geweigerd.
- **Commissierol:** goede en foute namen, extra of ontbrekend veld, hernoemen, verplaatsen.
- **Koppeling:** extra of ontbrekend veld, een onbekende commissie of een commissie van een andere club, `commissieId` wijzigen (geweigerd), `commissierolId` wijzigen (mag), `volgorde` wijzigen (mag) en een foute `volgorde` (geweigerd).
- **Batch:** een nieuwe commissie met 30 verschillende rollen in één keer (bewaakt de limiet), een gemengde batch, en verwijderen met koppelingen.
- **Rechten:** lezen en schrijven als beheerder, lid en buitenstaander, voor beide nieuwe collecties.
- **Pure functies:** dubbele rol, rol weg, verschil oud en nieuw, sorteren en nummeren per commissie, tellen zonder wezen, e-mailcontrole.
- De bestaande tests blijven groen.

## Bestaande data en uitrol
**Geen omzetscript.** Een commissie zonder `email` telt als leeg adres, een commissie zonder koppelingen toont "Geen rollen". Het veld komt erbij zodra je een adres invult en opslaat.

**Volgorde: regels altijd vóór de app, per omgeving.**
1. `npm run regels:test`, daarna de app op tst testen, met een eigen lijst rollen.
2. `npm run regels:productie`, controleren dat Commissies in de **oude** app nog werkt, daarna pas de merge naar `main`.
3. In productie eerst de commissierollen invullen, daarna de commissies. Gegevens van tst gaan niet mee.

- **Nieuwe regels, oude app:** alles blijft werken, want `email` mag ontbreken. De oude app wijzigt alleen zijn eigen velden en laat een `email` dus staan.
- **Oude regels, nieuwe app:** opslaan van een commissie mislukt en de rollen zijn niet te lezen. Dit voorkomt de volgorde hierboven.
- **Terugdraaien:** alleen de app, nooit de regels. Met de oude regels kun je een commissie met `email` niet meer wijzigen of verplaatsen.
- **Oude app nog open in een tabblad:** die verwijdert een commissie zonder haar koppelingen. Vraag beheerders na de uitrol te herladen.

## Privacy
- **Wie leest:** alleen een beheerder ziet de schermen. De regels laten elk lid van de club de commissies, rollen en adressen lezen (besluit 3). Buiten de club leest niemand mee; niets gaat naar de website.
- **Alleen clubadressen.** De app kan dat niet controleren, daarom staat de hint in het venster.
- Ook een clubadres kan een persoonsgegeven zijn als één persoon erachter zit. Daarom hoort er een korte compliance-controle bij, en een regel in het verwerkingsregister (CK-049).
- De lijst met commissierollen bevat taken, geen namen van personen. Er zijn geen velden voor personen (besluit 2); CK-049 hoeft dus niet eerst af.
- Adressen komen niet in de console, foutmeldingen of testdata. Tests gebruiken `voorbeeld.nl`.
- **Restrisico:** een koppeling zonder commissie (een wees) kan een adres bevatten en is niet zichtbaar in de app. Dat kan ontstaan door een oude app in een tabblad, of als een ander net een rol toevoegt tijdens het verwijderen én de nacontrole mislukt. Opruimen kan in de Firebase-console. Dit is hetzelfde risico als bij uitvoeringen.

## Buiten scope
- Personen of leden aan een rol koppelen, en rechten in de app op basis van een commissierol.
- Rollen bij projecten, samenwerkingen of bestuursfuncties.
- Een nieuwe commissierol maken vanuit het venster van een commissie.
- Een vooraf ingevulde lijst met rollen.
- Mailen vanuit de app, klikbare adressen, controleren of een postbus bestaat en doorsturen regelen.
- Commissies of adressen tonen op de overzichten of de clubwebsite.
- Een activiteit aan een rol koppelen, en een periode of seizoen per rol.

## Route
**Voorstel: groot, ingekort** (akkoord van Paul, 4 december 2026). Er komen twee nieuwe collecties, nieuwe regels en e-mailadressen bij; elk daarvan maakt het volgens `.claude/pipeline.md` al groot. De lijst met rollen voegt één klein beheerscherm toe.
- Dit document is de intake. Het ontwerp kan kort, zonder prototype: beide schermen volgen een bestaand scherm. Het ontwerp kiest nog een pictogram voor het menu.
- Bouwer met regeltests: eerst de lijst, dan het blok in de commissie. Beide gaan samen live.
- Daarna beveiliging apart, één gecombineerde controle (test, huisstijl, toegankelijkheid) en een korte compliance-controle.
- Eén document en een testlijst voor tst.

## Aannames (volgen uit bestaande patronen)
1. Beide e-mailadressen zijn optioneel en hoeven niet uniek te zijn. Bestaande commissies hebben er nog geen.
2. Eerste aanspreekpunt blijft een bestuursfunctie en verandert niet.
3. Het scherm heet Commissierollen en staat in het menu direct na Commissies. "Rollen" alleen zou verwarren met de toegangsrol.
4. Een rol komt hoogstens één keer voor in een commissie.
5. Een nieuwe rol komt onderaan in de commissie. De keuzelijst volgt de volgorde van de clublijst.
6. Een commissierol in gebruik kan niet weg, net als een bestuursfunctie.
7. Een nieuwe commissie begint zonder lege rolregel.
8. Een commissie verwijderen verwijdert ook haar koppelingen. Activiteiten blijven blokkeren.
9. De lijst met commissies toont het primaire adres en het aantal rollen, niet de rollen zelf.
10. Alleen beheerders schrijven, zoals overal in Beheer (P0d).

## Nog nodig van Paul
Testen op tst, en akkoord op commit, push en uitrol van de regels.
