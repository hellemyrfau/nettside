const nettstedsrot = new URL("../../", import.meta.url);

export function ressurs(sti) {
  return new URL(sti, nettstedsrot).pathname;
}

const dokumenter = {
  smarttelefon: { nb: "smarttelefon-i-barneskolen.pdf" },
  klassevalg: { nb: "info-og-valg-om-smarttelefonfri-klasse.pdf" },
  klassekontakt: { nb: "klassekontakt-foreldrenettverk-og-valg-til-fau-2024.pdf" },
  sjostrand: { nb: "https://www.minskole.no/DynamicContent/Documents/866-Sjostrand-Digital-veileder-for-Sj%C3%B8strand-skole---s-03b89df1-5836.pdf" }
};

export function pdfListe(t, sprak, kort) {
  const spraknavn = { nb: t("felles.dokumentsprak-nb") };
  const lenker = kort.map(([navn, tittel]) => {
    const filer = dokumenter[navn];
    const dokumentsprak = Object.hasOwn(filer, sprak) ? sprak : "nb";
    const fil = filer[dokumentsprak];
    const href = fil.startsWith("https://") ? fil : ressurs(`dokumenter/${fil}`);

    return `<li><a href="${href}" hreflang="${dokumentsprak}">
      <span class="doktype"><bdi dir="ltr">PDF</bdi></span>
      <strong>${tittel}</strong>
      <span class="doksprak">${spraknavn[dokumentsprak]}</span>
    </a></li>`;
  });
  return `<ul class="dokliste">${lenker.join("")}</ul>`;
}
