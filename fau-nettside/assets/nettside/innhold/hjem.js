import { ressurs } from "../ressurser.js";
import { ikonSvg } from "../ikoner.js";
import { moteSeksjon, moteStart, moteSlutt } from "./motedata.js";

function fauKort(ikon, tittel, ingress, innhold) {
  return '<li><details><summary>'
    + '<span class="tp-ikon">' + ikonSvg(ikon) + '</span>'
    + `<strong>${tittel}</strong><span class="fau-kort-ingress">${ingress}</span>`
    + '<span class="fau-kort-pil" aria-hidden="true">⌄</span>'
    + `</summary><div class="acc-body">${innhold}</div></details></li>`;
}

function aktueltKort({ ikon, tittel, tekst, href, lenketekst, id, tema }) {
  const idAttributt = id ? ` id="${id}"` : "";
  const temaAttributt = tema ? ` data-tema="${tema}"` : "";
  return `<div class="stabel-kort"${idAttributt}><span class="stabel-ikon">${ikonSvg(ikon)}</span>`
    + `<h3>${tittel}</h3><p>${tekst}</p>`
    + `<a class="stabel-lenke" href="${href}"${temaAttributt}>${lenketekst}</a></div>`;
}

export default {
  slug: "hjem",
  meny: "Hjem",
  title: "Velkommen",
  etikett: "Foreldrenes side",
  intro_html: `
    <p>Laget av foreldre, for foreldre på Hellemyr skole.</p>
  `,
  sections: [
    {
      id: "hva-er-fau",
      ikon: "ik-folk",
      heading: "Hva er FAU?",
      body_html: `
        <p>FAU er foreldrenes arbeidsutvalg på skolen: foreldre som jobber på vegne av alle foresatte, for et godt skolemiljø og godt samarbeid mellom hjem og skole.</p>
        <p class="kilde"><a href="https://lovdata.no/lov/2023-06-09-30/%C2%A710-5">Opplæringsloven § 10-5</a> sier at foreldrene kan velge hvordan de vil organisere seg. På Hellemyr har vi et FAU. Denne siden er laget og driftet av foreldre – ikke av skolen eller kommunen.</p>
      `
    },
    {
      id: "hvem-sitter-i-fau",
      ikon: "ik-folk",
      heading: "Hvem sitter i FAU?",
      body_html: `<ul class="tre-punkt fau-kort">`
        + fauKort("ik-trapp", "1.–7. trinn", "Én fra hvert trinn møter fast", `<p>Hver klasse velger én FAU-representant. Alle representantene møter på skoleårets første FAU-møte. Der velges én fra hvert trinn til å møte fast resten av skoleåret. De øvrige er vara. Alle er med i FAUs Spond-gruppe.</p>`)
        + fauKort("ik-hjerte", "Kompetanse&shy;avdelingen", "Én representant", `<p>Kompetanseavdelingen gir et tilrettelagt opplæringstilbud ved Hellemyr skole.</p>`)
        + fauKort("ik-folk", "Leder", "Leder FAU-møtene", `<p>Lederen følger opp saker sammen med resten av FAU.</p><p><a href="#/kontakt">Kontakt FAU</a></p>`)
        + '</ul>'
    },
    {
      id: "slik-henger-det-sammen",
      ikon: "ik-kompass",
      heading: "Slik henger det sammen",
      body_html: `<div class="orgflyt" role="list" aria-label="Slik henger foreldrearbeidet på Hellemyr skole sammen">`
        + `<div class="ok-node" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><div><strong>Alle foreldre på skolen</strong><span>Foreldrerådet. Hver klasse velger én FAU-representant.</span></div></div>`
        + `<div class="ok-pil" aria-hidden="true"><span>velger</span></div>`
        + `<div class="ok-node ok-hoved" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-hjerte"/></svg></span><div><strong>FAU</strong><span>Jobber med saker som gjelder hele skolen.</span></div></div>`
        + `<div class="ok-side" role="listitem"><span class="ok-side-tekst">samarbeider med</span><span class="ok-brikke">Rektor og skolens ledelse</span><span class="ok-brikke">Samarbeidsutvalget (SU) – to foreldreplasser</span></div>`
        + `<div class="ok-pil" aria-hidden="true"><span>holder kontakt med</span></div>`
        + `<div class="ok-node" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-konvolutt"/></svg></span><div><strong>Klassekontaktene</strong><span>Hver klasse velger én klassekontakt og én vara for klassekontakten, i tillegg til FAU-representanten.</span></div></div>`
        + `<div class="ok-pil" aria-hidden="true"><span>organiserer sammen med</span></div>`
        + `<div class="ok-node" role="listitem"><span class="ok-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span><div><strong>Foreldrene i klassen</strong><span>Vennegrupper, Halloween, jule- og sommeravslutninger og andre aktiviteter klassen blir enig om.</span></div></div></div>`
        + `<p class="tp-setning">Bygger på <a href="https://lovdata.no/lov/2023-06-09-30/%C2%A710-5">opplæringsloven § 10-5</a> og <a href="https://lovdata.no/dokument/LF/forskrift/2024-05-29-1902">Kristiansands skoleforskrift § 5</a>.</p>`
    },
    {
      id: "kompetanseavdelingen-i-fau",
      ikon: "ik-hjerte",
      heading: "Kompetanseavdelingen i FAU",
      heading_html: "Kompetanse&shy;avdelingen i FAU",
      body_html: `<p>Vi er stolte av en skole der barn med ulike behov får lære, leke og bidra i fellesskapet. I FAU jobber foreldre fra hele skolen sammen for en god skolehverdag.</p>
        <ul class="tre-punkt">
          <li>
            <span class="tp-ikon">${ikonSvg("ik-folk")}</span>
            <strong>En stemme i FAU</strong>
            <p>Foreldrene ved kompetanseavdelingen har en egen representant i FAU som løfter saker de er opptatt av.</p>
          </li>
          <li>
            <span class="tp-ikon">${ikonSvg("ik-boble")}</span>
            <strong>Med fra starten</strong>
            <p>Målet er at foreldrene ved kompetanseavdelingen får bidra tidlig i alle saker FAU tar opp, mens det fortsatt er mulig å påvirke hvilke løsninger vi vurderer.</p>
          </li>
          <li>
            <span class="tp-ikon">${ikonSvg("ik-lyspaere")}</span>
            <strong>Felles saker, ulike behov</strong>
            <p>Fra skolegården og trafikksikkerhet til felles arrangementer kan den samme saken bety ulike ting for ulike familier. Derfor lytter vi til hva barna og familiene trenger, og ser etter løsninger som fungerer i praksis.</p>
          </li>
        </ul>
        <p><a href="https://www.minskole.no/hellemyr/seksjon/22912">Les mer om kompetanseavdelingen på skolens nettside</a>.</p>`
    },
    {
      id: "aktuelle-saker",
      ikon: "ik-flagg",
      heading: "Aktuelle saker",
      body_html: '<div class="stabel">'
        + aktueltKort({ ikon: "ik-sol", tittel: "Skolegården",
          tekst: `Skolen har noen midler til uteområdet og håper på videre samarbeid med kommunen om oppgraderinger. Målet er flere aktiviteter enn ballspill, og FAU ser på aktuelle tilskuddsordninger. <span class="status-dato">Sist oppdatert: FAU-møtet 7. september 2026</span>`,
          href: "#/kontakt", lenketekst: "Gi innspill →", tema: "Skolegården og lekeapparatene" })
        + aktueltKort({ ikon: "ik-flagg", tittel: "Tradisjonene", id: "tradisjonene",
          tekst: `17. mai i skolegården, vennegrupper og klassefester gjennom året.`,
          href: "#/klassen", lenketekst: "Tips til klassen →" })
        + aktueltKort({ ikon: "ik-mobil", tittel: "Trygg digital hverdag",
          tekst: `FAUs egen veileder og felles kjøreregler for skjerm og mobil.`,
          href: "#/digital-veileder", lenketekst: "Se de seks rådene →" })
        + aktueltKort({ ikon: "ik-kompass", tittel: "Trygg skolevei",
          tekst: `Vi deltar i Hjertesone-arbeidet for tryggere skolevei.`,
          href: "#/kontakt", lenketekst: "Meld fra om skoleveien →", tema: "Trygg skolevei" })
        + aktueltKort({ ikon: "ik-boble", tittel: "Dialog med skolen",
          tekst: `Vi tar foreldrenes saker videre til ledelsen.`,
          href: "#/kontakt", lenketekst: "Meld inn en sak →" })
        + '</div>'
    },
    {
      id: moteSeksjon,
      ikon: "ik-kalender",
      heading: "FAU-møter 2026–2027",
      body_html: `
        <p>Alle møtene er kl. ${moteStart.replace(":", ".")}–${moteSlutt.replace(":", ".")} på personalrommet («lærerværelset») på Hellemyr skole.</p>
        {{MOTER}}<p><a href="${ressurs("moter.ics")}" download>Legg møtene i kalenderen</a> · Referatene ligger på <a href="https://www.minskole.no/hellemyr/Underside/20225">skolens FAU-side</a>.</p>
        <p class="status-dato">Møteplan 2026/27 · sist oppdatert 20. oktober 2026</p>
        <p>Har du en sak til møtet? Meld den inn i god tid, så kommer den på sakslisten.</p><a class="knapp" href="#/kontakt" data-tema="Sak til FAU-møtet">Meld inn en sak til FAU</a>
      `
    },
    {
      id: "vil-du-bidra-litt",
      ikon: "ik-hjerte",
      heading: "Vil du bidra litt?",
      body_html: `
        <p>Alt FAU gjør, gjøres av foreldre som deg. Litt er nok:</p>
        <ul>
          <li><strong>Gå natteravn.</strong> Foreldrene på 7. trinn går natteravn. <a href="#/klassen/faus-arshjul-for-klassen">Les mer om året for klassen</a>.</li>
          <li><strong>Ta en årstid for klassen.</strong> Fire små foreldregrupper deler året: høst, jul, vinter og vår.</li>
          <li><strong>Si ja til vennegruppa.</strong> To samlinger i halvåret gjør klassen tryggere.</li>
        </ul><a class="knapp" href="#/kontakt" data-tema="Jeg vil bidra">Si fra at du vil bidra</a>
      `,
      band: "natt"
    }
  ]
};
