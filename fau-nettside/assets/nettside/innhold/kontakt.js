export default {
  slug: "kontakt",
  meny: "Kontakt",
  title: "Ta kontakt",
  etikett: "Kontakt",
  intro_html: `
    <p>Velg det som passer: en sak til FAU, eller noe som gjelder skolen.</p>
  `,
  sections: [
    {
      id: "hva-gjelder-det",
      heading: "Hva gjelder det?",
      body_html: `
        <div class="valgkort"><button type="button" class="valg" data-sak><span class="valg-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>Meld inn en sak til FAU</strong><span>Idéer, bekymringer og innspill om skolemiljø, skjerm, skolegården og arrangementer. Tre korte steg – anonymt hvis du vil.</span><em>Trykk her for å melde inn en sak →</em></button><a class="valg" href="https://www.minskole.no/hellemyr/Underside/18583"><span class="valg-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-konvolutt"/></svg></span><strong>Kontakt skolen</strong><span>Fravær, permisjon, enkeltelever og formelle klager går til skolen ved rektor. Telefon 38&nbsp;01&nbsp;98&nbsp;00 · post.hellemyr.skole@kristiansand.kommune.no</span><em>Se hvem du kontakter på skolen →</em></a>
        </div>
      `
    },
    {
      id: "slik-gar-saken-din-videre",
      ikon: "ik-kompass",
      heading: "Slik går saken din videre",
      body_html: `
        <div class="stabel">
          <div class="stabel-kort"><span class="raad-nr">1</span>
            <h3>Du sender</h3>
            <p>Tre korte steg. Navn og e-post er valgfritt.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">2</span>
            <h3>FAU leser saken</h3>
            <p>FAU-representantene leser alle saker som kommer inn.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">3</span>
            <h3>Saken tas opp</h3>
            <p>På neste FAU-møte – eller videre til rektor eller <a href="https://www.minskole.no/hellemyr/Underside/20327">samarbeidsutvalget</a> hvis det trengs.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">4</span>
            <h3>Ved behov tar vi kontakt</h3>
            <p>Har du lagt igjen e-post, kan FAU ta kontakt med deg om saken.</p>
          </div>
        </div>
      `
    },
    {
      id: "andre-mater-a-na-fau-pa",
      heading: "Andre måter å nå FAU på",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>Klassekontakten</strong><span>Saken går videre til FAU</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>Spond</strong><span>Klassens egen foreldregruppe</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-kalender"/></svg></span><strong>FAU-møtene</strong><span><a href="#/hjem/fau-moter-2026-2027">Se møteplanen</a></span>
          </li>
        </ul>
        <p class="tp-setning">Skolens egen kanal til hjemmene er Flyt Foresatt-appen.</p>
      `
    }
  ]
};
