import { enabled, request } from "../api.js";
import * as innsendingsforsok from "../innsendingsforsok.js";
import { challenge } from "../turnstile.js";
import { sider, menysider } from "./innhold/index.js";
import { ikonSvg } from "./ikoner.js";
import { ankerFraHash, currentSlug, routeFor, seksjonsRute } from "./ruter.js";
import { startRulling } from "./rulling.js";
import { startSok } from "./sok.js";
import { startQuiz, startMobiltest } from "./tester.js";
import { startKortstokk } from "./samtalekort.js";
import { startSaksdialog } from "./saksdialog.js";
import { moteListe, visNesteMote } from "./moter.js";

const SPRAK = [["nb", "Norsk", "#/"], ["en", "English", "#/en"], ["ar", "العربية", "#/ar"], ["so", "Soomaali", "#/so"]];
const BAND_REKKE = ["krem", "rosa", "hvit", "gul", "salvie", "hvit"];

const menu = document.getElementById("hovedmeny");
const main = document.getElementById("innhold");
const hero = document.getElementById("hero");
const bolge = document.getElementById("bolge");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("nav.site-nav");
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
function settMenyInert(paa) {
  [main, hero, document.getElementById("hero-cta"), document.getElementById("sak-fab"), document.querySelector("footer.site")].forEach(el => {
    if (!el) return;
    if (paa) el.setAttribute("inert", ""); else el.removeAttribute("inert");
  });
}
function lukkMeny(fokusTilbake) {
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "Meny";
  document.body.classList.remove("meny-aapen");
  settMenyInert(false);
  if (fokusTilbake) toggle.focus();
}
toggle.addEventListener("click", () => {
  const bunn = document.querySelector("header.site").getBoundingClientRect().bottom;
  nav.style.setProperty("--meny-topp", Math.max(0, Math.round(bunn)) + 16 + "px");
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Lukk" : "Meny";
  document.body.classList.toggle("meny-aapen", open);
  settMenyInert(open);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) lukkMeny(true);
});

function byggFotNav() {
  const fot = document.getElementById("foot-nav");
  if (!fot) return;
  fot.innerHTML = menysider.map(pg => {
    const sl = pg.slug;
    return '<div><h3><a href="' + routeFor(sl) + '">' + pg.meny + '</a></h3><ul>' +
      seksjonsLenker(pg) + (sl === "kontakt" ? '<li><a href="#/personvern">Personvern</a></li>' : "") + "</ul></div>";
  }).join("");
}
function seksjonsLenker(side) {
  return side.sections.map(({ heading, id: anker }) => {
    return `<li><a href="${seksjonsRute(side.slug, anker)}" data-anker="${anker}">${heading}</a></li>`;
  }).join("");
}
function buildMenu() {
  menu.innerHTML = "";
  for (const side of menysider) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = routeFor(side.slug);
    a.textContent = side.meny;
    a.addEventListener("click", () => { if (nav.classList.contains("open")) lukkMeny(false); });
    li.appendChild(a);
    menu.appendChild(li);
  }
  const sprakLi = document.createElement("li");
  sprakLi.className = "sprak-valg";
  sprakLi.innerHTML = SPRAK.map(([kode, navn, href]) => '<a href="' + href + '" lang="' + kode + '" data-sprak="' + kode + '" title="' + navn + '"><span class="sprak-kort" aria-hidden="true">' + (kode === "nb" ? "NO" : kode.toUpperCase()) + '</span><span class="sprak-navn">' + navn + "</span></a>").join("");
  menu.appendChild(sprakLi);
}

const IKON_FOR_RUTE = { "dialog": "ik-boble", "digital-veileder": "ik-mobil", "klassen": "ik-telt", "tester": "ik-hake", "kontakt": "ik-konvolutt", "en": "ik-boble", "personvern": "ik-avtale", "hjem": "ik-sol" };

