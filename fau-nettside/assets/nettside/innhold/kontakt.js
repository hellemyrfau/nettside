import { moteSeksjon } from "./motedata.js";

const skoletelefon = "38 01 98 00";
const skoleepost = "post.hellemyr.skole@kristiansand.kommune.no";

export default t => ({
  slug: "kontakt",
  meny: t("kontakt.side.kontakt"),
  title: t("kontakt.side.ta-kontakt"),
  etikett: t("kontakt.side.kontakt"),
  intro_html: `
    <p>${t("kontakt.side.velg-det-som-passer")}</p>
  `,
  sections: [
    {
      id: "hva-gjelder-det",
      ikon: "ik-konvolutt",
      heading: t("kontakt.hva-gjelder-det.hva-gjelder-det"),
      body_html: `
        <div class="valgkort"><button type="button" class="valg" data-sak><span class="valg-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>${t("felles.meld-sak")}</strong><span>${t("kontakt.hva-gjelder-det.ide-er-bekymringer-og")}</span><em>${t("kontakt.hva-gjelder-det.trykk-her-for-a")}</em></button><a class="valg" href="https://www.minskole.no/hellemyr/Underside/18583"><span class="valg-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-konvolutt"/></svg></span><strong>${t("kontakt.hva-gjelder-det.kontakt-skolen")}</strong><span>${t("kontakt.hva-gjelder-det.fravaer-permisjon-enkeltelever-og", skoletelefon, skoleepost)}</span><em>${t("kontakt.hva-gjelder-det.se-hvem-du-kontakter")}</em></a>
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
            <h3>${t("kontakt.slik-gar-saken-din-videre.du-sender")}</h3>
            <p>${t("kontakt.slik-gar-saken-din-videre.tre-korte-steg-navn")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">2</span>
            <h3>${t("kontakt.slik-gar-saken-din-videre.fau-leser-saken")}</h3>
            <p>${t("kontakt.slik-gar-saken-din-videre.fau-representantene-leser-alle")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">3</span>
            <h3>${t("kontakt.slik-gar-saken-din-videre.saken-tas-opp")}</h3>
            <p>${t("kontakt.slik-gar-saken-din-videre.pa-neste-fau-mote")} <a href="https://www.minskole.no/hellemyr/Underside/20327">${t("kontakt.slik-gar-saken-din-videre.samarbeidsutvalget")}</a> ${t("kontakt.slik-gar-saken-din-videre.hvis-det-trengs")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">4</span>
            <h3>${t("kontakt.slik-gar-saken-din-videre.ved-behov-tar-vi")}</h3>
            <p>${t("kontakt.slik-gar-saken-din-videre.har-du-lagt-igjen")}</p>
          </div>
        </div>
      `
    },
    {
      id: "andre-mater-a-na-fau-pa",
      ikon: "ik-folk",
      heading: t("kontakt.andre-mater-a-na-fau-pa.andre-ma-ter-a"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>${t("kontakt.andre-mater-a-na-fau-pa.klassekontakten")}</strong><span>${t("kontakt.andre-mater-a-na-fau-pa.saken-ga-r-videre")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>${t("kontakt.andre-mater-a-na-fau-pa.spond")}</strong><span>${t("kontakt.andre-mater-a-na-fau-pa.klassens-egen-foreldregruppe")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-kalender"/></svg></span><strong>${t("kontakt.andre-mater-a-na-fau-pa.fau-motene")}</strong><span><a href="#/hjem/${moteSeksjon}">${t("kontakt.andre-mater-a-na-fau-pa.se-moteplanen")}</a></span>
          </li>
        </ul>
        <p class="tp-setning">${t("kontakt.andre-mater-a-na-fau-pa.skolens-egen-kanal-til")}</p>
      `
    }
  ]
});
