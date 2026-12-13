import { ikonSvg } from "../ikoner.js";
import { pdfListe } from "../ressurser.js";

function lesMer(t, sprak) {
  const lenker = [
    {
      id: "dokumenter-om-smarttelefon",
      heading: t("digital-veileder.dokumenter-om-smarttelefon.dokumenter-om-smarttelefon"),
      body_html: `
        <p>${t("digital-veileder.dokumenter-om-smarttelefon.skriv-du-kan-laste")}</p>
        ${pdfListe(t, sprak, [
          ["smarttelefon", t("digital-veileder.dokumenter-om-smarttelefon.smarttelefon-i-barneskolen")],
          ["klassevalg", t("digital-veileder.dokumenter-om-smarttelefon.info-og-valg-om")]
        ])}
      `
    },
    {
      id: "vi-er-ikke-alene",
      heading: t("digital-veileder.vi-er-ikke-alene.vi-er-ikke-alene"),
      body_html: `
        <ul id="du-er-i-godt-selskap">
          <li><strong>${t("digital-veileder.vi-er-ikke-alene.sjostrand-skole-i-kristiansand")}</strong> ${t("digital-veileder.vi-er-ikke-alene.fau-og-samarbeidsutvalget-der")}
            ${pdfListe(t, sprak, [
              ["sjostrand", t("digital-veileder.vi-er-ikke-alene.sjostrand-skoles-digitale-veileder") + " (2024)"]
            ])}
            <a class="kilde" href="https://www.nrk.no/sorlandet/tiltakene-hjelper_-_-faerre-smarttelefoner-blant-elevene-1.18011646">${t("digital-veileder.vi-er-ikke-alene.nrk-sorlandet")}</a> (08.09.2026)
          </li>
          <li>${t("digital-veileder.vi-er-ikke-alene.foreldrenettverk")} <a class="kilde" href="https://www.smarttelefonfribarndom.no/fauvedtak">${t("digital-veileder.vi-er-ikke-alene.smarttelefonfri-barndom")}</a></li>
          <li>${t("digital-veileder.vi-er-ikke-alene.mobiltilgang")} <a class="kilde" href="https://www.medietilsynet.no/fakta/rapporter/barn-og-medier/2026/barn-og-medier-26/">${t("digital-veileder.kilder.medietilsynet-barn-og-medier")}</a></li>
          <li>${t("digital-veileder.vi-er-ikke-alene.en-nhh-studie-fant")} <a class="kilde" href="https://www.nhh.no/nhh-bulletin/artikkelarkiv/2024/februar/mobilen-skal-ut-av-klasserommene/">${t("digital-veileder.vi-er-ikke-alene.nhh-bulletin")}</a> (2024).</li>
        </ul>
      `
    }
  ];
  return {
    lenker,
    body_html: lenker.map(({ id, heading, body_html }) => `
      <details class="acc" id="${id}">
        <summary>${heading}</summary>
        <div class="acc-body">${body_html}</div>
      </details>`).join("")
  };
}

