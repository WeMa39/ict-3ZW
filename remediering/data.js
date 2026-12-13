// Remediëring informatica 3ZW – thema "Warme Kerst".
// De leerling helpt bij een kerstactie voor de voedselbank en oefent daarbij
// Windows Verkenner, Word en PowerPoint. Elke stap wordt beoordeeld op 2 punten:
// 0 = niet gedaan, 1 = gedaan maar niet helemaal correct, 2 = correct.

// Link naar jouw Microsoft Form (met een vraag "Bestand uploaden") om rapporten in te leveren.
// Laat leeg ("") als de leerlingen hun rapport op een andere manier inleveren.
const INLEVERLINK = "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=wH3qjxKF_Eq-VW1TfMsk0dTXxUbVzpNFlRWpZdO0ecpUQzRWQjcxTUJHOEIwSVY0RktaNFo5N0RWSi4u";

// Marges volgens de NBN-norm, in cm. Pas aan als jij andere waarden aanleert.
const MARGES = { boven: 2, onder: 2, links: 2, rechts: 2 };
const MARGE_TEKST = `boven ${MARGES.boven} cm, onder ${MARGES.onder} cm, links ${MARGES.links} cm en rechts ${MARGES.rechts} cm`.replace(/\./g, ",");

// Persoonlijke codes. Er staan geen namen of codes leesbaar in dit bestand:
// h = vingerafdruk van de code, n = naam, versleuteld met de code zelf.
// Het overzicht van alle codes zie je op leerkracht.html na het ingeven van de leerkrachtcode.
const CODES = [
  {"h":"f7902f583bc6130c2920","n":"gG9OV0UVFGj2zCc="},
  {"h":"078dd69ac9701ffd3205","n":"O5IyEOtjRwf0wTo="},
  {"h":"6da736a91c039b94190b","n":"NTfPiRWdAj4ON5zmMM/5vzm/"},
  {"h":"5290bb212d0d526557af","n":"EPJ02LSg22ZXBXk="},
  {"h":"96b3b635827a274b4f49","n":""},
  {"h":"8603ac1ffea55fc67975","n":""},
  {"h":"f27a9b99843b9d92a3ba","lk":true},
];
const LK_KLUIS = "WbzVDx4m8+mEP7qmj9sHhkMkeDppI7mfty8yLe4n4SeZiLvXV8oEvmf3nReIN2DC+RkgYDdCZvzt5Q/ooEX9JxhCrWf9wPZhMurT9xNXFIGYAIIeSbOh9eMe73zJGyRX2ftkdx3bwd7WmvfTb26f7p+KlRdkyC10wUoYcbVJHmj1FROz0csX6u0yOdC98savfzPD/s5a5J6qe1Vh+Eczjld6a6H4hVA26e8B4Mf9xipWmNsn+VLSS9o/+A4SZWxzD+vATT6xcwQEbBa51pxrYbNIP4HPAKOWeAPqYQYXq+CVFuqgQBC7GjHgnNAWjx1P6sRyDeor9nwU/mBLoAL3p9SEorDv1rZXf9ldZ6x116JhIOvnyU047mCgg87rHCEI7eSiWGebryQzgd9vIAQlqzlQHqE6LARocBZ3sej1";
const KLAS = "3ZW";

// ───────── Bestanden die de leerling in de app downloadt ─────────
// soort: docx (eenvoudig Word-bestand), txt (tekst), png (prent met een emoji), wav (muziek)
const VK_BESTANDEN = [
  { naam: "Affiche kerstactie.docx", soort: "docx", inhoud: "Warme Kerst – affiche voor de kerstactie ten voordele van de voedselbank." },
  { naam: "Flyer voedselbank.docx", soort: "docx", inhoud: "Flyer: wat doet de voedselbank?" },
  { naam: "IMG_0412.png", soort: "png", emoji: "🎄", tekst: "Kerstboom" },
  { naam: "IMG_0413.png", soort: "png", emoji: "🎁", tekst: "Kerstpakket" },
  { naam: "IMG_0414.png", soort: "png", emoji: "🙋", tekst: "Vrijwilligers" },
  { naam: "Boodschappenlijst.txt", soort: "txt", inhoud: "Boodschappenlijst kerstactie\r\n- pasta\r\n- rijst\r\n- conserven\r\n- koekjes\r\n- koffie" },
  { naam: "Boodschappenlijst - kopie.txt", soort: "txt", inhoud: "Boodschappenlijst kerstactie\r\n- pasta\r\n- rijst\r\n- conserven\r\n- koekjes\r\n- koffie" },
  { naam: "Takenlijst.txt", soort: "txt", inhoud: "Takenlijst\r\n- affiches ophangen\r\n- dozen versieren\r\n- producten tellen" },
  { naam: "Planning december.txt", soort: "txt", inhoud: "Planning december\r\n1 dec: start inzameling\r\n18 dec: alles naar de voedselbank" },
  { naam: "WINACTIE gratis gsm.txt", soort: "txt", inhoud: "Proficiat!!! Je wint een gratis gsm. Klik hier ... (reclame, niet nodig)" },
];

const MEMO = [
  { woord: "Kerstboom", emoji: "🎄" }, { woord: "Kerstman", emoji: "🎅" }, { woord: "Sneeuwman", emoji: "⛄" }, { woord: "Ster", emoji: "⭐" },
  { woord: "Cadeau", emoji: "🎁" }, { woord: "Kaars", emoji: "🕯️" }, { woord: "Rendier", emoji: "🦌" }, { woord: "Bel", emoji: "🔔" },
];
const MEMO_PRENTEN = MEMO.map((m) => ({ naam: m.woord.toLowerCase() + ".png", soort: "png", emoji: m.emoji }));
const UITNODIGING_PRENT = [{ naam: "kerstkrans.png", soort: "png", emoji: "🎄", tekst: "Warme Kerst", breed: true }];
const PPT_PRENTEN = [
  { naam: "kerstboom.png", soort: "png", emoji: "🎄" },
  { naam: "boodschappen.png", soort: "png", emoji: "🛒" },
  { naam: "doos.png", soort: "png", emoji: "📦" },
  { naam: "kalender.png", soort: "png", emoji: "📅" },
  { naam: "hart.png", soort: "png", emoji: "❤️" },
  { naam: "conserven.png", soort: "png", emoji: "🥫" },
  { naam: "ijsje.png", soort: "png", emoji: "🍦" },
  { naam: "verse vis.png", soort: "png", emoji: "🐟" },
  { naam: "kerstmuziek.wav", soort: "wav" },
];

