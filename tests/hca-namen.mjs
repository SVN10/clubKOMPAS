// Echte namen van HCA als voorbeeldgegevens voor de regeltests.

// Bron: .claude/specs/CK-020-bron-vermogensoverzicht.md, namencontrole Paul 23 november 2026
// (Accommodatie: Onderhoud → Parkonderhoud, Beveiliging → Parkbeveiliging). 58 vermogens, 13 domeinen.
export const HCA_VERMOGENS = [
  ['#HCASpeelt', ['Teamindeling', 'Coachaanstelling', 'Lijncoördinatie', 'Teammanagement', 'Trainingsplanning', 'Wedstrijdplanning', 'Scheidsrechtersplanning']],
  ['#HCAGroeit', ['Coachontwikkeling', 'Spelersontwikkeling', 'Keepersontwikkeling', 'Scheidsrechtersontwikkeling', 'Jongerenparticipatie']],
  ['#HCADoet', ['G-hockey']],
  ['Bestuur', ['Regievoering', 'Koersbepaling', 'Beleidsvorming', 'Statutenbeheer', 'Sociale veiligheid', 'Compliance', 'Tuchtzaken']],
  ['Leden', ['Ledenwerving', 'Ledenbeheer', 'Ledenbehoud', 'Oudledenbeheer', 'Lief & Leed']],
  ['Vrijwilligers', ['Vrijwilligerswerving', 'Vrijwilligersbeheer', 'Vrijwilligersbehoud']],
  ['Relaties', ['Sponsorenwerving', 'Sponsorenbeheer', 'Sponsorenbehoud', 'Fondsenwerving', 'Donateursbeheer', 'Kledingpartnerschap']],
  ['Communicatie', ['Contentcreatie', 'Campagnebeheer', 'Nieuwsbriefbeheer', 'Social-mediabeheer', 'Huisstijlbeheer']],
  ['Financiën', ['Contributiebeheer', 'Facturatiebeheer', 'Contractbeheer', 'Boekhouding', 'Begroting', 'Verzekeringsbeheer', 'Kascontrole']],
  ['Accommodatie', ['Parkonderhoud', 'Parkbeveiliging']],
  ['Hospitality', ['Bar- en keukenbeheer', 'Catering', 'Evenementen', 'Verhuur', 'Reserveringen']],
  ['Materiaal', ['Materiaalbeheer', 'Kledingbeheer']],
  ['Digitaal', ['Websitebeheer', 'Licentiebeheer', 'Systeembeheer']],
]

// Bron: .claude/specs/CK-020-bron-vermogensoverzicht.md, sectie "Overkoepelende domeinen"
export const HCA_ONDERDELEN = {
  projecten: [
    ['Ver(nieuw)bouw', 'lopend'],
    ['Hoofdsponsoring 27/28+', 'lopend'],
    ['Kledinglijn 27/28+', 'lopend'],
    ['LED-scorebord', 'in-voorbereiding'],
    ['Buitenopslag (blaashal)', 'in-voorbereiding'],
  ],
  samenwerkingen: [['KNHB'], ['Gemeente'], ['Junis'], ['Scholen'], ['Hulpdiensten']],
}
