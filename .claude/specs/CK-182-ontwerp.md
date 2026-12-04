# Ontwerp: CK-182 Commissierollen en e-mailadressen

Hoort bij `.claude/specs/CK-182-commissierollen.md` (leidend). Hier staat alleen wat nieuw is of afwijkt. Al het andere volgt de bestaande schermen en `.claude/huisstijl.md`. Geen nieuwe kleuren, tokens of pictogrammen.

`{…}` is een in te vullen waarde. Alles wat uit de database komt gaat door `esc()`.

## 1. Beheer → Commissierollen

**Voorbeeld in de code:** het gedrag van `renderBestuursfunctiesBeheer`, maar de opbouw van de lijst zoals `renderOnderdeelBeheer`: `#commissierol-lijst` met daarin een losse `<div role="table" aria-label="Commissierollen">`. Dan blijft er bij een lege lijst geen lege tabel staan.

**Menu:** `{ id: 'commissierollen', naam: 'Commissierollen', ico: 'account' }`, direct na Commissies. `account` is een persoon in een cirkel en bestaat al. `persoon` is al van Bestuursfuncties en `groep` van Commissies. Ook een regel in `NAV_DOEL`.

**Id's:** `commissierol-ok`, `-fout`, `-volgorde`, `-hint`, `-lijst`, `-toevoegen-knop`, `-herlaad`, `-naam`, `-form-fout`. Bij bewerken `cr-{id}`, `cr-fout-{id}` en `crm-fout-{id}`.

**Volgorde in `.sectie-lijf`:** lege `.beheer-balk` (nodig voor het verbergen van de plusregel), meldingen, status (`sr-only`), hint, lijst, `toevoegRegelHTML(…, 'Commissierol toevoegen')`.

### Rij

| Kolom (kop) | Klasse van de cel | Inhoud |
|---|---|---|
| # | `cel-nr` | plaats |
| Commissierol | `cel-naam` | naam |
| Gebruikt door | `cel-functie cel-gebruik` | `1 commissie`, `2 commissies`, of `<span class="geen">Geen commissies</span>` |
| Acties (`sr-only`) | `kaart-acties cel-acties` | ↑ ↓ potlood prullenbak, gelijk aan Bestuursfuncties |

- Rij: `structuur-rij beheer-rij commissierol-rij`. Kop: `beheer-rij beheer-kop commissierol-rij`.
- Vóór de waarde van Gebruikt door: `<span class="cel-label" aria-hidden="true">Gebruikt door: </span>`. Dat is alleen zichtbaar als de rij gestapeld is.
- **Tellen mislukt:** in elke rij het streepje (`leeg-streep`, met `sr-only` "niet geteld"). In `#commissierol-hint` (`vermogens-hint`, `role="status"`): "De commissies konden niet worden geteld. Een commissierol verwijderen kan pas als dat wel lukt. Herlaad de pagina om het opnieuw te proberen." De prullenbak blijft aan; een klik telt vers.
- **Lege lijst:** `.leeg-blok` met `<h3>Nog geen commissierollen</h3>` en als `<p>` de uitleg uit de spec. De plusregel blijft staan.

### Venster
Titel "Commissierol toevoegen" of "Commissierol bewerken: {naam}". Eén veld: label "Naam", placeholder "Bijv. Voorzitter", met `NAAM_VELD_ATTR`. Het venster wordt vanzelf smal (480px). Enter slaat op.

### Teksten

| Wanneer | Tekst |
|---|---|
| Laden mislukt | "De commissierollen konden niet worden geladen." (via `laadfoutHTML`) |
| Toegevoegd, opgeslagen, verwijderd | "Commissierol {naam} toegevoegd." / "… opgeslagen." / "… verwijderd." |
| Dubbele naam, bij het veld | "Er is al een commissierol met deze naam." |
| Verplaatst (alleen schermlezer) | "Commissierol {naam} staat nu op plaats {p} van {n}." |
| Nog in gebruik | "Commissierol {naam} hoort nog bij 1 commissie. Haal de rol daar eerst weg, in Beheer → Commissies." Of "… nog bij {n} commissies. …" |
| Tellen bij verwijderen mislukt | "Commissierol {naam} kan nu niet worden verwijderd: de commissies konden niet worden geteld. Herlaad de pagina en probeer het opnieuw." |
| Bevestiging | `bevestigVerwijderen('Commissierol', naam)` |
| Intussen verwijderd | de bestaande tekst van `not-found` |

