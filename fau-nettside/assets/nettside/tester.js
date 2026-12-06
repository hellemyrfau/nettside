import { quiz, mobiltest } from "./innhold/tester.js";
import { festSmell } from "./rulling.js";

import { htmlTekst, oversetter } from "./sprak.js";
import { routeFor } from "./ruter.js";

export function startQuiz(el, sprak) {
  const t = oversetter(sprak);
  const QUIZ = quiz((nokkel, ...args) => htmlTekst(t(nokkel, ...args)));
  const live = document.createElement("span");
  live.className = "skjult-felt";
  live.setAttribute("aria-live", "polite");
  el.insertAdjacentElement("beforebegin", live);
  let i = 0, poeng = 0, svart = false;
  const ALT_TEKST = a => (typeof a === "number" ? htmlTekst(t("felles.quiz-alder", a)) : a);

  function visSpm() {
    svart = false;
    const q = QUIZ[i];
    el.innerHTML =
      '<p class="quiz-spm">' + q.spm + "</p>" +
      '<div class="quiz-alt">' + q.alternativer.map((a, idx) => '<button data-idx="' + idx + '">' + ALT_TEKST(a) + "</button>").join("") + "</div>" +
      '<p class="quiz-svar" aria-live="polite"></p>' +
      '<div class="quiz-meta"><span>' + htmlTekst(t("felles.quiz-spm", i + 1, QUIZ.length)) + "</span><span>" + htmlTekst(t("felles.quiz-poeng", poeng)) + "</span></div>";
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
    svarEl.innerHTML = "<strong>" + (riktig ? htmlTekst(t("felles.quiz-riktig")) + " " : t("felles.quiz-feil", ALT_TEKST(q.alternativer[q.riktig])) + " ") + "</strong>" + q.forklaring;
    live.textContent = svarEl.textContent + " " + t("felles.quiz-poeng", poeng);
    const meta = el.querySelector(".quiz-meta");
    const knapp = document.createElement("button");
    knapp.className = "neste";
    knapp.textContent = i + 1 < QUIZ.length ? t("felles.quiz-neste") : t("felles.quiz-resultat");
    knapp.addEventListener("click", () => { i++; i < QUIZ.length ? visSpm() : visResultat(); });
    meta.appendChild(knapp);
    meta.lastElementChild.previousElementSibling.textContent = t("felles.quiz-poeng", poeng);
    knapp.focus();
  }
  function visResultat() {
    let melding;
    if (poeng === QUIZ.length) setTimeout(() => festSmell(el, 30), 150);
    if (poeng === QUIZ.length) melding = t("felles.quiz-full");
    else if (poeng >= QUIZ.length * 0.6) melding = t("felles.quiz-godt");
    else melding = t("felles.quiz-lav");
    live.textContent = t("felles.quiz-fasit", poeng, QUIZ.length);
    el.innerHTML =
      '<p class="quiz-spm">' + htmlTekst(t("felles.quiz-fasit", poeng, QUIZ.length)) + "</p>" +
      "<p>" + htmlTekst(melding) + "</p>" +
      '<div class="quiz-meta"><span class="fasit-kilde">' + htmlTekst(t("felles.quiz-kilder")) + ' <a href="' + routeFor("digital-veileder", sprak, "kilder") + '">' + htmlTekst(t("felles.quiz-kildelenke")) + '</a>.</span></div>' +
      '<div style="margin-top:.6rem"><button class="neste">' + htmlTekst(t("felles.quiz-omigjen")) + '</button></div>';
    el.querySelector(".neste").addEventListener("click", () => { i = 0; poeng = 0; visSpm(); });
  }
  visSpm();
}

export function startMobiltest(el, sprak) {
  const t = oversetter(sprak);
  const MOBILTEST = mobiltest(t);
  const live = document.createElement("span");
  live.className = "skjult-felt";
  live.setAttribute("aria-live", "polite");
  el.insertAdjacentElement("beforebegin", live);
  let i = 0, jaSvar = 0, svart = false;

  function visSpm() {
    svart = false;
    el.innerHTML =
      '<p class="quiz-spm">' + htmlTekst(MOBILTEST[i].spm) + "</p>" +
      '<div class="quiz-alt"><button data-ja="1">' + htmlTekst(t("felles.quiz-ja")) + '</button><button data-ja="0">' + htmlTekst(t("felles.quiz-nei")) + '</button></div>' +
      '<p class="quiz-svar" aria-live="polite"></p>' +
      '<div class="quiz-meta"><span>' + htmlTekst(t("felles.quiz-spm", i + 1, MOBILTEST.length)) + "</span><span></span></div>";
    el.querySelectorAll(".quiz-alt button").forEach(b => b.addEventListener("click", velg));
  }
  function velg(e) {
    if (svart) return;
    svart = true;
    const ja = e.currentTarget.dataset.ja === "1";
    if (ja) { jaSvar++; festSmell(e.currentTarget, 8); }
    el.querySelectorAll(".quiz-alt button").forEach(b => { b.disabled = true; });
    e.currentTarget.classList.add("valgt");
    el.querySelector(".quiz-svar").innerHTML = `<strong>${htmlTekst(ja ? t("felles.quiz-ja-svar") : t("felles.quiz-nei-svar"))}</strong>` + (ja ? "" : " " + htmlTekst(MOBILTEST[i].tips));
    live.textContent = el.querySelector(".quiz-svar").textContent;
    const knapp = document.createElement("button");
    knapp.className = "neste";
    knapp.textContent = i + 1 < MOBILTEST.length ? t("felles.quiz-neste") : t("felles.quiz-resultat");
    knapp.addEventListener("click", () => { i++; i < MOBILTEST.length ? visSpm() : visResultat(); });
    el.querySelector(".quiz-meta").appendChild(knapp);
    knapp.focus();
  }
  function visResultat() {
    let tittel, melding;
    if (jaSvar >= 5) {
      tittel = t("felles.quiz-godt-tittel");
      melding = t("felles.quiz-godt-tekst");
      setTimeout(() => festSmell(el, 26), 150);
    } else if (jaSvar >= 3) {
      tittel = t("felles.quiz-middels-tittel");
      melding = t("felles.quiz-middels-tekst");
    } else {
      tittel = t("felles.quiz-vent-tittel");
      melding = t("felles.quiz-vent-tekst");
    }
    live.textContent = tittel;
    el.innerHTML =
      '<p class="quiz-spm">' + htmlTekst(tittel) + "</p>" +
      "<p>" + htmlTekst(melding) + "</p>" +
      '<p><a class="knapp" href="' + routeFor("digital-veileder", sprak) + '">' + htmlTekst(t("felles.quiz-les-raad")) + '</a></p>' +
      '<div class="quiz-meta"><span class="fasit-kilde">' + htmlTekst(t("felles.quiz-ingen-fasit")) + '</span></div>' +
      '<div style="margin-top:.6rem"><button class="neste">' + htmlTekst(t("felles.quiz-omigjen")) + '</button></div>';
    el.querySelector(".neste").addEventListener("click", () => { i = 0; jaSvar = 0; visSpm(); });
  }
  visSpm();
}