// Teksten voor de infodia's in PowerPoint. De leerling typt ze zelf over.
const INFODIAS = [
  { titel: "Wat geef je?", zinnen: ["Breng een product mee dat lang goed blijft.", "Bijvoorbeeld pasta, rijst, conserven of koekjes."], prent: "boodschappen.png" },
  { titel: "Waar breng je het?", zinnen: ["Zet je product in de grote doos in de refter.", "De doos staat naast lokaal F0.21."], prent: "doos.png" },
  { titel: "Wanneer?", zinnen: ["Je kan iets brengen van 1 tot 18 december.", "Op 18 december gaat alles naar de voedselbank."], prent: "kalender.png" },
  { titel: "Waarom?", zinnen: ["Niet iedereen heeft genoeg geld voor eten.", "Zo geef je een gezin een warme kerst."], prent: "hart.png" },
];

// ───────── Bouwstenen voor de beelden ─────────
const K = (l, i, acc, extra) => Object.assign({ l, i, acc }, extra || {});
const KK = (l, i, acc, extra) => Object.assign({ l, i, acc, klein: true }, extra || {});
const VELD = (l, acc, extra) => Object.assign({ soort: "veld", l, acc }, extra || {});
const G = (naam, knoppen, rij) => ({ naam, knoppen, rij });
const W_TABS = ["Bestand", "Start", "Invoegen", "Tekenen", "Ontwerpen", "Indeling", "Verwijzingen", "Controleren", "Beeld", "Tabelontwerp", "Indeling van tabel"];
const WLINT = (tab, groepen, uitleg) => ({ app: "word", type: "lint", tab, tabs: W_TABS, groepen, uitleg, bestand: "3ZW_…_voornaam_achternaam" });
const INDELING_PAGINA = (a) => WLINT("Indeling", [
  G("Pagina-instelling", [K("Marges", "▭", a.marges, { menu: true }), K("Afdrukstand", "⤾", a.stand, { menu: true }), K("Formaat", "📄", a.formaat, { menu: true }), K("Kolommen", "▥")]),
  G("Alinea", [VELD("Inspringen 0 cm"), VELD("Afstand 0 pt")], true),
], a.uitleg);
const INDELING_TABEL = (a) => WLINT("Indeling van tabel", [
  G("Samenvoegen", [K("Cellen samenvoegen", "⊞", a.samen), KK("Cellen splitsen", "⊟")]),
  G("Celgrootte", [VELD("Hoogte: 1 cm", a.hoogte, { w: 110 }), VELD("Breedte: 3 cm", a.breedte, { w: 110 })], true),
  G("Uitlijning", [K("▦", "", a.uitlijn, { l: "▦ Centreren" }), K("Tekstrichting", "⇅", a.richting)]),
], a.uitleg);
const TABELONTWERP = (a) => WLINT("Tabelontwerp", [
  G("Tabelstijlen", [K("Arcering", "🪣", a.arcering, { menu: true })]),
  G("Randen", [VELD("- - - - - - -", a.stijl, { label: "Penstijl", w: 120 }), VELD("1½ pt", a.dikte, { label: "Pendikte", w: 90 }), K("Randen", "⊞", a.randen, { menu: true })], true),
], a.uitleg);

