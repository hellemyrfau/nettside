import { ikonSvg } from "./ikoner.js";
import { lesRute, routeFor } from "./ruter.js";

import { htmlTekst } from "./sprak.js";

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
  function byggSkinne(slug, sprak) {
    const seksjoner = [...main.querySelectorAll("section.sek[id]")];
    skinne.innerHTML = seksjoner.map(sek => {
      const h2 = sek.querySelector("h2");
      const bruk = h2.querySelector("svg use");
      const ikon = bruk ? bruk.getAttribute("href").slice(1) : "ik-sol";
      const navn = htmlTekst(h2.textContent.replaceAll("\u00AD", "").trim());
      return '<a href="' + routeFor(slug, sprak, sek.id) + '" data-anker="' + sek.id + '" aria-label="' + navn + '" title="' + navn + '">' + ikonSvg(ikon) + '<span class="skinne-navn">' + navn + "</span></a>";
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

    const rute = lesRute(a.hash);
    if (a.hash === location.hash && rute.anker) {
      e.preventDefault();
      gaaTilSeksjon(rute.anker, true);
    } else if (a.hash === location.hash && rute.slug === "hjem" && a.closest("#foot-nav")) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduserBevegelse ? "auto" : "smooth" });
    }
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
    beOmRulleFrame();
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

  const lag = [...hero.querySelectorAll(".lag[data-fart]")].map(el => ({
    el,
    fart: Number(el.dataset.fart)
  }));
  const heroTekst = hero.querySelector(".hero-tekst");
  const forgrunn = document.getElementById("hero-forgrunn");
  const sti = document.getElementById("hero-sti");
  const barna = [...forgrunn.querySelectorAll(".hero-barn")];
  const rullestol = barna.at(-1);
  const heroHjul = rullestol.querySelector(".hero-hjul-eiker");
  let venterPaaFrame = false;
  let sistHeroRulling = -1;
  let stiLengde, startAvstander, heroMaal;

  function avstandVedX(x) {
    let venstre = 0, hoyre = stiLengde;
    // Stien går hele veien mot høyre, så x kan slås opp langs kurven.
    while (hoyre - venstre > 0.1) {
      const midt = (venstre + hoyre) / 2;
      if (sti.getPointAtLength(midt).x < x) venstre = midt;
      else hoyre = midt;
    }
    return (venstre + hoyre) / 2;
  }
  function maalHero() {
    if (!startAvstander) {
      stiLengde = sti.getTotalLength();
      startAvstander = barna.map(barn => avstandVedX(barn.transform.baseVal.getItem(0).matrix.e));
    }
    // xMidYMax slice beskjærer like mye på begge sider.
    const { width, height } = forgrunn.viewBox.baseVal;
    const skala = Math.max(forgrunn.clientWidth / width, forgrunn.clientHeight / height);
    const hoyreKant = (width + forgrunn.clientWidth / skala) / 2;
    const sluttX = Math.min(1240, hoyreKant - 20);
    return {
      hoyde: hero.clientHeight,
      maksStrekning: Math.max(0, avstandVedX(sluttX) - startAvstander.at(-1))
    };
  }
  function oppdaterHero() {
    heroMaal ??= maalHero();
    const { hoyde, maksStrekning } = heroMaal;
    const y = Math.min(Math.max(window.scrollY, 0), hoyde);
    if (y === sistHeroRulling) return;
    sistHeroRulling = y;

    for (const { el, fart } of lag) {
      el.style.transform = `translate3d(-50%, ${(y * fart).toFixed(1)}px, 0)`;
    }
    const tekstFremdrift = Math.min(y / 440, 1);
    heroTekst.style.opacity = (1 - tekstFremdrift).toFixed(3);
    heroTekst.style.transform = `translate3d(0, ${(tekstFremdrift * 30).toFixed(1)}px, 0)`;

    const strekning = y / hoyde * maksStrekning;
    const stegStyrke = Math.min(strekning / 12, 1);
    barna.forEach((barn, i) => {
      const { x, y } = sti.getPointAtLength(startAvstander[i] + strekning);
      let transform = `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
      if (barn !== rullestol) {
        const steg = Math.sin(strekning * 0.1 + i * 1.4) * stegStyrke;
        transform += ` translate(0 ${(-Math.abs(steg) * 6).toFixed(2)}) rotate(${(steg * 4).toFixed(2)})`;
      }
      barn.setAttribute("transform", transform);
    });
    heroHjul.setAttribute("transform", `rotate(${(strekning * 180 / (Math.PI * 10)).toFixed(2)} -4 31)`);
  }
  function vedScroll() {
    venterPaaFrame = false;
    avslor();
    oppdaterFremdrift();
    oppdaterSkinne();
    if (reduserBevegelse) return;
    oppdaterStabler();
    if (!hero.hidden) oppdaterHero();
  }
  function beOmRulleFrame() {
    if (!venterPaaFrame) { venterPaaFrame = true; requestAnimationFrame(vedScroll); }
  }
  window.addEventListener("scroll", beOmRulleFrame, { passive: true });
  window.addEventListener("resize", () => {
    maalHode();
    sistHeroRulling = -1;
    heroMaal = undefined;
    beOmRulleFrame();
  }, { passive: true });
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
