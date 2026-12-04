# Eindoordeel: CK-182 Rollen en e-mailadressen bij commissies

4 december 2026, branch `test`, nog niet gecommit.

## Oordeel
**GO voor testen op tst. Nog geen go voor productie:** eerst moet de testlijst hieronder goed gaan, vooral stap 1 (11 rollen tegelijk).

| Controle | Oordeel | Blokkerend |
|---|---|---|
| Werking, huisstijl en toegankelijkheid | voldoet, deels alleen op tst te zien | 0 |
| Beveiliging | veilig voor tst | 0 |
| Compliance | acceptabel met aandacht | 0 |
| Document | aanwezig, klopt met de code (zie onder) | 0 |

De hoofdsessie meldt: build geslaagd en 229 van 229 regeltests groen. Dat heb ik niet zelf gedraaid. Ik heb de code en de tests gelezen en geen browser gebruikt.

## Herstelpunten in de code

| Punt | Staat erin | Waar |
|---|---|---|
| B1: alleen velden schrijven die je zelf wijzigde | ja, met test | `bewaarCommissie` vergelijkt met `was` (de commissie bij het openen) |
| B2: commissies vers van de server tellen | ja | `telRolGebruik` leest beide lijsten met `getDocsFromServer` |
| B3: melding voor de schermlezer bij een verdwenen rol | ja, alleen in de browser te horen | `openBewerk` in `main.js`, na 1 seconde |
| Beveiliging 1: na het verwijderen van een commissie nog één keer opruimen | ja, met test | `ruimRollenNa`, gestart door `verwijderCommissie` |
| Beveiliging 2: opnieuw tellen na de bevestiging | ja, met test | `verwijderCommissierol`; het scherm toont dan de melding "hoort nog bij" |
| Compliance 1: duidelijkere hint, ook bij het primaire adres | ja | `CLUBADRES_HINT`, bij het primaire veld en in het blok Rollen |

## Wat open staat
**Vóór productie**
1. De testlijst op tst. Stap 1 sluit beveiliging 3: de emulator bewijst niet hoe de echte server documentlezingen telt.
2. Jouw akkoord op commit, push en de regels. Daarna `npm run regels:productie`, controleren dat Commissies in de oude app nog werkt, en pas dan de merge naar `main`.
3. Beheerders na de uitrol de app laten herladen. Een oud tabblad kan een commissie verwijderen zonder haar rollen.

**Bewust niet gedaan**
- B4: na een conflictmelding vraagt Opslaan opnieuw om bevestiging voor weggehaalde rollen.
- Geen opruimscript voor rollen zonder commissie. De kans is klein, maar zo'n rol kan een adres bevatten en de app toont hem niet. Opruimen kan in de Firebase-console.

**Later, bij CK-049**
- Een regel in het verwerkingsregister en de bewaartermijn. Vermeld daar ook dat elk lid met een account de adressen technisch kan lezen (jouw besluit 3).

## Document en code
Geen afwijking die iets verandert aan de werking. Twee kleine nuances:
- Het document zegt dat alleen zelf gewijzigde commissievelden worden geschreven. De code haalt bij Opslaan ook een oude `omschrijving` weg (CK-179). Dat is bedoeld.
- De spec zegt dat de app bij Opslaan "één keer" om bevestiging vraagt. Na een conflict is dat per klik opnieuw (B4). Het document noemt dit wel bij de beperkingen.

## Testlijst voor Paul op tst

**Eerst, in deze volgorde:**
1. Kijk of er op tst al een commissie staat. Zo niet, maak er dan nu één in de oude app. Je hebt een commissie van vóór CK-182 nodig.
2. Draai `npm run regels:test`. Zonder de nieuwe regels mislukken het laden van de rollen en het opslaan.
3. Zet daarna pas de app op tst (push naar `test`), herlaad de pagina en log in als beheerder.
4. Maak in Beheer → Commissierollen minstens 11 rollen, zoals Voorzitter, Secretaris en Inkoop. Elke rol komt onderaan de lijst.
5. Zorg dat één commissie bij een activiteit hoort (voor stap 7).

Gebruik verzonnen adressen, zoals `kas@voorbeeld.nl`.

| # | Wat je doet | Wat je moet zien |
|---|---|---|
| 1 | Maak een nieuwe commissie "Testcommissie" met een primair adres en **11 verschillende rollen**. Klik één keer op Opslaan. | "Commissie Testcommissie toegevoegd (11 rollen)." Na herladen staan alle 11 er nog. **Krijg je een foutmelding, stop dan en meld het: niet naar productie.** |
| 2 | Verplaats een **oude commissie** zonder adres met ↑ of ↓. Open haar daarna, voeg één rol toe en sla op. | Beide lukken zonder fout. De nieuwe plek en de rol staan er na herladen nog. |
| 3 | Open Testcommissie. Zet de onderste rol met ↑ een paar plaatsen hoger. Sla op en herlaad. | "(volgorde van de rollen gewijzigd)". De nieuwe volgorde blijft. De lijst bij Commissierollen is niet veranderd. |
| 4 | Verwijder in Commissierollen een rol die Testcommissie heeft. | Het lukt niet. De melding zegt bij hoeveel commissies de rol nog hoort. De rol blijft staan. |
| 5 | Open Testcommissie, haal één rol weg en klik op Opslaan. Bevestig de vraag. | De vraag noemt de naam van de rol. Daarna staat er één rol minder. |
| 6 | Verwijder de rol uit stap 5 in Commissierollen, als geen andere commissie hem heeft. | Na de gewone vraag is de rol weg. |
| 7 | Verwijder een commissie **met een activiteit**. | Het lukt niet. De melding noemt de activiteiten. |
| 8 | Open de app op je **telefoon**, of maak het venster zo smal. Bekijk Commissies, Commissierollen en het venster van Testcommissie. Open ook een keuzelijst. | Alles staat onder elkaar. Niets valt buiten beeld en je hoeft niet opzij te schuiven. De knoppen zijn goed te raken. |
| 9 | Vul bij een rol het adres `kas@` in en sla op. Kies daarna twee keer dezelfde rol en sla op. | Je ziet steeds een fout bij het juiste veld. Er wordt niets opgeslagen. |
| 10 | Wijzig iets in het venster en sluit met Annuleren. Doe het nog eens met ✕ en met Esc. | Er is niets veranderd. |
| 11 | Geef een rol in Commissierollen een andere naam. Open daarna Testcommissie. | De nieuwe naam staat er meteen. Je hoefde de commissie niet op te slaan. |
| 12 | Open het venster van Testcommissie in twee tabbladen. Wijzig in tabblad 1 de naam en sla op. Wijzig in tabblad 2 alleen een rol en sla op. | De nieuwe naam uit tabblad 1 blijft staan. De rol uit tabblad 2 is ook opgeslagen. |
| 13 | Open **Projecten**. Voeg een project toe, bewerk het en verplaats het. | Alles werkt als voorheen. Er is geen e-mailveld en geen blok Rollen. |
| 14 | Doe hetzelfde bij **Samenwerkingen**. | Alles werkt als voorheen. Er is geen e-mailveld en geen blok Rollen. |
| 15 | Verwijder als laatste **Testcommissie**. | De vraag noemt het aantal rollen. Daarna is de commissie weg. De rollen staan nog in Commissierollen, en "Gebruikt door" telt Testcommissie niet meer mee. |

Gaan alle stappen goed, dan kan CK-182 naar productie. Gaat er iets mis, meld dan het nummer van de stap en wat je zag.

---
*Jij geeft de definitieve go.*
