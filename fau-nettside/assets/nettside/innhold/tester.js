export const quiz = t => [
  { spm: t("tester.side.hvor-gammel-ma-man"), alternativer: [11, 13, 16, 18], riktig: 1,
    forklaring: t("tester.side.13-a-rsgrensen-gjelder") },
  { spm: t("tester.side.tiktok-har-13-a"), alternativer: [13, 15, 16, 18], riktig: 2,
    forklaring: t("tester.side.tiktok-krever-16-a") },
  { spm: t("tester.side.hvilken-pegi-aldersgrense-har"), alternativer: [t("tester.side.7-a-r"), 12, 16, t("tester.side.ingen-tallgrense")], riktig: 3,
    forklaring: t("tester.side.fortnite-merking") },
  { spm: t("tester.side.hva-er-pegi-merkingen"), alternativer: [t("tester.side.3-a-r"), t("tester.side.7-a-r"), t("tester.side.12-a-r"), t("tester.side.ingen-tallgrense")], riktig: 3,
    forklaring: t("tester.side.roblox-er-fullt-av") },
  { spm: t("tester.side.hvilken-pegi-aldersgrense-har-2"), alternativer: [t("tester.side.3-a-r"), t("tester.side.7-a-r"), 12, 16], riktig: 1,
    forklaring: t("tester.side.minecraft-har-pegi-7") },
  { spm: t("tester.side.hvor-mange-norske-9"), alternativer: [t("tester.side.47"), t("tester.side.67"), t("tester.side.87")], riktig: 2,
    forklaring: t("tester.side.87-ifolge-medietilsynets-barn") },
  { spm: t("tester.side.aldersforslag-2026"), alternativer: [13, 15, 16], riktig: 2,
    forklaring: t("felles.aldersgrense-forslag") },
  { spm: t("tester.side.hva-anbefaler-helsedirektoratet-som"), alternativer: [t("tester.side.en-halv-til-e"), t("tester.side.1-1-5-timer"), t("tester.side.2-3-timer-om"), t("tester.side.de-har-ingen-anbefaling")], riktig: 1,
    forklaring: t("tester.side.ra-det-er-maks") },
];

export const mobiltest = t => [
  { spm: t("tester.side.har-dere-snakket-med"), tips: t("tester.side.faus-ra-d-3"), rad: 3 },
  { spm: t("tester.side.har-dere-sjekket-aldersgrensene"), tips: t("tester.side.faus-ra-d-2"), rad: 2 },
  { spm: t("tester.side.er-dere-enige-hjemme"), tips: t("tester.side.faus-ra-d-4"), rad: 4 },
  { spm: t("tester.side.vet-dere-hvor-mobilen"), tips: t("tester.side.faus-ra-d-4-2"), rad: 4 },
  { spm: t("tester.side.tor-barnet-a-fortelle"), tips: t("tester.side.faus-ra-d-6"), rad: 6 },
  { spm: t("tester.side.kommer-du-til-a"), tips: t("tester.side.faus-ra-d-5"), rad: 5 }
];

export default t => ({
  slug: "tester",
  meny: t("tester.side.test-deg-selv"),
  title: t("tester.side.test-deg-selv"),
  etikett: t("tester.side.prov-selv"),
  intro_html: `
    <p>${t("tester.side.laer-noe-nytt-pa")}</p>
  `,
  sections: [
    {
      id: "kan-du-aldersgrensene",
      ikon: "ik-spm",
      heading: t("tester.kan-du-aldersgrensene.kan-du-aldersgrensene"),
      body_html: `
        <p>${t("tester.kan-du-aldersgrensene.sosiale-medier-og-spill")} <a href="#/digital-veileder/rad-2">${t("digital-veileder.seks-rad-fra-fau.les-radet-om-aldersgrenser")}</a>.</p>
        {{QUIZ}}
      `
    },
    {
      id: "klar-for-egen-mobil",
      ikon: "ik-mobil",
      heading: t("tester.klar-for-egen-mobil.klar-for-egen-mobil"),
      body_html: `
        <p>${t("tester.klar-for-egen-mobil.vurderer-dere-barnets-forste")}</p>
        {{MOBILTEST}}
      `
    }
  ]
});
