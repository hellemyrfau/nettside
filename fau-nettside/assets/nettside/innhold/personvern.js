export default {
  slug: "personvern",
  title: "Personvern",
  etikett: "Trygt og ryddig",
  intro_html: `
    <p>Kort fortalt: Denne siden sporer deg ikke, og vi samler bare inn det du selv velger å sende oss.</p>
  `,
  sections: [
    {
      id: "hva-vi-samler-inn",
      heading: "Hva vi samler inn",
      body_html: `
        <p>Når du bruker «Send inn en sak»-skjemaet, lagres meldingen og eventuelt navn, e-post og trinn i Cloudflare D1 i EU. Bare godkjente FAU-administratorer og tekniske driftsansvarlige har tilgang. Nettsiden leveres av GitHub Pages. Et utkast med melding og tema lagres på din enhet til du sender eller tømmer skjemaet. Når du prøver å sende, beholdes også hele sendeforsøket, inkludert eventuelt navn, e-post og trinn, i den åpne fanens økt slik at du kan prøve igjen etter omlasting. Denne kopien slettes når sendingen er bekreftet, skjemaet nullstilles eller faneøkten avsluttes.</p>
        <ul>
          <li><strong>Formål:</strong> å behandle saken din og svare deg hvis du har oppgitt e-post.</li>
          <li><strong>Lagring:</strong> Aktive saker beholdes mens de behandles. Arkiverte saker, svar og interne notater slettes automatisk etter 12 måneder. Gjenåpnes en sak, starter fristen på nytt ved neste arkivering. Private sikkerhetskopier oppbevares i inntil 30 dager. Unngå sensitive opplysninger om barn eller andre personer i skjemaet.</li>
          <li><strong>Innlogging og botsjekk:</strong> Administratorer logger inn med Google. Cloudflare Turnstile beskytter skjemaet mot roboter, og IP-adresse brukes kortvarig til å begrense gjentatte innsendinger. Disse tjenestene og serverfunksjonen kan behandle tekniske opplysninger utenfor EU, selv om meldingsdatabasen ligger i EU.</li>
          <li><strong>Dine rettigheter:</strong> Du kan kontakte FAU om innsyn, retting eller sletting. Ved helt anonym innsending kan vi trenge opplysninger fra deg for å finne saken.</li>
          <li><strong>Behandlingsansvarlig:</strong> FAU ved Hellemyr skole. Har du spørsmål om personvern, bruk «Meld inn sak» eller si fra til klassekontakten.</li>
        </ul>
      `
    },
    {
      id: "det-vi-ikke-gjor",
      ikon: "ik-hake",
      heading: "Det vi ikke gjør",
      body_html: `
        <ul class="sjekk">
          <li><strong>Ingen informasjonskapsler (cookies).</strong> Derfor ser du heller ikke noe samtykkebanner.</li>
          <li><strong>Ingen sporing eller analyse.</strong> Vi vet ikke hvem du er når du leser siden.</li>
          <li><strong>Ingen tredjeparter.</strong> Skrifttyper og bilder lastes fra vår egen side.</li>
        </ul>
        <p class="kilde">Avkryssingen i «3 ting du kan gjøre denne uka» lagres bare i din egen nettleser og sendes aldri til oss.</p>
      `
    },
    {
      id: "dine-rettigheter",
      ikon: "ik-bok",
      heading: "Dine rettigheter",
      body_html: `
        <p>Du kan be om innsyn i eller sletting av det du har sendt inn – kontakt FAU via <a href="#/kontakt">kontaktsiden</a>.</p>
        <p class="kilde">Les mer om personvern hos <a href="https://www.datatilsynet.no">Datatilsynet</a>.</p>
      `
    }
  ]
};