Gebruik voor de dubbele naam een **eigen foutcode** `dubbele-commissierol`. De code `dubbele-naam` geeft de tekst over bestuursfuncties.

Focus na elke actie: gelijk aan Bestuursfuncties (`focusInLijst`, `stilFocus`).

## 2. Lijst Commissies

Alleen bij `commissies` krijgt de rij de klasse `commissie-rij` in plaats van `samenwerking-rij`. Samenwerkingen en Projecten houden hun klasse, kop en cellen.

| Kolom (kop) | Klasse van de cel | Inhoud |
|---|---|---|
| # | `cel-nr` | zoals nu |
| Commissie | `cel-project` | `cel-naam` |
| E-mailadres | `cel-mail` | het primaire adres, of een streepje |
| Rollen | `cel-rollen` | `1 rol`, `3 rollen`, of `<span class="geen">Geen rollen</span>` |
| Eerste aanspreekpunt | `cel-eigenaar` | zoals nu, met `cel-label` |
| Acties | `cel-acties` | zoals nu |

- **Adres** (aangepast op 4 december 2026, akkoord van Paul): een eigen kolom in gewone tekst, geen link. Gestapeld staat het label "E-mailadres: " ervoor. Zonder adres een streepje met `sr-only` "geen e-mailadres".
- **Aantal rollen:** alle koppelingen van de commissie, ook als de commissierol niet meer bestaat. Zo klopt het met het blok in het venster.
- **Koppelingen niet geladen:** `<span class="cel-label" aria-hidden="true">Rollen: </span>` en het streepje met `sr-only` "niet geladen". Dit label staat er alleen bij het streepje, want "3 rollen" is zonder label duidelijk.
- De zin "De rollen konden niet worden geladen. Herlaad de pagina." staat in een nieuwe `<p class="vermogens-hint" id="onderdeel-rollen-hint" role="status">`, direct na `#onderdeel-functies-hint`. Dit element staat er alleen bij commissies.
- Mislukt alleen de lijst met commissierollen, dan blijven de aantallen staan, zonder zin. Het venster meldt het wel.

### Gedrag per breedte
De grens ligt op **920px breedte van de lijst zelf** (container query), niet van het scherm. Met de kolom E-mailadres breken gewone adressen daaronder te vaak af. De CSS in hoofdstuk 4 is hierop aangepast in `src/style.css`; die is leidend. Onder die grens stapelt elke rij en is de kop alleen voor de schermlezer.

| Scherm | Lijst | Beeld |
|---|---|---|
| 320 | ca. 250px | Gestapeld: nummer links; naam, adres, rollen en aanspreekpunt onder elkaar. Daaronder de knoppen: ↑ ↓ potlood links, prullenbak rechts, elk 44px (samen 194px, past). |
| 375 | ca. 300px | Zelfde |
| 700 | ca. 630px | Zelfde |
| Breder dan 700 | tot en met 920px | Zelfde, met knoppen van 32px |
| Breder | vanaf 921px | Tabel met zes kolommen. Een lang adres breekt af binnen zijn kolom; de knoppen blijven rechts. |

Een lang adres of een lange naam breekt desnoods midden in het woord af. Niets mag buiten beeld vallen (CK-178). Commissierollen stapelt hetzelfde, met de grens op 700px.

## 3. Venster van een commissie

### Velden
Volgorde: Naam, Eerste aanspreekpunt, Primair e-mailadres, blok Rollen, `.meldingen`. Het adres is een gewone `.form-groep`: breed in de linkerkolom op de tweede rij, smal (tot 560px) onder elkaar. Id's: `onderdeel-email` bij toevoegen, `om-email-{id}` bij bewerken.

```html
<div class="form-groep">
  <label class="form-label" for="{id}">Primair e-mailadres (optioneel)</label>
  <input class="form-input" id="{id}" type="text" inputmode="email" autocomplete="off" autocapitalize="none"
    autocorrect="off" spellcheck="false" placeholder="Bijv. kascommissie@voorbeeld.nl"
    aria-describedby="{id}-fout {id}-hint">
  <span class="form-fout" id="{id}-fout"></span>
  <p class="vermogens-hint" id="{id}-hint">Gebruik een adres van de club, geen privéadres of adres met een persoonsnaam.</p>
</div>
```

