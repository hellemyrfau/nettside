import { gjeldendeRute, rullemal } from "./ruter.js";

export function erInterntLenkeklikk(e, lenke) {
  return lenke && !e.defaultPrevented && e.button === 0 &&
    !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey &&
    !lenke.hasAttribute("download") && (!lenke.target || lenke.target === "_self");
}

export function lagNavigasjon({ main, visRute, gaaTilSeksjon }) {
  const posisjoner = new Map();
  let nesteId = 0;
  let aktivOppforing;

  function merkOppforing() {
    const oppforing = history.state?.fauNavigasjon;
    if (oppforing?.hash === location.hash) return oppforing.id;
    const id = `${performance.timeOrigin}-${++nesteId}`;
    history.replaceState({ ...history.state, fauNavigasjon: { id, hash: location.hash } }, "");
    return id;
  }

  function innholdslenker() {
    return [...main.querySelectorAll('a[href^="#/"]')];
  }

  function lagrePosisjon(lenke = document.activeElement) {
    const posisjon = {
      topp: window.scrollY,
      bokser: [...main.querySelectorAll("details")].map(boks => boks.open),
      lenkeindeks: main.contains(lenke) ? innholdslenker().indexOf(lenke) : -1,
      href: lenke?.getAttribute("href")
    };
    posisjoner.set(aktivOppforing, posisjon);
    return posisjon;
  }

  // Tekstens høyde varierer mellom språk. Hold samme del av siden i ro.
  function lesested(rute) {
    if (window.scrollY === 0) return null;
    const id = rullemal(rute);
    const sted = document.getElementById(id || "sidefot");
    if (!sted) return null;
    const avstand = sted.getBoundingClientRect().top;
    if (!id && avstand >= window.innerHeight) return null;
    return { id: sted.id, avstand };
  }

  function plasser(rute, posisjon, myk = false) {
    if (posisjon) {
      main.querySelectorAll("details").forEach((boks, i) => {
        if (i < posisjon.bokser.length) boks.open = posisjon.bokser[i];
      });
      const { sted, lenkeindeks, href } = posisjon;
      const mal = sted && document.getElementById(sted.id);
      const topp = mal ? window.scrollY + mal.getBoundingClientRect().top - sted.avstand : posisjon.topp;
      window.scrollTo({ top: topp, left: 0, behavior: "instant" });
      if (lenkeindeks >= 0) {
        const lenke = innholdslenker()[lenkeindeks];
        if (lenke && lenke.getAttribute("href") === href) lenke.focus({ preventScroll: true });
      }
    } else if (!gaaTilSeksjon(rullemal(rute), myk)) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }

  function navigerTil(hash, lenke) {
    if (hash === location.hash) {
      plasser(gjeldendeRute(), null, true);
      return;
    }
    const forrige = lagrePosisjon(lenke);
    history.pushState(null, "", hash);
    const rute = gjeldendeRute();
    const posisjon = lenke?.classList.contains("sprak-sky")
      ? { ...forrige, sted: lesested(rute) } : null;
    aktivOppforing = merkOppforing();
    const sammeSide = visRute(rute);
    plasser(rute, posisjon, sammeSide);
  }

  function visFraHistorikk() {
    const rute = gjeldendeRute();
    const oppforing = merkOppforing();
    if (oppforing === aktivOppforing) return;
    // Nettleseren har byttet oppføring, mens siden vi forlater ennå vises.
    lagrePosisjon();
    aktivOppforing = oppforing;
    visRute(rute);
    plasser(rute, posisjoner.get(oppforing));
  }

  function start(rute) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    aktivOppforing = merkOppforing();
    const forsteOppforing = aktivOppforing;
    if (rullemal(rute) && document.fonts?.status === "loading") {
      document.fonts.ready.then(() => {
        if (aktivOppforing === forsteOppforing) plasser(rute);
      });
    } else plasser(rute);
    window.addEventListener("popstate", visFraHistorikk);
    window.addEventListener("hashchange", visFraHistorikk);
    document.addEventListener("click", e => {
      const lenke = e.target.closest('a[href^="#/"]');
      if (!erInterntLenkeklikk(e, lenke)) return;
      e.preventDefault();
      navigerTil(lenke.hash, lenke);
    });
  }

  return { navigerTil, start };
}
