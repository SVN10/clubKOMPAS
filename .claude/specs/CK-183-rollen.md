# CK-183 — Eén lijst Rollen (bestuursfuncties en commissierollen samen)

**Status:** akkoord van Paul, gebouwd · 4 december 2026 · route middel
Bouwt voort op CK-028 (bestuursfuncties) en CK-182 (commissierollen).

## Doel
*Als beheerder wil ik alle rollen van de club in één lijst beheren en per rol aangeven of het ook een bestuursfunctie is, zodat ik niet twee bijna gelijke lijsten bijhoud.*

## Besluiten van Paul (4 december 2026)
1. Bestuursfuncties en Commissierollen worden één scherm: Beheer → **Rollen**, met het pictogram van Bestuursfuncties (`persoon`).
2. Een rol heeft een vinkje dat aangeeft of de rol ook een bestuursfunctie is.
3. De keuzelijst bestuursfunctie blijft overal bestaan waar hij nu staat.
4. Het bestuur is ook een commissie met rollen.
5. Voorzitter van het bestuur en van een commissie is **dezelfde rol**: één regel in de lijst, met vinkje.

## Wat de gebruiker ziet

### Menu
"Bestuursfuncties" en "Commissierollen" verdwijnen. "Rollen" komt op de plek van Bestuursfuncties, boven Commissies.

### Scherm Rollen
| Kolom | Inhoud |
|---|---|
| # | plaats in de lijst |
| Rol | naam |
| Bestuursfunctie | "Ja", anders een streepje |
| Eindverantwoordelijk voor | zoals nu bij Bestuursfuncties, bijv. "2 domeinen, 1 project" |
| Rol bij | aantal commissies, zoals nu bij Commissierollen |
| Acties | ↑ ↓ bewerken verwijderen |

De twee tellingen staan in eigen kolommen (CK-046 besluit 21). Op smalle schermen worden het kaartjes, zoals nu.

### Venster
Naam, en het vinkje **"Is ook een bestuursfunctie"** (standaard uit). Het is het eerste vinkje in de app: een gewoon selectievakje in de huisstijl, met een klikbaar label en bruikbaar met het toetsenbord. De naamregels van commissierollen gelden voor alle rollen. Een naam is uniek in de hele lijst, hoofdletters tellen niet mee.

### Keuzelijsten
- **Bestuursfunctie** (eindverantwoordelijke bij domeinen, eerste aanspreekpunt bij commissies, projecten en samenwerkingen): alleen rollen met vinkje, in de volgorde van de lijst.
- **Rollen bij een commissie:** alle rollen, met en zonder vinkje.
- Namen in overzichten worden in de hele lijst opgezocht. Een keuze die al gemaakt is, blijft dus altijd zichtbaar.

### Blokkades (vers geteld, vlak voor het opslaan of verwijderen)
- Een rol kan niet weg zolang hij ergens eindverantwoordelijke of eerste aanspreekpunt is, of bij een commissie hoort. De melding noemt waar.
- Het vinkje kan niet uit zolang de rol ergens eindverantwoordelijke of eerste aanspreekpunt is. De naam mag dan wel wijzigen.
- Lukt het tellen niet, dan gaan verwijderen en uitvinken niet door.

## Gegevens
- De collectie `commissierollen` wordt de lijst voor alle rollen. De naam van de collectie blijft; leden zien die niet.
- Nieuw veld `bestuursfunctie` (waar of onwaar). Ontbreekt het, dan is het geen bestuursfunctie.
- `bestuursfunctieId` en `commissierolId` blijven bestaan en verwijzen allebei naar deze lijst.
- `firestore.rules`: `geldigeCommissierol` staat `bestuursfunctie` toe, alleen als boolean. Lezen en schrijven blijven gelijk.

## Omzetten (script `npm run rollen:omzetten`, met `--droog`)
1. Maak van elke bestuursfunctie een rol met **hetzelfde document-id** en `bestuursfunctie: true`. Alle verwijzingen blijven daardoor kloppen.
2. Staat dezelfde naam al bij de commissierollen (hoofdletters tellen niet mee), dan blijft de rol van de bestuursfunctie over. De koppelingen van de commissies gaan naar die rol. Pas daarna verdwijnt de dubbele rol. Adressen en volgorde bij de commissie veranderen niet.
3. Volgorde: eerst de bestuursfuncties in hun huidige volgorde, daarna de overige rollen.
4. Nog een keer draaien kan geen kwaad: een rol die er al staat, wordt niet overschreven.
5. Het script stopt vóór de eerste wijziging als een naam van een bestuursfunctie niet aan de naamregels voldoet.
6. De oude collectie `bestuursfuncties` blijft voorlopig staan als vangnet.

De koppelingen gaan per commissie in een eigen batch, vanwege de limiet van 20 documentlezingen in de regels.

## Volgorde van uitrol, per omgeving
Regels → script `--droog` bekijken → script echt → app → iedereen met Beheer herlaadt de app.
De app mag niet vóór het script live: dan zijn de keuzelijsten met bestuursfuncties leeg. Wijzig tussen script en app geen bestuursfuncties. Regels niet terugdraaien na het script.

## Ook aanpassen
- Teksten die verwijzen naar Beheer → Commissierollen of Bestuursfuncties.
- `seed-testclub` en `inrichten-projecten-samenwerkingen-hca` gebruiken de nieuwe lijst. `controleer-p0d` hoort bij de oude lijst en blijft zoals het is. `inrichten-beheer-hca` was eenmalig en gaat naar `scripts/archief/`.
- Het oude scherm Bestuursfuncties en de oude functies in `src/main.js` gaan weg.

## Niet in deze wijziging
- Personen bij een rol, of rechten in de app op basis van een rol.
- De commissie Bestuur automatisch aanmaken. Dat doet de beheerder zelf in Beheer → Commissies. Bestuur is daarna ook te kiezen als commissie bij een activiteit.
- De oude collectie `bestuursfuncties` en haar regels opruimen: later, als alles in productie goed draait.

## Klaar als
- [x] Er één menu-item Rollen is en de twee oude schermen weg zijn.
- [x] Een rol met vinkje in alle vier de keuzelijsten bestuursfunctie staat en een rol zonder vinkje in geen.
- [x] Alle rollen te kiezen zijn bij een commissie.
- [x] Verwijderen en uitvinken geblokkeerd zijn zoals hierboven, ook als een ander de rol intussen koos.
- [x] Na het omzetten elk domein, elke commissie, elk project en elke samenwerking dezelfde bestuursfunctie toont als ervoor.
- [x] Een dubbele naam is samengevoegd, zonder verlies van adressen of volgorde bij de commissies.
- [x] Het script twee keer draaien hetzelfde resultaat geeft (getest in de emulator).
- [x] Alle regeltests groen zijn.