**Alle e-mailvelden hebben `type="text"`, niet `type="email"`:**
- `enterSlaatOp` werkt alleen bij `type="text"`; zo blijft Enter = Opslaan gelden zonder die functie te wijzigen.
- Een browser kan bij `type="email"` de waarde zelf aanpassen. De app moet zien wat iemand echt typte.
- `inputmode="email"` geeft op de telefoon toch het toetsenbord met @.
- `autocomplete="off"`, zodat de browser geen privéadres voorstelt.
- Geen `maxlength`: een geplakt adres mag niet stil worden afgekapt. Te lang geeft dezelfde fout als een ongeldig adres.

### Blok Rollen
Hergebruik van Uitvoeringen: `uv-blok`, `uv-aantal`, `uv-tabel`, `uv-kop`, `uv-regels`, `uv-regel`, `uv-nr`, `uv-veld`, `uv-label`, `uv-leeg`, `uv-toevoeg-regel`, `uv-weg`, `uv-weg-hint`. Nieuw: `rol-blok` op de `fieldset`, en `rol-keuze`, `rol-mail` en `rol-acties` in de regel. Eigen data-attributen `data-rol-blok` en `data-rol-actie`, dus niet die van Uitvoeringen. Er is geen volgordekeuze bovenaan.

`p` is `rol-nieuw` of `rol-{commissieId}`. `r` is `{p}-{sleutel}`; de sleutel hoort bij de regel en verandert niet bij verplaatsen.

```html
<fieldset class="uv-blok rol-blok" id="{p}" data-rol-blok>
  <legend class="form-label">Rollen <span class="uv-aantal">({n})</span></legend>
  <div class="uv-tabel">
    <div class="uv-kop" aria-hidden="true"><span>#</span><span>Rol</span><span>Verdiepend e-mailadres (optioneel)</span></div>
    <ol class="uv-regels" id="{p}-regels">
      <li class="uv-regel" data-sleutel="{sleutel}" data-koppeling="{id of leeg}">
        <span class="uv-nr" aria-hidden="true">2</span>
        <div class="uv-veld rol-keuze">
          <label class="uv-label" for="{r}-rol">Rol<span class="sr-only"> 2</span></label>
          <select class="form-input" id="{r}-rol" aria-describedby="{r}-rol-fout"><option value="">Kies een rol</option>…</select>
          <span class="form-fout" id="{r}-rol-fout"></span>
        </div>
        <div class="uv-veld rol-mail">
          <label class="uv-label" for="{r}-mail">Verdiepend e-mailadres (optioneel)<span class="sr-only"> rol 2</span></label>
          <input class="form-input" id="{r}-mail" … zelfde attributen als het primaire veld, zonder placeholder … aria-describedby="{r}-mail-fout {p}-clubadres">
          <span class="form-fout" id="{r}-mail-fout"></span>
        </div>
        <div class="rol-acties">
          <button class="btn-kaart-actie btn-volgorde" type="button" data-rol-actie="omhoog" aria-label="Omhoog: rol 2 (Secretaris)">pijl-omhoog</button>
          <button class="btn-kaart-actie btn-volgorde" type="button" data-rol-actie="omlaag" aria-label="Omlaag: rol 2 (Secretaris)">pijl-omlaag</button>
          <button class="btn-kaart-actie btn-icoon gevaar uv-weg" type="button" data-rol-actie="weg" aria-label="Verwijderen: rol 2 (Secretaris)">prullenbak<span class="tip" aria-hidden="true">Verwijderen</span></button>
        </div>
      </li>
    </ol>
    <p class="lijst-leeg uv-leeg" id="{p}-leeg">Geen rollen.</p>
    <div class="uv-toevoeg-regel"><button class="btn-kaart-actie btn-icoon btn-plus" type="button" data-rol-actie="toevoegen" aria-label="Rol toevoegen">plus<span class="tip" aria-hidden="true">Toevoegen</span></button></div>
  </div>
  <p class="vermogens-hint" id="{p}-clubadres">Gebruik een adres van de club, geen privéadres of adres met een persoonsnaam.</p>
  <p class="vermogens-hint uv-weg-hint" id="{p}-weg" hidden></p>
  <div class="sr-only" id="{p}-status" role="status"></div>
</fieldset>
```

