import { oversettElementer, oversetter, settDokumentsprak } from "./sprak.js";
import { sprakvalg } from "./sprakvalg.js";
import { routeFor } from "./ruter.js";

function velgSprak() {
  const fraUrl = new URLSearchParams(location.search).get("lang");
  if (Object.hasOwn(sprakvalg, fraUrl)) return fraUrl;
  try {
    const lagret = sessionStorage.getItem("fau-sprak");
    if (Object.hasOwn(sprakvalg, lagret)) return lagret;
  } catch {}
  return "nb";
}

const sprak = velgSprak();
settDokumentsprak(sprak);
oversettElementer(document, oversetter(sprak));
document.querySelector("a.knapp").hash = routeFor("hjem", sprak);
