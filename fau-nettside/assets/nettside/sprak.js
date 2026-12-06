import { sprakvalg } from "./sprakvalg.js";
import tekster from "./tekster/index.js";

export function oversetter(sprak) {
  return (nokkel, ...verdier) => {
    const punktum = nokkel.indexOf(".");
    const gruppe = tekster[nokkel.slice(0, punktum)];
    return gruppe[nokkel.slice(punktum + 1)][sprak].replace(/\{(\d+)\}/g, (_, i) => verdier[Number(i) - 1]);
  };
}

export function htmlTekst(tekst) {
  return String(tekst).replace(/[&<>"']/g, tegn => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[tegn]);
}

export const tekstbindinger = {
  tekst: null,
  etikett: "aria-label",
  plassholder: "placeholder",
  beskrivelse: "content",
  starttekst: "data-start"
};

export function oversettElementer(rot, t) {
  for (const [data, attributt] of Object.entries(tekstbindinger)) {
    for (const el of rot.querySelectorAll(`[data-${data}]`)) {
      const oversatt = t(el.dataset[data]);
      if (attributt) el.setAttribute(attributt, oversatt);
      else el.textContent = oversatt;
    }
  }
}

export function settDokumentsprak(sprak) {
  document.documentElement.lang = sprak;
  document.documentElement.dir = sprakvalg[sprak].dir;
}