export default (t, sprak) => ({
  slug: "digital-veileder",
  meny: t("digital-veileder.side.digital-hverdag"),
  title: t("digital-veileder.side.digital-veileder"),
  etikett: t("digital-veileder.side.ra-d-og-hjelp"),
  intro_html: `
    <p>${t("digital-veileder.side.ingress")}</p>
  `,
  sections: [
    {
      id: "seks-rad-fra-fau",
      ikon: "ik-avtale",
      heading: t("digital-veileder.seks-rad-fra-fau.seks-ra-d-fra"),
      body_html: `
        <div class="callout">
          <strong>${t("digital-veileder.seks-rad-fra-fau.hovedbudskapet-va-rt")}</strong>
          <p>${t("digital-veileder.seks-rad-fra-fau.vent-na-r-dere")}</p>
        </div>
        <ol class="raadliste">
          <li>
            <details class="acc" id="rad-1">
              <summary>${t("digital-veileder.seks-rad-fra-fau.vent-gjerne-med-smarttelefon")}</summary>
              <div class="acc-body">
                <p>${t("felles.vent-med-egen-smarttelefon")} ${t("digital-veileder.side.vent-med-sosiale-medier")}</p>
                <p>${t("digital-veileder.seks-rad-fra-fau.barnet-mister-ingenting-pa")}</p>
                <p>${t("digital-veileder.seks-rad-fra-fau.hjelpemiddel")}</p>
                <p><a href="#/tester/klar-for-egen-mobil">${t("tester.klar-for-egen-mobil.klar-for-egen-mobil")}</a></p>
                <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/foresatte">${t("digital-veileder.seks-rad-fra-fau.helsedirektoratet")}</a> ${t("digital-veileder.seks-rad-fra-fau.stotter-a-utsette-smarttelefonen")} <a href="#/digital-veileder/dokumenter-om-smarttelefon">${t("digital-veileder.dokumenter-om-smarttelefon.smarttelefon-i-barneskolen")}</a>.</p>
              </div>
            </details>
          </li>
          <li>
            <details class="acc" id="rad-2">
              <summary>${t("digital-veileder.seks-rad-fra-fau.forhold-dere-til-aldersgrenser")}</summary>
              <div class="acc-body">
                <p>${t("digital-veileder.seks-rad-fra-fau.vent-med-sosiale-medier")}</p>
                <p>${t("digital-veileder.seks-rad-fra-fau.aldersgrensene-bygger-pa-innhold")}</p>
                <p>${t("felles.aldersgrense-forslag")}</p>
                <p class="kilde" id="kilder">${t("digital-veileder.kilder.kilder")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/barn-og-unge">${t("digital-veileder.kilder.helsedirektoratet-ra-d-om")}</a> · <a href="https://www.medietilsynet.no/fakta/rapporter/barn-og-medier/2026/barn-og-medier-26/">${t("digital-veileder.kilder.medietilsynet-vilkar")}</a> · <a href="https://pegi.info/search-pegi?q=minecraft">${t("digital-veileder.kilder.pegi-aldersmerking-av-spill")}</a> · <a href="https://pegi.info/sr/node/81">Fortnite</a> · <a href="https://pegi.info/index.php/fr/node/76">Roblox</a> · <a href="https://help.snapchat.com/hc/en-us/articles/44260062429460-What-s-the-minimum-age-to-use-Snapchat">Snapchat</a> · <a href="https://support.tiktok.com/en/account-and-privacy/account-privacy-settings/privacy-and-safety-settings-for-users-under-age-18">TikTok</a> · <a href="https://www.regjeringen.no/no/aktuelt/loven-kommer-etter-planen-i-ar-slik-blir-aldersgrensen-for-sosiale-medier/id3157276/">${t("digital-veileder.kilder.regjeringens-forslag")}</a></p>
              </div>
            </details>
          </li>
          <li>
            <details class="acc" id="rad-3">
              <summary>${t("digital-veileder.seks-rad-fra-fau.lag-felles-kjoreregler-i")}</summary>
              <div class="acc-body">
                <p>${t("digital-veileder.seks-rad-fra-fau.grensesetting-er-lettest-na")}</p>
                <p>${t("felles.frivillig-foreldreavtale")} ${t("digital-veileder.seks-rad-fra-fau.kanal-for-alle-familier")}</p>
                <ul>
                  <li><a href="#/digital-veileder/dokumenter-om-smarttelefon">${t("digital-veileder.dokumenter-om-smarttelefon.info-og-valg-om")}</a></li>
                  <li><a href="#/klassen/felles-kjoreregler-og-foreldremotet">${t("digital-veileder.seks-rad-fra-fau.klassen")}</a></li>
                </ul>
                <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://foreldreutvalgene.no/fug/sporsmal/hva-er-et-foreldrenettverk/">${t("digital-veileder.seks-rad-fra-fau.foreldreutvalget-fug")}</a> ${t("digital-veileder.seks-rad-fra-fau.anbefaler-felles-kjoreregler-effekten")}</p>
              </div>
            </details>
          </li>
          <li>
            <details class="acc" id="rad-4">
              <summary>${t("digital-veileder.seks-rad-fra-fau.ha-skjermfrie-tider-og")}</summary>
              <div class="acc-body">
                <p>${t("digital-veileder.seks-rad-fra-fau.la-mobil-og-nettbrett")}</p>
                <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/barn-og-unge">${t("digital-veileder.seks-rad-fra-fau.helsedirektoratet")}</a> ${t("digital-veileder.seks-rad-fra-fau.og")} <a href="https://www.helsenorge.no/psykisk-helse/skjermrad/">${t("digital-veileder.seks-rad-fra-fau.helsenorge")}</a>.</p>
              </div>
            </details>
          </li>
          <li>
            <details class="acc" id="rad-5">
              <summary>${t("digital-veileder.seks-rad-fra-fau.vis-interesse-for-barnets")}</summary>
              <div class="acc-body">
                <p>${t("digital-veileder.seks-rad-fra-fau.spor-om-det-digitale")}</p>
                <p><a href="#/dialog/trekk-et-samtalekort">${t("dialog.trekk-et-samtalekort.trekk-et-samtalekort")}</a></p>
                <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/foresatte">${t("digital-veileder.seks-rad-fra-fau.helsedirektoratet")}</a> ${t("digital-veileder.seks-rad-fra-fau.og")} <a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/barn-og-skjermbruk-712-ar/">${t("digital-veileder.seks-rad-fra-fau.medietilsynet")}</a>.</p>
              </div>
            </details>
          </li>
          <li>
            <details class="acc" id="rad-6">
              <summary>${t("digital-veileder.seks-rad-fra-fau.gjor-det-trygt-a")}</summary>
              <div class="acc-body">
                <p>${t("digital-veileder.seks-rad-fra-fau.for-eller-siden-opplever")}</p>
                <p><a href="#/dialog/samtaleapnere-slik-kan-du-svare-barnet">${t("dialog.hva-kan-du-si.tittel")}</a></p>
                <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/si-ifra/">${t("digital-veileder.seks-rad-fra-fau.medietilsynet")}</a> ${t("digital-veileder.seks-rad-fra-fau.og")} <a href="https://www.bufdir.no/foreldrehverdag/ungdom/digital-hverdag/skadelig-innhold/">${t("digital-veileder.seks-rad-fra-fau.bufdir")}</a>.</p>
              </div>
            </details>
          </li>
        </ol>
        <a class="knapp" href="#/tester/kan-du-aldersgrensene">${t("digital-veileder.seks-rad-fra-fau.ta-aldersgrense-testen")}</a>
      `
    },
    {
      id: "foreldrekontroll-og-skjermtid",
      ikon: "ik-mobil",
      heading: t("digital-veileder.foreldrekontroll.tittel"),
      body_html: `
        <p>${t("digital-veileder.foreldrekontroll.innledning")}</p>
        <ul class="sjekk">
          <li><strong>${t("digital-veileder.foreldrekontroll.apper")}</strong> ${t("digital-veileder.foreldrekontroll.apper-raad")}</li>
          <li><strong>${t("digital-veileder.foreldrekontroll.chat")}</strong> ${t("digital-veileder.foreldrekontroll.chat-raad")}</li>
          <li><strong>${t("digital-veileder.foreldrekontroll.skjermtid")}</strong> ${t("digital-veileder.foreldrekontroll.skjermtid-raad")}</li>
        </ul>
        <p>${t("digital-veileder.foreldrekontroll.gaa-gjennom")} <a href="#/dialog/samtaleapnere-slik-kan-du-svare-barnet">${t("digital-veileder.foreldrekontroll.forslag-til-hva-du-kan-si")}</a>.</p>
        <ul class="kilde">
          <li><a href="https://support.apple.com/no-no/108806">${t("digital-veileder.foreldrekontroll.apple")}</a></li>
          <li><a href="https://families.google/intl/no/familylink/faq/">${t("digital-veileder.foreldrekontroll.google")}</a></li>
          <li><a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/foreldrekontroll/">${t("digital-veileder.foreldrekontroll.medietilsynet")}</a></li>
        </ul>
        <p>${t("digital-veileder.foreldrekontroll.spor-andre-foreldre")}</p>
        <p>${t("digital-veileder.foreldrekontroll.savner-raad")} <button type="button" class="knapp sekundaer" data-sak>${t("digital-veileder.foreldrekontroll.tips-fau")}</button></p>
      `
    },
    {
      id: "i-den-digitale-hverdagen",
      ikon: "ik-lyspaere",
      heading: t("digital-veileder.praksis.tittel"),
      body_html: `
        <ul class="tre-punkt bursdagsrad">
          <li><span class="tp-ikon">${ikonSvg("ik-spill")}</span>
            <strong>${t("digital-veileder.praksis.kjop")}</strong>
            <span>${t("digital-veileder.praksis.spill")}</span></li>
          <li><span class="tp-ikon">${ikonSvg("ik-sok")}</span>
            <strong>${t("digital-veileder.praksis.sjekk")}</strong>
            <span>${t("digital-veileder.praksis.kilde")}</span></li>
          <li><span class="tp-ikon">${ikonSvg("ik-folk")}</span>
            <strong>${t("digital-veileder.praksis.inkludering")}</strong>
            <span>${t("digital-veileder.praksis.utenfor")}</span></li>
        </ul>`
    },
    {
      id: "fa-hjelp-hvis-noe-har-skjedd-pa-nett",
      ikon: "ik-livboye",
      heading: t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.fa-hjelp-hvis-noe"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-livboye"/></svg></span><strong dir="ltr">116 111</strong><span>${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.alarmtelefonen-dogna-pen-telefon")} <a href="https://www.116111.no">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.chat")}</a>.</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong dir="ltr">800 33 321</strong><span>${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.kors-pa-halsen-anonymt")} <a href="https://www.korspahalsen.no">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.chat")}</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-avtale"/></svg></span><strong dir="ltr">02800</strong><span>${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.politiet-akutt-ring-112")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.bilder-delt-uten-samtykke")} <a href="https://slettmeg.no">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.slettmeg-no")}</a>.</p>
      `
    },
    {
      id: "hva-gjelder-pa-skolen",
      band: "hvit",
      ikon: "ik-skole",
      heading: t("digital-veileder.hva-gjelder-pa-skolen.hva-gjelder-pa-skolen"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-mobil"/></svg></span><strong>${t("digital-veileder.hva-gjelder-pa-skolen.mobilfri-skole")}</strong><span>${t("digital-veileder.hva-gjelder-pa-skolen.ogsa-smartklokker-hele-skoletiden")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-bok"/></svg></span><strong>${t("digital-veileder.hva-gjelder-pa-skolen.kommunens-regler")}</strong><span><a href="https://lovdata.no/dokument/LF/forskrift/2024-05-29-1902">${t("digital-veileder.hva-gjelder-pa-skolen.8-i-skolereglene")}</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-hjerte"/></svg></span><strong>${t("digital-veileder.hva-gjelder-pa-skolen.fritiden-er-va-r")}</strong><span>${t("digital-veileder.hva-gjelder-pa-skolen.der-setter-foreldre-rammene")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("digital-veileder.hva-gjelder-pa-skolen.skolen-informerer-om-rutiner")} <a href="https://www.minskole.no/hellemyr/Underside/21375">${t("digital-veileder.hva-gjelder-pa-skolen.skolereglene")}</a>.</p>
        <p class="kilde"><a href="https://www.udir.no/regelverk-og-tilsyn/skole-og-opplaring/anbefalinger-for-mobilbruk-og-smartklokker-i-skolen/anbefalinger/">${t("digital-veileder.kilder.udir-anbefaling-om-mobilbruk")}</a></p>
      `
    },
    {
      id: "les-mer",
      ikon: "ik-bok",
      heading: t("digital-veileder.les-mer"),
      ...lesMer(t, sprak)
    }
  ]
});
