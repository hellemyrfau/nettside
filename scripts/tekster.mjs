import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { sprakvalg } from "../fau-nettside/assets/nettside/sprakvalg.js";
import { htmlTekst, oversetter, tekstbindinger } from "../fau-nettside/assets/nettside/sprak.js";
import tekster from "../fau-nettside/assets/nettside/tekster/index.js";

const bindinger = new RegExp(`data-(${Object.keys(tekstbindinger).join("|")})="([^"]+)"`, "g");

function fyllInnBokmal(html) {
  const t = oversetter("nb");
  return html
    .replace(/(data-tekst="([^"]+)"[^>]*>)(?=<)/g, (_, tagg, nokkel) => tagg + htmlTekst(t(nokkel)))
    .replace(bindinger, (binding, type, nokkel) => {
      const attributt = tekstbindinger[type];
      return attributt ? `${binding} ${attributt}="${htmlTekst(t(nokkel))}"` : binding;
    });
}

export async function kontrollerTekster(kilde, kataloger = tekster) {
  const modulmappe = resolve(kilde, "assets/nettside");
  const filer = await readdir(modulmappe, { recursive: true });
  const meldingsside = await readFile(resolve(kilde, "meldingsside.html"), "utf8");
  const maler = {
    "index.html": await readFile(resolve(kilde, "index.html"), "utf8"),
    "404.html": meldingsside.replaceAll("{{SIDETYPE}}", "feilside"),
    "takk.html": meldingsside.replaceAll("{{SIDETYPE}}", "takkeside")
  };
  const brukt = new Map();
  function finnNokler(innhold, fil, uttrykk) {
    for (const [, nokkel] of innhold.matchAll(uttrykk)) brukt.set(nokkel, fil);
  }

  for (const [fil, html] of Object.entries(maler)) {
    for (const [, , nokkel] of html.matchAll(bindinger)) brukt.set(nokkel, fil);
  }
  for (const fil of filer.filter(fil => fil.endsWith(".js") && !fil.startsWith("tekster/"))) {
    finnNokler(await readFile(resolve(modulmappe, fil), "utf8"), fil, /\bt\("([^"]+)"/g);
  }

  finnNokler(await readFile(new URL("./kalender.mjs", import.meta.url), "utf8"), "scripts/kalender.mjs", /\bt\("([^"]+)"/g);

  const registrerte = new Set();
  const feil = [];
  const plassholdere = tekst => [...new Set(tekst?.match(/\{\d+\}/g) || [])].sort().join();
  for (const [gruppe, innhold] of Object.entries(kataloger)) {
    for (const [nokkel, varianter] of Object.entries(innhold)) {
      const fullNokkel = gruppe + "." + nokkel;
      registrerte.add(fullNokkel);
      for (const sprak of new Set([...Object.keys(sprakvalg), ...Object.keys(varianter)])) {
        const verdi = varianter[sprak];
        const sted = `tekster/${gruppe}.js (${sprak}) ${nokkel}`;
        if (!brukt.has(fullNokkel) || !Object.hasOwn(sprakvalg, sprak)) feil.push(sted + " – ukjent nøkkel");
        else if (typeof verdi !== "string" || !verdi.trim()) feil.push(sted + " – mangler oversettelse");
        else if (plassholdere(verdi) !== plassholdere(varianter.nb)) feil.push(sted + " – feil plassholdere");
      }
    }
  }
  for (const [nokkel, fil] of brukt) {
    if (!registrerte.has(nokkel)) feil.push(`${fil} (${Object.keys(sprakvalg).join(", ")}) ${nokkel} – mangler nøkkel`);
  }
  if (feil.length) throw new Error("Kontroller nettstedstekstene:\n" + feil.join("\n"));
  return Object.fromEntries(Object.entries(maler).map(([fil, html]) => [fil, fyllInnBokmal(html)]));
}
