import { maneder, ukedager } from "./tekster/somaliske-datonavn.js";

export function visDato(dato, sprak, stil, timeZone = "UTC") {
  if (sprak !== "so") {
    const valg = stil === "kort" ? { day: "numeric", month: "long" }
      : { dateStyle: stil === "hel" ? "full" : "long" };
    return new Intl.DateTimeFormat(sprak === "en" ? "en-GB" : sprak, { ...valg, timeZone }).format(dato);
  }
  const kalenderdato = new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).format(dato);
  const [ar, maned, dag] = kalenderdato.split("-").map(Number);
  const kort = `${dag} ${maneder[maned - 1]}`;
  if (stil === "kort") return kort;
  if (stil === "lang") return `${kort} ${ar}`;
  const ukedag = new Date(kalenderdato).getUTCDay();
  return `${ukedager[ukedag]}, ${kort} ${ar}`;
}
