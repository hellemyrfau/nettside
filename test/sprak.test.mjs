import assert from "node:assert/strict";
import { test } from "node:test";
import { resolve } from "node:path";
import { kontrollerTekster } from "../scripts/tekster.mjs";
import { quiz, mobiltest } from "../fau-nettside/assets/nettside/innhold/tester.js";
import { oversetter } from "../fau-nettside/assets/nettside/sprak.js";
import { hentSider } from "../fau-nettside/assets/nettside/innhold/index.js";
import { lesRute, lokaliserLenker, routeFor } from "../fau-nettside/assets/nettside/ruter.js";
import { sprakvalg, startsprak } from "../fau-nettside/assets/nettside/sprakvalg.js";
import { visDato } from "../fau-nettside/assets/nettside/dato.js";
import { hovedside, kapitler, rullemal } from "../fau-nettside/assets/nettside/ruter.js";
import tekster from "../fau-nettside/assets/nettside/tekster/index.js";

test("alle språk har de samme sidene, seksjonene og fungerende interne lenker", () => {
  const struktur = sider => sider.map(({ slug, sections }) => [slug, sections.map(seksjon => seksjon.id)]);
  const bokmal = struktur(hentSider("nb"));
  for (const sprak of Object.keys(sprakvalg)) {
    const sider = hentSider(sprak);
    assert.deepEqual(struktur(sider), bokmal);
    for (const { slug, intro_html, sections } of sider) {
      for (const { id } of sections) {
        assert.deepEqual(lesRute(routeFor(slug, sprak, id)), { slug, sprak, anker: id });
      }
      for (const html of [intro_html || "", ...sections.map(seksjon => seksjon.body_html)]) {
        for (const [, href] of lokaliserLenker(html, sprak).matchAll(/href="(#\/[^"]*)"/g)) {
          const mal = lesRute(href);
          const side = sider.find(side => side.slug === mal.slug);
          assert.equal(mal.sprak, sprak, href);
          assert.ok(side && (!mal.anker || side.sections.some(seksjon =>
            seksjon.id === mal.anker || seksjon.body_html.includes(`id="${mal.anker}"`)
          )), href);
        }
      }
    }
    const veileder = sider.find(side => side.slug === "digital-veileder");
    for (const anker of ["du-er-i-godt-selskap", "vi-er-ikke-alene", "kilder"]) {
      assert.ok(veileder.sections.some(seksjon =>
        seksjon.id === anker || seksjon.body_html.includes(`id="${anker}"`)
      ), `Mangler ${anker} på ${sprak}`);
    }
  }
});

test("digitale kapittellenker og seksjonslenker beholder målet ved språkbytte", () => {
  assert.deepEqual(kapitler, ["digital-veileder", "dialog", "tester"]);
  assert.equal(hovedside("klassen"), "klassen");
  assert.equal(rullemal(lesRute("#/klassen")), "");
  for (const slug of kapitler) {
    const side = hentSider("nb").find(s => s.slug === slug);
    for (const anker of ["", ...side.sections.map(s => s.id)]) {
      const original = lesRute(routeFor(slug, "nb", anker));
      for (const sprak of Object.keys(sprakvalg)) {
        const rute = lesRute(routeFor(original.slug, sprak, original.anker));
        assert.equal(hovedside(rute.slug), "digital-veileder");
        assert.equal(rullemal(rute), anker || (slug === "digital-veileder" ? "" : slug));
        assert.equal(rute.sprak, sprak);
      }
    }
  }
  assert.equal(rullemal(lesRute("#/ar/digital-veileder/rad-5")), "rad-5");
});

test("gamle norske og flerspråklige lenker videresendes", () => {
  assert.deepEqual(lesRute("#/foreldremote"), { sprak: "nb", slug: "klassen", anker: "", videresend: true });
  for (const [sprak, gammel] of [
    ["en", "get-help"], ["ar", encodeURIComponent("الحصول-على-مساعدة")], ["so", "hel-caawimaad"]
  ]) {
    assert.deepEqual(lesRute(`#/${sprak}/${gammel}`), {
      sprak, slug: "digital-veileder", anker: "fa-hjelp-hvis-noe-har-skjedd-pa-nett", videresend: true
    });
  }
});

test("byggkontrollen melder språk, fil og nøkkel for feil i tekstkatalogene", async () => {
  const kataloger = structuredClone(tekster);
  delete kataloger.felles.sok.so;
  kataloger.felles.sprakvalg.en = "";
  kataloger.felles["sok-ingen"].fr = "Aucun résultat";
  kataloger.felles["ikke-i-bruk"] = { nb: "Ekstra tekst" };
  delete kataloger.felles.lukk;
  await assert.rejects(
    kontrollerTekster(resolve(import.meta.dirname, "../fau-nettside"), kataloger),
    feil => {
      assert.match(feil.message, /tekster\/felles.js \(so\) sok – mangler oversettelse/);
      assert.match(feil.message, /tekster\/felles.js \(en\) sprakvalg – mangler oversettelse/);
      assert.match(feil.message, /tekster\/felles.js \(fr\) sok-ingen – ukjent nøkkel/);
      assert.match(feil.message, /tekster\/felles.js \(nb\) ikke-i-bruk – ukjent nøkkel/);
      assert.match(feil.message, /felles.lukk – mangler nøkkel/);
      return true;
    }
  );
});