- Zonder regels: `uv-kop` verborgen en "Geen rollen." zichtbaar. Met regels andersom.
- Zonder gekozen rol vervalt het deel tussen haakjes in de knopnamen ("Omhoog: rol 2").
- Bovenste ↑ en onderste ↓ krijgen het attribuut `disabled`, zoals in de beheertabellen. Bij één regel staan beide uit.
- **Breed** (blok vanaf 680px): één regel met nummer, rol, adres en knoppen van 32px. Labels alleen voor de schermlezer, want de kop staat erboven.
- **Smal** (blok tot 680px, dus altijd op een scherm tot 700px): kop weg, labels zichtbaar. Onder elkaar: nummer met rol, dan het adres, dan ↑ en ↓ links en de prullenbak rechts. Knoppen 44px op een scherm tot 700px.

### Bijzondere toestanden

| Toestand | Wat er staat |
|---|---|
| Lijst met commissierollen leeg, geen koppelingen | Legenda "Rollen (0)", geen `uv-tabel`. Een `<p class="vermogens-hint">`: "Er zijn nog geen commissierollen. Maak ze eerst aan in Beheer → Commissierollen." Daarna de hint over clubadressen. |
| Lijst leeg, maar wel koppelingen | De regels met hun fout, dezelfde zin eronder, geen plusregel. Wijzigen en weghalen blijft kunnen. |
| Koppelingen of lijst niet geladen | Legenda "Rollen" zonder aantal, zonder `data-rol-blok`. Een `<p class="vermogens-hint">`: "De rollen konden niet worden geladen. Herlaad de pagina om ze te wijzigen." Daarna de hint over clubadressen. |
| Commissierol van een koppeling bestaat niet meer | "Kies een rol" met direct de fout uit de spec (`zetVeldFout` zonder focus). Na weer Opslaan zonder keuze blijft dit de fout, niet "Kies een rol, of haal deze regel weg." |

De hint staat bij het primaire veld (`{id}-hint`) en in elke toestand in het blok (`{p}-clubadres`, gekoppeld aan elk verdiepend adres).

Opent het venster met een of meer verdwenen commissierollen, dan zet `{p}-status` na één seconde, zonder de focus te verplaatsen: "Let op: een of meer rollen staan niet meer in de lijst. Kijk bij de regels met een melding." De wachttijd voorkomt dat de aankondiging van het venster de melding verdringt. Staat er dan al een andere status, dan vervalt deze.

### Acties, focus en statusmelding
Tijdens het opslaan doen de knoppen in het blok niets (zelfde controle op `venster.opslaanKnop` als bij Uitvoeringen). Na elke actie: nummers, labels, knopnamen, `disabled`, "(n)" en de zin over weghalen bijwerken. Pas daarna de focus zetten. Een andere rol kiezen werkt de drie knopnamen bij.

| Actie | Focus | Status voor de schermlezer (`zetStatus`) |
|---|---|---|
| Toevoegen | keuzelijst van de nieuwe regel, via `queueMicrotask` | "Rol {nr} toegevoegd." |
| Weghalen, nieuwe regel | keuzelijst van de volgende regel, anders de plusknop, anders het veld Primair e-mailadres | "Rol {nr} weggehaald. Nog {1 rol / n rollen}." of "Rol {nr} weggehaald. Geen rollen meer." |
| Weghalen, opgeslagen regel | zelfde | "Rol {nr} ({naam}) weggehaald. Die wordt verwijderd bij Opslaan. Nog …" |
| ↑ of ↓ | dezelfde pijl in dezelfde regel. Staat die nu uit, dan **de andere pijl van dezelfde regel** | "{naam} staat nu op plaats {p} van {n}." Zonder keuze: "De regel zonder rol staat nu op plaats {p} van {n}." |

- **Verplaats de buurregel, niet de regel zelf** (↑: `li.after(vorige)`, ↓: `li.before(volgende)`). Dan verliest de knop de focus niet door het verplaatsen. Zet daarna alsnog de focus volgens de tabel, want een knop die uitgaat verliest hem. Niet opnieuw tekenen: dan verdwijnen de invoer en de focus.
- Zonder haakjes als de opgeslagen rol geen bekende naam meer heeft.
- De fout "Deze rol staat al op regel {nr}." klopt na verplaatsen of weghalen niet meer. Wis die fouten dan in het hele blok (`wisVeldFout`). Andere fouten blijven staan tot Opslaan.
- **Zin over weghalen:** "Bij Opslaan wordt 1 rol verwijderd." of "Bij Opslaan worden {n} rollen verwijderd." Alleen opgeslagen koppelingen tellen.

