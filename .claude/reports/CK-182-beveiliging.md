# Beveiligingsrapport: CK-182 — Rollen en e-mailadressen bij commissies

Fase 5c, route groot ingekort. Branch `test`, niet gecommit, 4 december 2026. Bekeken: `firestore.rules`, `src/commissierollen.js`, `src/onderdelen.js`, het CK-182-deel van `src/main.js`, `tests/regels.test.mjs` en de spec.

**Hoe gecontroleerd**
- **Uitgevoerd:** het e-mailpatroon van de app in Node (met tijdmeting), en een vergelijking van de regelfuncties met `HEAD`.
- **Gelezen:** de regels, de code en de tests.
- **Niet uitgevoerd:** de emulator en de regeltests (in gebruik bij een andere controle). Waar hieronder "test aanwezig" staat, heb ik de test gelezen, niet gedraaid. De backlog meldt 226 groene tests.

## Bevindingen

### 1. Een wees met een e-mailadres kan achterblijven na het verwijderen van een commissie
**Ernst:** 🟢 Laag
**Type:** Dataminimalisatie / gelijktijdigheid
**Locatie:** `src/commissierollen.js:259-263`, `firestore.rules` (delete op `commissies`)
**Zekerheid:** volgt uit de code; niet nagespeeld.
**Scenario:** beheerder A verwijdert een commissie. Tussen het lezen van de koppelingen (259) en de commit (263) voegt beheerder B een rol met adres toe. Die koppeling blijft staan zonder commissie. De app toont haar niet, maar elk lid kan het adres technisch nog lezen. Hetzelfde gebeurt met een oude app in een open tabblad. De spec noemt dit als restrisico.
**Aanbeveling:** lees na de commit de koppelingen van deze commissie nog één keer en verwijder wat er nog staat. Na de commit kan er geen koppeling meer bij komen, want `existsAfter` weigert die. Daarmee is het gat tussen twee nieuwe apps dicht, zolang die tweede stap lukt. Voor oude tabbladen blijft herladen na de uitrol nodig.

### 2. Een commissierol kan weg terwijl zij intussen in gebruik is genomen
**Ernst:** 🟢 Laag
**Type:** Integriteit / gelijktijdigheid
**Locatie:** `src/main.js:4021-4033`, `src/commissierollen.js:178`
**Zekerheid:** volgt uit de code; niet nagespeeld.
**Scenario:** de app telt het gebruik vóór de bevestigingsvraag en daarna niet meer. Zolang de vraag openstaat, kan een ander de rol bij een commissie kiezen. Het venster is dus langer dan het "precies tegelijk" uit de spec. Gevolg: een koppeling naar een verdwenen rol. De app toont dat bij openen en laat een andere rol kiezen. Er lekt niets en niemand krijgt extra rechten.
**Aanbeveling:** tel binnen de opslagactie, na de bevestiging, nog een keer en stop als het aantal niet 0 is.

### 3. De limiet op documentlezingen is in productie niet aangetoond
**Ernst:** 🟢 Laag
**Type:** Beschikbaarheid
**Locatie:** `firestore.rules:240-248`
**Zekerheid:** vermoeden.
**Scenario:** de regels lezen per koppeling het ledendocument en de commissie. Dat zijn in een batch steeds dezelfde 2 documenten, dus met cache blijft het bij 2. Firebase belooft die cache niet hard. Zonder cache gaan 11 nieuwe rollen over de grens van 20 (22 lezingen) en wordt de hele batch geweigerd. Dat is veilig: er wordt dan niets geschreven. Er is een test met 30 rollen aanwezig, maar die draait in de emulator.
**Aanbeveling:** voer het punt uit de backlog uit: op tst 11 nieuwe rollen tegelijk opslaan, vóór de uitrol naar productie. Verwijder die commissie daarna ook.

## Gecontroleerd en in orde

**Rechten per collectie** (gelezen, test aanwezig)

