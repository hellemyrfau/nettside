import { kort } from "./innhold/dialog.js";
import { festSmell } from "./rulling.js";
import { htmlTekst, oversetter } from "./sprak.js";

function bland(kortene) {
  const rekke = [...kortene];
  for (let i = rekke.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rekke[i], rekke[j]] = [rekke[j], rekke[i]];
  }
  return rekke;
}

export function startKortstokk(el, reduserBevegelse, sprak) {
  const t = oversetter(sprak);
  const kortene = kort(t);
  let kortRekke = [];
  el.innerHTML = `
    <div class="kort-scene">
      <div class="kort" id="kortet">
        <div class="kort-side kort-bak"><span aria-hidden="true">?</span><span>${htmlTekst(t("felles.kort-bakside"))}</span></div>
        <div class="kort-side kort-front" aria-live="polite" aria-atomic="true">
          <p id="kort-tittel"></p>
          <p id="kort-tekst"></p>
        </div>
      </div>
    </div>
    <button type="button" id="trekk">${htmlTekst(t("felles.kort-trekk"))}</button>
  `;
  const kortet = el.querySelector("#kortet");
  const bakside = el.querySelector(".kort-bak");
  const tittel = el.querySelector("#kort-tittel");
  const tekst = el.querySelector("#kort-tekst");
  const trekk = el.querySelector("#trekk");
  let vist = false;
  trekk.addEventListener("click", () => {
    if (trekk.hasAttribute("aria-disabled")) return;
    if (!kortRekke.length) kortRekke = bland(kortene);
    const neste = kortRekke.pop();
    const settInn = () => {
      tittel.textContent = neste.tittel;
      tekst.textContent = neste.tekst;
      kortet.classList.add("snur");
    };
    if (vist && !reduserBevegelse) {
      trekk.setAttribute("aria-disabled", "true");
      kortet.classList.remove("snur");
      setTimeout(settInn, 300);
      setTimeout(() => trekk.removeAttribute("aria-disabled"), 850);
    } else settInn();
    vist = true;
    bakside.setAttribute("aria-hidden", "true");
    festSmell(kortet, 8);
  });
}