### Fouten bij Opslaan
De teksten uit de tabel Fouten in de spec gelden letterlijk. Eén `valideerVelden` in de volgorde Naam, Primair e-mailadres, en dan per regel rol en adres. De focus gaat naar de eerste fout.

Bij gelijktijdig wijzigen komt er een melding in het venster én een fout bij de regel, zoals bij Uitvoeringen. De focus gaat naar de eerste regel met een fout.

| Situatie | Bij de keuzelijst van de regel | Melding in het venster |
|---|---|---|
| Commissierol intussen verwijderd | "Deze rol staat niet meer in de lijst. Kies een andere rol, of haal deze regel weg." | "Er is niets opgeslagen. Een commissierol is intussen door iemand anders verwijderd. Kijk bij de regel met de melding. Wat je hebt ingevuld, staat er nog." |
| Koppeling intussen verwijderd | "Deze rol is intussen door iemand anders bij deze commissie weggehaald. Klik op Opslaan om hem opnieuw toe te voegen, of haal deze regel weg." | "Er is niets opgeslagen. Een rol is intussen door iemand anders weggehaald. Kijk bij de regel met de melding. Wat je hebt ingevuld, staat er nog." |
| Ander voegde dezelfde rol toe | "Deze commissie heeft deze rol intussen al. Kies een andere rol, of haal deze regel weg." | "Er is niets opgeslagen. Iemand anders heeft intussen dezelfde rol toegevoegd. Kijk bij de regel met de melding. Wat je hebt ingevuld, staat er nog." |

Is de commissierol intussen verwijderd, haal die optie dan uit de keuzelijsten van alle regels en zet de betrokken regels op "Kies een rol". Deze drie foutcodes horen **niet** in `WEG_CODES`, want dan sluit het venster. `commissie-weg` staat daar al wel in.

### Bevestigen en melden

| Wanneer | Tekst |
|---|---|
| Eén opgeslagen rol weg | "Rol {rol} van commissie {naam} verwijderen? Dit kan niet ongedaan worden gemaakt." |
| Meer rollen weg | "{n} rollen van commissie {naam} verwijderen ({rol}, {rol})? Dit kan niet ongedaan worden gemaakt." Alle namen noemen. |
| Rol zonder bekende naam | op de plek van de naam: "zonder naam" |
| Commissie toegevoegd | "Commissie {naam} toegevoegd." of "… toegevoegd (1 rol)." / "(… rollen)." |
| Commissie opgeslagen | "Commissie {naam} opgeslagen." Met wijzigingen tussen haakjes: "1 rol toegevoegd, 1 gewijzigd, 1 verwijderd". Alleen het eerste deel noemt "rol" of "rollen". |
| Alleen de volgorde veranderd | "Commissie {naam} opgeslagen (volgorde van de rollen gewijzigd)." Een koppeling waarvan alleen de plek verandert, telt niet als "gewijzigd". |
| Commissie met rollen verwijderen | "Commissie {naam} met {1 rol / n rollen} verwijderen? Dit kan niet ongedaan worden gemaakt." |
| Verwijderd | "Commissie {naam} en {1 rol / n rollen} verwijderd." Zonder rollen: "Commissie {naam} verwijderd." |
| Rollen tellen mislukt | "Commissie {naam} kan nu niet worden verwijderd: de rollen konden niet worden geteld. Herlaad de pagina en probeer het opnieuw." |

Na annuleren van de vraag bij Opslaan blijft het venster open met de focus op Opslaan.

## 4. Nieuwe CSS
Zet dit **onderaan** `src/style.css`, na het venster: de volgorde telt. De id-selectors zijn nodig, want `.structuur-rij.beheer-rij` zet zelf een `gap` van 30px.

