import { sider } from "./innhold/index.js";
import { currentSlug, seksjonsRute } from "./ruter.js";

export function startSok({ lukkAapenMeny, gaaTilSeksjon }) {
  const sokDialog = document.getElementById("sok-dialog");
  const sokFelt = document.getElementById("sok-felt");
  const sokTreff = document.getElementById("sok-treff");
  const sokStatus = document.getElementById("sok-status");
  const brett = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/æ/g, "ae").replace(/ø/g, "o");
  const rensTekst = h => h.replace(/\{\{[A-Z]+\}\}/g, " ").replace(/<\/(p|li|summary|h3|strong)>/g, ". ").replace(/<[^>]+>/g, " ").replace(/&shy;/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").replace(/(\. )+/g, ". ").replace(/([:.!?»])\. /g, "$1 ").trim();
  let sokIndeks = null;
  function byggSokIndeks() {
    const mal = document.createElement("template");
    sokIndeks = sider.flatMap(side => side.sections.flatMap(seksjon => {
      mal.innerHTML = seksjon.body_html;
      const sporsmal = [...mal.content.querySelectorAll("details.acc")].flatMap(detaljer => {
        const tittel = detaljer.querySelector(":scope > summary");
        const svar = detaljer.querySelector(":scope > .acc-body");
        return tittel && svar ? [[tittel.innerHTML, svar.innerHTML]] : [];
      });
      const utdrag = sporsmal.length ? sporsmal : [[seksjon.heading, seksjon.body_html]];
      return utdrag.map(([overskrift, innhold]) => {
        const tittel = rensTekst(overskrift);
        const tekst = rensTekst(innhold);
        return { side: side.meny || side.title, tittel, tekst, sprak: side.sprak,
          href: seksjonsRute(side.slug, seksjon.id), bTittel: brett(tittel), bTekst: brett(tekst) };
      });
    }));
  }
  const escHtml = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function marker(tekst, ord) {
    let ut = escHtml(tekst);
    ord.forEach(o => { if (o.length > 1) ut = ut.replace(new RegExp("(" + o.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi"), "<mark>$1</mark>"); });
    return ut;
  }
  function utdrag(o, ord) {
    const i = Math.max(0, ord.map(w => o.bTekst.indexOf(w)).filter(x => x >= 0).sort((a, b) => a - b)[0] || 0);
    const start = Math.max(0, i - 60);
    return (start > 0 ? "… " : "") + o.tekst.slice(start, start + 170) + (start + 170 < o.tekst.length ? " …" : "");
  }
  function sok() {
    if (!sokIndeks) byggSokIndeks();
    const q = sokFelt.value.trim();
    const ord = brett(q).split(/\s+/).filter(Boolean);
    if (!ord.length) { sokTreff.innerHTML = ""; sokStatus.textContent = "Skriv et ord, for eksempel «bursdag», «natteravn» eller «aldersgrense»."; return; }
    const treff = sokIndeks.map(o => {
      let poeng = 0;
      for (const w of ord) {
        const iT = o.bTittel.includes(w), iX = o.bTekst.includes(w);
        if (!iT && !iX) return null;
        poeng += (iT ? 5 : 0) + (iX ? 1 : 0) + (o.bTittel.startsWith(w) ? 2 : 0);
      }
      if (o.sprak && o.sprak !== "nb") poeng -= 3;
      return { o, poeng };
    }).filter(Boolean).sort((a, b) => b.poeng - a.poeng).slice(0, 12);
    const rå = q.split(/\s+/).filter(Boolean);
    sokStatus.textContent = treff.length ? treff.length + " treff" : "Ingen treff. Prøv et annet ord – eller spør FAU med «Meld inn sak».";
    sokTreff.innerHTML = treff.map(({ o }) => '<li><a href="' + o.href + '"><span class="sok-sti">' + escHtml(o.side) + '</span><strong>' + marker(o.tittel, rå) + '</strong><span class="sok-utdrag">' + marker(utdrag(o, ord), rå) + "</span></a></li>").join("");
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
    const [, malSlug, anker] = href.match(/^#\/([^/]*)\/?(.*)$/) || [];
    if (malSlug === currentSlug()) { try { history.replaceState(null, "", href); } catch (err) {} gaaTilSeksjon(anker, true); }
    else location.hash = href.slice(1);
  });
  sokDialog.addEventListener("click", e => { if (e.target === sokDialog) sokDialog.close(); });
  document.addEventListener("keydown", e => {
    if (sokDialog.open || /input|textarea|select/i.test(document.activeElement.tagName) || document.querySelector("dialog[open]")) return;
    if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); aapneSok(); }
  });
}
