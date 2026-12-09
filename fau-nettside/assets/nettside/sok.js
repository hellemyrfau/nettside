import { lesRute, routeFor } from "./ruter.js";
import { htmlTekst } from "./sprak.js";

export function startSok({ lukkAapenMeny, gaaTilSeksjon, lesTilstand }) {
  const sokDialog = document.getElementById("sok-dialog");
  const sokFelt = document.getElementById("sok-felt");
  const sokTreff = document.getElementById("sok-treff");
  const sokStatus = document.getElementById("sok-status");
  const brett = t => t.toLowerCase().normalize("NFD").replace(/\p{M}|ـ/gu, "").replace(/æ/g, "ae").replace(/ø/g, "o");
  function rensTekst(html) {
    const mal = document.createElement("template");
    mal.innerHTML = html.replace(/\{\{[A-Z]+\}\}/g, " ").replace(/<\/(p|li|summary|h[34]|strong|span)>/g, " </$1>");
    return mal.content.textContent.replaceAll("\u00AD", "").replace(/\s+/g, " ").trim();
  }
  const indekser = new Map();
  function byggSokIndeks(sider, sprak) {
    const indeks = sider.flatMap(side => side.sections.flatMap(seksjon => {
      const mal = document.createElement("template");
      mal.innerHTML = seksjon.body_html;
      const sporsmal = [...mal.content.querySelectorAll("details.acc")].flatMap(detaljer => {
        const tittel = detaljer.querySelector(":scope > summary");
        const svar = detaljer.querySelector(":scope > .acc-body");
        if (!tittel || !svar) return [];
        detaljer.remove();
        return [[tittel.innerHTML, svar.innerHTML, detaljer.id || seksjon.id]];
      });
      const underseksjoner = [...mal.content.querySelectorAll("section[id]")].flatMap(underseksjon => {
        const tittel = underseksjon.querySelector(":scope > h3, :scope > h4");
        if (!tittel) return [];
        tittel.remove();
        underseksjon.remove();
        return [[tittel.innerHTML, underseksjon.innerHTML, underseksjon.id]];
      });
      const utdrag = [[seksjon.heading, mal.innerHTML, seksjon.id], ...sporsmal, ...underseksjoner];
      return utdrag.map(([overskrift, innhold, anker]) => {
        const tittel = rensTekst(overskrift);
        const tekst = rensTekst(innhold);
        return { side: rensTekst(side.meny || side.title), tittel, tekst,
          href: routeFor(side.slug, sprak, anker), bTittel: brett(tittel), bTekst: brett(tekst) };
      });
    }));
    indekser.set(sprak, indeks);
    return indeks;
  }
  function marker(tekst, ord) {
    const uttrykk = ord.filter(o => o.length > 1).map(o => o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
    if (!uttrykk) return htmlTekst(tekst);
    return tekst.split(new RegExp("(" + uttrykk + ")", "gi"))
      .map((del, i) => i % 2 ? "<mark>" + htmlTekst(del) + "</mark>" : htmlTekst(del)).join("");
  }
  function utdrag(o, ord) {
    const i = Math.max(0, ord.map(w => o.bTekst.indexOf(w)).filter(x => x >= 0).sort((a, b) => a - b)[0] || 0);
    const start = Math.max(0, i - 60);
    return (start > 0 ? "… " : "") + o.tekst.slice(start, start + 170) + (start + 170 < o.tekst.length ? " …" : "");
  }
  function sok() {
    const { rute: { sprak }, sider, t } = lesTilstand();
    const sokIndeks = indekser.get(sprak) ?? byggSokIndeks(sider, sprak);
    const q = sokFelt.value.trim();
    const ord = brett(q).split(/\s+/).filter(Boolean);
    if (!ord.length) { sokTreff.innerHTML = ""; sokStatus.textContent = t("felles.sok-start"); return; }
    const treff = sokIndeks.map(o => {
      let poeng = 0;
      for (const w of ord) {
        const iT = o.bTittel.includes(w), iX = o.bTekst.includes(w);
        if (!iT && !iX) return null;
        poeng += (iT ? 5 : 0) + (iX ? 1 : 0) + (o.bTittel.startsWith(w) ? 2 : 0);
      }
      return { o, poeng };
    }).filter(Boolean).sort((a, b) => b.poeng - a.poeng).slice(0, 12);
    const rå = q.split(/\s+/).filter(Boolean);
    sokStatus.textContent = treff.length ? t("felles.sok-treff", treff.length) : t("felles.sok-ingen");
    sokTreff.innerHTML = treff.map(({ o }) => '<li><a href="' + o.href + '"><span class="sok-sti">' + htmlTekst(o.side) + '</span><strong>' + marker(o.tittel, rå) + '</strong><span class="sok-utdrag">' + marker(utdrag(o, ord), rå) + "</span></a></li>").join("");
  }
  function aapneSok() {
    lukkAapenMeny();
    sokDialog.showModal();
    sokFelt.select();
    sok();
  }
  document.querySelector(".sok-knapp").addEventListener("click", aapneSok);
  sokFelt.addEventListener("input", sok);
  sokFelt.addEventListener("keydown", e => {
    if (e.key === "Enter") { const forste = sokTreff.querySelector("a"); if (forste) { e.preventDefault(); forste.click(); } }
    if (e.key === "ArrowDown") { const forste = sokTreff.querySelector("a"); if (forste) { e.preventDefault(); forste.focus(); } }
  });
  sokTreff.addEventListener("keydown", e => {
    const lenker = [...sokTreff.querySelectorAll("a")]; const i = lenker.indexOf(document.activeElement);
    if (e.key === "ArrowDown" && i < lenker.length - 1) { e.preventDefault(); lenker[i + 1].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? lenker[i - 1] : sokFelt).focus(); }
  });
  sokTreff.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault();
    sokDialog.close();
    const href = a.getAttribute("href");
    if (href === location.hash) gaaTilSeksjon(lesRute(href).anker, true);
    else location.hash = href;
  });
  sokDialog.addEventListener("click", e => { if (e.target === sokDialog) sokDialog.close(); });
  document.addEventListener("keydown", e => {
    if (sokDialog.open || /input|textarea|select/i.test(document.activeElement.tagName) || document.querySelector("dialog[open]")) return;
    if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); aapneSok(); }
  });
  return function nullstillSok() {
    sokFelt.value = "";
    if (sokDialog.open) sok();
  };
}
