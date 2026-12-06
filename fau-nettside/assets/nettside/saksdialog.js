import { ikonSvg } from "./ikoner.js";
import { festSmell } from "./rulling.js";

export function startSaksdialog({ api, challenge, lukkMeny, reduserBevegelse }) {
  const { enabled: kanSende, request, submissionId, clearSubmission, pendingSubmission } = api;
  const SAK_TEMA = [
    ["Barnas digitale hverdag", "Skjerm og mobil", "ik-mobil"],
    ["Skolegården og lekeapparatene", "Skolegården", "ik-sol"],
    ["Sosiale arrangementer og tradisjoner", "Fest og tradisjon", "ik-flagg"],
    ["Skolemiljø og trivsel", "Trivsel", "ik-hjerte"],
    ["Trygg skolevei", "Skolevei", "ik-kompass"],
    ["Klassen min", "Klassen min", "ik-folk"],
    ["Jeg vil bidra", "Jeg vil bidra", "ik-gave"],
    ["Nytt tema – noe FAU ikke jobber med ennå", "Noe nytt", "ik-lyspaere"],
    ["Annet", "Annet", "ik-spm"]
  ];
  const SAK_TRINN = [["1. trinn", "1."], ["2. trinn", "2."], ["3. trinn", "3."], ["4. trinn", "4."], ["5. trinn", "5."],
    ["6. trinn", "6."], ["7. trinn", "7."], ["Kompetanseavdelingen", "Kompetanseavdelingen"], ["Gjelder hele skolen", "Hele skolen"]];
  const UTKAST_NOKKEL = "fau-sak-utkast";
  const sakDialog = document.getElementById("sak-dialog");
  const sakSkjema = document.getElementById("sd-skjema");
  const sakMelding = document.getElementById("sd-melding");
  const sakSteg = [...sakDialog.querySelectorAll(".sd-steg")];
  const sakFremdrift = [...sakDialog.querySelectorAll(".sd-fremdrift span")];
  let sender = false;
  let ventTil = 0;
  let sakNaa = 1;

  document.getElementById("sd-fliser").innerHTML = SAK_TEMA.map(t =>
    '<label class="sd-flis"><input type="radio" name="tema" value="' + t[0] + '">' + ikonSvg(t[2]) + "<span>" + t[1] + "</span></label>").join("");
  document.getElementById("sd-trinn").innerHTML = SAK_TRINN.map(t =>
    '<label class="sd-chip"><input type="radio" name="trinn" value="' + t[0] + '"><span>' + t[1] + "</span></label>").join("");

  function oppdaterValgt() {
    sakDialog.querySelectorAll(".sd-flis, label.sd-chip").forEach(l => l.classList.toggle("valgt", l.querySelector("input").checked));
    const valgt = sakSkjema.querySelector('input[name="tema"]:checked');
    document.getElementById("sd-videre-1").textContent = valgt ? "Neste" : "Hopp over";
    const merke = document.getElementById("sd-valgt-tema");
    if (valgt) {
      const t = SAK_TEMA.find(x => x[0] === valgt.value);
      merke.innerHTML = ikonSvg(t[2]) + "<span>" + t[1] + "</span><span aria-hidden=\"true\">· endre</span>";
      merke.setAttribute("aria-label", "Tema: " + t[1] + ". Trykk for å endre");
      merke.hidden = false;
    } else merke.hidden = true;
  }

  function visSakSteg(n, retning) {
    sakSteg.forEach(s => {
      const er = Number(s.dataset.steg) === n;
      s.hidden = !er;
      s.classList.remove("inn-hoyre", "inn-venstre", "lett");
      if (er && retning && !reduserBevegelse) s.classList.add(retning > 0 ? "inn-hoyre" : "inn-venstre");
    });
    sakNaa = n;
    sakFremdrift.forEach((b, i) => b.classList.toggle("fylt", i < Math.min(n, 3)));
    const tekst = document.getElementById("sd-steg-tekst");
    tekst.textContent = n <= 3 ? "Steg " + n + " av 3" : "Ferdig";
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
    document.getElementById("sd-lagret").textContent = "";
    ["sd-feil-2", "sd-feil-3"].forEach(id => { document.getElementById(id).hidden = true; });
    const send = document.getElementById("sd-send");
    send.classList.remove("sender");
    send.querySelector("span").textContent = "Send til FAU";
  }

  function aapneSak(valg) {
    valg = valg || {};
    if (typeof sakDialog.showModal !== "function") { location.hash = "#/kontakt"; return; }
    if (sakNaa === 4) nullstillSak();
    if (!sakMelding.value) {
      const pending = pendingSubmission();
      if (pending) {
        sakSkjema.querySelectorAll("input, textarea").forEach(control => {
          if (!Object.hasOwn(pending, control.name)) return;
          if (control.type === "radio") control.checked = control.value === pending[control.name];
          else control.value = pending[control.name];
        });
        document.getElementById("sd-lagret").textContent = "Vi tok vare på sendeforsøket ditt. Du kan prøve igjen.";
      } else {
        try {
          const u = JSON.parse(localStorage.getItem(UTKAST_NOKKEL) || "null");
          if (u && u.melding) {
            sakMelding.value = u.melding;
            const r = u.tema && sakSkjema.querySelector('input[name="tema"][value="' + u.tema + '"]');
            if (r) r.checked = true;
            document.getElementById("sd-lagret").textContent = "Vi tok vare på utkastet ditt.";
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
  sakDialog.addEventListener("click", (e) => { if (e.target === sakDialog) lukkSak(); });
  sakDialog.querySelector(".sd-lukk").addEventListener("click", lukkSak);
  document.getElementById("sd-ferdigknapp").addEventListener("click", lukkSak);
  document.getElementById("sd-ny").addEventListener("click", () => { nullstillSak(); visSakSteg(1, -1); });

  function gaaTil(n) {
    if (n === 3 && sakMelding.value.trim().length < 3) {
      const feil = document.getElementById("sd-feil-2");
      feil.textContent = "Skriv noen ord først – så vet FAU hva saken gjelder.";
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
    const start = chip.dataset.start;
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
      document.getElementById("sd-lagret").textContent = sakMelding.value.trim() ? "Utkastet er lagret på denne enheten." : "";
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
    send.querySelector("span").textContent = "Sender …";
    // Lås også tilbakeknapper og felter mens vi venter; innholdet må ikke endres under sending.
    const formData = new FormData(sakSkjema);
    // Botsjekkens skjulte token endres mellom forsøk og er ikke del av meldingen.
    formData.delete("cf-turnstile-response");
    const fields = Object.fromEntries(formData);
    const controls = [...sakSkjema.querySelectorAll("input, textarea, button")];
    const previousDisabled = controls.map(control => control.disabled);
    controls.forEach(control => { control.disabled = true; });
    try {
      if (!kanSende) throw new Error("Innsending er deaktivert i denne forhåndsvisningen. Ingenting er sendt.");
      if (Date.now() < ventTil) throw new Error("Vent litt før du prøver igjen. Utkastet er beholdt.");
      const id = await submissionId(fields);
      const turnstileToken = await challenge(document.getElementById("sd-botsjekk"));
      const result = await request("/api/saker", { method: "POST", data: { ...fields, id, turnstileToken } });
      if (result.mottatt !== true) throw new Error("Fikk ingen bekreftelse på lagring. Prøv igjen.");
    } catch (error) {
      if (error.status === 429) ventTil = Date.now() + Math.max(error.retryAfter, 60) * 1000;
      feil.textContent = error.message || "Det gikk ikke å sende akkurat nå. Prøv igjen – eller si fra til klassekontakten.";
      feil.hidden = false;
      return;
    } finally {
      sender = false;
      controls.forEach((control, i) => { control.disabled = previousDisabled[i]; });
      send.disabled = false;
      send.classList.remove("sender");
      send.querySelector("span").textContent = "Send til FAU";
    }
    clearSubmission();
    slettUtkast();
    visSakSteg(4, 1);
    sakFremdrift.forEach(b => b.classList.add("fylt"));
    setTimeout(() => festSmell(sakDialog.querySelector(".sd-hake"), 34), 520);
  });

  document.addEventListener("click", (e) => {
    const utloser = e.target.closest('[data-sak], a[href="#/kontakt"]');
    if (!utloser || utloser.closest("nav.site-nav") || utloser.closest("#sak-dialog")) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    aapneSak({ tema: utloser.dataset.tema || "" });
  });

  return aapneSak;
}
