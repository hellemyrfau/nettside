export const kort = t => [
  { tittel: t("dialog.side.vis-interesse"), tekst: t("dialog.side.hva-er-det-beste") },
  { tittel: t("dialog.side.spilling"), tekst: t("dialog.side.hvem-spiller-du-sammen") },
  { tittel: t("dialog.side.skjermtid"), tekst: t("dialog.side.hva-synes-du-er") },
  { tittel: t("dialog.side.sosiale-medier"), tekst: t("dialog.side.tror-du-folk-viser") },
  { tittel: t("dialog.side.inkludering"), tekst: t("dialog.side.er-det-noen-som") },
  { tittel: t("dialog.side.bildedeling"), tekst: t("dialog.side.hva-ville-du-gjort") },
  { tittel: t("dialog.side.kartlegging"), tekst: t("dialog.side.hvilke-apper-bruker-vennene") },
  { tittel: t("dialog.side.nettprat"), tekst: t("dialog.side.hva-ville-du-blitt") },
  { tittel: t("dialog.side.kveldsro"), tekst: t("dialog.side.na-r-pa-kvelden") },
  { tittel: t("dialog.side.kildekritikk"), tekst: t("dialog.side.vet-du-hvordan-man") },
  { tittel: t("dialog.side.trygghet"), tekst: t("dialog.side.vet-du-at-du") },
  { tittel: t("dialog.side.rollemodell"), tekst: t("dialog.side.snu-den-mot-deg") },
];

export default t => ({
  slug: "dialog",
  meny: t("dialog.side.dialog"),
  title: t("dialog.side.dialog"),
  etikett: t("dialog.side.snakk-sammen"),
  intro_html: `
    <p>${t("dialog.side.gode-samtaler-hjemme-gjor")}</p>
    <p>${t("dialog.side.her-finner-du-samtalekort")}</p>
  `,
  sections: [
    {
      id: "trekk-et-samtalekort",
      heading: t("dialog.trekk-et-samtalekort.trekk-et-samtalekort"),
      body_html: `
        <p>${t("dialog.trekk-et-samtalekort.ett-kort-ett-sporsma")}</p>
        {{KORTSTOKK}}
      `
    },
    {
      id: "gode-samtaler-om-skjerm",
      heading: t("dialog.gode-samtaler-om-skjerm.gode-samtaler-om-skjerm"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>${t("dialog.gode-samtaler-om-skjerm.spor-og-lytt")}</strong><span>${t("dialog.gode-samtaler-om-skjerm.som-om-skoledagen-uten")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-spill"/></svg></span><strong>${t("dialog.gode-samtaler-om-skjerm.vaer-med")}</strong><span>${t("dialog.gode-samtaler-om-skjerm.se-eller-spill-sammen")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-livboye"/></svg></span><strong>${t("dialog.gode-samtaler-om-skjerm.gjor-det-trygt")}</strong><span>${t("dialog.gode-samtaler-om-skjerm.aldri-straff-for-a")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("dialog.gode-samtaler-om-skjerm.lag-avtalene-sammen-og")}</p>
      `
    },
    {
      id: "samtaleapnere-slik-kan-du-svare-barnet",
      heading: t("dialog.samtaleapnere-slik-kan-du-svare-barnet.samtalea-pnere-slik-kan"),
      body_html: `
        <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.trykk-pa-situasjonen-som")}</p>
        <details class="acc">
          <summary>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.barnet-mitt-onsker-seg")}</summary>
          <div class="acc-body">
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.pust-med-magen-det")}</p>
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.sier-dere-ja-lag")}</p>
            <p><strong>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.samtalea-pner")}</strong> ${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.hva-har-du-mest")}</p>
          </div>
        </details>
        <details class="acc">
          <summary>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.vi-krangler-om-skjermtid")}</summary>
          <div class="acc-body">
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.det-gjor-de-fleste")}</p>
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.varsle-i-god-tid")}</p>
            <p><strong>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.samtalea-pner")}</strong> ${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.hva-synes-du-er")}</p>
          </div>
        </details>
        <details class="acc">
          <summary>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.jeg-tror-barnet-mitt")}</summary>
          <div class="acc-body">
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.ta-det-pa-alvor")}</p>
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.kontakt-kontaktlaereren-hvis-det")}</p>
            <p><strong>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.samtalea-pner")}</strong> ${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.hvordan-er-stemningen-i")}</p>
          </div>
        </details>
        <details class="acc">
          <summary>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.noe-ubehagelig-har-skjedd")}</summary>
          <div class="acc-body">
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.pust-rolig-og-takk")}</p>
            <p>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.kontakt-skolen-hvis-det")} <a href="#/digital-veileder/fa-hjelp-hvis-noe-har-skjedd-pa-nett">${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.digital-hverdag")}</a>.</p>
            <p><strong>${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.samtalea-pner")}</strong> ${t("dialog.samtaleapnere-slik-kan-du-svare-barnet.sa-bra-at-du")}</p>
          </div>
        </details>
      `
    }
  ]
});
