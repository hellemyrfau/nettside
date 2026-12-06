import { ikonSvg } from "./ikoner.js";
import { festSmell } from "./rulling.js";
import { htmlTekst, oversetter } from "./sprak.js";
import { routeFor } from "./ruter.js";

export function startSaksdialog({ api, challenge, lukkMeny, reduserBevegelse, startsprak = "nb" }) {
  const { enabled: kanSende, request, submissionId, clearSubmission, pendingSubmission } = api;
  let sprak, t;
  let temaer;
  const lagTemaer = t => [
    ["Barnas digitale hverdag", t("felles.sak-valg-skjerm"), "ik-mobil"],
    ["Skolegården og lekeapparatene", t("felles.sak-valg-skolegarden"), "ik-sol"],
    ["Sosiale arrangementer og tradisjoner", t("felles.sak-valg-tradisjon"), "ik-flagg"],
    ["Skolemiljø og trivsel", t("felles.sak-valg-trivsel"), "ik-hjerte"],
    ["Trygg skolevei", t("felles.sak-valg-skolevei"), "ik-kompass"],
    ["Klassen min", t("felles.sak-valg-klassen"), "ik-folk"],
    ["Jeg vil bidra", t("felles.sak-valg-bidra"), "ik-gave"],
    ["Nytt tema – noe FAU ikke jobber med ennå", t("felles.sak-valg-nytt"), "ik-lyspaere"],
    ["Annet", t("felles.sak-valg-annet"), "ik-spm"]
  ];
  const UTKAST_NOKKEL = "fau-sak-utkast";
  const sakDialog = document.getElementById("sak-dialog");
  const sakSkjema = document.getElementById("sd-skjema");
  const sakMelding = document.getElementById("sd-melding");
  const sakSteg = [...sakDialog.querySelectorAll(".sd-steg")];
  const sakFremdrift = [...sakDialog.querySelectorAll(".sd-fremdrift span")];
  let sender = false;
  let ventTil = 0;
  let sakNaa = 1;

  const trinn = [...Array.from({ length: 7 }, (_, i) => `${i + 1}. trinn`),
    "Kompetanseavdelingen", "Gjelder hele skolen"];
  document.getElementById("sd-fliser").innerHTML = lagTemaer(oversetter(startsprak)).map(([verdi, , ikon]) =>
    `<label class="sd-flis"><input type="radio" name="tema" value="${verdi}">${ikonSvg(ikon)}<span></span></label>`).join("");
  document.getElementById("sd-trinn").innerHTML = trinn.map(verdi =>
    `<label class="sd-chip"><input type="radio" name="trinn" value="${verdi}"><span></span></label>`).join("");
  const temaetiketter = sakDialog.querySelectorAll("#sd-fliser label span");
  const trinnetiketter = sakDialog.querySelectorAll("#sd-trinn label span");

  function oppdaterSprak(nyttSprak) {
    if (nyttSprak === sprak) return;
    sprak = nyttSprak;
    t = oversetter(sprak);
    temaer = lagTemaer(t);
    temaetiketter.forEach((etikett, i) => { etikett.textContent = temaer[i][1]; });
    trinnetiketter.forEach((etikett, i) => {
      etikett.textContent = i < 7 ? t("felles.sak-trinn-nr", i + 1)
        : i === 7 ? t("felles.sak-tilrettelagt") : t("felles.sak-hele-skolen");
    });
    oppdaterValgt();
    oppdaterStegtekst(sakNaa);
    ["sd-feil-2", "sd-feil-3", "sd-lagret"].forEach(id => {
      const el = document.getElementById(id);
      if (el.dataset.melding) el.textContent = meldinger()[el.dataset.melding];
    });
    if (sender) document.querySelector("#sd-send span").textContent = t("felles.sak-sender");
  }

  function meldinger() {
    return {
      kortMelding: t("felles.sak-kort-melding"),
      forsok: t("felles.sak-forsok-beholdt"),
      utkast: t("felles.sak-utkast-beholdt"),
      lagret: t("felles.sak-utkast-lagret"),
      forhåndsvisning: t("felles.sak-preview"),
      vent: t("felles.sak-vent"),
      ubekreftet: t("felles.sak-ubekreftet"),
      botsjekk: t("felles.sak-botsjekk"),
      feil: t("felles.sak-feil")
    };
  }

  function visMelding(id, melding = "") {
    const el = document.getElementById(id);
    el.dataset.melding = melding;
    el.textContent = melding ? meldinger()[melding] : "";
  }

  function oppdaterStegtekst(steg) {
    document.getElementById("sd-steg-tekst").textContent = steg <= 3 ? t("felles.sak-steg", steg) : t("felles.ferdig");
  }

  function oppdaterValgt() {
    sakDialog.querySelectorAll(".sd-flis, label.sd-chip").forEach(l => l.classList.toggle("valgt", l.querySelector("input").checked));
    const valgt = sakSkjema.querySelector('input[name="tema"]:checked');
    document.getElementById("sd-videre-1").textContent = valgt ? t("felles.neste") : t("felles.sak-hopp");
    const merke = document.getElementById("sd-valgt-tema");
    if (valgt) {
      const [, navn, ikon] = temaer.find(x => x[0] === valgt.value);
      merke.innerHTML = ikonSvg(ikon) + `<span>${htmlTekst(navn)}</span><span aria-hidden="true">· ${htmlTekst(t("felles.sak-endre"))}</span>`;
      merke.setAttribute("aria-label", t("felles.sak-endreetikett", navn));
      merke.hidden = false;
    } else merke.hidden = true;
  }

  function visSakSteg(n, retning) {
    sakSteg.forEach(s => {
      const er = Number(s.dataset.steg) === n;
      s.hidden = !er;
      s.classList.remove("inn-hoyre", "inn-venstre", "lett");
      if (er && retning && !reduserBevegelse) {
        const fraHoyre = sprak === "ar" ? retning < 0 : retning > 0;
        s.classList.add(fraHoyre ? "inn-hoyre" : "inn-venstre");
      }
    });
    sakNaa = n;
    sakFremdrift.forEach((b, i) => b.classList.toggle("fylt", i < Math.min(n, 3)));
    oppdaterStegtekst(n);
    sakDialog.setAttribute("aria-labelledby", "sd-tittel-" + n);
    const h2 = document.getElementById("sd-tittel-" + n);
    if (h2) h2.focus({ preventScroll: true });
    sakDialog.querySelector(".sd-panel").scrollTop = 0;
  }

  function lagreUtkast() {
    try {
      const tema = sakSkjema.querySelector('input[name="tema"]:checked');
      localStorage.setItem(UTKAST_NOKKEL, JSON.stringify({ melding: sakMelding.value, tema: tema ? tema.value : "" }));
    } catch (e) {}
  }
  function slettUtkast() { try { localStorage.removeItem(UTKAST_NOKKEL); } catch (e) {} }

  function oppdaterTeller() {
    const n = sakMelding.value.length;
    document.getElementById("sd-teller-tall").textContent = n + " / 2000";
    document.getElementById("sd-teller-ring").style.strokeDashoffset = (56.55 * (1 - Math.min(n / 2000, 1))).toFixed(2);
  }

  function nullstillSak() {
    clearSubmission();
    sakSkjema.reset();
    oppdaterValgt();
    oppdaterTeller();
    visMelding("sd-lagret");
    ["sd-feil-2", "sd-feil-3"].forEach(id => { document.getElementById(id).hidden = true; });
    const send = document.getElementById("sd-send");
    send.classList.remove("sender");
    send.querySelector("span").textContent = t("felles.sak-send");
  }

  function aapneSak(valg) {
    valg = valg || {};
    if (typeof sakDialog.showModal !== "function") { location.hash = routeFor("kontakt", sprak); return; }
    if (sakNaa === 4) nullstillSak();
    if (!sakMelding.value) {
      const pending = pendingSubmission();
      if (pending) {
        sakSkjema.querySelectorAll("input, textarea").forEach(control => {
          if (!Object.hasOwn(pending, control.name)) return;
          if (control.type === "radio") control.checked = control.value === pending[control.name];
          else control.value = pending[control.name];
        });
        visMelding("sd-lagret", "forsok");
      } else {
        try {
          const u = JSON.parse(localStorage.getItem(UTKAST_NOKKEL) || "null");
          if (u && u.melding) {
            sakMelding.value = u.melding;
            const r = u.tema && sakSkjema.querySelector('input[name="tema"][value="' + u.tema + '"]');
            if (r) r.checked = true;
            visMelding("sd-lagret", "utkast");
          }
        } catch (e) {}
      }
    }
    if (valg.tema) {
      const r = sakSkjema.querySelector('input[name="tema"][value="' + valg.tema + '"]');
      if (r) r.checked = true;
    }
    if (valg.melding && !sakMelding.value) sakMelding.value = valg.melding;
    oppdaterValgt();
    oppdaterTeller();
    lukkMeny(false);
    document.body.classList.add("sd-aapen");
    sakDialog.showModal();
    visSakSteg(valg.steg || (valg.tema ? 2 : 1), 0);
    if ((valg.steg || (valg.tema ? 2 : 1)) === 2) setTimeout(() => sakMelding.focus(), 60);
  }
  function lukkSak() { if (!sender) sakDialog.close(); }
  sakDialog.addEventListener("cancel", e => { if (sender) e.preventDefault(); });
  sakDialog.addEventListener("close", () => {
    document.body.classList.remove("sd-aapen");
    if (sakNaa === 4 || !sakMelding.value.trim()) { nullstillSak(); slettUtkast(); visSakSteg(1, 0); }
  });
  sakDialog.addEventListener("click", e => {
    if (e.target === sakDialog) lukkSak();
    const lenke = e.target.closest(".sd-personvern a");
    if (!lenke || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (sender) e.preventDefault();
    else lukkSak();
  });
  sakDialog.querySelector(".sd-lukk").addEventListener("click", lukkSak);
  document.getElementById("sd-ferdigknapp").addEventListener("click", lukkSak);
  document.getElementById("sd-ny").addEventListener("click", () => { nullstillSak(); visSakSteg(1, -1); });

  function gaaTil(n) {
    if (n === 3 && sakMelding.value.trim().length < 3) {
      const feil = document.getElementById("sd-feil-2");
      visMelding("sd-feil-2", "kortMelding");
      feil.hidden = false;
      const felt = document.getElementById("sd-tekstfelt");
      felt.classList.remove("rist"); void felt.offsetWidth; felt.classList.add("rist");
      sakMelding.focus();
      return;
    }
    document.getElementById("sd-feil-2").hidden = true;
    visSakSteg(n, n > sakNaa ? 1 : -1);
    if (n === 2) setTimeout(() => sakMelding.focus({ preventScroll: true }), 80);
  }
  sakDialog.addEventListener("click", (e) => {
    const knapp = e.target.closest("[data-til]");
    if (knapp) gaaTil(Number(knapp.dataset.til));
  });

  sakSkjema.addEventListener("click", (e) => {
    const etikett = e.target.closest("label.sd-flis, label.sd-chip");
    if (!etikett) return;
    const input = etikett.querySelector("input");
    if (e.target === input) return;
    if (input.name === "trinn" && input.checked) {
      e.preventDefault();
      input.checked = false;
      oppdaterValgt();
      return;
    }
    if (input.name === "tema" && e.detail > 0) {
      setTimeout(() => { oppdaterValgt(); lagreUtkast(); gaaTil(2); }, 260);
    }
  });
  sakSkjema.addEventListener("change", () => { oppdaterValgt(); lagreUtkast(); });

  sakDialog.querySelectorAll("[data-start]").forEach(chip => chip.addEventListener("click", () => {
    const start = chip.dataset.start.trimEnd() + " ";
    if (!sakMelding.value.trim()) sakMelding.value = start;
    else if (!sakMelding.value.includes(start.trim())) sakMelding.value = sakMelding.value.replace(/\s*$/, " ") + start;
    sakMelding.focus();
    sakMelding.setSelectionRange(sakMelding.value.length, sakMelding.value.length);
    oppdaterTeller();
    lagreUtkast();
  }));
  let lagreTid;
  sakMelding.addEventListener("input", () => {
    oppdaterTeller();
    document.getElementById("sd-feil-2").hidden = true;
    clearTimeout(lagreTid);
    lagreTid = setTimeout(() => {
      lagreUtkast();
      visMelding("sd-lagret", sakMelding.value.trim() ? "lagret" : "");
    }, 600);
  });

  sakSkjema.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sakMelding.value.trim().length < 3) { if (sakNaa !== 2) visSakSteg(2, -1); gaaTil(3); return; }
    if (sender) return;
    const send = document.getElementById("sd-send");
    const feil = document.getElementById("sd-feil-3");
    feil.hidden = true;
    sender = true;
    send.disabled = true;
    send.classList.add("sender");
    send.querySelector("span").textContent = t("felles.sak-sender");
    // Lås også tilbakeknapper og felter mens vi venter; innholdet må ikke endres under sending.
    const formData = new FormData(sakSkjema);
    // Botsjekkens skjulte token endres mellom forsøk og er ikke del av meldingen.
    formData.delete("cf-turnstile-response");
    const fields = Object.fromEntries(formData);
    const controls = [...sakSkjema.querySelectorAll("input, textarea, button")];
    const previousDisabled = controls.map(control => control.disabled);
    controls.forEach(control => { control.disabled = true; });
    let feilmelding = "feil";
    try {
      if (!kanSende) { feilmelding = "forhåndsvisning"; throw new Error(feilmelding); }
      if (Date.now() < ventTil) { feilmelding = "vent"; throw new Error(feilmelding); }
      const id = await submissionId(fields);
      feilmelding = "botsjekk";
      const turnstileToken = await challenge(document.getElementById("sd-botsjekk"), sprak);
      feilmelding = "feil";
      const result = await request("/api/saker", { method: "POST", data: { ...fields, id, turnstileToken } });
      if (result.mottatt !== true) { feilmelding = "ubekreftet"; throw new Error(feilmelding); }
    } catch (error) {
      if (error.status === 429) {
        ventTil = Date.now() + Math.max(error.retryAfter, 60) * 1000;
        feilmelding = "vent";
      }
      visMelding("sd-feil-3", feilmelding);
      feil.hidden = false;
      return;
    } finally {
      sender = false;
      controls.forEach((control, i) => { control.disabled = previousDisabled[i]; });
      send.disabled = false;
      send.classList.remove("sender");
      send.querySelector("span").textContent = t("felles.sak-send");
    }
    clearSubmission();
    slettUtkast();
    visSakSteg(4, 1);
    sakFremdrift.forEach(b => b.classList.add("fylt"));
    setTimeout(() => festSmell(sakDialog.querySelector(".sd-hake"), 34), 520);
  });

  document.addEventListener("click", (e) => {
    const utloser = e.target.closest("[data-sak]");
    if (!utloser || utloser.closest("nav.site-nav") || utloser.closest("#sak-dialog")) return;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    aapneSak({ tema: utloser.dataset.tema || "" });
  });

  oppdaterSprak(startsprak);
  return { aapneSak, oppdaterSprak };
}
