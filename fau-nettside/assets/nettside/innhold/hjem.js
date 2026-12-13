import { ressurs } from "../ressurser.js";
import { visDato } from "../dato.js";
import { ikonSvg } from "../ikoner.js";
import { kalenderOppdatert, kalenderfil, moteSeksjon, moteStart, moteSlutt, moteTidssone } from "./motedata.js";

function fauKort(ikon, tittel, ingress, innhold) {
  return '<li><details><summary>'
    + '<span class="tp-ikon">' + ikonSvg(ikon) + '</span>'
    + `<strong>${tittel}</strong><span class="fau-kort-ingress">${ingress}</span>`
    + '<span class="fau-kort-pil" aria-hidden="true">⌄</span>'
    + `</summary><div class="acc-body">${innhold}</div></details></li>`;
}

function aktueltKort({ ikon, tittel, tekst, href, lenketekst, id, tema, flere = [] }) {
  const idAttributt = id ? ` id="${id}"` : "";
  const temaAttributt = tema ? ` data-tema="${tema}"` : "";
  return `<div class="stabel-kort"${idAttributt}><span class="stabel-ikon">${ikonSvg(ikon)}</span>`
    + `<h3>${tittel}</h3><p>${tekst}</p>`
    + `<a class="stabel-lenke" href="${href}"${href === "#/kontakt" ? " data-sak" : ""}${temaAttributt}>${lenketekst}</a>`
    + flere.map(([url, navn]) => `<br><a class="stabel-lenke" href="${url}">${navn}</a>`).join("")
    + "</div>";
}

