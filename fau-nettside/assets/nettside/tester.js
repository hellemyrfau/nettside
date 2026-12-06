import { QUIZ, MOBILTEST } from "./innhold/tester.js";
import { festSmell } from "./rulling.js";

export function startQuiz(el) {
  if (!QUIZ.length) { const b = el.closest("section.sek"); if (b) b.hidden = true; return; }
  const live = document.createElement("span");
  live.className = "skjult-felt";
  live.setAttribute("aria-live", "polite");
  el.insertAdjacentElement("beforebegin", live);
  let i = 0, poeng = 0, svart = false;
  const ALT_TEKST = a => (typeof a === "number" ? a + " år" : a);

  function visSpm() {
    svart = false;
    const q = QUIZ[i];
    el.innerHTML =
      '<p class="quiz-spm">' + q.spm + "</p>" +
      '<div class="quiz-alt">' + q.alternativer.map((a, idx) => '<button data-idx="' + idx + '">' + ALT_TEKST(a) + "</button>").join("") + "</div>" +
      '<p class="quiz-svar" aria-live="polite"></p>' +
      '<div class="quiz-meta"><span>Spørsmål ' + (i + 1) + " av " + QUIZ.length + "</span><span>" + poeng + " riktige</span></div>";
    el.querySelectorAll(".quiz-alt button").forEach(b => b.addEventListener("click", velg));
  }
  function velg(e) {
    if (svart) return;
    svart = true;
    const q = QUIZ[i];
    const valgt = parseInt(e.currentTarget.dataset.idx, 10);
    const riktig = valgt === q.riktig;
    if (riktig) { poeng++; festSmell(e.currentTarget, 10); }
    el.querySelectorAll(".quiz-alt button").forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.riktig) b.classList.add("riktig");
      else if (idx === valgt) b.classList.add("feil");
    });
    const svarEl = el.querySelector(".quiz-svar");
    svarEl.innerHTML = "<strong>" + (riktig ? "Riktig! " : "Ikke helt – riktig svar er " + ALT_TEKST(q.alternativer[q.riktig]) + ". ") + "</strong>" + q.forklaring;
    live.textContent = (riktig ? "Riktig. " : "Feil – riktig svar er " + ALT_TEKST(q.alternativer[q.riktig]) + ". ") + poeng + " riktige så langt.";
    const meta = el.querySelector(".quiz-meta");
    const knapp = document.createElement("button");
    knapp.className = "neste";
    knapp.textContent = i + 1 < QUIZ.length ? "Neste spørsmål" : "Se resultatet";
    knapp.addEventListener("click", () => { i++; i < QUIZ.length ? visSpm() : visResultat(); });
    meta.appendChild(knapp);
    meta.lastElementChild.previousElementSibling.textContent = poeng + " riktige";
    knapp.focus();
  }
  function visResultat() {
    let melding;
    if (poeng === QUIZ.length) setTimeout(() => festSmell(el, 30), 150);
    if (poeng === QUIZ.length) melding = "Full pott! Du har stålkontroll på aldersgrensene – del gjerne kunnskapen på neste foreldremøte.";
    else if (poeng >= QUIZ.length * 0.6) melding = "Godt jobbet! Du kan mer enn de fleste – og nå vet du resten også.";
    else melding = "Da er du ikke alene – aldersgrensene overrasker mange foreldre. Nå vet du mer enn i sted!";
    live.textContent = "Quizen er ferdig. Du fikk " + poeng + " av " + QUIZ.length + " riktige.";
    el.innerHTML =
      '<p class="quiz-spm">Du fikk ' + poeng + " av " + QUIZ.length + " riktige!</p>" +
      "<p>" + melding + "</p>" +
      '<div class="quiz-meta"><span class="fasit-kilde">Kilder: Medietilsynet og plattformenes egne vilkår. Aldersgrenser kan endres – flere lenker under <a href="#/digital-veileder/kilder">Kilder i Digital hverdag</a>.</span></div>' +
      '<div style="margin-top:.6rem"><button class="neste">Prøv igjen</button></div>';
    el.querySelector(".neste").addEventListener("click", () => { i = 0; poeng = 0; visSpm(); });
  }
  visSpm();
}

export function startMobiltest(el) {
  const live = document.createElement("span");
  live.className = "skjult-felt";
  live.setAttribute("aria-live", "polite");
  el.insertAdjacentElement("beforebegin", live);
  let i = 0, jaSvar = 0, svart = false;

  function visSpm() {
    svart = false;
    el.innerHTML =
      '<p class="quiz-spm">' + MOBILTEST[i].spm + "</p>" +
      '<div class="quiz-alt"><button data-ja="1">Ja</button><button data-ja="0">Nei</button></div>' +
      '<p class="quiz-svar" aria-live="polite"></p>' +
      '<div class="quiz-meta"><span>Spørsmål ' + (i + 1) + " av " + MOBILTEST.length + "</span><span></span></div>";
    el.querySelectorAll(".quiz-alt button").forEach(b => b.addEventListener("click", velg));
  }
  function velg(e) {
    if (svart) return;
    svart = true;
    const ja = e.currentTarget.dataset.ja === "1";
    if (ja) { jaSvar++; festSmell(e.currentTarget, 8); }
    el.querySelectorAll(".quiz-alt button").forEach(b => { b.disabled = true; });
    e.currentTarget.classList.add("valgt");
    el.querySelector(".quiz-svar").innerHTML = ja ? "<strong>Godt utgangspunkt!</strong>" : "<strong>Helt greit.</strong> " + MOBILTEST[i].tips;
    live.textContent = ja ? "Svar registrert: ja." : "Svar registrert: nei. " + MOBILTEST[i].tips;
    const knapp = document.createElement("button");
    knapp.className = "neste";
    knapp.textContent = i + 1 < MOBILTEST.length ? "Neste spørsmål" : "Se resultatet";
    knapp.addEventListener("click", () => { i++; i < MOBILTEST.length ? visSpm() : visResultat(); });
    el.querySelector(".quiz-meta").appendChild(knapp);
    knapp.focus();
  }
  function visResultat() {
    let tittel, melding;
    if (jaSvar >= 5) {
      tittel = "Dere virker godt forberedt!";
      melding = "Mye er på plass. Husk hovedbudskapet: åpne gradvis, og følg med underveis.";
      setTimeout(() => festSmell(el, 26), 150);
    } else if (jaSvar >= 3) {
      tittel = "Nesten klare.";
      melding = "Mye er på plass – ta de siste avtalene hjemme og med klassen før mobilen kjøpes.";
    } else {
      tittel = "Vent gjerne litt til.";
      melding = "Dere er i godt selskap – mange venter. Start med praten med de andre foreldrene.";
    }
    live.textContent = "Testen er ferdig. " + tittel;
    el.innerHTML =
      '<p class="quiz-spm">' + tittel + "</p>" +
      "<p>" + melding + "</p>" +
      '<p><a class="knapp" href="#/digital-veileder">Les FAUs seks råd</a></p>' +
      '<div class="quiz-meta"><span class="fasit-kilde">Ingen fasit her – testen er en samtalestarter, bygget på FAUs seks råd.</span></div>' +
      '<div style="margin-top:.6rem"><button class="neste">Ta testen på nytt</button></div>';
    el.querySelector(".neste").addEventListener("click", () => { i = 0; jaSvar = 0; visSpm(); });
  }
  visSpm();
}
