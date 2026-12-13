import { enabled, request } from "../api.js";
import * as innsendingsforsok from "../innsendingsforsok.js";
import { challenge } from "../turnstile.js";
import { hentSider } from "./innhold/index.js";
import { ikonSvg } from "./ikoner.js";
import { hovedside, kapitler, rullemal, gjeldendeRute, lesRute, lokaliserLenker, routeFor } from "./ruter.js";
import { lagNavigasjon } from "./navigasjon.js";
import { startRulling } from "./rulling.js";
import { startSok } from "./sok.js";
import { startQuiz, startMobiltest } from "./tester.js";
import { startKortstokk } from "./samtalekort.js";
import { startSaksdialog } from "./saksdialog.js";
import { moteListe, visNesteMote } from "./moter.js";
import { visDato } from "./dato.js";
import { sprakvalg } from "./sprakvalg.js";
import { htmlTekst, oversettElementer, oversetter, settDokumentsprak } from "./sprak.js";

let rute = gjeldendeRute();
let t, sider;
const fasteLenker = [...document.querySelectorAll('a[href^="#/"]')].map(a => [a, lesRute(a.hash)]);

function oppdaterSprak(sprak) {
  t = oversetter(sprak);
  sider = hentSider(sprak);
  settDokumentsprak(sprak);
  try { sessionStorage.setItem("fau-sprak", sprak); } catch {}
  oversettElementer(document, t);
  for (const [lenke, mal] of fasteLenker) lenke.href = routeFor(mal.slug, sprak, mal.anker);
  const dato = document.querySelector(".foot-dato time");
  if (dato) {
    const visning = visDato(new Date(dato.dateTime), sprak, "lang");
    dato.textContent = t("felles.oppdatert", visning);
  }
  buildMenu();
  byggFotNav();
  saksdialog.oppdaterSprak(sprak);
  nullstillSok();
}
const BAND_REKKE = ["krem", "rosa", "hvit", "gul", "salvie", "hvit"];

const menu = document.getElementById("hovedmeny");
const main = document.getElementById("innhold");
const hero = document.getElementById("hero");
const bolge = document.getElementById("bolge");
const sprakNav = document.querySelector(".sprak-valg");
const hovedvalg = ["hjem", "klassen", "digital-veileder", "kontakt"];
const kapittelBand = { "digital-veileder": "rosa", dialog: "salvie", tester: "gul" };
const fordypning = new Set(["dokumenter-om-smarttelefon", "vi-er-ikke-alene"]);
const sideFor = slug => sider.find(side => side.slug === slug);
const reduserBevegelse = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelector(".skip-link").addEventListener("click", (e) => {
  e.preventDefault();
  main.focus();
  main.scrollIntoView({ behavior: reduserBevegelse ? "auto" : "smooth", block: "start" });
});

if ("IntersectionObserver" in window) {
  const fab = document.getElementById("sak-fab");
  new IntersectionObserver(([e]) => fab.classList.toggle("vik", e.isIntersecting))
    .observe(document.getElementById("hero-cta"));
}
function byggFotNav() {
  const fot = document.getElementById("foot-nav");
  if (!fot) return;
  fot.innerHTML = hovedvalg.map(slug => {
    const side = sideFor(slug);
    let lenker = seksjonsLenker(side);
    if (slug === "digital-veileder") {
      lenker += kapitler.slice(1).map(kapittel =>
        `<li><strong><a href="${routeFor(kapittel, rute.sprak)}">${sideFor(kapittel).meny}</a></strong></li>`
        + seksjonsLenker(sideFor(kapittel))).join("");
    }
    if (slug === "kontakt") lenker += `<li><a href="${routeFor("personvern", rute.sprak)}">${sideFor("personvern").title}</a></li>`;
    return `<div><h3><a href="${routeFor(slug, rute.sprak)}">${side.meny}</a></h3><ul>${lenker}</ul></div>`;
  }).join("");
}
function seksjonsLenker(side) {
  return side.sections.map(({ heading, id: anker }) => {
    return `<li><a href="${routeFor(side.slug, rute.sprak, anker)}">${heading}</a></li>`;
  }).join("");
}
function buildMenu() {
  menu.innerHTML = hovedvalg.map(slug => {
    const side = sider.find(s => s.slug === slug);
    return `<li><a href="${routeFor(slug, rute.sprak)}">${ikonSvg(IKON_FOR_RUTE[slug])}<span>${side.meny}</span></a></li>`;
  }).join("");
  sprakNav.innerHTML = Object.entries(sprakvalg).map(([kode, { navn, dir }]) =>
    `<a lang="${kode}" dir="${dir}" data-sprak="${kode}">${navn}</a>`).join("");
}