export default (t, sprak) => ({
  slug: "hjem",
  meny: t("hjem.side.hjem"),
  sections: [
    {
      id: "aktuelle-saker",
      ikon: "ik-flagg",
      heading: t("hjem.aktuelle-saker.aktuelle-saker"),
      body_html: '<div class="stabel">'
        + aktueltKort({ ikon: "ik-sol", tittel: t("hjem.aktuelle-saker.skolega-rden"),
          tekst: `${t("hjem.aktuelle-saker.skolen-har-noen-midler")} <span class="status-dato">${t("hjem.aktuelle-saker.sist-oppdatert-fau-motet")}</span>`,
          href: "#/kontakt", lenketekst: t("hjem.aktuelle-saker.gi-innspill"), tema: "Skolegården og lekeapparatene" })
        + aktueltKort({ ikon: "ik-flagg", tittel: t("hjem.aktuelle-saker.tradisjonene"), id: "tradisjonene",
          tekst: t("hjem.aktuelle-saker.17-mai-i-skolega"),
          href: "#/klassen", lenketekst: t("hjem.aktuelle-saker.tips-til-klassen") })
        + aktueltKort({ ikon: "ik-mobil", tittel: t("hjem.aktuelle-saker.trygg-digital-hverdag"),
          tekst: t("hjem.aktuelle-saker.faus-egen-veileder-og"),
          href: "#/digital-veileder/seks-rad-fra-fau", lenketekst: t("hjem.aktuelle-saker.se-de-seks-ra"),
          flere: [
            ["#/dialog/trekk-et-samtalekort", t("dialog.trekk-et-samtalekort.trekk-et-samtalekort")],
            ["#/tester", t("tester.side.test-deg-selv")]
          ] })
        + aktueltKort({ ikon: "ik-kompass", tittel: t("hjem.aktuelle-saker.trygg-skolevei"),
          tekst: t("hjem.aktuelle-saker.vi-deltar-i-hjertesone"),
          href: "#/kontakt", lenketekst: t("hjem.aktuelle-saker.meld-fra-om-skoleveien"), tema: "Trygg skolevei" })
        + aktueltKort({ ikon: "ik-boble", tittel: t("hjem.aktuelle-saker.dialog-med-skolen"),
          tekst: t("hjem.aktuelle-saker.vi-tar-foreldrenes-saker"),
          href: "#/kontakt", lenketekst: t("hjem.aktuelle-saker.meld-inn-en-sak") })
        + '</div>'
    },
    {
      id: "hvem-sitter-i-fau",
      ikon: "ik-folk",
      heading: t("hjem.hvem-sitter-i-fau.hvem-sitter-i-fau"),
      body_html: `<ul class="tre-punkt fau-kort">`
        + fauKort("ik-trapp", t("hjem.hvem-sitter-i-fau.1-7-trinn"), t("hjem.hvem-sitter-i-fau.e-n-fra-hvert"), `<p>${t("hjem.hvem-sitter-i-fau.hver-klasse-velger-e")}</p>`)
        + fauKort("ik-kompetanseavdeling", t("hjem.hvem-sitter-i-fau.kompetanse-avdelingen"), t("hjem.hvem-sitter-i-fau.e-n-representant"), `<p>${t("hjem.hvem-sitter-i-fau.kompetanseavdelingen-gir-et-tilrettelagt")}</p>`)
        + fauKort("ik-person", t("hjem.hvem-sitter-i-fau.leder"), t("hjem.hvem-sitter-i-fau.leder-fau-motene"), `<p>${t("hjem.hvem-sitter-i-fau.lederen-folger-opp-saker")}</p><p><a href="#/kontakt">${t("hjem.hvem-sitter-i-fau.kontakt-fau")}</a></p>`)
        + '</ul>'
    },
    {
      id: "slik-henger-det-sammen",
      ikon: "ik-kompass",
      heading: t("hjem.slik-henger-det-sammen.slik-henger-det-sammen"),
      body_html: `<div class="orgflyt" role="list" aria-label="${t("hjem.slik-henger-det-sammen.slik-henger-foreldrearbeidet-pa")}">`
        + `<div class="ok-node" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><div><strong>${t("hjem.slik-henger-det-sammen.alle-foreldre-pa-skolen")}</strong><span>${t("hjem.slik-henger-det-sammen.foreldrera-det-hver-klasse")}</span></div></div>`
        + `<div class="ok-pil" aria-hidden="true"><span>${t("hjem.slik-henger-det-sammen.velger")}</span></div>`
        + `<div class="ok-node ok-hoved" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-hjerte"/></svg></span><div><strong>${t("hjem.slik-henger-det-sammen.fau")}</strong><span>${t("hjem.slik-henger-det-sammen.jobber-med-saker-som")}</span></div></div>`
        + `<div class="ok-side" role="listitem"><span class="ok-side-tekst">${t("hjem.slik-henger-det-sammen.samarbeider-med")}</span><span class="ok-brikke">${t("hjem.slik-henger-det-sammen.rektor-og-skolens-ledelse")}</span><span class="ok-brikke">${t("hjem.slik-henger-det-sammen.samarbeidsutvalget-su-to-foreldreplasser")}</span></div>`
        + `<div class="ok-pil" aria-hidden="true"><span>${t("hjem.slik-henger-det-sammen.holder-kontakt-med")}</span></div>`
        + `<div class="ok-node" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-konvolutt"/></svg></span><div><strong>${t("hjem.slik-henger-det-sammen.klassekontaktene")}</strong><span>${t("hjem.slik-henger-det-sammen.hver-klasse-velger-e")}</span></div></div>`
        + `<div class="ok-pil" aria-hidden="true"><span>${t("hjem.slik-henger-det-sammen.organiserer-sammen-med")}</span></div>`
        + `<div class="ok-node" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span><div><strong>${t("hjem.slik-henger-det-sammen.foreldrene-i-klassen")}</strong><span>${t("hjem.slik-henger-det-sammen.vennegrupper-halloween-jule-og")}</span></div></div></div>`
        + `<p>${t("hjem.slik-henger-det-sammen.komfug")}</p>`
        + `<p class="tp-setning">${t("hjem.slik-henger-det-sammen.bygger-pa")} <a href="https://lovdata.no/lov/2023-06-09-30/%C2%A710-5">${t("hjem.slik-henger-det-sammen.opplaeringsloven-10-5")}</a> ${t("hjem.slik-henger-det-sammen.og")} <a href="https://lovdata.no/dokument/LF/forskrift/2024-05-29-1902">${t("hjem.slik-henger-det-sammen.kristiansands-skoleforskrift-5")}</a>.</p>`
    },
    {
      id: "kompetanseavdelingen-i-fau",
      ikon: "ik-kompetanseavdeling",
      heading: t("hjem.kompetanseavdelingen-i-fau.kompetanseavdelingen-i-fau"),
      body_html: `<p>${t("hjem.kompetanseavdelingen-i-fau.vi-er-stolte-av")}</p>
        <ul class="tre-punkt">
          <li>
            <span class="tp-ikon">${ikonSvg("ik-folk")}</span>
            <strong>${t("hjem.kompetanseavdelingen-i-fau.en-stemme-i-fau")}</strong>
            <p>${t("hjem.kompetanseavdelingen-i-fau.foreldrene-ved-kompetanseavdelingen-har")}</p>
          </li>
          <li>
            <span class="tp-ikon">${ikonSvg("ik-boble")}</span>
            <strong>${t("hjem.kompetanseavdelingen-i-fau.med-fra-starten")}</strong>
            <p>${t("hjem.kompetanseavdelingen-i-fau.ma-let-er-at")}</p>
          </li>
          <li>
            <span class="tp-ikon">${ikonSvg("ik-lyspaere")}</span>
            <strong>${t("hjem.kompetanseavdelingen-i-fau.felles-saker-ulike-behov")}</strong>
            <p>${t("hjem.kompetanseavdelingen-i-fau.fra-skolega-rden-og")}</p>
          </li>
        </ul>
        <p><a href="https://www.minskole.no/hellemyr/seksjon/22912">${t("hjem.kompetanseavdelingen-i-fau.les-mer-om-kompetanseavdelingen")}</a>.</p>`
    },
    {
      id: "hva-er-fau",
      ikon: "ik-spm",
      heading: t("hjem.hva-er-fau.hva-er-fau"),
      body_html: `
        <p>${t("hjem.hva-er-fau.fau-er-foreldrenes-arbeidsutvalg")}</p>
        <p class="kilde"><a href="https://lovdata.no/lov/2023-06-09-30/%C2%A710-5">${t("hjem.hva-er-fau.opplaeringsloven-10-5")}</a> ${t("hjem.hva-er-fau.sier-at-foreldrene-kan")}</p>
        <p>${t("hjem.hva-er-fau.fug-har-informasjon-om")} <a href="https://foreldreutvalgene.no/fug/materiell/grunnskolen-i-norge/">${t("hjem.hva-er-fau.elleve-spra-k-i")}</a>.</p>
      `
    },
    {
      id: moteSeksjon,
      ikon: "ik-kalender",
      heading: t("hjem.moter.fau-moter-2026-2027"),
      body_html: `
        <p>${t("hjem.moter.alle-motene-er-kl", moteStart.replace(":", "."), moteSlutt.replace(":", "."))}</p>
        <p>${t("hjem.moter.samordner-motedatoer")}</p>
        {{MOTER}}<p><a href="${ressurs(kalenderfil(sprak))}" download>${t("hjem.moter.legg-motene-i-kalenderen")}</a> ${t("hjem.moter.referatene-ligger-pa")} <a href="https://www.minskole.no/hellemyr/Underside/20225">${t("hjem.moter.skolens-fau-side")}</a>.</p>
        <p class="status-dato">${t("hjem.moter.moteplan-2026-27-sist", visDato(new Date(kalenderOppdatert), sprak, "lang", moteTidssone))}</p>
        <p>${t("hjem.moter.har-du-en-sak")}</p><a class="knapp" href="#/kontakt" data-sak>${t("felles.meld-sak")}</a>
      `
    },
    {
      id: "vil-du-bidra-litt",
      ikon: "ik-hjerte",
      heading: t("hjem.vil-du-bidra-litt.vil-du-bidra-litt"),
      body_html: `
        <p>${t("hjem.vil-du-bidra-litt.alt-fau-gjor-gjores")}</p>
        <ul>
          <li><strong>${t("hjem.vil-du-bidra-litt.ga-natteravn")}</strong> ${t("hjem.vil-du-bidra-litt.foreldrene-pa-7-trinn")}</li>
          <li><strong>${t("hjem.vil-du-bidra-litt.ta-en-a-rstid")}</strong> ${t("hjem.vil-du-bidra-litt.fire-sma-foreldregrupper-deler")}</li>
          <li><strong>${t("hjem.vil-du-bidra-litt.si-ja-til-vennegruppa")}</strong> ${t("hjem.vil-du-bidra-litt.to-samlinger-i-halva")}</li>
        </ul><a class="knapp" href="#/kontakt" data-sak data-tema="Jeg vil bidra">${t("hjem.vil-du-bidra-litt.si-fra-at-du")}</a>
      `,
      band: "natt"
    }
  ]
});
