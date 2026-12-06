export const KORT = [
  { tittel: "Vis interesse", tekst: "«Hva er det beste med spillet du spiller nå – kan du vise meg?»" },
  { tittel: "Spilling", tekst: "«Hvem spiller du sammen med, og hvordan er stemningen der?»" },
  { tittel: "Skjermtid", tekst: "«Hva synes du er en rettferdig skjermregel hos oss?»" },
  { tittel: "Sosiale medier", tekst: "«Tror du folk viser livet sitt sånn det egentlig er på nett?»" },
  { tittel: "Inkludering", tekst: "«Er det noen som ofte ikke blir med i gruppene eller spillene – hvordan tror du det kjennes?»" },
  { tittel: "Bildedeling", tekst: "«Hva ville du gjort hvis noen delte et bilde av deg som du ikke likte?»" },
  { tittel: "Kartlegging", tekst: "«Hvilke apper bruker vennene dine mest – og hva bruker dere dem til?»" },
  { tittel: "Nettprat", tekst: "«Hva ville du blitt glad for å få i en kommentar – og hva ville du ikke likt?»" },
  { tittel: "Kveldsro", tekst: "«Når på kvelden tenker du det er greit at skjermen er ferdig?»" },
  { tittel: "Kildekritikk", tekst: "«Vet du hvordan man kan sjekke om noe på nettet er sant?»" },
  { tittel: "Trygghet", tekst: "«Vet du at du alltid kan komme til meg hvis noe rart eller ubehagelig skjer på nett – uansett hva det er?»" },
  { tittel: "Rollemodell", tekst: "Snu den mot deg selv: «Synes du jeg bruker mobilen for mye? Når da?»" },
];

export default {
  slug: "dialog",
  meny: "Dialog",
  title: "Dialog",
  etikett: "Snakk sammen",
  intro_html: `
    <p>Gode samtaler hjemme gjør det lettere å sette grenser – og å få vite når noe er vanskelig.</p>
    <p>Her finner du samtalekort og forslag til hva du kan si.</p>
  `,
  sections: [
    {
      id: "trekk-et-samtalekort",
      heading: "Trekk et samtalekort",
      body_html: `
        <p>Ett kort, ett spørsmål – til middagsbordet eller bilturen.</p>
        {{KORTSTOKK}}
      `
    },
    {
      id: "gode-samtaler-om-skjerm",
      heading: "Gode samtaler om skjerm",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>Spør og lytt</strong><span>Som om skoledagen, uten å vurdere</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-spill"/></svg></span><strong>Vær med</strong><span>Se eller spill sammen innimellom</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-livboye"/></svg></span><strong>Gjør det trygt</strong><span>Aldri straff for å fortelle</span>
          </li>
        </ul>
        <p class="tp-setning">Lag avtalene sammen – og forklar hvorfor.</p>
      `
    },
    {
      id: "samtaleapnere-slik-kan-du-svare-barnet",
      heading: "Samtaleåpnere: slik kan du svare barnet",
      body_html: `
        <p>Trykk på situasjonen som ligner mest på din – du får konkrete grep og en ferdig samtaleåpner.</p>
        <details class="acc">
          <summary>Barnet mitt ønsker seg smarttelefon</summary>
          <div class="acc-body">
            <p>Pust med magen – det haster mindre enn det føles som. Sjekk med de andre foreldrene i klassen hva som faktisk gjelder, og vurder en enklere telefon uten internett.</p>
            <p>Sier dere ja: Lag avtalene før telefonen tas i bruk, start med få apper, og gi mer frihet gradvis.</p>
            <p><strong>Samtaleåpner:</strong> «Hva har du mest lyst til å bruke en telefon til?»</p>
          </div>
        </details>
        <details class="acc">
          <summary>Vi krangler om skjermtid</summary>
          <div class="acc-body">
            <p>Det gjør de fleste familier innimellom – dere har ikke mislyktes. Lag avtalene i en rolig stund, sammen med barnet, i stedet for å forhandle hver kveld.</p>
            <p>Varsle i god tid før skjermen skal av, og la reglene gjelde hele familien.</p>
            <p><strong>Samtaleåpner:</strong> «Hva synes du er en rettferdig skjermregel hos oss?»</p>
          </div>
        </details>
        <details class="acc">
          <summary>Jeg tror barnet mitt blir holdt utenfor</summary>
          <div class="acc-body">
            <p>Ta det på alvor – å bli holdt utenfor i grupper og spill gjør like vondt som å mangle tilgang. Snakk rolig med barnet om hvordan det opplever situasjonen.</p>
            <p>Kontakt kontaktlæreren hvis det henger sammen med klassemiljøet, og snakk med andre foreldre – ofte vet ingen av de voksne hva som foregår i gruppene.</p>
            <p><strong>Samtaleåpner:</strong> «Hvordan er stemningen i gruppene og spillene du er med i?»</p>
          </div>
        </details>
        <details class="acc">
          <summary>Noe ubehagelig har skjedd på nett</summary>
          <div class="acc-body">
            <p>Pust rolig, og takk barnet for at det fortalte – det er det viktigste som skjedde i dag. Ta skjermbilder før noe slettes, og blokker eller rapporter der det skjedde.</p>
            <p>Kontakt skolen hvis det gjelder medelever. Ved trusler, press eller deling av bilder: Se hjelpenumrene under <a href="#/digital-veileder/fa-hjelp-hvis-noe-har-skjedd-pa-nett">Digital hverdag</a>.</p>
            <p><strong>Samtaleåpner:</strong> «Så bra at du sa ifra. Kan du vise meg hva som skjedde, så finner vi ut av det sammen?»</p>
          </div>
        </details>
      `
    }
  ]
};