// ───────── De modules ─────────
const MODULES = [
  // ───────────────────────────── MODULE 1: VERKENNER ─────────────────────────────
  {
    id: "V",
    titel: "Windows Verkenner: ruim de bestanden van de kerstactie op",
    kort: "Verkenner",
    intro: "De klas houdt een kerstactie voor de voedselbank. Alle bestanden staan door elkaar in je map Downloads. Jij maakt orde: je maakt mappen, verplaatst, hernoemt, kopieert en verwijdert bestanden. Op het einde kiest de app jouw map en kijkt alles na.",
    stappen: [
      {
        id: "V1",
        titel: "Haal de bestanden van de kerstactie op",
        uitleg: [
          "Klik hieronder op elk bestand, één voor één. Het bestand komt in je map <b>Downloads</b>.",
          "Vraagt de browser waar je het bestand wil bewaren of wat je wil doen? Kies <b>Opslaan</b>.",
          "Open daarna Windows Verkenner: druk op de toetsen <b>Windows + E</b>. Klik links op <b>Downloads</b>. Zie je alle 10 bestanden? Dan ben je klaar.",
          {
            t: "Zo ziet je map Downloads er ongeveer uit:",
            b: { type: "verkenner", pad: ["Deze pc", "Downloads"], navAan: "Downloads", acc: { nav: 1 }, items: VK_BESTANDEN.map((b) => ({ l: b.naam, i: b.soort === "png" ? "🖼️" : b.soort === "docx" ? "📘" : "📄" })), uitleg: "Klik links op Downloads (1)." },
          },
        ],
        type: "download",
        bestanden: VK_BESTANDEN,
        tip: "Staat een bestand er twee keer, bv. <i>Takenlijst (1).txt</i>? Dan heb je twee keer geklikt. Verwijder dan het bestand met (1) erin.",
        check: ["Alle 10 bestanden staan in mijn map Downloads."],
        zelf: true,
        criterium: "Zelfcontrole: de 10 bestanden staan in Downloads.",
      },
      {
        id: "V2",
        titel: "Maak een map met 5 submappen",
        nieuw: true,
        uitleg: [
          "Klik links in Verkenner op <b>OneDrive</b> en open de map <b>Informatica</b>.",
          {
            t: "Klik op <b>Nieuw</b> → <b>Map</b>. Typ de naam <b>Remediëring</b> en druk op <b>Enter</b>. Bestaat de map al? Dan sla je dit over.",
            b: { type: "verkenner", pad: ["OneDrive", "Informatica"], navAan: "OneDrive", knoppen: [{ l: "Nieuw", i: "⊕", acc: 1 }, { l: "", i: "✂️" }, { l: "", i: "📋" }, { l: "", i: "🗑️" }], items: [{ l: "PowerPoint", map: true }, { l: "Word", map: true }, { l: "Remediëring", map: true, edit: true, acc: 3 }], menu: [{ l: "Map", i: "📁", acc: 2 }, "-", { l: "Microsoft Word-document", i: "📘" }, { l: "Tekstdocument", i: "📄" }], uitleg: "Nieuw (1) → Map (2) → typ de naam en druk op Enter (3)." },
          },
          `Dubbelklik op de map <b>Remediëring</b>. Maak daarin een nieuwe map met de naam <b>${KLAS}_Warme Kerst_voornaam_achternaam</b>. Gebruik je eigen voornaam en achternaam.`,
          "Dubbelklik op die map. Maak er 5 mappen in: <b>Affiches</b>, <b>Foto's</b>, <b>Lijsten</b>, <b>Planning</b> en <b>Brieven</b>.",
          {
            t: "Kijk naar de adresbalk bovenaan. Daar zie je waar je bent.",
            b: { type: "verkenner", pad: ["OneDrive", "Informatica", "Remediëring", "3ZW_Warme Kerst_Lotte_Peeters"], acc: { pad: 1 }, items: ["Affiches", "Brieven", "Foto's", "Lijsten", "Planning"].map((l) => ({ l, map: true })), uitleg: "De adresbalk (1) toont de weg naar je map." },
          },
        ],
        check: ["Ik heb de map met mijn naam gemaakt in OneDrive › Informatica › Remediëring.", "Daarin staan de 5 mappen met de juiste namen."],
        criterium: "Automatisch: de hoofdmap heeft de juiste naam en de 5 submappen bestaan.",
      },
      {
        id: "V3",
        titel: "Verplaats de bestanden naar de juiste map",
        nieuw: true,
        uitleg: [
          "Open in Verkenner je map <b>Downloads</b>.",
          {
            t: "Klik met de <b>rechtermuisknop</b> op <b>Affiche kerstactie.docx</b> en kies <b>Knippen</b> (of klik op het schaartje ✂️). Knippen = verplaatsen: het bestand verdwijnt uit Downloads.",
            b: { type: "verkenner", pad: ["Deze pc", "Downloads"], navAan: "Downloads", items: [{ l: "Affiche kerstactie.docx", i: "📘", sel: true, acc: 1 }, { l: "Boodschappenlijst.txt" }, { l: "Flyer voedselbank.docx", i: "📘" }], menu: [{ l: "Openen", i: "" }, "-", { l: "Knippen", i: "✂️", acc: 2 }, { l: "Kopiëren", i: "📋" }, { l: "Naam wijzigen", i: "🖊️" }, { l: "Verwijderen", i: "🗑️" }], uitleg: "Rechtermuisknop op het bestand (1) → Knippen (2)." },
          },
          "Open je map <b>Affiches</b>. Klik met de rechtermuisknop op een lege plek en kies <b>Plakken</b>.",
          "Verplaats op dezelfde manier:<br>• <b>Flyer voedselbank.docx</b> → Affiches<br>• de 3 foto's <b>IMG_0412</b>, <b>IMG_0413</b> en <b>IMG_0414</b> → Foto's<br>• <b>Boodschappenlijst.txt</b> en <b>Takenlijst.txt</b> → Lijsten<br>• <b>Planning december.txt</b> → Planning",
          "Laat <b>Boodschappenlijst - kopie.txt</b> en <b>WINACTIE gratis gsm.txt</b> nog even in Downloads staan.",
        ],
        tip: "Je mag een bestand ook met de muis naar de map slepen. Tip: selecteer de 3 foto's samen door de <b>Ctrl</b>-toets ingedrukt te houden terwijl je klikt.",
        check: ["Alle bestanden staan in de juiste map.", "Ik heb geknipt (verplaatst), niet gekopieerd."],
        criterium: "Automatisch: elk bestand staat in de juiste map.",
      },
      {
        id: "V4",
        titel: "Geef de foto's een duidelijke naam",
        nieuw: true,
        uitleg: [
          "Open de map <b>Foto's</b>. Dubbelklik op een foto om te zien wat erop staat. Sluit de foto daarna.",
          {
            t: "Klik met de rechtermuisknop op <b>IMG_0412.png</b> en kies <b>Naam wijzigen</b> (of druk op <b>F2</b>). Typ <b>Kerstboom</b> en druk op <b>Enter</b>.",
            b: { type: "verkenner", pad: ["…", "3ZW_Warme Kerst_Lotte_Peeters", "Foto's"], items: [{ l: "Kerstboom", i: "🖼️", edit: true, acc: 1 }, { l: "IMG_0413.png", i: "🖼️" }, { l: "IMG_0414.png", i: "🖼️" }], uitleg: "Typ de nieuwe naam (1) en druk op Enter." },
          },
          "Geef de andere foto's de naam <b>Kerstpakket</b> en <b>Vrijwilligers</b>. Kijk goed welke foto welke naam krijgt.",
          "Typ alleen de naam, zonder <b>.png</b> erachter. Windows houdt de extensie zelf bij.",
        ],
        check: ["De 3 foto's heten Kerstboom, Kerstpakket en Vrijwilligers.", "De naam past bij wat er op de foto staat."],
        criterium: "Automatisch: de 3 foto's hebben de juiste naam.",
      },
      {
        id: "V5",
        titel: "Kopieer de takenlijst naar Planning",
        uitleg: [
          "De takenlijst moet in twee mappen staan: in Lijsten én in Planning.",
          "Open de map <b>Lijsten</b>. Klik met de rechtermuisknop op <b>Takenlijst.txt</b> en kies <b>Kopiëren</b> (of druk op <b>Ctrl + C</b>).",
          "Open de map <b>Planning</b> en plak het bestand (rechtermuisknop → <b>Plakken</b> of <b>Ctrl + V</b>).",
          "Kopiëren is iets anders dan knippen: bij kopiëren blijft het bestand ook op de oude plaats staan.",
        ],
        check: ["Takenlijst.txt staat in Lijsten én in Planning."],
        criterium: "Automatisch: Takenlijst.txt staat in beide mappen.",
      },
      {
        id: "V6",
        titel: "Verwijder wat je niet nodig hebt",
        uitleg: [
          "Ga terug naar je map <b>Downloads</b>.",
          "<b>Boodschappenlijst - kopie.txt</b> is een dubbel bestand. Klik erop met de rechtermuisknop en kies <b>Verwijderen</b> (of druk op de toets <b>Delete</b>).",
          "Verwijder ook <b>WINACTIE gratis gsm.txt</b>: dat is reclame. Open nooit zomaar bestanden die je een prijs beloven.",
        ],
        check: ["Het dubbele bestand en de reclame zijn verwijderd.", "Ze staan ook niet in mijn map Warme Kerst."],
        criterium: "Automatisch: de 2 overbodige bestanden staan niet in je map.",
      },
      {
        id: "V7",
        titel: "Oeps! Zet een bestand terug uit de Prullenbak",
        nieuw: true,
        uitleg: [
          "Open de map <b>Planning</b> en verwijder <b>Planning december.txt</b>. Doe alsof dat per ongeluk gebeurde.",
          "Ga naar het bureaublad en dubbelklik op de <b>Prullenbak</b>. Je verwijderde bestanden staan daar nog.",
          {
            t: "Klik met de rechtermuisknop op <b>Planning december.txt</b> en kies <b>Terugzetten</b>.",
            b: { type: "verkenner", pad: ["Prullenbak"], navAan: "Prullenbak", items: [{ l: "Planning december.txt", sel: true, acc: 1 }, { l: "Boodschappenlijst - kopie.txt" }, { l: "WINACTIE gratis gsm.txt" }], menu: [{ l: "Terugzetten", i: "↩️", acc: 2 }, { l: "Knippen", i: "✂️" }, { l: "Verwijderen", i: "🗑️" }, "-", { l: "Eigenschappen", i: "" }], uitleg: "Rechtermuisknop op het bestand (1) → Terugzetten (2)." },
          },
          "Kijk in je map <b>Planning</b>: het bestand staat er terug.",
          "Let op: bestanden op OneDrive kan je soms ook terugvinden in de <b>Prullenbak van OneDrive</b> op het internet. Vraag hulp als je het bestand niet terugvindt.",
        ],
        check: ["Ik heb het bestand verwijderd en daarna teruggezet uit de Prullenbak.", "Planning december.txt staat terug in de map Planning."],
        criterium: "Automatisch: Planning december.txt staat terug in Planning.",
      },
      {
        id: "V8",
        titel: "Maak een nieuw Word-document vanuit Verkenner",
        nieuw: true,
        uitleg: [
          "Open de map <b>Brieven</b>.",
          {
            t: "Klik met de rechtermuisknop op een lege plek. Kies <b>Nieuw</b> → <b>Microsoft Word-document</b>.",
            b: { type: "verkenner", pad: ["…", "3ZW_Warme Kerst_Lotte_Peeters", "Brieven"], items: [], menu: [{ l: "Weergave", i: "", sub: true }, { l: "Sorteren op", i: "", sub: true }, "-", { l: "Plakken", i: "📋" }, "-", { l: "Nieuw", i: "⊕", sub: true, acc: 1 }], sub: [{ l: "Map", i: "📁" }, { l: "Microsoft Word-document", i: "📘", acc: 2 }, { l: "Tekstdocument", i: "📄" }], uitleg: "Rechtermuisknop → Nieuw (1) → Microsoft Word-document (2)." },
          },
          "Typ meteen de naam <b>Bedankbrief</b> en druk op <b>Enter</b>.",
          "Je hoeft het document niet te openen. Het blijft leeg.",
        ],
        check: ["In de map Brieven staat het Word-document Bedankbrief."],
        criterium: "Automatisch: Bedankbrief.docx staat in Brieven.",
      },
      {
        id: "V9",
        titel: "Laat je map nakijken",
        uitleg: [
          "Klik hieronder op <b>Kies mijn map Warme Kerst</b>.",
          "Ga naar <b>OneDrive</b> → <b>Informatica</b> → <b>Remediëring</b>. Klik <b>één keer</b> op je map <b>3ZW_Warme Kerst_…</b> en klik op <b>Uploaden</b> of <b>Map selecteren</b>.",
          "De browser vraagt of je de bestanden wil uploaden. Klik op <b>Uploaden</b>. Geen schrik: er wordt niets verstuurd. De app kijkt alleen naar de namen van je mappen en bestanden.",
          "Lees de feedback. Is er iets fout? Verbeter het in Verkenner en kies je map opnieuw.",
        ],
        type: "map",
        check: ["Ik heb mijn map laten nakijken en de feedback gelezen."],
        criterium: "Ingeleverd: je map werd nagekeken.",
      },
    ],
  },

  // ───────────────────────────── MODULE 2A: WORD UITNODIGING ─────────────────────────────
  {
    id: "A",
    titel: "Word: uitnodiging voor de kerstactie",
    kort: "Word: uitnodiging",
    intro: "Je maakt een uitnodiging voor de kerstactie in een tabel, net zoals de uitnodiging voor het gezond ontbijtbuffet. Volg de stappen. Op het einde kies je je Word-bestand en de app kijkt het meteen na.",
    voorbeeld: "uitnodiging",
    stappen: [
      {
        id: "A1",
        titel: "Maak en bewaar je document",
        uitleg: [
          "Open een leeg document in Word.",
          `Klik op <b>Bestand</b> → <b>Opslaan als</b> → <b>OneDrive</b>. Open de map <b>Informatica</b> → <b>Remediëring</b>.`,
          `Typ als naam: <b>${KLAS}_Uitnodiging Warme Kerst_voornaam_achternaam</b> en klik op <b>Opslaan</b>.`,
        ],
        check: ["Mijn document staat in OneDrive › Informatica › Remediëring.", "De bestandsnaam is juist."],
        criterium: "Automatisch: de bestandsnaam volgt de afspraak.",
      },
      {
        id: "A2",
        titel: "Zet je blad liggend",
        uitleg: [
          {
            t: "Klik op het tabblad <b>Indeling</b> → <b>Afdrukstand</b> → <b>Liggend</b>.",
            b: INDELING_PAGINA({ stand: 1, uitleg: "Indeling → Afdrukstand (1) → Liggend." }),
          },
        ],
        check: ["Mijn blad staat liggend."],
        criterium: "Automatisch: de afdrukstand is liggend.",
      },
      {
        id: "A3",
        titel: "Pas de marges aan volgens de NBN-norm",
        uitleg: [
          {
            t: "Klik op <b>Indeling</b> → <b>Marges</b> → <b>Aangepaste marges</b>.",
            b: INDELING_PAGINA({ marges: 1, uitleg: "Indeling → Marges (1) → Aangepaste marges." }),
          },
          `Vul in: ${MARGE_TEKST}. Klik op <b>OK</b>.`,
        ],
        check: ["De 4 marges zijn juist ingevuld."],
        criterium: `Automatisch: marges ${MARGE_TEKST}.`,
      },
      {
        id: "A4",
        titel: "Voeg een tabel in van 3 kolommen en 4 rijen",
        uitleg: [
          "Klik op <b>Invoegen</b> → <b>Tabel</b> en kies <b>3 kolommen</b> en <b>4 rijen</b>.",
          {
            t: "Klik in kolom 1. Ga naar het tabblad <b>Indeling van tabel</b> (helemaal rechts) en vul bij <b>Breedte</b> 8 cm in. Doe hetzelfde voor kolom 2 (9 cm) en kolom 3 (8 cm).",
            b: INDELING_TABEL({ breedte: 1, uitleg: "Indeling van tabel → Breedte (1)." }),
          },
          "Kolom 1 = 8 cm · Kolom 2 = 9 cm · Kolom 3 = 8 cm",
        ],
        check: ["Mijn tabel heeft 3 kolommen en 4 rijen.", "De 3 kolommen hebben de juiste breedte."],
        criterium: "Automatisch: 3 kolommen, 4 rijen, breedtes 8 – 9 – 8 cm.",
      },
      {
        id: "A5",
        titel: "Voeg kolom 1 samen en plaats een kerstprent",
        uitleg: [
          {
            t: "Selecteer de 4 cellen van kolom 1. Klik op <b>Indeling van tabel</b> → <b>Cellen samenvoegen</b>.",
            b: INDELING_TABEL({ samen: 1, uitleg: "Indeling van tabel → Cellen samenvoegen (1)." }),
          },
          "Download hieronder de prent <b>kerstkrans.png</b>. Klik in de samengevoegde cel en kies <b>Invoegen</b> → <b>Afbeeldingen</b> → <b>Dit apparaat</b>. Open je map Downloads en kies de prent.",
          "Klik op de prent. Ga naar <b>Afbeeldingsindeling</b> en zet de <b>breedte</b> op <b>7 cm</b>.",
          "Zorg dat de prent te allen tijde in het midden van de cel staat: klik in de cel, ga naar <b>Indeling van tabel</b> en klik bij <b>Uitlijning</b> op het middelste vakje (<b>Centreren</b>).",
        ],
        type: "prenten",
        bestanden: UITNODIGING_PRENT,
        check: ["Kolom 1 is één grote cel.", "De prent is 7 cm breed en staat in het midden van de cel."],
        criterium: "Automatisch: kolom 1 samengevoegd, prent van 7 cm breed, horizontaal en verticaal gecentreerd.",
      },
      {
        id: "A6",
        titel: "Maak de titel",
        uitleg: [
          "Voeg in rij 1 de cellen van kolom 2 en 3 samen.",
          "Typ in deze cel <b>Warme Kerst</b>, druk op <b>Enter</b> en typ <b>Uitnodiging</b>. De twee woorden staan nu onder elkaar.",
          "Kies een passend lettertype en een tekengrootte van minstens <b>28 pt</b>.",
          "Zet de titel horizontaal en verticaal in het midden (Indeling van tabel → Uitlijning → Centreren).",
          "Klik in rij 1 en zet bij <b>Hoogte</b> <b>4 cm</b>.",
        ],
        check: ["De titel staat op 2 regels in het midden van de samengevoegde cel.", "De tekst is minstens 28 pt en rij 1 is 4 cm hoog."],
        criterium: "Automatisch: cellen samengevoegd, Warme Kerst en Uitnodiging onder elkaar, minstens 28 pt, gecentreerd, rij 1 = 4 cm.",
      },
      {
        id: "A7",
        titel: "Wanneer en waar?",
        uitleg: [
          "Typ in rij 2: kolom 2 <b>Wanneer?</b> en kolom 3 <b>vrijdag 18 december – 12.10 uur</b>.",
          "Typ in rij 3: kolom 2 <b>Waar?</b> en kolom 3 <b>refter – lokaal F0.21</b>.",
          "Maak <b>Wanneer?</b> en <b>Waar?</b> vet.",
          "Selecteer rij 2 en 3 samen en zet de <b>hoogte</b> op <b>2 cm</b>.",
          "Zorg dat de tekst in deze cellen verticaal in het midden staat.",
        ],
        check: ["Rij 2 en 3 zijn ingevuld en 2 cm hoog.", "Wanneer? en Waar? zijn vet, alles staat verticaal in het midden."],
        criterium: "Automatisch: teksten aanwezig, vragen vet, rijhoogte 2 cm, verticaal gecentreerd.",
      },
      {
        id: "A8",
        titel: "De oproep onderaan",
        uitleg: [
          "Voeg in rij 4 de cellen van kolom 2 en 3 samen.",
          "Typ: <b>Breng een houdbaar product mee voor de voedselbank!</b>",
          "Maak de zin <b>cursief</b> en zet hem horizontaal en verticaal in het midden.",
        ],
        check: ["De zin staat in één samengevoegde cel, cursief en in het midden."],
        criterium: "Automatisch: cellen samengevoegd, zin aanwezig, cursief en gecentreerd.",
      },
      {
        id: "A9",
        titel: "Geef de titelcel een kleur",
        uitleg: [
          {
            t: "Klik in de titelcel. Ga naar <b>Tabelontwerp</b> → <b>Arcering</b> en kies een <b>donkerrode</b> kleur.",
            b: TABELONTWERP({ arcering: 1, uitleg: "Tabelontwerp → Arcering (1)." }),
          },
          "Selecteer de titel en maak de tekst <b>wit</b> (Start → Tekstkleur).",
        ],
        check: ["De titelcel is donkerrood en de titel is wit."],
        criterium: "Automatisch: donkerrode opvulkleur en witte tekst in de titelcel.",
      },
      {
        id: "A10",
        titel: "Verwijder de binnenranden",
        uitleg: [
          "Selecteer de hele tabel (klik op het kruisje ✥ linksboven de tabel).",
          {
            t: "Ga naar <b>Tabelontwerp</b> → <b>Randen</b> en kies <b>Geen rand</b>. Kies daarna opnieuw <b>Randen</b> → <b>Buitenranden</b>.",
            b: TABELONTWERP({ randen: 1, uitleg: "Tabelontwerp → Randen (1)." }),
          },
          "Nu zie je alleen nog een kader rond de hele uitnodiging.",
        ],
        check: ["Er zijn geen lijnen meer binnenin de tabel, alleen de buitenrand."],
        criterium: "Automatisch: alle buitenranden aanwezig, geen binnenranden.",
      },
      {
        id: "A11",
        titel: "Lever je uitnodiging in",
        uitleg: [
          "Controleer met <b>Bestand</b> → <b>Afdrukken</b> of alles op 1 pagina past.",
          "Sluit Word. Klik hieronder op <b>Kies mijn Word-bestand</b> en kies je uitnodiging in OneDrive › Informatica › Remediëring.",
          "Lees de feedback. Verbeter je document in Word, sluit het en kies het opnieuw. Dat mag zo vaak als je wil.",
        ],
        type: "docx",
        check: ["Ik heb mijn uitnodiging laten nakijken en de feedback gelezen."],
        criterium: "Ingeleverd: je Word-bestand werd nagekeken.",
      },
    ],
  },

  // ───────────────────────────── MODULE 2B: WORD MEMORIESPEL ─────────────────────────────
  {
    id: "B",
    titel: "Word: kerstmemoriespel",
    kort: "Word: memorie",
    intro: "Je maakt een memoriespel voor de kerstactie: 8 kaartjes met een prent en 8 kaartjes met het woord. Je drukt het af en knipt de kaartjes uit langs de stippellijnen. Speel je mee? Leg alle kaartjes omgekeerd en zoek de prent bij het woord!",
    voorbeeld: "memorie",
    stappen: [
      {
        id: "B1",
        titel: "Maak en bewaar je document",
        uitleg: [
          "Open een leeg document in Word.",
          "Bewaar het op OneDrive in de map <b>Informatica</b> → <b>Remediëring</b>.",
          `Geef je bestand de naam <b>${KLAS}_Kerstmemorie_voornaam_achternaam</b>.`,
        ],
        check: ["De bestandsnaam is juist en het staat in de juiste map."],
        criterium: "Automatisch: de bestandsnaam volgt de afspraak.",
      },
      {
        id: "B2",
        titel: "Pagina-instelling: staand, A4 en NBN-marges",
        uitleg: [
          "Controleer bij <b>Indeling</b> → <b>Afdrukstand</b> dat je blad op <b>Staand</b> staat.",
          "Controleer bij <b>Indeling</b> → <b>Formaat</b> dat het papierformaat <b>A4</b> is.",
          `Pas de marges aan volgens de NBN-norm: ${MARGE_TEKST}.`,
        ],
        check: ["Staand, A4 en de juiste marges."],
        criterium: `Automatisch: staand, A4 en marges ${MARGE_TEKST}.`,
      },
      {
        id: "B3",
        titel: "Voeg een tabel in van 5 kolommen en 4 rijen",
        uitleg: [
          "Voeg een tabel in van <b>5 kolommen</b> en <b>4 rijen</b>.",
          "Pas de breedte van de kolommen aan:<br>• Kolom 1 = 1,5 cm<br>• Kolom 2, 3, 4 en 5 = 3,5 cm (selecteer ze samen!)",
        ],
        check: ["5 kolommen en 4 rijen.", "Kolom 1 is 1,5 cm, de andere kolommen 3,5 cm."],
        criterium: "Automatisch: 5 kolommen, 4 rijen, breedtes 1,5 – 3,5 – 3,5 – 3,5 – 3,5 cm.",
      },
      {
        id: "B4",
        titel: "Maak vierkante kaartjes",
        uitleg: [
          {
            t: "Selecteer alle rijen en zet bij <b>Indeling van tabel</b> → <b>Hoogte</b> <b>3,5 cm</b>.",
            b: INDELING_TABEL({ hoogte: 1, uitleg: "Indeling van tabel → Hoogte (1)." }),
          },
          "Nu zijn de kaartjes in kolom 2 tot 5 mooie vierkantjes van 3,5 op 3,5 cm.",
        ],
        check: ["Alle 4 rijen zijn 3,5 cm hoog."],
        criterium: "Automatisch: alle rijen 3,5 cm hoog.",
      },
      {
        id: "B5",
        titel: "Maak de titel in kolom 1",
        nieuw: true,
        uitleg: [
          "Voeg de 4 cellen van kolom 1 samen.",
          "Typ in deze cel: <b>KERSTMEMORIE</b>.",
          {
            t: "<b>Nieuw:</b> wijzig de tekstrichting zodat de tekst van onder naar boven loopt: <b>Indeling van tabel</b> → <b>Tekstrichting</b>. Klik tot de tekst van onder naar boven staat.",
            b: INDELING_TABEL({ richting: 1, uitleg: "Indeling van tabel → Tekstrichting (1)." }),
          },
          "Maak de tekst <b>vet</b>, <b>20 pt</b> en zet hem horizontaal en verticaal in het midden.",
        ],
        check: ["Kolom 1 is één cel met KERSTMEMORIE van onder naar boven.", "Vet, 20 pt en in het midden."],
        criterium: "Automatisch: kolom 1 samengevoegd, tekst KERSTMEMORIE, tekstrichting van onder naar boven, vet, 20 pt, gecentreerd.",
      },
      {
        id: "B6",
        titel: "Plaats de 8 kerstprenten",
        uitleg: [
          "Download hieronder de 8 kerstprenten. Ze komen in je map Downloads.",
          "Klik in rij 1, kolom 2. Kies <b>Invoegen</b> → <b>Afbeeldingen</b> → <b>Dit apparaat</b> en kies <b>kerstboom.png</b>.",
          "Plaats zo de 8 prenten in <b>rij 1 en 2</b>: één prent per vakje.",
          "Geef elke prent een <b>hoogte van 2,5 cm</b> (Afbeeldingsindeling → Hoogte).",
          "Zorg dat alle prenten horizontaal en verticaal in het midden van hun vakje staan.",
        ],
        type: "prenten",
        bestanden: MEMO_PRENTEN,
        tip: "Selecteer rij 1 en 2 samen en klik één keer op Centreren bij Uitlijning. Dan staan alle prenten meteen in het midden.",
        check: ["In rij 1 en 2 staan 8 verschillende prenten.", "Elke prent is 2,5 cm hoog en staat in het midden."],
        criterium: "Automatisch: 8 prenten in rij 1 en 2, hoogte 2,5 cm, gecentreerd.",
      },
      {
        id: "B7",
        titel: "Typ de 8 woorden",
        uitleg: [
          "Typ in <b>rij 3 en 4</b> de 8 woorden die bij de prenten horen, één woord per vakje:",
          MEMO.map((m) => `<b>${m.woord}</b>`).join(" · "),
          "Zet de woorden niet onder hun prent, maar husselen mag: anders is het spel te makkelijk!",
          "Maak de woorden <b>vet</b> en <b>15 pt</b>. Zet ze horizontaal en verticaal in het midden.",
        ],
        check: ["De 8 woorden staan in rij 3 en 4, juist gespeld.", "Vet, 15 pt en in het midden."],
        criterium: "Automatisch: 8 juiste woorden in rij 3 en 4, vet, 15 pt, gecentreerd.",
      },
      {
        id: "B8",
        titel: "Kleur je kaartjes",
        uitleg: [
          "Geef kolom 1 een <b>donkergroene</b> opvulkleur en maak de tekst <b>wit</b>.",
          "Geef de prentkaartjes (rij 1 en 2) een <b>lichte</b> opvulkleur, bijvoorbeeld lichtgroen.",
          "Geef de woordkaartjes (rij 3 en 4) een <b>andere lichte</b> opvulkleur, bijvoorbeeld lichtgeel.",
        ],
        check: ["Kolom 1 is donkergroen met witte tekst.", "Prentkaartjes en woordkaartjes hebben elk een andere lichte kleur."],
        criterium: "Automatisch: kolom 1 donker met witte tekst, rij 1-2 en rij 3-4 elk een andere lichte kleur.",
      },
      {
        id: "B9",
        titel: "Knipranden: stippellijnen",
        nieuw: true,
        uitleg: [
          "Selecteer de hele tabel.",
          {
            t: "<b>Nieuw:</b> ga naar <b>Tabelontwerp</b>. Kies bij <b>Penstijl</b> een <b>stippellijn</b> en bij <b>Pendikte</b> <b>1½ pt</b>. Klik daarna op <b>Randen</b> → <b>Binnenranden</b>.",
            b: TABELONTWERP({ stijl: 1, dikte: 2, randen: 3, uitleg: "Penstijl stippellijn (1), Pendikte 1½ pt (2), Randen → Binnenranden (3)." }),
          },
          "Langs deze lijnen knip je straks de kaartjes uit.",
        ],
        check: ["Alle lijnen binnenin de tabel zijn stippellijnen van 1½ pt."],
        criterium: "Automatisch: alle binnenranden zijn stippellijnen van 1½ pt.",
      },
      {
        id: "B10",
        titel: "Een dikke buitenrand",
        uitleg: [
          "Selecteer de hele tabel.",
          "Kies bij <b>Penstijl</b> een <b>doorlopende lijn</b> en bij <b>Pendikte</b> <b>2¼ pt</b>. Klik op <b>Randen</b> → <b>Buitenranden</b>.",
        ],
        check: ["De buitenrand is een doorlopende lijn van 2¼ pt."],
        criterium: "Automatisch: de buitenranden zijn doorlopend en 2¼ pt dik.",
      },
      {
        id: "B11",
        titel: "Lever je memoriespel in",
        uitleg: [
          "Controleer met <b>Bestand</b> → <b>Afdrukken</b> of alles op 1 pagina past.",
          "Sluit Word. Klik hieronder op <b>Kies mijn Word-bestand</b> en kies je memoriespel.",
          "Lees de feedback, verbeter en kies je bestand opnieuw tot alles in orde is.",
        ],
        type: "docx",
        check: ["Alles past op 1 pagina.", "Ik heb mijn memoriespel laten nakijken en de feedback gelezen."],
        criterium: "Ingeleverd: je Word-bestand werd nagekeken.",
      },
    ],
  },

  // ───────────────────────────── MODULE 3: POWERPOINT ─────────────────────────────
  {
    id: "P",
    titel: "PowerPoint: klikbare infozuil Warme Kerst",
    kort: "PowerPoint",
    intro: "Je maakt een infozuil voor in de inkomhal: een klikbare PowerPoint over de kerstactie. Bezoekers klikken in een menu op een knop en krijgen uitleg. Er is ook een quizvraag. Net zoals bij de kleuterquiz gebruik je koppelingen, knoppen, muziek en de kiosk-modus, maar nu helemaal alleen.",
    voorbeeld: "infozuil",
    stappen: [
      {
        id: "P1",
        titel: "Maak je bestand en kies een ontwerp",
        uitleg: [
          "Open PowerPoint en kies <b>Lege presentatie</b>.",
          `Bewaar op OneDrive in <b>Informatica</b> → <b>Remediëring</b> met de naam <b>${KLAS}_Infozuil Warme Kerst_voornaam_achternaam</b>.`,
          "Kies bij <b>Ontwerpen</b> een ontwerp met een lichte achtergrond dat past bij de winter of bij kerst.",
        ],
        check: ["De bestandsnaam is juist.", "Ik heb een ontwerp gekozen."],
        criterium: "Automatisch: juiste bestandsnaam en een ander ontwerp dan het standaardontwerp.",
      },
      {
        id: "P2",
        titel: "Dia 1: de titeldia",
        uitleg: [
          "Typ als titel <b>Warme Kerst</b>.",
          "Typ in de ondertitel je <b>voornaam en achternaam</b>.",
          "Voeg een vorm in (Invoegen → Vormen), bijvoorbeeld een afgeronde rechthoek, en typ erin <b>Start</b>. De koppeling maak je later.",
        ],
        check: ["Titel Warme Kerst, mijn naam en een Start-knop staan op dia 1."],
        criterium: "Automatisch: titel, naam en een knop op dia 1.",
      },
      {
        id: "P3",
        titel: "Dia 2: het menu",
        uitleg: [
          "Voeg een nieuwe dia toe met de indeling <b>Alleen titel</b>. Typ als titel <b>Hoe help jij?</b>",
          "Maak 5 knoppen (vormen) en typ erin: <b>Wat geef je?</b> · <b>Waar breng je het?</b> · <b>Wanneer?</b> · <b>Waarom?</b> · <b>Quiz</b>",
          "Geef de knoppen allemaal dezelfde vorm en kleur. Lijn ze netjes uit (Vormopmaak → Uitlijnen).",
        ],
        check: ["Dia 2 heet Hoe help jij? en heeft 5 knoppen met de juiste tekst."],
        criterium: "Automatisch: titel Hoe help jij? en 5 knoppen met de juiste tekst.",
      },
      {
        id: "P4",
        titel: "Dia 3 tot 6: de infodia's",
        uitleg: [
          "Maak 4 dia's met de indeling <b>Titel en object</b>. Typ de titel en de 2 zinnen hieronder over. Kopiëren kan niet: typ zelf.",
          "Download hieronder de prenten. Zet op elke infodia de passende prent (Invoegen → Afbeeldingen → Dit apparaat).",
        ],
        type: "infoteksten",
        bestanden: PPT_PRENTEN.filter((p) => ["boodschappen.png", "doos.png", "kalender.png", "hart.png"].includes(p.naam)),
        check: ["4 infodia's met de juiste titel, 2 zinnen en een prent."],
        criterium: "Automatisch: 4 infodia's met de juiste titel, de 2 zinnen en een prent.",
      },
      {
        id: "P5",
        titel: "Dia 7 tot 10: quiz en slot",
        uitleg: [
          "Dia 7: indeling <b>Alleen titel</b>, titel <b>Wat mag je meebrengen?</b> Zet er 3 prenten op: <b>conserven</b> (juist), <b>ijsje</b> en <b>verse vis</b> (fout). Download ze hieronder.",
          "Dia 8: titel <b>Goed zo!</b> met een zin waarom: <b>Conserven blijven lang goed.</b> Zet er een knop <b>Verder</b> op.",
          "Dia 9: titel <b>Oei, probeer nog eens!</b> met een knop <b>Nog eens</b>.",
          "Dia 10: titel <b>Bedankt!</b> met een knop <b>Opnieuw</b>.",
          "Je presentatie heeft nu 10 dia's.",
        ],
        type: "prenten",
        bestanden: PPT_PRENTEN.filter((p) => ["conserven.png", "ijsje.png", "verse vis.png"].includes(p.naam)),
        check: ["Dia 7 is de quizvraag met 3 prenten.", "Dia 8 Goed zo!, dia 9 Oei en dia 10 Bedankt! staan in die volgorde."],
        criterium: "Automatisch: 10 dia's, quizdia met 3 prenten, Goed zo!, Oei en Bedankt! in de juiste volgorde.",
      },
      {
        id: "P6",
        titel: "Koppel het menu",
        uitleg: [
          "Ga naar dia 2. Klik op de knop <b>Wat geef je?</b> en kies <b>Invoegen</b> → <b>Koppeling</b> → <b>Plaats in dit document</b>.",
          "Kies de dia <b>3. Wat geef je?</b> en klik op <b>OK</b>.",
          "Koppel zo ook de andere knoppen: Waar breng je het? → dia 4, Wanneer? → dia 5, Waarom? → dia 6, Quiz → dia 7.",
          "Koppel ook de <b>Start</b>-knop op dia 1 aan dia 2.",
        ],
        check: ["De 5 menuknoppen en de Start-knop gaan naar de juiste dia."],
        criterium: "Automatisch: Start → dia 2 en elke menuknop → de juiste dia.",
      },
      {
        id: "P7",
        titel: "Terug naar het menu",
        uitleg: [
          "Op elke infodia (dia 3 tot 6) moet je terug naar het menu kunnen.",
          "Zet op dia 3 een knop met de tekst <b>Menu</b> en koppel hem aan dia 2 (Invoegen → Koppeling → Plaats in dit document).",
          "Kopieer de knop (Ctrl + C) en plak hem op dia 4, 5 en 6 (Ctrl + V). De koppeling gaat mee!",
        ],
        check: ["Op dia 3, 4, 5 en 6 staat een knop die terug naar het menu gaat."],
        criterium: "Automatisch: op elke infodia een knop naar dia 2.",
      },
      {
        id: "P8",
        titel: "Laat de quiz werken",
        uitleg: [
          "Dia 7: koppel de prent <b>conserven</b> aan dia 8 (Goed zo!). Koppel <b>ijsje</b> en <b>verse vis</b> aan dia 9 (Oei).",
          "Dia 8: koppel de knop <b>Verder</b> aan dia 10 (Bedankt!).",
          "Dia 9: klik op de knop <b>Nog eens</b>. Kies <b>Invoegen</b> → <b>Actie</b> → <b>Hyperlink naar</b> → <b>Laatst weergegeven dia</b>.",
          "Dia 10: koppel de knop <b>Opnieuw</b> aan dia 1.",
        ],
        check: ["Juist → Goed zo!, fout → Oei.", "Verder, Nog eens en Opnieuw werken."],
        criterium: "Automatisch: prenten, Verder, Nog eens (laatst weergegeven dia) en Opnieuw gaan naar de juiste dia.",
      },
      {
        id: "P9",
        titel: "Kerstmuziek op de achtergrond",
        nieuw: true,
        uitleg: [
          "Download hieronder <b>kerstmuziek.wav</b>.",
          "Ga naar dia 1. Kies <b>Invoegen</b> → <b>Audio</b> → <b>Audio op mijn pc</b> en kies kerstmuziek.wav.",
          "<b>Nieuw:</b> klik op het luidsprekertje. Ga naar het tabblad <b>Afspelen</b> en klik op <b>Afspelen op achtergrond</b>. De muziek start nu vanzelf, speelt door op alle dia's, herhaalt en het luidsprekertje is onzichtbaar tijdens de voorstelling.",
        ],
        type: "prenten",
        bestanden: PPT_PRENTEN.filter((p) => p.soort === "wav"),
        check: ["Op dia 1 staat de kerstmuziek, ingesteld op Afspelen op achtergrond."],
        criterium: "Automatisch: audio op dia 1 die automatisch start, verborgen is en op alle dia's doorspeelt.",
      },
      {
        id: "P10",
        titel: "Overgang en kiosk-modus",
        uitleg: [
          "Kies bij <b>Overgangen</b> een rustige overgang en klik op <b>Op alles toepassen</b>.",
          "Ga naar <b>Diavoorstelling</b> → <b>Diavoorstelling instellen</b> en kies <b>Doorlopend in kiosk</b>. Zo kan een bezoeker alleen nog op je knoppen klikken.",
          "Test je infozuil: druk op <b>F5</b> en probeer elke knop.",
        ],
        check: ["Alle dia's hebben dezelfde overgang.", "De kiosk-modus staat aan en alle knoppen werken."],
        criterium: "Automatisch: dezelfde overgang op alle dia's en kiosk-modus aan.",
      },
      {
        id: "P11",
        titel: "Lever je infozuil in",
        uitleg: [
          "Sluit PowerPoint. Klik hieronder op <b>Kies mijn PowerPoint-bestand</b>.",
          "Lees de feedback, verbeter en kies je bestand opnieuw tot alles in orde is.",
        ],
        type: "pptx",
        check: ["Ik heb mijn infozuil laten nakijken en de feedback gelezen."],
        criterium: "Ingeleverd: je PowerPoint werd nagekeken.",
      },
    ],
  },
];