function kapittelTopp(side) {
  const rad = side.slug === "digital-veileder";
  const tag = rad ? "h1" : "h2";
  const tittel = rad ? side.meny : side.title;
  const lenker = kapitler.map(slug => {
    const navn = slug === "digital-veileder" ? htmlTekst(t("felles.rad")) : sideFor(slug).meny;
    const ikon = slug === "digital-veileder" ? "ik-bok" : IKON_FOR_RUTE[slug];
    const aktiv = side.slug === slug ? ' aria-current="location"' : "";
    return `<a href="${routeFor(slug)}" data-kapittel="${slug}"${aktiv}>${ikonSvg(ikon)}<span>${navn}</span></a>`;
  });
  return `<section class="sek kapittel" id="${side.slug}" data-band="${kapittelBand[side.slug]}">
    <div class="indre">
      <${tag} tabindex="-1">${tittel}</${tag}>
      ${side.intro_html}
      <nav class="digital-nav" aria-label="${sideFor("digital-veileder").meny}">${lenker.join("")}</nav>
    </div>
  </section>`;
}

// Ved fri rulling kan leseren ha kommet til en annen del enn den siste lenken.
function synligMal() {
  if (!kapitler.includes(rute.slug)) return rute;
  const start = Math.max(0, document.querySelector(".site-bar").getBoundingClientRect().bottom,
    document.querySelector("header.site").getBoundingClientRect().bottom);
  const synlig = [...main.querySelectorAll(":scope > section[id]")].find(seksjon =>
    seksjon.getBoundingClientRect().bottom > start + 36);
  if (!synlig || synlig.contains(document.getElementById(rullemal(rute)))) return rute;
  return synlig.dataset.sidekilde
    ? { slug: synlig.dataset.sidekilde, anker: synlig.id }
    : { slug: synlig.id };
}