test("somaliske møtedatoer formateres også uten nettleserens språkdata", () => {
  const dato = new Date("2027-01-10T23:30:00Z");
  assert.equal(visDato(dato, "so", "hel", "Europe/Oslo"), "Isniin, 11 Janaayo 2027");
  assert.equal(visDato(dato, "so", "kort"), "10 Janaayo");
});

test("delte forsider og begge aktivitetene fungerer på alle språk", () => {
  for (const sprak of Object.keys(sprakvalg)) {
    const start = sprak === "nb" ? "#/" : "#/" + sprak;
    assert.equal(routeFor("hjem", sprak), start);
    assert.equal(lesRute(start).sprak, sprak);
    const t = oversetter(sprak);
    assert.ok(quiz(t).length && mobiltest(t).length);
    for (const { spm, alternativer, riktig, forklaring } of quiz(t)) {
      assert.ok(spm.trim() && forklaring.trim());
      assert.equal(new Set(alternativer).size, alternativer.length, spm);
      assert.ok(alternativer[riktig], spm);
    }
    for (const { spm, tips } of mobiltest(t)) assert.ok(spm.trim() && tips.trim());
  }
});

test("huskelisten og Les mer har direkte mål i veilederen på alle språk", () => {
  for (const sprak of Object.keys(sprakvalg)) {
    const { sections } = hentSider(sprak).find(side => side.slug === "digital-veileder");
    const lesMer = sections.at(-1);
    assert.equal(lesMer.id, "les-mer");
    assert.deepEqual(lesMer.lenker.map(s => s.id), ["dokumenter-om-smarttelefon", "vi-er-ikke-alene"]);
    for (const { id } of lesMer.lenker) {
      assert.ok(lesMer.body_html.includes(`<details class="acc" id="${id}">`));
    }
    const sporsmal = mobiltest(oversetter(sprak));
    assert.equal(sporsmal.length, 6);
    const rad = sections.find(s => s.id === "seks-rad-fra-fau");
    for (const spm of sporsmal) {
      assert.ok(rad.body_html.includes(`id="rad-${spm.rad}"`), spm.spm);
    }
  }
});

test("arabisk quiz bruker flertall for 3 og 7 år og viser telefonnumre fra venstre", () => {
  const t = oversetter("ar");
  const valg = quiz(t).flatMap(q => q.alternativer.map(a => typeof a === "number" ? t("felles.quiz-alder", a) : a));
  assert.ok(valg.includes("3 سنوات") && valg.includes("7 سنوات"));
  assert.ok(!valg.includes("3 سنة") && !valg.includes("7 سنة"));
  const hjelp = hentSider("ar").find(s => s.slug === "digital-veileder")
    .sections.find(s => s.id === "fa-hjelp-hvis-noe-har-skjedd-pa-nett");
  for (const nummer of ["116 111", "800 33 321", "02800"]) {
    assert.ok(hjelp.body_html.includes(`dir="ltr">${nummer}<`));
  }
});

test("norsk er standard frem til noen velger et språk i fanen", () => {
  assert.equal(startsprak(null), "nb");
  assert.equal(startsprak("ugyldig"), "nb");
  for (const kode of Object.keys(sprakvalg)) assert.equal(startsprak(kode), kode);
});

test("velkomstteksten har to linjer på alle språk", () => {
  for (const kode of Object.keys(sprakvalg)) {
    const linjer = oversetter(kode)("felles.velkommen-ingress").split("\n");
    assert.equal(linjer.length, 2);
    assert.ok(linjer.every(linje => linje.trim()));
  }
});

test("alle sju språk har delbare lenker og riktig leseretning", () => {
  assert.deepEqual(Object.keys(sprakvalg), ["nb", "en", "ar", "so", "ti", "ps", "uk"]);
  for (const [sprak, { dir }] of Object.entries(sprakvalg)) {
    assert.equal(dir, ["ar", "ps"].includes(sprak) ? "rtl" : "ltr");
    const rute = { slug: "klassen", anker: "bursdager", sprak };
    assert.deepEqual(lesRute(routeFor(rute.slug, sprak, rute.anker)), rute);
  }
});

test("tigrinja, pashto og ukrainsk følger skolens kalender og dato i Oslo", () => {
  const dato = new Date("2027-01-10T23:30:00Z");
  for (const [sprak, kort, hel] of [
    ["ti", "10 ጥሪ", "ሰኑይ፣ 11 ጥሪ 2027"],
    ["ps", "د جنوري 10", "دوشنبه، د 2027 د جنوري 11"],
    ["uk", "10 січня", "понеділок, 11 січня 2027 р."]
  ]) {
    assert.equal(visDato(dato, sprak, "kort"), kort);
    assert.equal(visDato(dato, sprak, "hel", "Europe/Oslo"), hel);
  }
});
