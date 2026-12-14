import { datonavn } from "./tekster/datonavn.js";

export function visDato(dato, sprak, stil, timeZone = "UTC") {
  if (!Object.hasOwn(datonavn, sprak)) {
    const valg = stil === "kort" ? { day: "numeric", month: "long" }
      : { dateStyle: stil === "hel" ? "full" : "long" };
    return new Intl.DateTimeFormat(sprak === "en" ? "en-GB" : sprak, { ...valg, timeZone }).format(dato);
  }
  const kalenderdato = new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).format(dato);
  const [ar, maned, dag] = kalenderdato.split("-").map(Number);
  const { maneder, ukedager } = datonavn[sprak];
  const navn = maneder[maned - 1];
  const ukedag = ukedager[new Date(kalenderdato).getUTCDay()];
  if (sprak === "ps") {
    if (stil === "kort") return `د ${navn} ${dag}`;
    const lang = `د ${ar} د ${navn} ${dag}`;
    return stil === "hel" ? `${ukedag}، ${lang}` : lang;
  }
  const kort = `${dag} ${navn}`;
  if (stil === "kort") return kort;
  if (stil === "lang") return `${kort} ${ar}`;
  return `${ukedag}${sprak === "ti" ? "፣" : ","} ${kort} ${ar}`;
}
