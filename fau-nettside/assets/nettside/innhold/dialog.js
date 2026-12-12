import { ikonSvg } from "../ikoner.js";

export const kort = t => [
  { tittel: t("dialog.side.vis-interesse"), tekst: t("dialog.side.hva-er-det-beste") },
  { tittel: t("dialog.side.spilling"), tekst: t("dialog.side.hvem-spiller-du-sammen") },
  { tittel: t("dialog.side.skjermtid"), tekst: t("dialog.side.hva-synes-du-er") },
  { tittel: t("dialog.side.sosiale-medier"), tekst: t("dialog.side.tror-du-folk-viser") },
  { tittel: t("dialog.side.inkludering"), tekst: t("dialog.side.er-det-noen-som") },
  { tittel: t("dialog.side.bildedeling"), tekst: t("dialog.side.hva-ville-du-gjort") },
  { tittel: t("dialog.side.apper"), tekst: t("dialog.side.hvilke-apper-bruker-vennene") },
  { tittel: t("dialog.side.nettprat"), tekst: t("dialog.side.hva-ville-du-blitt") },
  { tittel: t("dialog.side.kveldsro"), tekst: t("dialog.side.nar-legge-bort-skjermen") },
  { tittel: t("dialog.side.kildekritikk"), tekst: t("dialog.side.vet-du-hvordan-man") },
  { tittel: t("dialog.side.trygghet"), tekst: t("dialog.side.vet-du-at-du") },
  { tittel: t("dialog.side.rollemodell"), tekst: t("dialog.side.snu-den-mot-deg") },
];

function situasjon(t, tittel, barnet, svar, nesteSteg = "") {
  return `
    <details class="acc">
      <summary>${tittel}</summary>
      <div class="acc-body">
        <p><strong>${t("dialog.hva-kan-du-si.barnet")}</strong> ${barnet}</p>
        <p><strong>${t("dialog.hva-kan-du-si.du-kan-si")}</strong> ${svar}</p>
        ${nesteSteg ? `<p>${nesteSteg}</p>` : ""}
      </div>
    </details>
  `;
}

export default t => ({
  slug: "dialog",
  meny: t("dialog.side.dialog"),
  title: t("dialog.side.dialog"),
  etikett: t("dialog.side.snakk-sammen"),
  intro_html: `<p>${t("dialog.side.ingress")}</p>`,
  sections: [
    {
      id: "trekk-et-samtalekort",
      ikon: "ik-kortstokk",
      heading: t("dialog.trekk-et-samtalekort.trekk-et-samtalekort"),
      body_html: `
        <p>${t("dialog.trekk-et-samtalekort.bruk-kortet")}</p>
        {{KORTSTOKK}}
      `
    },
    {
      id: "gode-samtaler-om-skjerm",
      ikon: "ik-samtale",
      heading: t("dialog.gode-samtaler-om-skjerm.gode-samtaler-om-skjerm"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon">${ikonSvg("ik-boble")}</span><strong>${t("dialog.gode-samtaler-om-skjerm.spor-og-lytt")}</strong><span>${t("dialog.gode-samtaler-om-skjerm.spor-hva-barnet-liker")}</span>
          </li>
          <li><span class="tp-ikon">${ikonSvg("ik-spill")}</span><strong>${t("dialog.gode-samtaler-om-skjerm.la-barnet-vise-deg")}</strong><span>${t("dialog.gode-samtaler-om-skjerm.se-pa-sammen")}</span>
          </li>
          <li><span class="tp-ikon">${ikonSvg("ik-livboye")}</span><strong>${t("dialog.gode-samtaler-om-skjerm.gjor-det-trygt-a-fortelle")}</strong><span>${t("dialog.gode-samtaler-om-skjerm.takk-barnet-for-a-fortelle")}</span>
          </li>
        </ul>
      `
    },
    {
      id: "samtaleapnere-slik-kan-du-svare-barnet",
      ikon: "ik-lyspaere",
      heading: t("dialog.hva-kan-du-si.tittel"),
      body_html: `
        ${situasjon(t,
          t("dialog.hva-kan-du-si.smarttelefon"),
          t("dialog.hva-kan-du-si.smarttelefon-barn"),
          t("dialog.hva-kan-du-si.smarttelefon-svar"),
          t("dialog.hva-kan-du-si.smarttelefon-neste")
        )}
        ${situasjon(t,
          t("dialog.hva-kan-du-si.skjermtid"),
          t("dialog.hva-kan-du-si.skjermtid-barn"),
          t("dialog.hva-kan-du-si.skjermtid-svar"),
          t("dialog.hva-kan-du-si.skjermtid-neste")
        )}
        ${situasjon(t,
          t("dialog.hva-kan-du-si.utenfor"),
          t("dialog.hva-kan-du-si.utenfor-barn"),
          t("dialog.hva-kan-du-si.utenfor-svar"),
          t("dialog.hva-kan-du-si.utenfor-neste")
        )}
        ${situasjon(t,
          t("dialog.hva-kan-du-si.aldersgrenser"),
          t("dialog.hva-kan-du-si.aldersgrenser-barn"),
          t("dialog.hva-kan-du-si.aldersgrenser-svar"),
          `${t("dialog.hva-kan-du-si.aldersgrenser-neste")} <a href="#/digital-veileder/rad-2">${t("digital-veileder.seks-rad-fra-fau.les-radet-om-aldersgrenser")}</a>.`
        )}
        ${situasjon(t,
          t("dialog.hva-kan-du-si.ubehagelig"),
          t("dialog.hva-kan-du-si.ubehagelig-barn"),
          t("dialog.hva-kan-du-si.ubehagelig-svar"),
          `<a href="#/digital-veileder/fa-hjelp-hvis-noe-har-skjedd-pa-nett">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.fa-hjelp-hvis-noe")}</a>`
        )}
      `
    }
  ]
});
