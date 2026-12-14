import { oversettElementer, oversetter, settDokumentsprak } from "./sprak.js";
import { sprakvalg, startsprak } from "./sprakvalg.js";
import { routeFor } from "./ruter.js";

function velgSprak() {
  const fraUrl = new URLSearchParams(location.search).get("lang");
  if (Object.hasOwn(sprakvalg, fraUrl)) return fraUrl;
  return startsprak();
}

const sprak = velgSprak();
settDokumentsprak(sprak);
oversettElementer(document, oversetter(sprak));
document.querySelector("a.knapp").hash = routeFor("hjem", sprak);
