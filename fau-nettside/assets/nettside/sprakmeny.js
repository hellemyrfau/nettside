import { erInterntLenkeklikk } from "./navigasjon.js";
import { routeFor } from "./ruter.js";
import { sprakvalg, huskSprak } from "./sprakvalg.js";

// Bare i lokal designvisning. Ingen ruter før oversettelsene er klare.
const skisser = {
  ti: { navn: "ትግርኛ", dir: "ltr" },
  ps: { navn: "پښتو", dir: "rtl" },
  uk: { navn: "Українська", dir: "ltr" }
};

const skyformer = [[48, 3], [56, 6], [51, 4], [45, 5], [60, 2], [54, 5], [49, 3]];

function sky(i) {
  const [topp, hoyde] = skyformer[i % skyformer.length];
  return `<svg aria-hidden="true" viewBox="0 0 110 50" preserveAspectRatio="none">
    <path d="M16 46 C-2 46 -2 22 15 21 Q19 9 ${topp - 18} 13
      C${topp - 12} ${hoyde - 4} ${topp + 12} ${hoyde - 4} ${topp + 18} 14
      Q90 7 95 22 C112 23 111 46 95 46 Z"/>
  </svg>`;
}

export function startSprakmeny({ synligMal }) {
  const knapp = document.querySelector(".sprak-knapp");
  const stripe = document.getElementById("sprakstripe");
  const topp = document.getElementById("spraktopp");
  const skyer = document.querySelector(".hero .sprak-valg");
  const lokal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const valg = Object.entries(lokal ? { ...sprakvalg, ...skisser } : sprakvalg);
  const html = valg.map(([kode, { navn, dir }], i) => {
    const innhold = sky(i) + `<span dir="${dir}">${navn}</span>`;
    return Object.hasOwn(sprakvalg, kode)
      ? `<a class="sprak-sky" lang="${kode}">${innhold}</a>`
      : `<button class="sprak-sky" lang="${kode}" disabled>${innhold}</button>`;
  }).join("");

  function vis(apne) {
    if (!apne && stripe.contains(document.activeElement)) knapp.focus({ preventScroll: true });
    stripe.inert = !apne;
    knapp.setAttribute("aria-expanded", String(apne));
  }

  function oppdaterGlobus() {
    const nav = topp.hidden ? skyer : topp;
    const hode = stripe.offsetParent;
    if (!hode) return null;
    const synlig = nav.getBoundingClientRect().bottom > hode.getBoundingClientRect().bottom + 1;
    knapp.classList.toggle("skyer-synlige", synlig);
    if (synlig && !stripe.inert) vis(false);
    return synlig ? nav : null;
  }

  for (const nav of document.querySelectorAll(".sprak-valg")) {
    nav.innerHTML = html;
    nav.addEventListener("click", e => {
      const lenke = e.target.closest("a");
      if (!lenke) return;
      // Ved fri rulling kan leseren være i en annen seksjon enn den i adressen.
      const { slug, anker } = synligMal();
      lenke.href = routeFor(slug, lenke.lang, anker);
      if (!erInterntLenkeklikk(e, lenke)) return;
      huskSprak(lenke.lang);
      vis(false);
    });
  }

  const lenker = document.querySelectorAll(".sprak-valg a");
  function oppdater({ slug, anker, sprak }) {
    topp.hidden = slug === "hjem";
    for (const lenke of lenker) {
      lenke.href = routeFor(slug, lenke.lang, anker);
      if (lenke.lang === sprak) lenke.setAttribute("aria-current", "true");
      else lenke.removeAttribute("aria-current");
    }
  }

  // Bruk skyene i siden når de er synlige. Flappen er bare en snarvei lenger nede.
  const maal = new ResizeObserver(oppdaterGlobus);
  for (const el of [topp, skyer, knapp]) maal.observe(el);
  knapp.addEventListener("click", () => {
    const nav = oppdaterGlobus();
    if (!nav) return vis(stripe.inert);
    window.scrollTo({ top: 0, behavior: "instant" });
    nav.querySelector("[aria-current]")?.focus({ preventScroll: true });
  });
  document.addEventListener("click", e => {
    if (!stripe.inert && !knapp.contains(e.target) && !stripe.contains(e.target)) vis(false);
  });
  document.addEventListener("keydown", e => {
    if (stripe.inert || e.key !== "Escape") return;
    vis(false);
    knapp.focus();
  });
  document.addEventListener("focusin", e => {
    if (!stripe.inert && e.target !== knapp && !stripe.contains(e.target)) vis(false);
  });
  return { oppdater, oppdaterGlobus, lukk: () => vis(false) };
}
