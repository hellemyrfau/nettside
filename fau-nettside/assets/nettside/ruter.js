import { sider } from "./innhold/index.js";

const ALIAS = {
  faq: "hjem",
  "om-fau": "hjem",
  prosjekter: "hjem",
  ressurser: "hjem",
  kjoreregler: "klassen",
  foreldremote: "klassen",
  trinn: "digital-veileder"
};

export function routeFor(slug) { return slug === "hjem" ? "#/" : "#/" + slug; }
export function seksjonsRute(slug, anker) { return "#/" + slug + "/" + anker; }
export function ankerFraHash() {
  const anker = location.hash.replace(/^#\/?/, "").split("/")[1] || "";
  try { return decodeURIComponent(anker); } catch { return anker; }
}
export function currentSlug() {
  let h = location.hash.replace(/^#\/?/, "").replace(/\/$/, "").split("/")[0];
  if (Object.hasOwn(ALIAS, h)) {
    h = ALIAS[h];
    try { history.replaceState(null, "", routeFor(h)); } catch (e) {}
  }
  return sider.some(p => p.slug === h) ? h : "hjem";
}
