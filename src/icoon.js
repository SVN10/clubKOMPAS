// Lijnpictogrammen van de app, zonder DOM: ook het programma dat de openbare pagina's maakt gebruikt ze (CK-274)

// Lijnpictogrammen voor het zijmenu (48×48, lijndikte 3), uit de clubKOMPAS-mockup
const MENU_ICOON = {
  // CK-200 (Paul, 12-12-2026): Onze identiteit = ID-kaart, KOERS2030 = pijl rechtsboven, Verenigingsmodel = negen vlakjes,
  // Club = schild met hockeystick en bal, Domeinen = pijlers. Niet het hart: dat is van Vrijwilligers (huisstijl)
  idkaart: '<rect x="6" y="11" width="36" height="26" rx="2"/><circle cx="17" cy="21" r="4"/><path d="M11 32 C11 28 14 26.5 17 26.5 C20 26.5 23 28 23 32"/><path d="M28 19 H37"/><path d="M28 26 H37"/>',
  pijl: '<path d="M10 38 L38 10"/><path d="M24 10 H38 V24"/>',
  // CK-210 (13-12-2026): Bibliotheek = boeken op een plank, één boek leunt schuin
  boeken: '<rect x="8" y="9" width="7" height="31"/><rect x="18" y="14" width="7" height="26"/><path d="M28.2 38.2 L35 40 L41.7 14.9 L35 13.1 Z"/><path d="M8 15 H15"/><path d="M18 19 H25"/><path d="M5 40 H43"/>',
  hart: '<path d="M24 40 C10 31 6 24 6 17 C6 11 10.5 7 15.5 7 C19.5 7 22.5 9.5 24 13 C25.5 9.5 28.5 7 32.5 7 C37.5 7 42 11 42 17 C42 24 38 31 24 40 Z"/>',   // Vrijwilligers (CK-273), gelijk aan het domeinpictogram
  clubschild: '<path d="M24 6 L40 12 V24 C40 33 33 39 24 42 C15 39 8 33 8 24 V12 Z"/><path d="M30 14 L21 29 C19.5 32 16.5 32.5 15.5 30.5"/><circle cx="28.5" cy="29.5" r="2.2"/>',
  pijlers: '<path d="M6 16 L24 7 L42 16 Z"/><path d="M11 20 V36"/><path d="M20 20 V36"/><path d="M28 20 V36"/><path d="M37 20 V36"/><path d="M6 40 H42"/>',
  huis: '<path d="M7 22 L24 8 L41 22"/><path d="M11 19 V40 H37 V19"/><path d="M20 40 V29 H28 V40"/>',
  tegels: '<rect x="7" y="7" width="9" height="9" rx="1.5"/><rect x="19.5" y="7" width="9" height="9" rx="1.5"/><rect x="32" y="7" width="9" height="9" rx="1.5"/><rect x="7" y="19.5" width="9" height="9" rx="1.5"/><rect x="19.5" y="19.5" width="9" height="9" rx="1.5"/><rect x="32" y="19.5" width="9" height="9" rx="1.5"/><rect x="7" y="32" width="9" height="9" rx="1.5"/><rect x="19.5" y="32" width="9" height="9" rx="1.5"/><rect x="32" y="32" width="9" height="9" rx="1.5"/>',
  persoon: '<circle cx="24" cy="16" r="7"/><path d="M10 41 C10 31.5 16 27 24 27 C32 27 38 31.5 38 41"/>',
  groep: '<circle cx="24" cy="17" r="6"/><path d="M13 40 C13 31.5 18 27.5 24 27.5 C30 27.5 35 31.5 35 40"/><circle cx="11" cy="20" r="4.5"/><path d="M4 36 C4 30.5 7 27.5 11.5 27.5"/><circle cx="37" cy="20" r="4.5"/><path d="M44 36 C44 30.5 41 27.5 36.5 27.5"/>',
  account: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="20" r="6"/><path d="M13 36.5 C15.5 31 19.5 29 24 29 C28.5 29 32.5 31 35 36.5"/>',
  tandwiel: '<circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="13"/><path d="M24 5 V11 M24 37 V43 M5 24 H11 M37 24 H43 M10.6 10.6 L14.8 14.8 M33.2 33.2 L37.4 37.4 M10.6 37.4 L14.8 33.2 M33.2 14.8 L37.4 10.6"/>',
  uitloggen: '<path d="M20 8 H10 a2 2 0 0 0 -2 2 V38 a2 2 0 0 0 2 2 H20"/><path d="M19 24 H40"/><path d="M32 16 L40 24 L32 32"/>',
  inklappen: '<path d="M24 12 L12 24 L24 36"/><path d="M36 12 L24 24 L36 36"/>',
  menu: '<path d="M8 13 H40"/><path d="M8 24 H40"/><path d="M8 35 H40"/>',
  sluiten: '<path d="M12 12 L36 36"/><path d="M36 12 L12 36"/>',
  organogram: '<rect x="17" y="6" width="14" height="10" rx="1.5"/><path d="M24 16 V24"/><path d="M10 31 V24 H38 V31"/><path d="M24 24 V31"/><rect x="4" y="31" width="12" height="10" rx="1.5"/><rect x="18" y="31" width="12" height="10" rx="1.5"/><rect x="32" y="31" width="12" height="10" rx="1.5"/>',
  chevron: '<path d="M18 10 L32 24 L18 38"/>',
  kalender: '<rect x="8" y="11" width="32" height="29"/><path d="M8 20 L40 20 M16 6 L16 14 M32 6 L32 14"/>',
  puzzel: '<path d="M9 15 H19 A4 4 0 1 1 27 15 H37 V25 A4 4 0 1 1 37 33 V39 H9 Z"/>',
  // Volgorde-knoppen (CK-046): pijl in dezelfde lijnstijl als potlood en prullenbak
  'pijl-links': '<path d="M38 24 H10"/><path d="M21 13 L10 24 L21 35"/>',
  'pijl-omhoog': '<path d="M24 38 V10"/><path d="M13 21 L24 10 L35 21"/>',
  'pijl-omlaag': '<path d="M24 10 V38"/><path d="M13 27 L24 38 L35 27"/>',
  // Verplaatsen naar een ander domein (CK-185): pijl naar rechts, in dezelfde lijnstijl
  verplaatsen: '<path d="M8 24 H38"/><path d="M27 13 L38 24 L27 35"/>',
  potlood: '<path d="M31 9 L39 17 L18 38 L9 39 L10 30 Z"/><path d="M27 13 L35 21"/>',
  klembord: '<rect x="10" y="9" width="28" height="33" rx="2"/><path d="M18 6 H30 V12 H18 Z"/><path d="M17 23 L21 27 L29 19"/><path d="M17 34 H31"/>',   // gelijk aan domeinpictogram Projecten (Paul, 12-12-2026)
  kalender: '<rect x="7" y="10" width="34" height="30" rx="3"/><path d="M7 20 H41"/><path d="M16 6 V14"/><path d="M32 6 V14"/>',
  schakels: '<path d="M20 28 L28 20"/><path d="M22 14 L26 10 C29 7 34 7 37 10 C40 13 40 18 37 21 L33 25"/><path d="M26 34 L22 38 C19 41 14 41 11 38 C8 35 8 30 11 27 L15 23"/>',   // gelijk aan domeinpictogram Samenwerkingen (Paul, 12-12-2026)
  // Typefout herstellen: letter A met een vinkje, zoals bij spellingcontrole (Paul, 20-12-2026; was een golflijn)
  typefout: '<path d="M6 31 L16 7 L26 31"/><path d="M9.5 23 H22.5"/><path d="M22 35 L29 42 L43 25"/>',
  // Eerdere versies (Paul, 20-12-2026): klok met een pijl terug
  eerder: '<path d="M9 18 A17 17 0 1 1 7 25"/><path d="M8 8 V18 H18"/><path d="M24 15 V25 L31 29"/>',
  archief: '<path d="M6 9 H42 V18 H6 Z"/><path d="M9 18 V39 H39 V18"/><path d="M19 26 H29"/>',   // Archiveren (CK-257)
  terugzetten: '<path d="M18 9 L8 19 L18 29"/><path d="M8 19 H29 A10 10 0 0 1 29 39 H17"/>',
  // De vragen van een vacature (CK-273; Paul, 29-12-2026), samen met persoon
  lijst: '<path d="M6 12 L10 16 L17 8"/><path d="M24 12 H42"/><path d="M6 25 L10 29 L17 21"/><path d="M24 25 H42"/><path d="M6 38 L10 42 L17 34"/><path d="M24 38 H42"/>',
  euro: '<circle cx="24" cy="24" r="18"/><path d="M31 17 A9.5 9.5 0 1 0 31 31"/><path d="M12.5 21.5 H25"/><path d="M12.5 26.5 H25"/>',   // Betaalde functie (CK-287)
  terug: '<path d="M41 24 H8"/><path d="M20 11 L7 24 L20 37"/>',
  download: '<path d="M24 7 V30"/><path d="M14 21 L24 31 L34 21"/><path d="M8 33 V41 H40 V33"/>',
  delen: '<circle cx="12" cy="24" r="5"/><circle cx="36" cy="11" r="5"/><circle cx="36" cy="37" r="5"/><path d="M16.5 21.5 L31.5 13.5"/><path d="M16.5 26.5 L31.5 34.5"/>',
  // Op de clubwebsite zetten en eraf halen (CK-274): wereldbol, met en zonder streep
  wereld: '<circle cx="24" cy="24" r="18"/><path d="M6 24 H42"/><path d="M24 6 C14 16 14 32 24 42 C34 32 34 16 24 6 Z"/>',
  wereldweg: '<circle cx="24" cy="24" r="18"/><path d="M24 6 C14 16 14 32 24 42 C34 32 34 16 24 6 Z"/><path d="M7 41 L41 7"/>',
  extern: '<path d="M22 10 H9 V39 H38 V26"/><path d="M28 8 H40 V20"/><path d="M40 8 L22 26"/>',
  oog: '<path d="M5 24 C10 15 16 11 24 11 C32 11 38 15 43 24 C38 33 32 37 24 37 C16 37 10 33 5 24 Z"/><circle cx="24" cy="24" r="6"/>',
  klok: '<circle cx="24" cy="24" r="18"/><path d="M24 13 V24 L32 29"/>',
  envelop: '<rect x="6" y="11" width="36" height="27" rx="2"/><path d="M7 13 L24 27 L41 13"/>',
  vinkje: '<path d="M9 25 L20 36 L39 13"/>',   // Vaststellen en Besluit wijzigen (CK-251, CK-252)
  plus: '<path d="M24 11 V37"/><path d="M11 24 H37"/>',
  prullenbak: '<path d="M8 13 H40"/><path d="M19 13 V8 H29 V13"/><path d="M12 13 L14.5 40 H33.5 L36 13"/><path d="M20 20 V33"/><path d="M28 20 V33"/>',
}
export function menuIcoon(naam) {
  return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MENU_ICOON[naam] || ''}</svg>`
}
