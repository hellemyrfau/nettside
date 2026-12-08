const nettstedsrot = new URL("../../", import.meta.url);

export function ressurs(sti) {
  return new URL(sti, nettstedsrot).pathname;
}

// PDF-ene er foreløpig på bokmål. Når oversatte filer finnes, velges dokument
// etter språk her, og lenkens språkmerke skal vise språket til den valgte PDF-en.
const dokumenter = {
  smarttelefon: "smarttelefon-i-barneskolen.pdf",
  klassevalg: "info-og-valg-om-smarttelefonfri-klasse.pdf",
  klassekontakt: "klassekontakt-foreldrenettverk-og-valg-til-fau-2024.pdf"
};

export function dokument(navn) {
  return ressurs(`dokumenter/${dokumenter[navn]}`);
}