function oppdaterSpraklenker(mal = rute) {
  sprakNav.querySelectorAll("[data-sprak]").forEach(a => {
    const kode = a.dataset.sprak;
    a.href = routeFor(mal.slug, kode, mal.anker);
    if (kode === rute.sprak) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}

sprakNav.addEventListener("click", () => oppdaterSpraklenker(synligMal()));

const IKON_FOR_RUTE = { "dialog": "ik-boble", "digital-veileder": "ik-mobil", "klassen": "ik-folk", "tester": "ik-hake", "kontakt": "ik-konvolutt", "personvern": "ik-avtale", "hjem": "ik-sol" };

function dekorer(slug) {
  if (slug !== "kontakt") {
    main.insertAdjacentHTML("beforeend",
      '<section class="sek" data-band="natt"><div class="sek-indre sek-indre-smal vis-inn"><div class="cta-panel cta-frittstaaende"><span class="kort-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span>' +
      '<div class="cta-tekst"><strong>' + htmlTekst(t("felles.cta-tittel")) + '</strong><p>' + htmlTekst(t("felles.cta-tekst")) + '</p></div>' +
      '<a class="knapp" href="' + routeFor("kontakt", rute.sprak) + '" data-sak>' + htmlTekst(t("felles.meld-sak")) + '</a></div></div></section>');
  }
  main.querySelectorAll(".stat").forEach(stat => {
    const st = stat.querySelector("strong");
    if (!st) return;
    const m = st.textContent.match(/^(\d+)\s*%/);
    if (!m) return;
    stat.classList.add("med-donut");
    const kol = document.createElement("span");
    while (stat.firstChild) kol.appendChild(stat.firstChild);
    const d = document.createElement("span");
    d.className = "donut";
    d.style.setProperty("--pct", m[1]);
    stat.append(d, kol);
  });
}

function kompiler(html) {
  return html
    .replace("{{KORTSTOKK}}", '<div class="kortstokk" id="kortstokk"></div>')
    .replace("{{QUIZ}}", '<div class="quiz" id="quiz"></div>')
    .replace("{{MOBILTEST}}", '<div class="quiz mobiltest" id="mobiltest"></div>')
    .replace("{{MOTER}}", () => moteListe(rute.sprak, t));
}

function seksjoner(side, liste = side.sections) {
  return liste.map((s, i) => {
    const band = s.band || BAND_REKKE[i % BAND_REKKE.length];
    return `<section class="sek" data-sidekilde="${side.slug}" id="${s.id}" data-band="${band}">
      <div class="sek-indre vis-inn">
        <h2>${ikonSvg(s.ikon || IKON_FOR_RUTE[side.slug] || "ik-sol")}${s.heading}</h2>
        <div class="sek-body">${kompiler(s.body_html)}</div>
      </div>
    </section>`;
  }).join("");
}

function digitalVeileder() {
  const rad = sideFor("digital-veileder");
  return kapitler.map(slug => {
    const side = sideFor(slug);
    return kapittelTopp(side) + seksjoner(side, side.sections.filter(s => !fordypning.has(s.id)));
  }).join("") + seksjoner(rad, rad.sections.filter(s => fordypning.has(s.id)));
}

function render(flyttFokus = true) {
  const slug = hovedside(rute.slug);
  const sprak = rute.sprak;
  const page = sideFor(slug);
  const erHjem = slug === "hjem";

  hero.hidden = !erHjem;
  document.getElementById("hero-cta").hidden = !erHjem;
  bolge.toggleAttribute("hidden", !erHjem);
  main.setAttribute("data-side", slug);

  let html = "";
  if (!erHjem && slug !== "digital-veileder") {
    html += '<div class="side-topp"><div class="indre"><div>';
    if (page.etikett) html += '<span class="etikett">' + page.etikett + "</span>";
    html += "<h1>" + page.title + "</h1>";
    if (page.intro_html) html += '<div class="page-intro">' + page.intro_html + "</div>";
    html += '</div><span class="side-topp-ikon" aria-hidden="true">' + ikonSvg(IKON_FOR_RUTE[slug] || "ik-sol") + "</span></div>";
    html += "</div>";
  }
  html += slug === "digital-veileder" ? digitalVeileder() : seksjoner(page);
  main.innerHTML = lokaliserLenker(html, sprak);

  document.title = erHjem ? "FAU Hellemyr" : main.querySelector("h1").textContent + " – FAU Hellemyr";
  menu.querySelectorAll("a").forEach(a => {
    if (a.hash === routeFor(slug, sprak)) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (flyttFokus) main.focus({ preventScroll: true });

  dekorer(slug);
  const sisteSek = main.querySelector("section.sek:last-of-type");
  document.querySelector(".foot-bolge").style.background = sisteSek ? getComputedStyle(sisteSek).backgroundColor : "";
  oppdaterSpraklenker();
  if (erHjem) visNesteMote(sprak, t);
  document.getElementById("sak-fab").hidden = slug === "kontakt";
  startReveals();
  const quiz = document.getElementById("quiz");
  if (quiz) startQuiz(quiz, sprak);
  const mobiltest = document.getElementById("mobiltest");
  if (mobiltest) startMobiltest(mobiltest, sprak);
  const kortstokk = document.getElementById("kortstokk");
  if (kortstokk) startKortstokk(kortstokk, reduserBevegelse, sprak);
  startStabler();
  oppdaterFremdrift();
}

function visRute(nyRute) {
  const sammeSprak = nyRute.sprak === rute.sprak;
  const sammeSide = sammeSprak && hovedside(nyRute.slug) === hovedside(rute.slug);
  rute = nyRute;
  if (!sammeSprak) oppdaterSprak(rute.sprak);
  if (sammeSide) oppdaterSpraklenker();
  else render();
  return sammeSide;
}

const { gaaTilSeksjon, startReveals, startStabler, oppdaterFremdrift } =
  startRulling({ main, hero, reduserBevegelse });
const navigasjon = lagNavigasjon({ main, visRute, gaaTilSeksjon });
const nullstillSok = startSok({
  navigerTil: navigasjon.navigerTil, lesTilstand: () => ({ rute, sider, t })
});
const saksdialog = startSaksdialog({ api: { enabled, request, ...innsendingsforsok }, challenge, reduserBevegelse, startsprak: rute.sprak });

oppdaterSprak(rute.sprak);
render(false);
navigasjon.start(rute);
