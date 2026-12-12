export default t => ({
  slug: "personvern",
  title: t("personvern.side.personvern"),
  etikett: t("personvern.side.trygt-og-ryddig"),
  intro_html: `
    <p>${t("personvern.side.kort-fortalt-denne-siden")}</p>
  `,
  sections: [
    {
      id: "hva-vi-samler-inn",
      ikon: "ik-avtale",
      heading: t("personvern.hva-vi-samler-inn.hva-vi-samler-inn"),
      body_html: `
        <p>${t("personvern.hva-vi-samler-inn.na-r-du-bruker")}</p>
        <p>${t("personvern.hva-vi-samler-inn.henvendelser-i-andre-kanaler")}</p>
        <ul>
          <li><strong>${t("personvern.hva-vi-samler-inn.forma-l")}</strong> ${t("personvern.hva-vi-samler-inn.a-behandle-saken-din")}</li>
          <li><strong>${t("personvern.hva-vi-samler-inn.lagring")}</strong> ${t("personvern.hva-vi-samler-inn.aktive-saker-beholdes-mens")}</li>
          <li><strong>${t("personvern.hva-vi-samler-inn.epostsvar")}</strong> ${t("personvern.hva-vi-samler-inn.svar-pa-epost")}</li>
          <li>${t("personvern.hva-vi-samler-inn.epostvarsler-til-fau")}</li>
          <li><strong>${t("personvern.hva-vi-samler-inn.innlogging-og-botsjekk")}</strong> ${t("personvern.hva-vi-samler-inn.administratorer-logger-inn-med")}</li>
          <li><strong>${t("personvern.hva-vi-samler-inn.dine-rettigheter")}</strong> ${t("personvern.hva-vi-samler-inn.du-kan-kontakte-fau")}</li>
          <li><strong>${t("personvern.hva-vi-samler-inn.behandlingsansvarlig")}</strong> ${t("personvern.hva-vi-samler-inn.fau-ved-hellemyr-skole")}</li>
        </ul>
      `
    },
    {
      id: "det-vi-ikke-gjor",
      ikon: "ik-hake",
      heading: t("personvern.det-vi-ikke-gjor.det-vi-ikke-gjor"),
      body_html: `
        <ul class="sjekk">
          <li><strong>${t("personvern.det-vi-ikke-gjor.ingen-informasjonskapsler-cookies")}</strong> ${t("personvern.det-vi-ikke-gjor.derfor-ser-du-heller")}</li>
          <li><strong>${t("personvern.det-vi-ikke-gjor.ingen-sporing-eller-analyse")}</strong> ${t("personvern.det-vi-ikke-gjor.vi-vet-ikke-hvem")}</li>
          <li><strong>${t("personvern.det-vi-ikke-gjor.ingen-tredjeparter")}</strong> ${t("personvern.det-vi-ikke-gjor.skrifttyper-og-bilder-lastes")}</li>
        </ul>
      `
    },
    {
      id: "dine-rettigheter",
      ikon: "ik-bok",
      heading: t("personvern.dine-rettigheter.dine-rettigheter"),
      body_html: `
        <p>${t("personvern.dine-rettigheter.du-kan-be-om")} <a href="#/kontakt">${t("personvern.dine-rettigheter.kontaktsiden")}</a>.</p>
        <p class="kilde">${t("personvern.dine-rettigheter.les-mer-om-personvern")} <a href="https://www.datatilsynet.no">${t("personvern.dine-rettigheter.datatilsynet")}</a>.</p>
      `
    }
  ]
});
