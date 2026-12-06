import { ressurs } from "../ressurser.js";

export default {
  slug: "digital-veileder",
  meny: "Digital hverdag",
  title: "Digital veileder",
  etikett: "Råd og hjelp",
  intro_html: `
    <p>Mobil, sosiale medier, spilling, skjermtid – vanskelig å stå i alene. Den digitale veilederen er ett av FAUs prosjekter: seks råd og konkret hjelp til situasjoner mange kjenner igjen.</p>
  `,
  sections: [
    {
      id: "seks-rad-fra-fau",
      ikon: "ik-avtale",
      heading: "Seks råd fra FAU",
      body_html: `
        <div class="callout"><strong>Hovedbudskapet vårt:</strong> Vent når dere kan. Åpne gradvis. Følg med underveis.</div>
        <p>Dette er FAUs anbefalinger – ikke regler, og endelig ordlyd ferdigstilles i FAU.</p>
        <div class="stabel">
          <div class="stabel-kort"><span class="raad-nr">1</span>
            <h3>Vent gjerne med smarttelefon</h3>
            <p>Barnet mister ingenting på å vente – det får tid til å modnes. En enklere telefon uten internett dekker behovet.</p>
            <p><strong>Sjekk med de andre foreldrene i klassen først.</strong> Jo flere familier som venter, jo mindre press på hvert barn.</p>
            <p class="kilde">Kilde: <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/foresatte">Helsedirektoratet</a> støtter å utsette smarttelefonen. En konkret alder er foreldrenes og FAUs valg – ikke et myndighetsråd vi kan vise til.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">2</span>
            <h3>Forhold dere til aldersgrenser</h3>
            <p>Aldersgrensene bygger på innhold, personvern og modenhet – sjekk grensen før du sier ja. De fleste store sosiale mediene har 13-årsgrense, og spill har egne aldersmerker.</p>
            <p><strong>Følg grensene sammen.</strong> Da blir de lettere å holde for alle.</p>
            <p class="kilde">Kilde: <a href="https://www.medietilsynet.no/digitale-medier/aldersgrenser-sosiale-medier/">Medietilsynet</a>. <a href="https://www.medietilsynet.no/nyheter/aktuelt/foreldre-oppfordres-til-a-overholde-aldersgrensen-pa-sosiale-medier/">Seks statlige etater</a> anbefaler sammen å følge aldersgrensene.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">3</span>
            <h3>Lag felles kjøreregler i klassen</h3>
            <p>Grensesetting er lettest når familiene står sammen. Avtal noen enkle regler på foreldremøtet – for eksempel meldingstider, og at ingen stenges ute av gruppene.</p>
            <p>Ferdige forslag finner du under <a href="#/klassen">Klassen</a>.</p>
            <p class="kilde">Kilde: <a href="https://foreldreutvalgene.no/fug/sporsmal/hva-er-et-foreldrenettverk/">Foreldreutvalget (FUG)</a> anbefaler felles kjøreregler. Effekten er lite forsket på – dette er anbefalt praksis, ikke dokumentert forskning.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">4</span>
            <h3>Ha skjermfrie tider og skjermfri natt</h3>
            <p><strong>Skjermfri natt:</strong> La mobil og nettbrett sove utenfor soverommet, på et fast ladested. Søvn er noe av det viktigste vi kan beskytte.</p>
            <p><strong>Skjermfrie måltider</strong> gir rom for samtalene – og følg reglene selv.</p>
            <p class="kilde">Kilde: <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/barn-og-unge">Helsedirektoratet</a> og <a href="https://www.helsenorge.no/psykisk-helse/skjermrad/">Helsenorge</a>. Rådet med sterkest faglig forankring – det gjelder alle aldre.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">5</span>
            <h3>Vis interesse for barnets digitale liv</h3>
            <p>Spør om det digitale livet slik du spør om skoledagen – hva barnet spiller, ser på og ler av. Sett deg ned og se eller spill sammen innimellom.</p>
            <p>Da kommer barnet lettere til deg når noe skjer.</p>
            <p class="kilde">Kilde: <a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte/foresatte">Helsedirektoratet</a> og <a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/barn-og-skjermbruk-712-ar/">Medietilsynet</a>.</p>
          </div>
          <div class="stabel-kort"><span class="raad-nr">6</span>
            <h3>Gjør det trygt å fortelle når noe går galt</h3>
            <p>Før eller siden opplever de fleste barn noe ubehagelig på nett. Målet er at barnet kommer til deg: Møt det rolig, og takk for tilliten først.</p>
            <p><strong>Aldri straff for å ha fortalt.</strong> Ryker telefonen, forteller barnet mindre neste gang.</p>
            <p class="kilde">Kilde: <a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/si-ifra/">Medietilsynet</a> og <a href="https://www.bufdir.no/foreldrehverdag/ungdom/digital-hverdag/skadelig-innhold/">Bufdir</a>.</p>
          </div>
        </div>
        <p>Lest et råd? Da er du klar for testen.</p><a class="knapp" href="#/tester">Ta aldersgrense-testen</a>
      `
    },
    {
      id: "hva-gjelder-pa-skolen",
      ikon: "ik-bok",
      heading: "Hva gjelder på skolen?",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-mobil"/></svg></span><strong>Mobilfri skole</strong><span>Også smartklokker, hele skoletiden</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-bok"/></svg></span><strong>Kommunens regler</strong><span><a href="https://lovdata.no/dokument/LF/forskrift/2024-05-29-1902">§ 8 i skolereglene</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-hjerte"/></svg></span><strong>Fritiden er vår</strong><span>Der setter foreldre rammene sammen</span>
          </li>
        </ul>
        <p class="tp-setning">Skolen informerer om rutiner og unntak – se <a href="https://www.minskole.no/hellemyr/Underside/21375">skolereglene</a>.</p>
      `
    },
    {
      id: "du-er-i-godt-selskap",
      ikon: "ik-folk",
      heading: "Du er i godt selskap",
      body_html: `
        <div class="statrekke">
          <div class="stat"><strong>87&nbsp;%</strong><span>av 9–10-åringer har egen mobil – ned fra 93&nbsp;% i 2024</span>
          </div>
          <div class="stat"><strong>800+</strong><span>skoler i nettverket Smarttelefonfri barndom</span>
          </div>
        </div>
        <p>På Sjøstrand skole vedtok foreldrene å vente sammen.</p>
        <p class="kilde">Kilde: <a href="https://www.nrk.no/sorlandet/tiltakene-hjelper_-_-faerre-smarttelefoner-blant-elevene-1.18011646">NRK Sørlandet</a> (08.09.2026, med tall fra Medietilsynet, «Barn og medier 2026»).</p>
      `
    },
    {
      id: "fa-hjelp-hvis-noe-har-skjedd-pa-nett",
      ikon: "ik-livboye",
      heading: "Få hjelp hvis noe har skjedd på nett",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-livboye"/></svg></span><strong>116 111</strong><span>Alarmtelefonen, døgnåpen – <a href="https://www.116111.no">chat</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-boble"/></svg></span><strong>800 33 321</strong><span>Kors på halsen, anonymt – <a href="https://www.korspahalsen.no">chat</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-avtale"/></svg></span><strong>02800</strong><span>Politiet. Akutt: ring 112</span>
          </li>
        </ul>
        <p class="tp-setning">Bilder delt uten samtykke? Få hjelp på <a href="https://slettmeg.no">slettmeg.no</a>.</p>
      `
    },
    {
      id: "vi-er-ikke-alene",
      ikon: "ik-folk",
      heading: "Vi er ikke alene",
      body_html: `
        <ul>
          <li><strong>Sjøstrand skole i Kristiansand gikk foran.</strong> FAU og samarbeidsutvalget der vedtok en egen digital veileder våren 2024, og rektor melder om merkbart færre smarttelefoner.</li>
          <li><strong>Over 800 skoler er med.</strong> Nettverket Smarttelefonfri barndom samler rundt 250 000 elever (september 2026).</li>
          <li><strong>Forskningen peker samme vei.</strong> En NHH-studie fant at mobilforbud i ungdomsskolen ga bedre karakterer og mindre mobbing.</li>
        </ul>
        <p class="kilde">Kilder: <a href="https://www.minskole.no/DynamicContent/Documents/866-Sjostrand-Digital-veileder-for-Sj%C3%B8strand-skole---s-03b89df1-5836.pdf">Sjøstrand skoles digitale veileder</a> (2024), <a href="https://www.nrk.no/sorlandet/tiltakene-hjelper_-_-faerre-smarttelefoner-blant-elevene-1.18011646">NRK Sørlandet</a> (08.09.2026, med tall fra Medietilsynet) og <a href="https://www.nhh.no/nhh-bulletin/artikkelarkiv/2024/februar/mobilen-skal-ut-av-klasserommene/">NHH Bulletin</a> (2024).</p>
        <p>Dette er andre skolers vedtak – Hellemyr har ikke vedtatt noe ennå.</p>
      `
    },
    {
      id: "dokumenter-om-smarttelefon",
      ikon: "ik-bok",
      heading: "Dokumenter om smarttelefon",
      body_html: `
        <p>Skriv du kan laste ned, skrive ut eller dele i klassens Spond-gruppe.</p>
        <ul class="dokliste">
          <li><a href="${ressurs("dokumenter/smarttelefon-i-barneskolen.pdf")}"><strong>Smarttelefon i barneskolen</strong><span>Brev fra rektor og FAU til alle foresatte, oktober 2026 · PDF, 61 kB</span></a>
          </li>
          <li><a href="${ressurs("dokumenter/info-og-valg-om-smarttelefonfri-klasse.pdf")}"><strong>Info og valg om smarttelefonfri klasse</strong><span>Informasjon og avstemmingsskjema for klassen · PDF, 143 kB</span></a>
          </li>
        </ul>
      `
    },
    {
      id: "kilder",
      ikon: "ik-bok",
      heading: "Kilder",
      body_html: `
        <p class="kilde">Faktaene på denne siden er kontrollert mot kildene under 9. september 2026. Aldersgrenser, vilkår og regelverk endrer seg – FAU går gjennom siden ved hver skolestart.</p>
        <ul class="kilde">
          <li><a href="https://www.medietilsynet.no/fakta/rapporter/barn-og-medier/2026/barn-og-medier-26/">Medietilsynet: Barn og medier 2026</a>
          </li>
          <li><a href="https://www.medietilsynet.no/digitale-medier/barn-og-medier/sosiale-medier/">Medietilsynet: foreldretips om sosiale medier</a>
          </li>
          <li><a href="https://pegi.info">PEGI: aldersmerking av spill</a>
          </li>
          <li><a href="https://www.helsedirektoratet.no/faglige-rad/skjermbruk-blant-barn-unge-og-foresatte">Helsedirektoratet: råd om skjermbruk</a>
          </li>
          <li><a href="https://www.udir.no/regelverk-og-tilsyn/skole-og-opplaring/anbefalinger-for-mobilbruk-og-smartklokker-i-skolen/anbefalinger/">Udir: anbefaling om mobilbruk i skolen</a>
          </li>
          <li><a href="https://lovdata.no/dokument/LF/forskrift/2024-05-29-1902">Forskrift om skoleregler, Kristiansand kommune</a>
          </li>
        </ul>
        <p>FAUs veileder «Sammen om en trygg digital hverdag» er fortsatt under arbeid. Innholdet legges ut her på siden, del for del, etter hvert som det blir klart.</p>
        <p>Til nedlasting nå: <a href="${ressurs("dokumenter/smarttelefon-i-barneskolen.pdf")}">Smarttelefon i barneskolen</a> (PDF, 61 kB) og <a href="${ressurs("dokumenter/info-og-valg-om-smarttelefonfri-klasse.pdf")}">Info og valg om smarttelefonfri klasse</a> (PDF, 143 kB).</p>
      `
    }
  ]
};
