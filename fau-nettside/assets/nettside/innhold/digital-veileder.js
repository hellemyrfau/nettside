export default (t, dokument) => ({
  slug: "digital-veileder",
  meny: t("digital-veileder.side.digital-hverdag"),
  title: t("digital-veileder.side.digital-veileder"),
  etikett: t("digital-veileder.side.ra-d-og-hjelp"),
  intro_html: `
    <p>${t("digital-veileder.side.mobil-sosiale-medier-spilling")}</p>
  `,
  sections: [
    {
      id: "seks-rad-fra-fau",
      ikon: "ik-avtale",
      heading: t("digital-veileder.seks-rad-fra-fau.seks-ra-d-fra"),
      body_html: `
        <div class="callout"><strong>${t("digital-veileder.seks-rad-fra-fau.hovedbudskapet-va-rt")}</strong> ${t("digital-veileder.seks-rad-fra-fau.vent-na-r-dere")}</div>
        <p>${t("digital-veileder.seks-rad-fra-fau.dette-er-faus-anbefalinger")}</p>
        <div class="stabel">
          <div class="stabel-kort"><span class="raad-nr">1</span>
            <h3>${t("digital-veileder.seks-rad-fra-fau.vent-gjerne-med-smarttelefon")}</h3>
            <p>${t("digital-veileder.seks-rad-fra-fau.barnet-mister-ingenting-pa")}</p>
            <p><strong>${t("digital-veileder.seks-rad-fra-fau.sjekk-med-de-andre")}</strong> ${t("digital-veileder.seks-rad-fra-fau.jo-flere-familier-som")}</p>
            <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/foresatte">${t("digital-veileder.seks-rad-fra-fau.helsedirektoratet")}</a> ${t("digital-veileder.seks-rad-fra-fau.stotter-a-utsette-smarttelefonen")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">2</span>
            <h3>${t("digital-veileder.seks-rad-fra-fau.forhold-dere-til-aldersgrenser")}</h3>
            <p>${t("digital-veileder.seks-rad-fra-fau.aldersgrensene-bygger-pa-innhold")}</p>
            <p><strong>${t("digital-veileder.seks-rad-fra-fau.folg-grensene-sammen")}</strong> ${t("digital-veileder.seks-rad-fra-fau.da-blir-de-lettere")}</p>
            <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.medietilsynet.no/digitale-medier/aldersgrenser-sosiale-medier/">${t("digital-veileder.seks-rad-fra-fau.medietilsynet")}</a>. <a href="https://www.medietilsynet.no/nyheter/aktuelt/foreldre-oppfordres-til-a-overholde-aldersgrensen-pa-sosiale-medier/">${t("digital-veileder.seks-rad-fra-fau.seks-statlige-etater")}</a> ${t("digital-veileder.seks-rad-fra-fau.anbefaler-sammen-a-folge")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">3</span>
            <h3>${t("digital-veileder.seks-rad-fra-fau.lag-felles-kjoreregler-i")}</h3>
            <p>${t("digital-veileder.seks-rad-fra-fau.grensesetting-er-lettest-na")}</p>
            <p>${t("digital-veileder.seks-rad-fra-fau.ferdige-forslag-finner-du")} <a href="#/klassen">${t("digital-veileder.seks-rad-fra-fau.klassen")}</a>.</p>
            <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://foreldreutvalgene.no/fug/sporsmal/hva-er-et-foreldrenettverk/">${t("digital-veileder.seks-rad-fra-fau.foreldreutvalget-fug")}</a> ${t("digital-veileder.seks-rad-fra-fau.anbefaler-felles-kjoreregler-effekten")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">4</span>
            <h3>${t("digital-veileder.seks-rad-fra-fau.ha-skjermfrie-tider-og")}</h3>
            <p><strong>${t("digital-veileder.seks-rad-fra-fau.skjermfri-natt")}</strong> ${t("digital-veileder.seks-rad-fra-fau.la-mobil-og-nettbrett")}</p>
            <p><strong>${t("digital-veileder.seks-rad-fra-fau.skjermfrie-ma-ltider")}</strong> ${t("digital-veileder.seks-rad-fra-fau.gir-rom-for-samtalene")}</p>
            <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/barn-og-unge">${t("digital-veileder.seks-rad-fra-fau.helsedirektoratet")}</a> ${t("digital-veileder.seks-rad-fra-fau.og")} <a href="https://www.helsenorge.no/psykisk-helse/skjermrad/">${t("digital-veileder.seks-rad-fra-fau.helsenorge")}</a>${t("digital-veileder.seks-rad-fra-fau.ra-det-med-sterkest")}</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">5</span>
            <h3>${t("digital-veileder.seks-rad-fra-fau.vis-interesse-for-barnets")}</h3>
            <p>${t("digital-veileder.seks-rad-fra-fau.spor-om-det-digitale")}</p>
            <p>${t("digital-veileder.seks-rad-fra-fau.da-kommer-barnet-lettere")}</p>
            <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/foresatte">${t("digital-veileder.seks-rad-fra-fau.helsedirektoratet")}</a> ${t("digital-veileder.seks-rad-fra-fau.og")} <a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/barn-og-skjermbruk-712-ar/">${t("digital-veileder.seks-rad-fra-fau.medietilsynet")}</a>.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">6</span>
            <h3>${t("digital-veileder.seks-rad-fra-fau.gjor-det-trygt-a")}</h3>
            <p>${t("digital-veileder.seks-rad-fra-fau.for-eller-siden-opplever")}</p>
            <p><strong>${t("digital-veileder.seks-rad-fra-fau.aldri-straff-for-a")}</strong> ${t("digital-veileder.seks-rad-fra-fau.ryker-telefonen-forteller-barnet")}</p>
            <p class="kilde">${t("digital-veileder.seks-rad-fra-fau.kilde")} <a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/si-ifra/">${t("digital-veileder.seks-rad-fra-fau.medietilsynet")}</a> ${t("digital-veileder.seks-rad-fra-fau.og")} <a href="https://www.bufdir.no/foreldrehverdag/ungdom/digital-hverdag/skadelig-innhold/">${t("digital-veileder.seks-rad-fra-fau.bufdir")}</a>.</p>
          </div>
        </div>
        <p>${t("digital-veileder.seks-rad-fra-fau.lest-et-ra-d")}</p><a class="knapp" href="#/tester">${t("digital-veileder.seks-rad-fra-fau.ta-aldersgrense-testen")}</a>
      `
    },
    {
      id: "hva-gjelder-pa-skolen",
      ikon: "ik-bok",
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
      `
    },
    {
      id: "du-er-i-godt-selskap",
      ikon: "ik-folk",
      heading: t("digital-veileder.du-er-i-godt-selskap.du-er-i-godt"),
      body_html: `
        <div class="statrekke">
          <div class="stat"><strong>87&nbsp;%</strong><span>${t("digital-veileder.du-er-i-godt-selskap.av-9-10-a")}</span>
          </div>
          <div class="stat"><strong>800+</strong><span>${t("digital-veileder.du-er-i-godt-selskap.skoler-i-nettverket-smarttelefonfri")}</span>
          </div>
        </div>
        <p>${t("digital-veileder.du-er-i-godt-selskap.pa-sjostrand-skole-vedtok")}</p>
        <p class="kilde">${t("digital-veileder.du-er-i-godt-selskap.kilde")} <a href="https://www.nrk.no/sorlandet/tiltakene-hjelper_-_-faerre-smarttelefoner-blant-elevene-1.18011646">${t("digital-veileder.du-er-i-godt-selskap.nrk-sorlandet")}</a> ${t("digital-veileder.du-er-i-godt-selskap.08-09-2026-med")}</p>
      `
    },
    {
      id: "fa-hjelp-hvis-noe-har-skjedd-pa-nett",
      ikon: "ik-livboye",
      heading: t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.fa-hjelp-hvis-noe"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-livboye"/></svg></span><strong>116 111</strong><span>${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.alarmtelefonen-dogna-pen-telefon")} <a href="https://www.116111.no">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.chat")}</a>.</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>800 33 321</strong><span>${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.kors-pa-halsen-anonymt")} <a href="https://www.korspahalsen.no">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.chat")}</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-avtale"/></svg></span><strong>02800</strong><span>${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.politiet-akutt-ring-112")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.bilder-delt-uten-samtykke")} <a href="https://slettmeg.no">${t("digital-veileder.fa-hjelp-hvis-noe-har-skjedd-pa-nett.slettmeg-no")}</a>.</p>
      `
    },
    {
      id: "vi-er-ikke-alene",
      ikon: "ik-folk",
      heading: t("digital-veileder.vi-er-ikke-alene.vi-er-ikke-alene"),
      body_html: `
        <ul>
          <li><strong>${t("digital-veileder.vi-er-ikke-alene.sjostrand-skole-i-kristiansand")}</strong> ${t("digital-veileder.vi-er-ikke-alene.fau-og-samarbeidsutvalget-der")}</li>
          <li><strong>${t("digital-veileder.vi-er-ikke-alene.over-800-skoler-er")}</strong> ${t("digital-veileder.vi-er-ikke-alene.nettverket-smarttelefonfri-barndom-samler")}</li>
          <li><strong>${t("digital-veileder.vi-er-ikke-alene.forskningen-peker-samme-vei")}</strong> ${t("digital-veileder.vi-er-ikke-alene.en-nhh-studie-fant")}</li>
        </ul>
        <p class="kilde">${t("digital-veileder.vi-er-ikke-alene.kilder")} <a href="https://www.minskole.no/DynamicContent/Documents/866-Sjostrand-Digital-veileder-for-Sj%C3%B8strand-skole---s-03b89df1-5836.pdf">${t("digital-veileder.vi-er-ikke-alene.sjostrand-skoles-digitale-veileder")} · ${t("felles.pdf-sprak")}</a> (2024), <a href="https://www.nrk.no/sorlandet/tiltakene-hjelper_-_-faerre-smarttelefoner-blant-elevene-1.18011646">${t("digital-veileder.vi-er-ikke-alene.nrk-sorlandet")}</a> ${t("digital-veileder.vi-er-ikke-alene.08-09-2026-med")} <a href="https://www.nhh.no/nhh-bulletin/artikkelarkiv/2024/februar/mobilen-skal-ut-av-klasserommene/">${t("digital-veileder.vi-er-ikke-alene.nhh-bulletin")}</a> (2024).</p>
        <p>${t("digital-veileder.vi-er-ikke-alene.dette-er-andre-skolers")}</p>
      `
    },
    {
      id: "dokumenter-om-smarttelefon",
      ikon: "ik-bok",
      heading: t("digital-veileder.dokumenter-om-smarttelefon.dokumenter-om-smarttelefon"),
      body_html: `
        <p>${t("digital-veileder.dokumenter-om-smarttelefon.skriv-du-kan-laste")}</p>
        <ul class="dokliste">
          <li><a href="${dokument("smarttelefon")}"><strong>${t("digital-veileder.dokumenter-om-smarttelefon.smarttelefon-i-barneskolen")}</strong><span>${t("digital-veileder.dokumenter-om-smarttelefon.brev-fra-rektor-og")} · ${t("felles.pdf-sprak")}</span></a>
          </li>
          <li><a href="${dokument("klassevalg")}"><strong>${t("digital-veileder.dokumenter-om-smarttelefon.info-og-valg-om")}</strong><span>${t("digital-veileder.dokumenter-om-smarttelefon.informasjon-og-avstemmingsskjema-for")} · ${t("felles.pdf-sprak")}</span></a>
          </li>
        </ul>
      `
    },
    {
      id: "kilder",
      ikon: "ik-bok",
      heading: t("digital-veileder.kilder.kilder"),
      body_html: `
        <p class="kilde">${t("digital-veileder.kilder.faktaene-pa-denne-siden")}</p>
        <ul class="kilde">
          <li><a href="https://www.medietilsynet.no/fakta/rapporter/barn-og-medier/2026/barn-og-medier-26/">${t("digital-veileder.kilder.medietilsynet-barn-og-medier")}</a>
          </li>
          <li><a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/sosiale-medier/">${t("digital-veileder.kilder.medietilsynet-foreldretips-om-sosiale")}</a>
          </li>
          <li><a href="https://pegi.info">${t("digital-veileder.kilder.pegi-aldersmerking-av-spill")}</a>
          </li>
          <li><a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte">${t("digital-veileder.kilder.helsedirektoratet-ra-d-om")}</a>
          </li>
          <li><a href="https://www.udir.no/regelverk-og-tilsyn/skole-og-opplaring/anbefalinger-for-mobilbruk-og-smartklokker-i-skolen/anbefalinger/">${t("digital-veileder.kilder.udir-anbefaling-om-mobilbruk")}</a>
          </li>
          <li><a href="https://lovdata.no/dokument/LF/forskrift/2024-05-29-1902">${t("digital-veileder.kilder.forskrift-om-skoleregler-kristiansand")}</a>
          </li>
        </ul>
        <p>${t("digital-veileder.kilder.faus-veileder-sammen-om")}</p>
        <p>${t("digital-veileder.kilder.til-nedlasting-na")} <a href="${dokument("smarttelefon")}">${t("digital-veileder.kilder.smarttelefon-i-barneskolen")} · ${t("felles.pdf-sprak")}</a> ${t("digital-veileder.kilder.og")} <a href="${dokument("klassevalg")}">${t("digital-veileder.kilder.info-og-valg-om")} · ${t("felles.pdf-sprak")}</a>.</p>
      `
    }
  ]
});
