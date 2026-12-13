import { ikonSvg } from "../ikoner.js";
import { pdfListe } from "../ressurser.js";

export default (t, sprak) => ({
  slug: "klassen",
  meny: t("klassen.side.klassen"),
  title: t("klassen.side.tips-til-klassen"),
  intro_html: `<p>${t("klassen.side.ingress")}</p>`,
  sections: [
    {
      id: "bursdager",
      ikon: "ik-gave",
      heading: t("klassen.bursdager.bursdager"),
      body_html: `
        <ul class="tre-punkt bursdagsrad">
          <li><span class="tp-ikon">${ikonSvg("ik-gave")}</span>
            <strong>${t("klassen.bursdager.inviter-bredt")}</strong>
            <span>${t("klassen.bursdager.hele-klassen-jentene-eller")}</span>
          </li>
          <li><span class="tp-ikon">${ikonSvg("ik-boble")}</span>
            <strong>${t("klassen.bursdager.bli-enige")}</strong>
            <span>${t("klassen.bursdager.avtal-gaver")}</span>
          </li>
          <li><span class="tp-ikon">${ikonSvg("ik-kompetanseavdeling")}</span>
            <strong>${t("klassen.bursdager.kompetanseavdelingen")}</strong>
            <span>${t("klassen.bursdager.ta-med-elevene")}</span>
          </li>
        </ul>
      `
    },
    {
      id: "vennegrupper",
      ikon: "ik-hjerte",
      heading: t("klassen.vennegrupper.vennegrupper"),
      body_html: `
        <p>${t("klassen.vennegrupper.bli-kjent")}</p>
        <p>${t("klassen.vennegrupper.korte-treff")}</p>
      `
    },
    {
      id: "klassearet-i-fire-arstider",
      ikon: "ik-flagg",
      heading: t("klassen.samlinger.samlinger-for-hele-klassen"),
      body_html: `
        <p>${t("klassen.samlinger.bli-kjent-og-hold-kontakten")}</p>
        <ul>
          <li><strong>${t("klassen.samlinger.halloween")}</strong> ${t("klassen.samlinger.plan-for-halloween")}</li>
          <li><strong>${t("klassen.samlinger.juleavslutning")}</strong> ${t("klassen.samlinger.treff-for-jul")}</li>
          <li><strong>${t("klassen.samlinger.sommeravslutning")}</strong> ${t("klassen.samlinger.treff-for-sommerferien")}</li>
        </ul>
        <section id="turer-i-naermiljoet" class="klassen-underseksjon">
          <h3>${t("klassen.turer-i-naermiljoet.turideer")}</h3>
          <p>${t("klassen.turer-i-naermiljoet.motes-oftere")}</p>
          <ul class="tre-punkt turkort">
            <li><span class="tp-ikon">${ikonSvg("ik-telt")}</span>
              <strong><a href="https://www.hellemyrvel.no/hvaskjer/aktuelt/ny-balplass-pa-flatfjellet">${t("klassen.turer-i-naermiljoet.flatfjellet")}</a></strong>
              <span>${t("klassen.turer-i-naermiljoet.balplass")}</span>
            </li>
            <li><span class="tp-ikon">${ikonSvg("ik-sol")}</span>
              <strong><a href="https://www.hellemyrvel.no/turer/badeplasser-pa-hellemyr">${t("klassen.turer-i-naermiljoet.eigevannet")}</a></strong>
              <span>${t("klassen.turer-i-naermiljoet.badeplass")}</span>
            </li>
            <li><span class="tp-ikon">${ikonSvg("ik-telt")}</span>
              <strong><a href="https://www.midt-agderfriluft.no/naturskole/leirsteder/donevann-naturskole">${t("klassen.turer-i-naermiljoet.donevann")}</a></strong>
              <span>${t("klassen.turer-i-naermiljoet.leirsted-i-sogne")}</span>
            </li>
          </ul>
        </section>
        <section id="dokument-om-foreldrenettverk" class="klassen-underseksjon">
          <h3>${t("klassen.dokument-om-foreldrenettverk.dokument-om-foreldrenettverk")}</h3>
          ${pdfListe(t, sprak, [
            ["klassekontakt", t("klassen.dokument-om-foreldrenettverk.klassekontakt-foreldrenettverk-og-valg")]
          ])}
        </section>
      `
    },
    {
      id: "faus-arshjul-for-klassen",
      ikon: "ik-kalender",
      heading: t("klassen.foreldremoter.foreldremoter"),
      body_html: `
        <h3>${t("klassen.foreldremoter.hostens-foreldremote")}</h3>
        <ul class="tre-punkt bursdagsrad">
          <li><span class="tp-ikon">${ikonSvg("ik-gave")}</span>
            <strong>${t("klassen.foreldremoter.sosialt")}</strong>
            <span>${t("klassen.foreldremoter.snakk-om-bursdager-og-samlinger")}</span></li>
          <li><span class="tp-ikon">${ikonSvg("ik-boble")}</span>
            <strong>${t("klassen.foreldremoter.alle")}</strong>
            <span>${t("klassen.foreldremoter.beskjed-til-alle")}</span></li>
          <li id="felles-kjoreregler-og-foreldremotet"><span class="tp-ikon">${ikonSvg("ik-mobil")}</span>
            <strong>${t("klassen.foreldremoter.mobil")}</strong>
            <span>${t("klassen.foreldremoter.snakk-om-smarttelefon")}</span></li>
        </ul>
        ${pdfListe(t, sprak, [
          ["klassevalg", t("digital-veileder.dokumenter-om-smarttelefon.info-og-valg-om")]
        ])}
        <p>${t("klassen.foreldremoter.kommende-forsteklassinger")}</p>
        <h3 class="klassen-underseksjon">${t("klassen.foreldremoter.varens-foreldremote")}</h3>
        <ul>
          <li>${t("klassen.foreldremoter.se-tilbake-og-planlegg")}</li>
          <li>${t("klassen.foreldremoter.velg-for-neste-skolear")}</li>
        </ul>
      `
    },
    {
      id: "for-klassekontakter",
      ikon: "ik-folk",
      heading: t("klassen.for-klassekontakter.for-klassekontakter"),
      body_html: `
        <p>${t("klassen.for-klassekontakter.rolle")}</p>
        <p>${t("klassen.for-klassekontakter.rad-fra-foreldreutvalget")}</p>
        <ul>
          <li><a href="https://foreldreutvalgene.no/fug/klassekontakt/">${t("klassen.for-klassekontakter.rollen-som-klassekontakt")}</a></li>
          <li><a href="https://foreldreutvalgene.no/fug/slik-jobber-du-for-et-godt-klassemiljo/">${t("klassen.for-klassekontakter.slik-jobber-du-for")}</a></li>
          <li><a href="https://foreldreutvalgene.no/fug/materiell/kjaere-foreldre/">${t("klassen.for-klassekontakter.plakaten-kjaere-foreldre")}</a></li>
        </ul>
        <p>${t("klassen.for-klassekontakter.oppgaver-pa-6-og-7-trinn")}</p>
        <div class="callout"><strong>${t("klassen.for-klassekontakter.husk-taushetsplikten")}</strong> ${t("klassen.for-klassekontakter.sensitive-opplysninger-om-barn")}</div>
        <p><a class="knapp" href="#/kontakt">${t("klassen.for-klassekontakter.ta-kontakt-med-fau")}</a></p>
      `
    }
  ]
});