| Wie | `commissies`, `commissierollen`, `rolkoppelingen` |
|---|---|
| Beheerder van de club | lezen en schrijven |
| Lid | alleen lezen (besluit 3 van Paul) |
| Beheerder van een andere club | niets |
| Niet ingelogd | niets |

- De "buitenstaander" in de rechtentest is beheerder van club2. De test dekt dus ook de andere club. Voor `commissies` test CK-182 zelf alleen dat een lid geen `email` kan schrijven; de toegangsregels van die collectie zijn niet veranderd.
- Een commissierol geeft geen rechten: `isBeheerder` leest alleen het ledendocument.

**Velden**
- `hasOnly` en `hasAll` staan op beide nieuwe collecties. Alle velden hebben een type en een grens.
- `email` mag alleen bij een commissie ontbreken.

**E-mailpatroon**
- Regels en app gebruiken hetzelfde patroon. `matches()` toetst de hele tekst, en het patroon laat geen regeleinden, aanhalingstekens of `<` en `>` toe.
- Uitgevoerd in de app: een adres met `\n`, `\r` of U+2028 wordt geweigerd. `normaliseerEmail` haalt ze aan het begin en eind weg vóór de controle. Voor de regels is een test met `\n` aan het eind aanwezig.
- Kosten in de app: gemiddeld minder dan 0,001 ms bij ongunstige invoer van 254 tekens. Langere invoer stopt op de lengtecontrole.
- Kosten in de regels: RE2 loopt niet vast op terugzoeken, en ook daar gaat de lengte (254) voor.
- `a..b@voorbeeld.nl` en `xn--`-domeinen worden geaccepteerd. Dat is geen risico: adressen zijn niet klikbaar en de app mailt niet.

**`commissieId` en `existsAfter`**
- `commissieId` kan bij een update niet veranderen. Een `set()` op een bestaand document is ook een update.
- Het pad gebruikt altijd de `clubId` van de match. Er zijn tests aanwezig voor een commissie van een andere club, `../../club2/...` en `c1/x/y`.
- Een koppeling schrijven in dezelfde batch waarin de commissie verdwijnt, weigert `existsAfter` (gelezen, geen aparte test).
- Een wees is te verwijderen, niet te wijzigen.

**XSS**
- Elke nieuwe plek met een naam, adres of id in HTML gebruikt `esc()`: de lijst (`src/main.js:3507`), de rolregels (3282), het blok (3308), beide vensters en het scherm Commissierollen.
- Venstertitel, meldingen, statusteksten en de eigen keuzelijst gebruiken `textContent` of tekstknopen. Selectors met een id gebruiken `CSS.escape`.
- De CSP staat alleen eigen scripts toe (`script-src 'self'`).

**Adressen in logs en meldingen**
- De nieuwe logregels bevatten alleen de foutcode. Alleen in de ontwikkelversie logt `metOpslaan` het hele foutobject; de eigen conflictfouten bevatten daarin ids en geen adressen.
- Foutmeldingen en bevestigingsvragen noemen namen van rollen en commissies, geen adressen.
- Testadressen zijn fictief.

**Projecten en samenwerkingen**
- Uitgevoerd: `geldigeBasis`, `geldigProject`, `geldigeSamenwerking`, `geldigeOnderdeelnaam`, `isLid`, `isBeheerder` en beide `match`-blokken zijn gelijk aan `HEAD`.
- Uitgevoerd: `onderdeelVelden` laat `email` bij beide soorten weg. Een test dat de regels `email` daar weigeren is aanwezig.

**Dependencies:** geen nieuwe.

## Samenvatting
- 🔴 Kritieke bevindingen: 0
- 🟡 Hoge bevindingen: 0
- 🟢 Lage aanbevelingen: 3

## Eindoordeel
✅ Veilig voor TST, mits de regeltests in de andere controle groen zijn. Bevinding 3 hoort op tst te zijn getest vóór productie.
