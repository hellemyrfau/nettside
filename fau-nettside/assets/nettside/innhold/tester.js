export const QUIZ = [
  { spm: "Hvor gammel må man være for å opprette egen Snapchat-konto?", alternativer: [11, 13, 16, 18], riktig: 1,
    forklaring: "13-årsgrensen gjelder de fleste sosiale medier og kommer fra personvernreglene – plattformene får ikke samle inn opplysninger om yngre barn. Den er altså ingen garanti for at innholdet passer for en 13-åring." },
  { spm: "TikTok har 13-årsgrense – men hvor gammel må man være for å sende direktemeldinger der?", alternativer: [13, 15, 16, 18], riktig: 2,
    forklaring: "TikTok krever 16 år for direktemeldinger og hele 18 år for LIVE-sendinger. Enkeltfunksjoner kan altså ha strengere grenser enn selve appen." },
  { spm: "Hvilken PEGI-aldersgrense har Fortnite?", alternativer: [3, 7, 12, 16], riktig: 2,
    forklaring: "Fortnite har PEGI 12, med merknad om vold og kjøp i spillet." },
  { spm: "Hva er PEGI-merkingen til Roblox?", alternativer: ["3 år", "7 år", "12 år", "Ingen tallgrense"], riktig: 3,
    forklaring: "Roblox er fullt av innhold laget av brukerne og får derfor ingen tallgrense hos PEGI – bare merket «foreldreveiledning anbefales». Roblox er nå større enn TikTok blant norske barn." },
  { spm: "Hvilken PEGI-aldersgrense har Minecraft?", alternativer: [3, 7, 12, 16], riktig: 1,
    forklaring: "Minecraft har PEGI 7, med merknad om mild vold og noen skumle scener." },
  { spm: "Hvor mange norske 9–10-åringer har egen mobiltelefon?", alternativer: ["47 %", "67 %", "87 %"], riktig: 2,
    forklaring: "87 % ifølge Medietilsynets «Barn og medier 2026» – faktisk en nedgang fra 93 % i 2024. Å vente er blitt vanligere." },
  { spm: "Har Norge i dag en lov om aldersgrense for sosiale medier?", alternativer: ["Ja – 15 år", "Ja – 16 år", "Nei – et forslag er til behandling"], riktig: 2,
    forklaring: "Regjeringen har foreslått en aldersgrense og sendte forslaget på høring i 2026, men ingen lov er vedtatt ennå (per september 2026). I dag gjelder plattformenes egen 13-årsgrense." },
  { spm: "Hva anbefaler Helsedirektoratet som maks skjermtid på fritiden for barn 6–12 år?", alternativer: ["En halv til én time om dagen", "1–1,5 timer om dagen", "2–3 timer om dagen", "De har ingen anbefaling"], riktig: 1,
    forklaring: "Rådet er maks 1–1,5 timer daglig på fritiden, gjerne mindre – og skjermfri siste time før leggetid, skjermfritt soverom og skjermfrie måltider." },
];

export const MOBILTEST = [
  { spm: "Har dere snakket med de andre foreldrene i klassen om mobil?", tips: "FAUs råd 3: Lag felles kjøreregler i klassen – da står ingen alene." },
  { spm: "Har dere sjekket aldersgrensene på appene barnet vil ha?", tips: "FAUs råd 2: Forhold dere til aldersgrenser. Quizen øverst på siden hjelper." },
  { spm: "Er dere enige hjemme om når og hvor mobilen kan brukes?", tips: "FAUs råd 4: Ha skjermfrie tider – avtal det før mobilen er i hus." },
  { spm: "Vet dere hvor mobilen skal sove om natta?", tips: "FAUs råd 4: Skjermfri natt – mobilen sover utenfor soverommet." },
  { spm: "Tør barnet å fortelle deg når noe går galt på nett?", tips: "FAUs råd 6: Gjør det trygt å fortelle – lytt rolig, uten å straffe." },
  { spm: "Kommer du til å vise interesse for det barnet gjør på mobilen?", tips: "FAUs råd 5: Vis interesse for barnets digitale liv – spill og se sammen." }
];

export default {
  slug: "tester",
  meny: "Test deg selv",
  title: "Test deg selv",
  etikett: "Prøv selv",
  intro_html: `
    <p>Lær noe nytt på to minutter – og få noe å snakke om ved middagsbordet.</p>
  `,
  sections: [
    {
      id: "kan-du-aldersgrensene",
      ikon: "ik-spm",
      heading: "Kan du aldersgrensene?",
      body_html: `
        <p>Sosiale medier og spill har aldersgrenser – test hvor godt du kjenner dem, og les mer i <a href="#/digital-veileder">Digital hverdag</a>.</p>
        {{QUIZ}}
      `
    },
    {
      id: "klar-for-egen-mobil",
      ikon: "ik-mobil",
      heading: "Klar for egen mobil?",
      body_html: `
        <p>Vurderer dere barnets første mobil, hjelper denne selvtesten dere å se om dere er klare – og hva dere bør avtale først.</p>
        {{MOBILTEST}}
      `
    }
  ]
};