function dekorer(slug) {
  if (slug !== "kontakt") {
    main.insertAdjacentHTML("beforeend",
      '<section class="sek" data-band="natt"><div class="sek-indre sek-indre-smal vis-inn"><div class="cta-panel cta-frittstaaende"><span class="kort-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span>' +
      '<div class="cta-tekst"><strong>Har du en sak til FAU?</strong><p>Stort eller smått – alle innspill er velkomne.</p></div>' +
      '<a class="knapp" href="#/kontakt">Meld inn sak til FAU</a></div></div></section>');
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
    .replace("{{MOTER}}", moteListe);
}

function render(tilbakeTilTradisjonene = false) {
  const slug = currentSlug();
  const hashVedVisning = location.hash;
  const page = sider.find(p => p.slug === slug) || sider[0];
  const erHjem = slug === "hjem";

  hero.hidden = !erHjem;
  document.getElementById("hero-cta").hidden = !erHjem;
  bolge.toggleAttribute("hidden", !erHjem);
  main.setAttribute("lang", page.sprak || "nb");
  main.setAttribute("dir", page.sprak === "ar" ? "rtl" : "ltr");
  main.setAttribute("data-side", slug);

  let html = "";
  if (!erHjem) {
    html += '<div class="side-topp"><div class="indre"><div>';
    if (page.etikett) html += '<span class="etikett">' + page.etikett + "</span>";
    html += "<h1>" + page.title + "</h1>";
    if (page.intro_html) html += '<div class="page-intro">' + page.intro_html + "</div>";
    html += '</div><span class="side-topp-ikon" aria-hidden="true">' + ikonSvg(IKON_FOR_RUTE[slug] || "ik-sol") + "</span></div>";
    if (slug !== "kontakt" && page.sections.length > 1) {
      html += '<nav class="innhold" aria-label="' + (page.sprak === "ar" ? "في هذه الصفحة" : page.sprak === "so" ? "Boggan" : page.sprak === "en" ? "On this page" : "På denne siden") + '"><ul>' +
        seksjonsLenker(page) + "</ul></nav>";
    }
    html += "</div>";
  }
  page.sections.forEach((s, i) => {
    const band = s.band || BAND_REKKE[i % BAND_REKKE.length];
    const neste = !erHjem && page.sections[i + 1];
    const hint = neste ? '<button type="button" class="neste-sek" data-neste="' + (i + 1) + '">' + ({ en: "Next", ar: "التالي", so: "Xiga xiga" }[page.sprak] || "Neste") + ": " + neste.heading + ' <span aria-hidden="true">↓</span></button>' : "";
    html += '<section class="sek" id="' + s.id + '" data-band="' + band + '" data-nr="' + i + '"><div class="sek-indre vis-inn"><h2>' + (ikonSvg(s.ikon || IKON_FOR_RUTE[slug] || "ik-sol") + (s.heading_html || s.heading)) + '</h2><div class="sek-body">' + kompiler(s.body_html) + hint + "</div></div></section>";
  });
  main.innerHTML = html;

  document.title = erHjem ? "FAU Hellemyr" : page.title + " – FAU Hellemyr";
  menu.querySelectorAll("a:not([data-sprak])").forEach(a => {
    if (a.getAttribute("href") === routeFor(slug)) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  lukkMeny(false);
  main.focus({ preventScroll: true });
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  requestAnimationFrame(() => {
    if (location.hash !== hashVedVisning) return;
    if (tilbakeTilTradisjonene) {
      const kort = main.querySelector("#aktuelle-saker #tradisjonene");
      gaaTilSeksjon(kort?.id || "aktuelle-saker", false);
      kort?.querySelector("a")?.focus({ preventScroll: true });
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  });

  dekorer(slug);
  byggSkinne(slug);
  const sisteSek = main.querySelector("section.sek:last-of-type");
  document.querySelector(".foot-bolge").style.background = sisteSek ? getComputedStyle(sisteSek).backgroundColor : "";
  const anker = ankerFraHash();
  if (anker && !tilbakeTilTradisjonene) {
    setTimeout(() => {
      if (location.hash === hashVedVisning) gaaTilSeksjon(anker, false);
    }, 90);
  }
  document.querySelectorAll(".sprak-valg a").forEach(a => a.toggleAttribute("aria-current", a.dataset.sprak === (page.sprak || "nb")));
  document.getElementById("sak-fab").hidden = slug === "kontakt";
  startReveals();
  const quiz = document.getElementById("quiz");
  if (quiz) startQuiz(quiz);
  const mobiltest = document.getElementById("mobiltest");
  if (mobiltest) startMobiltest(mobiltest);
  const kortstokk = document.getElementById("kortstokk");
  if (kortstokk) startKortstokk(kortstokk, reduserBevegelse);
  startStabler();
  oppdaterFremdrift();
}

main.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (e.target.closest('#tradisjonene a[href="#/klassen"]')) {
    history.replaceState({ ...history.state, tilbakeTilTradisjonene: true }, "");
  }
});

const { gaaTilSeksjon, byggSkinne, startReveals, startStabler, oppdaterFremdrift } =
  startRulling({ main, hero, reduserBevegelse });
startSok({
  lukkAapenMeny: () => { if (nav.classList.contains("open")) lukkMeny(false); },
  gaaTilSeksjon
});
startSaksdialog({ api: { enabled, request, ...innsendingsforsok }, challenge, lukkMeny, reduserBevegelse });

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
buildMenu();
byggFotNav();
visNesteMote();
render();
let forrigeSlug = currentSlug();
window.addEventListener("hashchange", () => {
  const nySlug = currentSlug();
  const anker = ankerFraHash();
  if (nySlug === forrigeSlug && anker) { gaaTilSeksjon(anker, true); return; }
  forrigeSlug = nySlug;
  render(nySlug === "hjem" && history.state?.tilbakeTilTradisjonene === true);
});
