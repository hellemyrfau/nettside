import { moter, moteSeksjon, moteStart, moteTidssone } from "./innhold/motedata.js";
import { routeFor } from "./ruter.js";
import { htmlTekst } from "./sprak.js";
import { visDato } from "./dato.js";

const osloDato = new Intl.DateTimeFormat("sv-SE", {
  timeZone: moteTidssone, year: "numeric", month: "2-digit", day: "2-digit"
});

export function moteListe(sprak, t) {
  const iDag = osloDato.format(new Date());
  const tekstFor = dato => htmlTekst(visDato(new Date(dato), sprak, "hel"));
  const kommende = moter.filter(({ dato }) => dato >= iDag);
  const vart = moter.filter(({ dato }) => dato < iDag);
  const liste = kommende.map(({ dato }, i) =>
    i === 0
      ? `<li class="neste">${tekstFor(dato)} <span class="neste-merke">${htmlTekst(t("felles.neste-mote"))}</span></li>`
      : `<li>${tekstFor(dato)}</li>`);
  if (vart.length) {
    const ferdig = htmlTekst(t("felles.tidligere-moter"));
    liste.push(`<li class="mote-skille" aria-hidden="true">${ferdig}</li>`);
    liste.push(...vart.map(({ dato }) =>
      `<li class="vart"><s>${tekstFor(dato)}</s><span class="skjult-felt"> (${ferdig})</span></li>`));
  }
  return `<ul class="moteliste">${liste.join("")}</ul>`;
}

export function visNesteMote(sprak, t) {
  const iDag = osloDato.format(new Date());
  const neste = moter.find(({ dato }) => dato >= iDag);
  const felt = document.getElementById("hero-mote");
  felt.hidden = !neste;
  if (!neste) return;
  const dato = visDato(new Date(neste.dato), sprak, "kort");
  const lenke = routeFor("hjem", sprak, moteSeksjon);
  felt.innerHTML = `<a href="${lenke}" class="hero-mote-lenke">${htmlTekst(t("felles.kommende-mote", dato, moteStart))}</a>`;
}
