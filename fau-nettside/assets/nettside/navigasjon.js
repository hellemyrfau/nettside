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
    posisjoner.set(aktivOppforing, {
      topp: window.scrollY,
      bokser: [...main.querySelectorAll("details")].map(boks => boks.open),
      lenkeindeks: innholdslenker().indexOf(lenke),
      href: lenke?.getAttribute("href")
    });
  }

  function plasser(rute, posisjon, myk = false) {
    if (posisjon) {
      main.querySelectorAll("details").forEach((boks, i) => {
        if (i < posisjon.bokser.length) boks.open = posisjon.bokser[i];
      });
      window.scrollTo({ top: posisjon.topp, left: 0, behavior: "instant" });
      const lenke = innholdslenker()[posisjon.lenkeindeks];
      if (lenke && lenke.getAttribute("href") === posisjon.href) lenke.focus({ preventScroll: true });
    } else if (!gaaTilSeksjon(rullemal(rute), myk)) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }

  function navigerTil(hash, lenke) {
    if (hash === location.hash) {
      plasser(gjeldendeRute(), null, true);
      return;
    }
    lagrePosisjon(lenke);
    history.pushState(null, "", hash);
    const rute = gjeldendeRute();
    aktivOppforing = merkOppforing();
    const sammeSide = visRute(rute);
    plasser(rute, null, sammeSide);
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
