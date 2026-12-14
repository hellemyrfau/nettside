# Nettsiden til Hellemyr FAU

Statisk HTML, CSS og JavaScript med hash-navigasjon. Alle språk deler
sidemaler, meny, søk, skjema og funksjoner. Nettstedet, dokumenter, skrifttyper
og admin publiseres på GitHub Pages. Skjemaet bruker Cloudflare Worker og D1.

Kjør bygg og lokal visning fra repoets rotmappe som beskrevet i
[README](../README.md). Offentlige rotfiler listes i `scripts/build.mjs`.

## Endre innhold eller funksjonalitet

- Endre en sidemal i `assets/nettside/innhold/` eller en funksjon i
  `assets/nettside/`. Endringen gjelder alle språk. Behold side- og
  seksjons-ID-er, slik at delte lenker fungerer videre.
- I `assets/nettside/sprakvalg.js` finner du språkkodene, språknavnene og
  leseretningen. Tekstene ligger i `assets/nettside/tekster/` med alle
  oversettelser samlet per nøkkel. Når bursdagsrådet endres, oppdaterer du
  for eksempel alle språk under samme nøkkel i `tekster/klassen.js`.
  Bruk direkte kall som `t("klassen.bursdager.inviter-bredt")`
  i JavaScript og `data-tekst` i HTML. Bruk `{1}`, `{2}` for verdier som
  settes inn ved visning. Bygget sjekker nøkler, tomme oversettelser og
  plassholdere. Sammenlign meningen på tvers av språk når du endrer ordlyden.
- Endre møtedatoer og klokkeslett i `assets/nettside/innhold/motedata.js`.
  Oppdater `kalenderOppdatert` når møteplanen endres. Nettsiden og de
  nedlastbare kalenderfilene bruker de samme dataene.
- Dokumentkort og lenkemål for PDF-er administreres i `assets/nettside/ressurser.js`.
  Angi språket for hver PDF og lenk til oversettelsen der den finnes.
  Legg bare offentlige filer i dokumentmappen.

## Språkvalg og delte lenker

Besøk uten rute bruker bokmål eller språket leseren har valgt i fanen.
Manuelle valg lagres i `sessionStorage`. En delt lenke åpner språket i
adressen uten å endre det lagrede valget. Søk følger språket på siden.
`#/klassen/bursdager` åpner bokmål og `#/ar/klassen/bursdager` åpner samme
seksjon på arabisk.

Forhåndsvisning uten API viser skjemaet med innsending deaktivert. Bruk lokal
API-konfigurasjon og oppdiktede saker ved testing.

## Sjekkliste for nye språk og endringer i oversettelser

Kontroller at møtedatoer og kalenderfiler følger skolens kalender.
Hvis nettleseren mangler datonavn for et språk, bruk
`assets/nettside/tekster/datonavn.js` og `assets/nettside/dato.js`.
Sjekk også språkstøtten i botsjekken i `shared/turnstile.js`.
Kontroller at skrifttypene dekker alle tegn, også i språkskyene.
Skriftene ligger i `fonts/` og lastes fra nettstedet.

Sjekk forsiden på alle språk ved 375 × 667 og 393 × 852 med normal
tekststørrelse. Vent til skrifttypene er lastet før du teller linjene.

- [ ] Språknavnet får plass i skyen.
- [ ] FAU-etiketten får helst plass på én linje.
- [ ] Velkomstoverskriften vises på to linjer.
- [ ] Ingressen har to korte setninger, helst én per linje.
- [ ] Møtedatoen får plass på én linje når det er mulig.
- [ ] Hele skolemotivet med barna og rullestolen er synlig ved ankomst.
- [ ] Oversettelsene formidler samme mening og varme tone.

Prøv også 320 × 568 og forstørret tekst. Tillat flere linjer ved behov.
Unngå avkorting, kunstig små skrifttyper og unaturlige formuleringer for å
oppnå ønsket linjetall.

## Før deling med foreldre

Del gjerne én lenke per språk i ukeplanen. Åpne hver lenke på telefonen og
sjekk språk, leseretning og neste møtedato før utsending.

[Norsk](https://hellemyrfau.no/#/) · [English](https://hellemyrfau.no/#/en) ·
[العربية](https://hellemyrfau.no/#/ar) · [Soomaali](https://hellemyrfau.no/#/so) ·
[ትግርኛ](https://hellemyrfau.no/#/ti) · [پښتو](https://hellemyrfau.no/#/ps) ·
[Українська](https://hellemyrfau.no/#/uk)

Prøv å finne bursdagsrådet, trekke et samtalekort, fullføre begge testene
og åpne kontaktskjemaet med tastatur. Bytt språk fra en delt seksjonslenke.
Kontroller at hele skjemaet er tilgjengelig med stor tekst og at ingen
knapper ligger bak menyen. Bruk bare testdata lokalt. Sjekk PDF-er,
møtekalender og eksterne kilder før lansering.
