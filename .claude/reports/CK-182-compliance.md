# Compliancerapport: CK-182 Rollen en e-mailadressen bij commissies

Datum: 4 december 2026 · gelezen: spec (besluiten, Privacy), CK-049, `src/commissierollen.js`, de blokken commissies, commissierollen en rolkoppelingen in `firestore.rules`. De hint in het venster is beoordeeld op de tekst in de spec, niet in `main.js`.

## Verwerkte persoonsgegevens
- Primair e-mailadres per commissie (`commissies.email`) en verdiepend adres per rol (`rolkoppelingen.email`). Bedoeld als clubadres, geen persoon (besluit 2 en 3).
- Namen van commissies en rollen (taken, geen personen).
- Geen leden, geen jeugd, geen vrije tekst. Dus geen bijzondere categorieën en geen gegevens van kinderen.

## Bevindingen

### 1. Een clubadres kan toch naar een persoon herleidbaar zijn
**Ernst:** 🟡 Aandacht · **Regelgeving:** AVG art. 4(1) (persoonsgegeven = informatie over een geïdentificeerde of identificeerbare persoon), art. 5(1)(c)
**Probleem:** Regels en app controleren alleen de vorm. `jan.jansen@...` en `voorzitter.kas@...` slagen allebei. Een adres met één vaste houder, of een privéadres, is een persoonsgegeven. De app kan dat niet zien. Zonder personenvelden is het risico klein, maar het verdwijnt niet.
**Aanbeveling:** Maak de hint concreter: "Gebruik een adres van de club (zoals penningmeester@...), geen privéadres en geen adres met een persoonsnaam." Zet hem ook bij het veld Primair e-mailadres. Neem het onderwerp op in het register en in de beheerderprocedure (CK-049).

### 2. Leestoegang voor elk lid
**Ernst:** 🟡 Aandacht · **Regelgeving:** AVG art. 5(1)(b)(c), art. 25
**Probleem:** `allow read: if isLid(clubId)` op alle drie de collecties is bewust (besluit 3) en past bij de andere collecties. Het schermverbergen in Beheer is geen toegangsbeperking: elk app-account kan de adressen rechtstreeks uit Firestore halen. Het kringetje is klein (app-accounts in `leden/{uid}`), en clubadressen zijn doorgaans bedoeld om bekend te zijn. Het wordt een punt zodra er veel meer accounts komen of er persoonsgegevens bij komen.
**Aanbeveling:** Aanvaarden. Vermeld in het register dat alle app-accounts van de club de adressen kunnen lezen. Zet bij `rolkoppelingen` een commentaar in de regels: koppel nooit een persoon of privéadres aan deze collectie zonder nieuwe afweging (en dan eerst een leesbeperking).

### 3. Bewaren, verwijderen en achtergebleven koppelingen
**Ernst:** 🟡 Aandacht · **Regelgeving:** AVG art. 5(1)(e) (opslagbeperking), art. 17
**Probleem:**
- Goed: `verwijderCommissie` haalt koppelingen en commissie in één batch weg. Een adres dat je leegmaakt of weghaalt wordt echt overschreven of verwijderd, zonder historie.
- Een wees kan blijven staan als een ander net een rol toevoegt tijdens het verwijderen (de koppelingen worden vóór de batch gelezen), of door een oude app in een tabblad. De spec noemt dit zelf. De regels laten een wees wel verwijderen, maar de app toont hem niet (`telCommissiesPerRol` slaat wezen over). Opruimen kan alleen met de hand in de Firebase-console, en niemand weet dan dat er een wees is.
- Een bewaartermijn staat nergens. Praktisch geldt: zolang de commissie bestaat. Een back-up (CK-049) kan verwijderde adressen langer bewaren.
**Aanbeveling:** Maak een klein controle- en opruimscript met `--droog` (zoals `omschrijvingen:opruimen`) dat koppelingen zonder commissie toont en verwijdert. Draai het na de uitrol en daarna af en toe. Leg bij CK-049 vast: bewaren zolang de commissie bestaat, en een back-up valt onder de back-uptermijn.

### 4. Verwerkingsregister
**Ernst:** 🟢 Aanbeveling (volgt bij CK-049) · **Regelgeving:** AVG art. 30. Of art. 30 voor HCA verplicht geldt, bepaalt HCA; CK-049 plant het register al.
**Voorstel voor de regel:**
- Verwerking: contactadressen van commissies en rollen. Doel: bereikbaarheid van commissies voor de club.
- Gegevens: zakelijke e-mailadressen, mogelijk persoonsgegevens (zie 1). Geen personen, geen leden.
- Betrokkenen: mogelijke houders van een functioneel adres (vrijwilligers). Grondslag: in te vullen door HCA (bijv. gerechtvaardigd belang, art. 6(1)(f)).
- Ontvangers: app-accounts van de club (lezen: allen, schrijven: beheerders); Google Firebase als verwerker (Firestore eur3).
- Bewaartermijn: zolang de commissie bestaat. Beveiliging: schrijven alleen door beheerders, regeltests, geen adressen in console of testdata (`voorbeeld.nl`).

## Livegang
Niets hiervan blokkeert livegang. Alleen punt 1 (hint) is een kleine aanpassing in CK-182 zelf; de rest volgt bij CK-049. Voorwaarde blijft: geen personen of privéadressen aan deze data koppelen zonder nieuwe controle.

## Samenvatting
- 🔴 Kritieke bevindingen: 0
- 🟡 Aandachtspunten: 3 (herleidbaarheid, leestoegang, wezen en bewaren)
- 🟢 Aanbevelingen: 1 (register)

## Eindoordeel
🟡 Acceptabel met aandacht
