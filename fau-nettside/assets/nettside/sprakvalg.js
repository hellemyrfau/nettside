export const sprakvalg = {
  nb: { navn: "Norsk", dir: "ltr" },
  en: { navn: "English", dir: "ltr" },
  ar: { navn: "العربية", dir: "rtl" },
  so: { navn: "Soomaali", dir: "ltr" }
};

const sprakNokkel = "fau-sprak";

export function huskSprak(kode) {
  try { sessionStorage.setItem(sprakNokkel, kode); } catch {}
}

function lesLagretSprak() {
  try { return sessionStorage.getItem(sprakNokkel); } catch { return null; }
}

export function startsprak(lagret = lesLagretSprak()) {
  return Object.hasOwn(sprakvalg, lagret) ? lagret : "nb";
}
