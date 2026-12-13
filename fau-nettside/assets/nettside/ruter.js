import { sideSlugs } from "./innhold/index.js";
import { sprakvalg } from "./sprakvalg.js";

export const kapitler = ["digital-veileder", "dialog", "tester"];

export function hovedside(slug) {
  return kapitler.includes(slug) ? "digital-veileder" : slug;
}

export function rullemal({ slug, anker }) {
  return anker || (slug === hovedside(slug) ? "" : slug);
}

const alias = {
  faq: "hjem", "om-fau": "hjem", prosjekter: "hjem", ressurser: "hjem",
  kjoreregler: "klassen", foreldremote: "klassen", trinn: "digital-veileder"
};

const gamleSprakankere = [
  [["what-is-fau", "ما-هو-fau؟", "waa-maxay-fau"], "hjem", "hva-er-fau"],
  [["our-main-message", "رسالتنا-الأساسية", "fariintayada-ugu-muhiimsan"], "digital-veileder", "seks-rad-fra-fau"],
  [["get-help", "الحصول-على-مساعدة", "hel-caawimaad"], "digital-veileder", "fa-hjelp-hvis-noe-har-skjedd-pa-nett"],
  [["contact-us", "تواصلوا-معنا", "nala-soo-xiriir"], "kontakt", "hva-gjelder-det"]
];

export function routeFor(slug = "hjem", sprak = "nb", anker = "") {
  const deler = sprak === "nb" ? [] : [sprak];
  if (slug !== "hjem" || anker) deler.push(slug);
  if (anker) deler.push(encodeURIComponent(anker));
  return "#/" + deler.join("/");
}

export function lesRute(hash) {
  const deler = hash.replace(/^#\/?/, "").replace(/\/$/, "").split("/");
  const sprak = Object.hasOwn(sprakvalg, deler[0]) ? deler.shift() : "nb";
  let [slug, anker = ""] = deler;
  try { anker = decodeURIComponent(anker); } catch {}
  if (sprak !== "nb" && !deler[1]) {
    const gammel = gamleSprakankere.find(([ankere]) => ankere.includes(slug) || ankere.includes(dekod(slug)));
    if (gammel) return { sprak, slug: gammel[1], anker: gammel[2], videresend: true };
  }
  if (Object.hasOwn(alias, slug)) return { sprak, slug: alias[slug], anker, videresend: true };
  return { sprak, slug: sideSlugs.includes(slug) ? slug : "hjem", anker };
}

function dekod(verdi) {
  try { return decodeURIComponent(verdi); } catch { return verdi; }
}

export function gjeldendeRute() {
  const rute = lesRute(location.hash);
  if (rute.videresend) history.replaceState(history.state, "", routeFor(rute.slug, rute.sprak, rute.anker));
  return rute;
}

export function lokaliserLenker(html, sprak) {
  return html.replace(/href="#\/([^"]*)"/g, (_, sti) => {
    const { slug, anker } = lesRute("#/" + sti);
    return `href="${routeFor(slug, sprak, anker)}"`;
  });
}
