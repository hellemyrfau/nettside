import { ikonSvg } from "../ikoner.js";
import { moteSeksjon } from "./motedata.js";

const skoletelefon = "38 01 98 00";
const skoleepost = "post.hellemyr.skole@kristiansand.kommune.no";

const andre = "andre-mater-a-na-fau-pa";

export default t => ({
  slug: "kontakt",
  meny: t("kontakt.side.kontakt"),
  title: t("kontakt.side.ta-kontakt"),
  intro_html: `
    <p>${t("kontakt.side.velg-det-som-passer")}</p>
  `,
  sections: [
    {
      id: "hva-gjelder-det",
      ikon: "ik-konvolutt",
      heading: t("kontakt.hva-gjelder-det.hva-gjelder-det"),
      lenker: [
        { id: "hva-gjelder-det", heading: t("kontakt.hva-gjelder-det.hva-gjelder-det") },
        { id: andre, heading: t("kontakt.andre-mater-a-na-fau-pa.andre-ma-ter-a") }
      ],
      body_html: `
        <div class="valgkort">
          <div class="valg valg-fau">
            <span class="valg-ikon">${ikonSvg("ik-boble")}</span>
            <h3>${t("felles.meld-sak")}</h3>
            <span>${t("kontakt.hva-gjelder-det.ide-er-bekymringer-og")}</span>
            <button type="button" class="knapp" data-sak>${t("kontakt.meld-inn")}</button>
            <details class="acc" id="${andre}">
              <summary>${t("kontakt.andre-mater-a-na-fau-pa.andre-ma-ter-a")}</summary>
              <div class="acc-body kontaktlenker">
                <a href="#/klassen/for-klassekontakter">${ikonSvg("ik-folk")}<span>${t("kontakt.andre-mater-a-na-fau-pa.klassekontakten")}<small>${t("kontakt.andre-mater-a-na-fau-pa.saken-ga-r-videre")}</small></span></a>
                <a href="#/hjem/hvem-sitter-i-fau">${ikonSvg("ik-boble")}<span>${t("kontakt.representant")}<small>${t("kontakt.finn-representant")}</small></span></a>
                <a href="#/hjem/${moteSeksjon}">${ikonSvg("ik-kalender")}<span>${t("kontakt.andre-mater-a-na-fau-pa.fau-motene")}<small>${t("kontakt.andre-mater-a-na-fau-pa.se-moteplanen")}</small></span></a>
              </div>
            </details>
          </div>
          <div class="valg">
            <span class="valg-ikon">${ikonSvg("ik-konvolutt")}</span>
            <h3>${t("kontakt.hva-gjelder-det.kontakt-skolen")}</h3>
            <span>${t("kontakt.skole.kontaktlaerer")}</span>
            <div class="kontaktlenker">
              <a href="https://www.kristiansand.kommune.no/vfs">${ikonSvg("ik-boble")}<span><bdi>Flyt foresatt</bdi><small>${t("kontakt.skole.flyt")}</small></span></a>
              <a href="https://foresatt.visma.no/kristiansand">${ikonSvg("ik-dokument")}<span><bdi>Foresattportalen</bdi><small>${t("kontakt.skole.permisjon")}</small></span></a>
              <a href="tel:+47${skoletelefon.replace(/\s/g, "")}">${ikonSvg("ik-mobil")}<bdi dir="ltr">${skoletelefon}</bdi></a>
              <a href="mailto:${skoleepost}">${ikonSvg("ik-konvolutt")}<bdi dir="ltr">${skoleepost.replace("@", "@<wbr>")}</bdi></a>
            </div>
            <a href="https://www.minskole.no/hellemyr/Underside/18583">${t("kontakt.hva-gjelder-det.se-hvem-du-kontakter")}</a>
          </div>
        </div>
      `
    },
    {
      id: "slik-gar-saken-din-videre",
      ikon: "ik-kompass",
      heading: t("kontakt.slik-gar-saken-din-videre.slik-ga-r-saken"),
      body_html: `
        <div class="stabel">
          <div class="stabel-kort"><span class="raad-nr">1</span>
            <h3>${t("kontakt.sak.les")}</h3>
            <p>${t("kontakt.sak.mottak")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">2</span>
            <h3>${t("kontakt.sak.oppfolging")}</h3>
            <p>${t("kontakt.sak.muligheter")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">3</span>
            <h3>${t("kontakt.sak.kontakt")}</h3>
            <p>${t("kontakt.sak.epost")}</p>
          </div>
        </div>
      `
    }
  ]
});
