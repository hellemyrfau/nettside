import { ikonSvg } from "./ikoner.js";
import { ankerFraHash, currentSlug, seksjonsRute } from "./ruter.js";

export function startRulling({ main, hero, reduserBevegelse }) {
  const skinne = document.getElementById("skinne");
  let skinneLenker = [], skinneAktiv = -1, skinneTimer = 0;
  function gaaTilSeksjon(id, myk) {
    const mal = document.getElementById(id);
    if (!mal) return;
    const indre = mal.closest(".sek-indre") || mal.querySelector(".sek-indre");
    if (indre) indre.classList.add("vist");
    const topp = mal.getBoundingClientRect().top + window.scrollY - (document.querySelector("header.site").offsetHeight + 8);
    window.scrollTo({ top: topp, behavior: myk && !reduserBevegelse ? "smooth" : "auto" });
  }
  function byggSkinne(slug) {
    const seksjoner = [...main.querySelectorAll("section.sek[id]")];
    skinne.innerHTML = seksjoner.map(sek => {
      const h2 = sek.querySelector("h2");
      const bruk = h2.querySelector("svg use");
      const ikon = bruk ? bruk.getAttribute("href").slice(1) : "ik-sol";
      const navn = h2.textContent.replaceAll("\u00AD", "").trim();
      return '<a href="' + seksjonsRute(slug, sek.id) + '" data-anker="' + sek.id + '" aria-label="' + navn + '" title="' + navn + '">' + ikonSvg(ikon) + '<span class="skinne-navn">' + navn + "</span></a>";
    }).join("");
    skinneLenker = [...skinne.querySelectorAll("a")];
    skinne.hidden = skinneLenker.length < 2;
    skinneAktiv = -1;
    oppdaterSkinne();
  }
  function oppdaterSkinne() {
    if (!skinneLenker.length) return;
    const linje = window.innerHeight * 0.35;
    let aktiv = 0;
    skinneLenker.forEach((a, i) => { const el = document.getElementById(a.dataset.anker); if (el && el.getBoundingClientRect().top < linje) aktiv = i; });
    if (aktiv !== skinneAktiv) {
      skinneAktiv = aktiv;
      skinneLenker.forEach((a, i) => a.toggleAttribute("aria-current", i === aktiv));
    }
    skinne.classList.add("aktiv");
    clearTimeout(skinneTimer);
    skinneTimer = setTimeout(() => skinne.classList.remove("aktiv"), 1600);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[data-anker], a[href^="#/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;

    if (a.hash === "#/" && a.hash === location.hash && a.closest("#foot-nav")) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduserBevegelse ? "auto" : "smooth" });
      return;
    }

    // Lenker til samme hash utløser ikke en ny hashchange-hendelse.
    const gjeldendeAnker = ankerFraHash();
    if (a.hash === location.hash && gjeldendeAnker) {
      e.preventDefault();
      gaaTilSeksjon(gjeldendeAnker, true);
      return;
    }
    if (!a.dataset.anker) return;
    const [, malSlug] = a.getAttribute("href").match(/^#\/([^/]*)/) || [];
    if (malSlug && malSlug !== currentSlug()) return;
    e.preventDefault();
    try { history.replaceState(null, "", a.getAttribute("href")); } catch (err) {}
    gaaTilSeksjon(a.dataset.anker, true);
  });

  let uavslorte = [];
  let upulserte = [];
  function startReveals() {
    upulserte = [...main.querySelectorAll(".raad-nr")];
    uavslorte = [...document.querySelectorAll(".vis-inn")];
    if (reduserBevegelse) {
      uavslorte.forEach(b => b.classList.add("vist"));
      uavslorte = [];
      return;
    }
    avslor();
  }
  function avslor() {
    if (!uavslorte.length) return;
    const grense = Math.max(window.innerHeight, document.documentElement.clientHeight, 700) * 0.96;
    uavslorte = uavslorte.filter(b => {
      if (b.getBoundingClientRect().top < grense) { b.classList.add("vist"); return false; }
      return true;
    });
    let ko = 0;
    upulserte = upulserte.filter(el => {
      if (el.getBoundingClientRect().top < grense * 0.92) {
        el.style.animationDelay = (ko++ * 0.7) + "s";
        el.classList.add("puls");
        return false;
      }
      return true;
    });
  }

  const lag = document.querySelectorAll(".hero-scene .lag");
  const heroTekst = document.querySelector(".hero-tekst");
  const heroBarn1 = document.getElementById("hero-barn1");
  const heroBarn2 = document.getElementById("hero-barn2");
  const heroBarn3 = document.getElementById("hero-barn3");
  const heroHjul = heroBarn3.querySelector(".hero-hjul-eiker");
  let venterPaaFrame = false;
  let sistDx = -1, sistLagY = -1, sistTekstY = -1;
  const scrollTidslinje = window.CSS && CSS.supports("animation-timeline: scroll()");
  const barneRamme = document.getElementById("hero-barn-ramme");
  function skalerBarn() { barneRamme.style.scale = String(Math.max(1, window.innerWidth / 1800)); }
  skalerBarn();
  window.addEventListener("resize", skalerBarn, { passive: true });
  function vedScroll() {
    venterPaaFrame = false;
    avslor();
    oppdaterFremdrift();
    oppdaterSkinne();
    if (reduserBevegelse) return;
    oppdaterStabler();
    if (hero.hidden || scrollTidslinje) return;
    const y = window.scrollY;
    const yHero = Math.min(y, 900);
    const dx = Math.min(yHero * 0.85, 260);
    if (dx !== sistDx) {
      sistDx = dx;
      const hopp1 = Math.abs(Math.sin(dx * 0.075)) * 13;
      const hopp2 = Math.abs(Math.sin(dx * 0.075 + 1.4)) * 13;
      heroBarn1.style.transform = "translate3d(" + dx.toFixed(1) + "px, " + (-dx * 0.06 - hopp1).toFixed(1) + "px, 0) rotate(" + (Math.sin(dx * 0.075) * 5).toFixed(2) + "deg)";
      heroBarn2.style.transform = "translate3d(" + (dx * 0.96).toFixed(1) + "px, " + (-dx * 0.06 - hopp2).toFixed(1) + "px, 0) rotate(" + (Math.sin(dx * 0.075 + 1.4) * 5).toFixed(2) + "deg)";
      heroBarn3.style.transform = `translate(${dx}px, ${-dx * 0.06}px)`;
      heroHjul.style.transform = `rotate(${dx * 180 / (Math.PI * 10)}deg)`;
    }
    if (yHero !== sistLagY) {
      sistLagY = yHero;
      lag.forEach(l => {
        const fart = parseFloat(l.dataset.fart || "0.3");
        l.style.transform = "translate3d(-50%, " + (yHero * fart * 0.55).toFixed(1) + "px, 0)";
      });
      barneRamme.style.transform = "translate3d(0, " + (yHero * 0.385).toFixed(1) + "px, 0)";
    }
    const yTekst = Math.min(y, 440);
    if (yTekst !== sistTekstY) {
      sistTekstY = yTekst;
      heroTekst.style.opacity = Math.max(0, 1 - yTekst / 420).toFixed(3);
      heroTekst.style.transform = "translate3d(0, " + (yTekst * 0.18).toFixed(1) + "px, 0)";
    }
  }
  window.addEventListener("scroll", () => {
    if (!venterPaaFrame) { venterPaaFrame = true; requestAnimationFrame(vedScroll); }
  }, { passive: true });
  window.addEventListener("resize", () => { maalHode(); avslor(); oppdaterStabler(); }, { passive: true });
  if (!reduserBevegelse) {
    document.addEventListener("visibilitychange", () => { if (!document.hidden) requestAnimationFrame(avslor); });
  }

  const fremdrift = document.getElementById("lesefremdrift");
  function oppdaterFremdrift() {
    const maks = document.documentElement.scrollHeight - window.innerHeight;
    const verdi = (maks > 0 ? Math.min(1, Math.max(0, window.scrollY / maks)) : 0).toFixed(3);
    if (fremdrift.dataset.v !== verdi) { fremdrift.dataset.v = verdi; fremdrift.style.transform = "scaleX(" + verdi + ")"; }
  }

  /* ============ STABLEDE KORT ============ */

  const rot = document.documentElement;
  const hode = document.querySelector("header.site");
  function maalHode() {
    rot.style.setProperty("--hode-h", (hode ? hode.offsetHeight : 72) + "px");
  }
  let stabelKort = [];
  function startStabler() {
    stabelKort = [];
    main.querySelectorAll(".stabel").forEach(stabel => {
      [...stabel.children].forEach((kort, i) => {
        if (!kort.classList.contains("stabel-kort")) return;
        kort.style.setProperty("--i", i);
        stabelKort.push(kort);
      });
    });
    maalHode();
    oppdaterStabler();
  }
  function oppdaterStabler() {
    if (reduserBevegelse) return;
    for (const kort of stabelKort) {
      const neste = kort.nextElementSibling;
      if (!neste || !neste.classList.contains("stabel-kort")) continue;
      const r = kort.getBoundingClientRect();
      const rn = neste.getBoundingClientRect();
      const p = (r.height ? Math.min(1, Math.max(0, (r.bottom - rn.top) / r.height)) : 0).toFixed(3);
      if (kort.dataset.p !== p) { kort.dataset.p = p; kort.style.setProperty("--p", p); }
    }
  }

  document.addEventListener("click", (e) => {
    const knapp = e.target.closest(".neste-sek");
    if (!knapp) return;
    const mal = main.querySelector('section.sek[data-nr="' + knapp.dataset.neste + '"]');
    if (!mal) return;
    mal.querySelector(".sek-indre").classList.add("vist");
    mal.scrollIntoView({ behavior: reduserBevegelse ? "auto" : "smooth", block: "start" });
  });

  return { gaaTilSeksjon, byggSkinne, startReveals, startStabler, oppdaterFremdrift };
}

const FEST_FARGER = ["#e08a2e", "#b15d8e", "#5a9151", "#4a7fa5", "#e28a92", "#f0c96c"];
export function festSmell(el, antall) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !el) return;
  const rekt = el.getBoundingClientRect();
  const cx = rekt.left + rekt.width / 2, cy = rekt.top + rekt.height / 2;
  for (let i = 0; i < (antall || 12); i++) {
    const d = document.createElement("span");
    d.className = "konfetti";
    d.style.left = cx + "px";
    d.style.top = cy + "px";
    d.style.background = FEST_FARGER[i % FEST_FARGER.length];
    const st = 5 + Math.random() * 5;
    d.style.width = st + "px";
    d.style.height = st * (Math.random() > .5 ? 1 : .5) + "px";
    d.style.setProperty("--dx", (Math.random() * 180 - 90) + "px");
    d.style.setProperty("--dy", (-(Math.random() * 110) - 40) + "px");
    d.style.setProperty("--rot", (Math.random() * 560 - 280) + "deg");
    (document.querySelector("dialog[open]") || document.body).appendChild(d);
    setTimeout(() => d.remove(), 1150);
  }
}
