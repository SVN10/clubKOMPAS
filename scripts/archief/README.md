# Archief: oude Firestore-regels

Hier staan regelbestanden die niet meer gelden. Ze blijven bewaard om terug te kunnen kijken of om in een noodgeval terug te draaien.

**Publiceer deze bestanden nooit zomaar.** Ze zijn losser dan de huidige `firestore.rules`.

- `firestore.rules.migratie`: tijdelijke overgangsregels voor de P0c-migratie. Die geven één account toegang tot de hele database.
- `firestore.rules.voor-P0c`: de regels van vóór P0c (19 november 2026).
- `firestore.rules.voor-P0d`: de regels van vóór P0d (24 november 2026). Dit is de terugvaloptie van P0d, zie `.claude/docs/P0d.md`.

Een script dat eenmalig was en niet meer draait:

- `inrichten-beheer-hca.mjs`: vulde de oude lijst `bestuursfuncties` (CK-028). Sinds CK-183 gebruikt de app die lijst niet meer.

Eenmalige scripts, gearchiveerd op 10 december 2026 (klaar, niet meer draaien). De verwijzingen naar `../lib/` zijn bijgewerkt, maar ze worden niet meer getest:

- `migrate.mjs`: weigerde al altijd (verouderd).
- `migreer-club.mjs`, `import-hca.mjs`, `opschonen-dubbelen.mjs`: de P0c-migratie (club loskoppelen van gebruiker), november 2026.
- `inrichten-domeinen-hca.mjs`: eerste inrichting van de HCA-domeinen. `seed-testclub.mjs` heeft de lijst overgenomen.
- `zet-uitvoeringen-om.mjs`: CK-172, activiteiten met datums omgezet naar uitvoeringen (test en productie, 25 november 2026).
- `zet-rollen-om.mjs`: CK-183, bestuursfuncties en commissierollen samengevoegd tot één lijst Rollen (test en productie, 4 december 2026).
