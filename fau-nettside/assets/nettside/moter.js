import { moter, moteSeksjon, moteStart, moteTidssone } from "./innhold/motedata.js";
import { seksjonsRute } from "./ruter.js";

const osloDato = new Intl.DateTimeFormat("sv-SE", {
  timeZone: moteTidssone, year: "numeric", month: "2-digit", day: "2-digit"
});
const langDato = new Intl.DateTimeFormat("nb-NO", {
  timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric"
});
const kortDato = new Intl.DateTimeFormat("nb-NO", {
  timeZone: "UTC", day: "numeric", month: "long"
});

export function moteListe() {
  const iDag = osloDato.format(new Date());
  const tekstFor = dato => {
    const tekst = langDato.format(new Date(dato));
    return tekst.charAt(0).toUpperCase() + tekst.slice(1);
  };
  const kommende = moter.filter(({ dato }) => dato >= iDag);
  const vart = moter.filter(({ dato }) => dato < iDag);
  const liste = kommende.map(({ dato }, i) =>
    i === 0
      ? `<li class="neste">${tekstFor(dato)} <span class="neste-merke">Neste møte</span></li>`
      : `<li>${tekstFor(dato)}</li>`);
  if (vart.length) {
    liste.push('<li class="mote-skille" aria-hidden="true">Har vært</li>');
    liste.push(...vart.map(({ dato }) =>
      `<li class="vart"><s>${tekstFor(dato)}</s><span class="skjult-felt"> (har vært)</span></li>`));
  }
  return `<ul class="moteliste">${liste.join("")}</ul>`;
}

export function visNesteMote() {
  const iDag = osloDato.format(new Date());
  const neste = moter.find(({ dato }) => dato >= iDag);
  const felt = document.getElementById("hero-mote");
  if (!neste || !felt) return;

  const tekst = kortDato.format(new Date(neste.dato));
  const lenke = seksjonsRute("hjem", moteSeksjon);
  felt.innerHTML = `<a href="${lenke}" class="hero-mote-lenke">Neste FAU-møte: ${tekst} kl. ${moteStart.replace(":", ".")}</a>`;
  felt.hidden = false;
}
