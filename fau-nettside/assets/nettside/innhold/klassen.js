import { ressurs } from "../ressurser.js";

export default {
  slug: "klassen",
  meny: "Klassen",
  title: "Tips til klassen",
  etikett: "Praktiske tips",
  intro_html: `
    <p>Bursdager, vennegrupper, turmål og felles kjøreregler – her er tipsene som gjør klassen til et sted der alle er med.</p>
    <p>Velg ett tips, og ta det med til neste foreldremøte.</p>
  `,
  sections: [
    {
      id: "bursdager",
      ikon: "ik-gave",
      heading: "Bursdager",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-gave"/></svg></span><strong>Inviter alle</strong><span>Hele klassen, jentene eller guttene</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-kalender"/></svg></span><strong>Avtal i klassen</strong><span>Ta det opp på foreldremøtet</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>Spør klassekontakten</strong><span>Hør hva din klasse har avtalt</span>
          </li>
        </ul>
        <p class="tp-setning">Bursdager er høydepunkter – og stedet der utenforskap gjør mest vondt.</p>
      `
    },
    {
      id: "vennegrupper",
      ikon: "ik-hjerte",
      heading: "Vennegrupper",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>1. og 2. trinn</strong><span>Her anbefaler FAU vennegrupper</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-kalender"/></svg></span><strong>5–6 treff i året</strong><span>Korte treff, enkel mat</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span><strong>Hjemme eller ute</strong><span>Med eller uten foreldre</span>
          </li>
        </ul>
        <p class="tp-setning">Spør klassekontakten hvordan din klasse gjør det.</p>
      `
    },
    {
      id: "klassearet-i-fire-arstider",
      ikon: "ik-kalender",
      heading: "Klasseåret i fire årstider",
      body_html: `
        <p>FAU anbefaler fire små foreldregrupper per klasse, med 2–3 foreldre i hver. Hver gruppe tar én enkel aktivitet – så står ikke klassekontakten alene.</p>
        <div class="stabel">
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span>
            <h3>Høst: Halloween</h3>
            <p>Mange barn blir ufrivillig alene på Halloween. En felles plan i klassen hjelper.</p>
          </div>
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-gave"/></svg></span>
            <h3>Jul</h3>
            <p>En liten avslutning. Avtal gjerne med kontaktlæreren om barna kan øve inn en sang.</p>
          </div>
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-telt"/></svg></span>
            <h3>Vinter</h3>
            <p>En enkel aktivitet, ute eller inne. Målet er at alle er med.</p>
          </div>
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-flagg"/></svg></span>
            <h3>Vår og sommer</h3>
            <p>Avrunding før sommerferien – gjerne med noe barna har øvd inn.</p>
          </div>
        </div>
      `
    },
    {
      id: "faus-arshjul-for-klassen",
      ikon: "ik-kalender",
      heading: "FAUs årshjul for klassen",
      body_html: `
        <p>Hva skjer når i løpet av skoleåret? Her er året fra september til juni, slik FAU anbefaler det.</p>
        <ol class="aarshjul">
          <li><span class="aar-tid">September</span><strong>FAU-møte med alle klassekontakter</strong><span class="aar-txt">FAU forteller om arbeidet sitt og går gjennom skrivet for klassekontakter.</span>
          </li>
          <li><span class="aar-tid">September</span><strong>Første foreldremøte</strong><span class="aar-txt">Velg klassekontakt og FAU-representant. Avtal datoer for vennegrupper og foreldretreff, bli enige om bursdager, og fordel foreldrene i fire årstidsgrupper.</span>
          </li>
          <li><span class="aar-tid">Oktober</span><strong>Høst: Halloween</strong><span class="aar-txt">Høstgruppa lager en liten aktivitet. Mange barn blir alene på Halloween – samarbeid så alle får være med.</span>
          </li>
          <li><span class="aar-tid">Desember</span><strong>Jul</strong><span class="aar-txt">Julegruppa avslutter før jul. Avtal gjerne med kontaktlæreren om barna kan øve inn en sang.</span>
          </li>
          <li><span class="aar-tid">Januar–mars</span><strong>Vinter</strong><span class="aar-txt">Vintergruppa finner på noe enkelt ute, for eksempel aking.</span>
          </li>
          <li><span class="aar-tid">Vinter</span><strong>7. trinn går natteravn</strong><span class="aar-txt">Foreldrene på 7. trinn går natteravn en eller to kvelder i løpet av året. Klassekontakten setter opp vaktlista.</span>
          </li>
          <li><span class="aar-tid">16. mai</span><strong>5. trinn pynter skolegården</strong><span class="aar-txt">Klar til 17. mai.</span>
          </li>
          <li><span class="aar-tid">17. mai</span><strong>6. trinn arrangerer 17. mai</strong><span class="aar-txt">Med vakthold natt til 17. mai. Pengene går til 7. trinns avslutningstur.</span>
          </li>
          <li><span class="aar-tid">Mai–juni</span><strong>Andre foreldremøte</strong><span class="aar-txt">Velg klassekontakt for neste år. På 2., 4. og 6. trinn velges også nye FAU-representanter.</span>
          </li>
          <li><span class="aar-tid">Juni</span><strong>Sommeravslutning og 7.-tur</strong><span class="aar-txt">Sommergruppa runder av skoleåret. 7. trinn drar på avslutningstur – helst uten egenandel.</span>
          </li>
        </ol>
        <p class="kilde">Kilde: <a href="${ressurs("dokumenter/klassekontakt-foreldrenettverk-og-valg-til-fau-2024.pdf")}">Klassekontakt, foreldrenettverk og valg til FAU (2024)</a>. Sist oppdatert 20. oktober 2026.</p>
      `
    },
    {
      id: "turer-i-naermiljoet",
      ikon: "ik-sol",
      heading: "Turer i nærmiljøet",
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-telt"/></svg></span><strong>Flatfjellet</strong><span><a href="https://hellemyrvel.no/hvaskjer/aktuelt/ny-balplass-pa-flatfjellet">Bålplass med benker</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span><strong>Eigevannet</strong><span><a href="https://hellemyrvel.no/turer/badeplasser-pa-hellemyr">Familievennlig badeplass</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-telt"/></svg></span><strong>Donevann</strong><span><a href="https://www.midt-agderfriluft.no/naturskole/leirsteder/donevann-naturskole">Overnatting for opptil 30</a></span>
          </li>
        </ul>
        <p class="tp-setning">Flere turmål i velforeningens <a href="https://hellemyrvel.no/turer/last-ned-hellemyrheftet">Hellemyrheftet</a>.</p>
      `
    },
    {
      id: "felles-kjoreregler-og-foreldremotet",
      ikon: "ik-kalender",
      heading: "Felles kjøreregler og foreldremøtet",
      body_html: `
        <p class="tp-intro"><strong>Smarttelefonfri klasse:</strong> FAU oppfordrer alle 1. klasser til et felles, frivillig valg. <a href="${ressurs("dokumenter/info-og-valg-om-smarttelefonfri-klasse.pdf")}">Last ned skjemaet (PDF)</a>.</p>
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-mobil"/></svg></span><strong>Vent sammen</strong><span>Snakk om når barna kan få smarttelefon</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-avtale"/></svg></span><strong>Følg aldersgrensene</strong><span>På apper og spill</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>Alle skal med</strong><span>Ingen utenfor klasse- og spillgrupper</span>
          </li>
        </ul>
        <p class="tp-setning">Velg 2–3 punkter de fleste kan stå bak. Mobilfrie bursdager og digital ro om kvelden er også gode forslag.</p>
        <h3 class="tp-under">Slik tar du det opp på foreldremøtet</h3>
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-lyspaere"/></svg></span><strong>Intro, 3 min</strong><span>Felles regler letter presset på alle</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-spm"/></svg></span><strong>Quiz, 5 min</strong><span><a href="#/tester">Aldersgrense-quizen</a> på storskjerm</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-hake"/></svg></span><strong>Land 2–3 punkter</strong><span>Og del dem i Spond etterpå</span>
          </li>
        </ul>
        <p class="tp-setning">Be om 15–30 minutter – du trenger ikke være ekspert. <a href="https://www.medietilsynet.no/digitale-medier/skole/">Medietilsynet</a> har ferdig samtaleverktøy.</p>
      `
    },
    {
      id: "for-klassekontakter",
      ikon: "ik-folk",
      heading: "For klassekontakter",
      body_html: `
        <p>Klassekontakt er den viktigste lille jobben i klassen. FUG har gjort mye av tankearbeidet for deg:</p>
        <ul>
          <li><strong><a href="https://foreldreutvalgene.no/fug/klassekontakt/">Klassekontakt-siden</a>.</strong> Rollen og oppgavene, kort forklart.</li>
          <li><strong><a href="https://foreldreutvalgene.no/fug/slik-jobber-du-for-et-godt-klassemiljo/">Slik jobber du for et godt klassemiljø</a>.</strong> Møteplasser, sosiale foreldremøter og lav terskel for kontakt.</li>
          <li><strong><a href="https://foreldreutvalgene.no/fug/materiell/kjaere-foreldre/">Plakaten «Kjære foreldre»</a>.</strong> Ti råd for samarbeid og inkludering. Gratis PDF på bokmål, nynorsk og engelsk.</li>
        </ul>
        <div class="callout"><strong>Husk taushetsplikten.</strong> Sensitive opplysninger om barn og familier deler du ikke videre.</div>
        <p><a class="knapp" href="#/kontakt">Ta kontakt med FAU</a>
        </p>
      `
    },
    {
      id: "dokument-om-foreldrenettverk",
      ikon: "ik-bok",
      heading: "Dokument om foreldrenettverk",
      body_html: `
        <p>Veilederen for klassekontakter og FAU-representanter, med årshjul, vennegrupper og valg til FAU.</p>
        <ul class="dokliste">
          <li><a href="${ressurs("dokumenter/klassekontakt-foreldrenettverk-og-valg-til-fau-2024.pdf")}"><strong>Klassekontakt, foreldrenettverk og valg til FAU (2024)</strong><span>Veileder for klassekontakter og FAU-representanter · PDF, 152 kB</span></a>
          </li>
        </ul>
      `
    }
  ]
};