```css
/* CK-182: Commissies en Commissierollen */
#commissierol-lijst { container-type: inline-size; }
#commissierol-lijst > [role="table"] { display: grid; column-gap: 30px; row-gap: 0; grid-template-columns: 28px auto auto minmax(0, 1fr) 152px; }
#commissierol-lijst > [role="table"] > * { grid-column: 1 / -1; }
#onderdeel-lijst > [role="table"]:has(> .commissie-rij) { grid-template-columns: 28px auto auto auto minmax(0, 1fr) 152px; }
.commissie-rij .cel-project { min-width: 0; }
.cel-mail { display: block; color: var(--muted); overflow-wrap: anywhere; }
.cel-rollen { white-space: nowrap; }
.cel-rollen .geen, .cel-gebruik .geen { color: var(--muted); font-style: italic; }

@container (min-width: 701px) {
  #onderdeel-lijst .beheer-rij.commissie-rij, #commissierol-lijst .beheer-rij.commissierol-rij { grid-template-columns: subgrid; column-gap: 30px; }
  #onderdeel-lijst .commissie-rij > :last-child, #commissierol-lijst .commissierol-rij > :last-child { grid-column: -2 / -1; }
}
@container (max-width: 700px) {
  /* Eén kolom voor de tabel zelf: de vaste kolommen en afstanden maken een gestapelde rij anders breder dan het scherm (CK-178) */
  #onderdeel-lijst > [role="table"]:has(> .commissie-rij), #commissierol-lijst > [role="table"] { grid-template-columns: minmax(0, 1fr); }
  .beheer-rij.beheer-kop:is(.commissie-rij, .commissierol-rij) { position: absolute; width: 1px; height: 1px; min-height: 0; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; } /* alleen voor de schermlezer */
  #onderdeel-lijst .beheer-rij.commissie-rij, #commissierol-lijst .beheer-rij.commissierol-rij { grid-template-columns: 24px minmax(0, 1fr); column-gap: 10px; row-gap: 6px; }
  :is(.commissie-rij, .commissierol-rij) > :not(.cel-nr, .cel-acties) { grid-column: 2; }
  :is(.commissie-rij, .commissierol-rij) .cel-label { display: inline; }
  :is(.commissie-rij, .commissierol-rij) .cel-acties { grid-column: 1 / -1; justify-content: flex-start; flex-wrap: wrap; }
}

/* CK-182: blok Rollen, bovenop de uv-klassen */
.venster-lijf .rol-blok :is(.uv-kop, .uv-regel) { grid-template-columns: 24px minmax(0, 1fr) minmax(0, 1.3fr) 114px; column-gap: 30px; } /* 114 = 3 × 32 + 2 × 6 + 6 */
.rol-acties { display: flex; gap: 6px; justify-content: flex-end; }
.rol-acties .uv-weg { margin-left: 6px; }
.rol-blok .eigen-lijst { max-width: 100%; }                                   /* een lange rolnaam blijft binnen beeld */
.rol-blok .eigen-optie { white-space: normal; overflow-wrap: anywhere; }
@container uv-blok (max-width: 679px) {
  .venster-lijf .rol-blok .uv-kop { display: none; }
  .rol-blok .uv-regel:first-child { border-top: 1px solid var(--border); }
  .venster-lijf .rol-blok .uv-regel { grid-template-columns: 24px minmax(0, 1fr); grid-template-areas: "nr rol" ". mail" ". acties"; column-gap: 8px; row-gap: 6px; }
  .rol-blok .uv-nr { grid-area: nr; }
  .rol-blok .rol-keuze { grid-area: rol; }
  .rol-blok .rol-mail { grid-area: mail; }
  .rol-blok .rol-acties { grid-area: acties; justify-content: flex-start; }
  .rol-blok .rol-acties .uv-weg { margin-left: auto; }
  .rol-blok .uv-label { position: static; width: auto; height: auto; margin: 0; overflow: visible; clip: auto; white-space: normal; }
}
@media (max-width: 700px) {
  .rol-acties .btn-volgorde { width: 44px; height: 44px; }                    /* de prullenbak is al 44px via .uv-regel .btn-icoon */
}
```

`.samenwerking-rij`, `.functie-rij` en de bestaande `uv-`regels blijven ongewijzigd.

## 5. Controleren in de browser
- 320, 375, 700, 701, 1024 en 1280px, met een adres van 60 tekens zonder streepje en een rolnaam van 100 tekens. Nergens zijwaarts schuiven, ook niet met de keuzelijst open.
- Met het toetsenbord een regel van onder naar boven verplaatsen: bij plaats 1 staat de focus op ↓ van dezelfde regel. Andersom op ↑.
- Enter in elk e-mailveld slaat op. Esc sluit eerst de keuzelijst, dan het venster.
- VoiceOver leest na verplaatsen "Rol 1" bij het veld en de nieuwe plek.
- Samenwerkingen, Bestuursfuncties en het blok Uitvoeringen zien er hetzelfde uit als vóór CK-182.
