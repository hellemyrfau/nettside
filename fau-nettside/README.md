# Nettsiden til Hellemyr FAU

Statisk HTML, CSS og JavaScript med hash-navigasjon. De fire språkene deler
sidemaler, meny, søk, skjema og funksjoner. Nettstedet, dokumenter, skrifttyper
og admin publiseres på GitHub Pages. Skjemaet bruker Cloudflare Worker og D1.

Kjør bygg og lokal visning fra repoets rotmappe som beskrevet i
[README](../README.md). Offentlige rotfiler listes i `scripts/build.mjs`.

## Endre innhold eller funksjonalitet

- Endre en sidemal i `assets/nettside/innhold/` eller en funksjon i
  `assets/nettside/`. Endringen gjelder alle språk. Behold side- og
  seksjons-ID-er, slik at delte lenker fungerer videre.
- I `assets/nettside/tekster/` ligger bokmål (`nb`), engelsk (`en`),
  arabisk (`ar`) og somali (`so`) samlet per tekstnøkkel. Når for eksempel
  bursdagsrådet endres, oppdater de fire verdiene på samme nøkkel i
  `tekster/klassen.js`. Bruk direkte kall som `t("klassen.bursdager.inviter-alle")`
  i JavaScript og `data-tekst` i HTML. Bruk `{1}`, `{2}` for verdier som
  settes inn ved visning. Bygget sjekker nøkler, tomme oversettelser og
  plassholdere. Sammenlign meningen i alle fire tekstene når du endrer ordlyden.
- Endre møtedatoer og klokkeslett i `assets/nettside/innhold/motedata.js`.
  Oppdater `kalenderOppdatert` når møteplanen endres. Nettsiden og de
  nedlastbare kalenderfilene bruker de samme dataene.
- Dokumentkort og lenkemål for PDF-er administreres i `assets/nettside/ressurser.js`.
  Egne filer er foreløpig på bokmål. Legg til fil og språkmerke der når
  en oversatt PDF er klar. Legg bare offentlige filer i dokumentmappen.

Søk bruker innholdet på språket i adressen. `#/klassen/bursdager` åpner
bokmål og `#/ar/klassen/bursdager` åpner samme seksjon på arabisk.
Forhåndsvisning uten API viser skjemaet med innsending deaktivert. Bruk lokal
API-konfigurasjon og oppdiktede saker ved testing.

## Sjekkliste for nye språk og endringer i oversettelser

Bruk sjekklisten for alle språk, også når tigrinja, pashto og ukrainsk legges
til. Sjekk forsiden i nettleseren ved 375 × 667 og 393 × 852 med normal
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
[العربية](https://hellemyrfau.no/#/ar) · [Soomaali](https://hellemyrfau.no/#/so)

Prøv å finne bursdagsrådet, trekke et samtalekort, fullføre begge testene
og åpne kontaktskjemaet med tastatur. Bytt språk fra en delt seksjonslenke.
Kontroller at hele skjemaet er tilgjengelig med stor tekst og at ingen
knapper ligger bak menyen. Bruk bare testdata lokalt. Sjekk PDF-er,
møtekalender og eksterne kilder før lansering.
