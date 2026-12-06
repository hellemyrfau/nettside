import { KORT } from "./innhold/dialog.js";
import { festSmell } from "./rulling.js";

let kortRekke = [];
export function startKortstokk(el, reduserBevegelse) {
  el.innerHTML =
    '<div class="kort-scene"><div class="kort" id="kortet">' +
    '<div class="kort-side kort-bak"><span>?</span><span>Samtalekort</span></div>' +
    '<div class="kort-side kort-front" aria-live="polite"><p class="display" id="kort-tittel"></p><p id="kort-tekst"></p></div>' +
    "</div></div>" +
    '<button id="trekk">Trekk et kort</button>' +
    '<p class="kort-teller" id="kort-teller" role="status">' + KORT.length + " kort i stokken</p>";
  const kortet = el.querySelector("#kortet");
  const teller = el.querySelector("#kort-teller");
  let vist = false;
  el.querySelector("#trekk").addEventListener("click", () => {
    if (!kortRekke.length) kortRekke = [...KORT].sort(() => Math.random() - 0.5);
    const neste = kortRekke.pop();
    const settInn = () => {
      el.querySelector("#kort-tittel").textContent = neste.tittel;
      el.querySelector("#kort-tekst").textContent = neste.tekst;
      kortet.classList.add("snur");
      vist = true;
    };
    if (vist && !reduserBevegelse) {
      kortet.classList.remove("snur");
      setTimeout(settInn, 300);
    } else settInn();
    festSmell(kortet, 8);
    teller.textContent = kortRekke.length + " kort igjen i stokken";
  });
}
