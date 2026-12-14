export function startRulling({ main, hero, reduserBevegelse, oppdaterSprakknapp }) {
  function gaaTilSeksjon(id, myk) {
    if (!id) return false;
    const mal = document.getElementById(id);
    if (!mal) return false;
    const detaljer = mal.closest("details.acc");
    if (detaljer) detaljer.open = true;
    const indre = mal.closest(".sek-indre") || mal.querySelector(".sek-indre");
    if (indre) indre.classList.add("vist");
    if (mal.classList.contains("kapittel") || mal.id === "seks-rad-fra-fau") {
      const tittel = mal.querySelector("h1, h2");
      tittel.tabIndex = -1;
      tittel.focus({ preventScroll: true });
    } else if (mal === detaljer) {
      detaljer.querySelector("summary").focus({ preventScroll: true });
    }
    const topp = mal.getBoundingClientRect().top + window.scrollY - hodeHoyde() - 8;
    window.scrollTo({ top: topp, behavior: myk && !reduserBevegelse ? "smooth" : "instant" });
    return true;
  }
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
  const tittel = hero.querySelector(".hero-tittel");
  const info = hero.querySelector(".hero-info");
  const ingress = hero.querySelector(".hero-ingress");
  const mote = hero.querySelector(".hero-mote");

  // Mål teksten på valgt språk. Sett av plass til motivet før ingress og møtedato.
  function fordelTekst() {
    if (hero.hidden) return;
    const stil = getComputedStyle(heroTekst);
    const rom = stil.getPropertyValue("--rom")
      ? document.documentElement.clientHeight - hodeHoyde() - meny.offsetHeight : 0;
    const ledig = rom - parseFloat(stil.paddingTop)
      - parseFloat(stil.paddingBottom) - tittel.offsetHeight;
    const ingressOppe = ledig >= ingress.offsetHeight;
    const moteOppe = ledig >= ingress.offsetHeight + mote.offsetHeight;
    const plass = ingressOppe ? heroTekst : info;
    if (ingress.parentElement !== plass) {
      if (ingressOppe) heroTekst.append(ingress);
      else info.prepend(ingress);
    }
    const moteplass = moteOppe ? heroTekst : info;
    if (mote.parentElement !== moteplass) moteplass.append(mote);
  }
  const tekstMaal = new ResizeObserver(fordelTekst);
  for (const el of [heroTekst, tittel, ingress, mote]) tekstMaal.observe(el);

  const landskap = hero.querySelector(".hero-landskap");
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
      hoyde: landskap.clientHeight,
      maksForskyvning: 25 * skala,
      maksStrekning: Math.max(0, avstandVedX(sluttX) - startAvstander.at(-1))
    };
  }
  function oppdaterHero() {
    heroMaal ??= maalHero();
    const { hoyde, maksForskyvning, maksStrekning } = heroMaal;
    const y = Math.min(Math.max(window.scrollY, 0), hoyde);
    if (y === sistHeroRulling) return;
    sistHeroRulling = y;

    for (const { el, fart } of lag) {
      // Hold barna over feltet med møtedato, også når landskapet er skalert ned.
      const dy = Math.min(y * fart, maksForskyvning);
      el.style.transform = `translate3d(-50%, ${dy.toFixed(1)}px, 0)`;
    }
    const tekstFremdrift = Math.min(y / Math.max(440, hoyde - 210), 1);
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
  const motivMaal = new ResizeObserver(() => {
    heroMaal = undefined;
    sistHeroRulling = -1;
    beOmRulleFrame();
  });
  motivMaal.observe(landskap);
  motivMaal.observe(forgrunn);

  function vedScroll() {
    venterPaaFrame = false;
    oppdaterSprakknapp();
    avslor();
    oppdaterFremdrift();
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
  const topp = hode.querySelector(".site-bar");
  const meny = document.querySelector("nav.site-nav");
  const maal = new ResizeObserver(maalHode);
  maal.observe(hode);
  maal.observe(topp);
  maal.observe(meny);
  function toppHoyde() {
    return hode.offsetHeight || topp.offsetHeight;
  }
  function hodeHoyde() {
    return hode.classList.contains("hoyt") ? 0 : toppHoyde();
  }
  const fab = document.getElementById("sak-fab");
  let observerSak;
  function maalHode() {
    hode.classList.toggle("hoyt", toppHoyde() > innerHeight * .28);
    rot.style.setProperty("--meny-h", meny.offsetHeight + "px");
    rot.style.setProperty("--hode-h", hodeHoyde() + "px");
    fordelTekst();

    // Regn bare den synlige flaten mellom de faste menyene.
    observerSak?.disconnect();
    const knapp = hero.hidden ? main.querySelector(".valg-fau [data-sak]") : document.getElementById("hero-cta");
    if (!knapp || !("IntersectionObserver" in window)) {
      fab.classList.remove("vik");
      return;
    }
    const bunn = getComputedStyle(meny).position === "fixed" ? meny.offsetHeight : 0;
    const synlige = new Set();
    observerSak = new IntersectionObserver(oppforinger => {
      for (const e of oppforinger) {
        if (e.isIntersecting) synlige.add(e.target);
        else synlige.delete(e.target);
      }
      fab.classList.toggle("vik", synlige.size > 0);
    }, {
      rootMargin: `-${hodeHoyde()}px 0px -${bunn}px 0px`
    });
    observerSak.observe(knapp);
    if (!hero.hidden) observerSak.observe(hero);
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

  return { gaaTilSeksjon, startReveals, startStabler, oppdaterFremdrift };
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
