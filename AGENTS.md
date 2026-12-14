# Arbeid i dette repoet

Følg [CONTRIBUTING.md](CONTRIBUTING.md) for gren, gjennomgang og testing.

## Den offentlige FAU-nettsiden

Disse reglene gjelder `fau-nettside/` og kode som bygger den offentlige siden.
Se [nettsidens vedlikeholdsveiledning](fau-nettside/README.md) for filstruktur
og eksempler.

- Gjør endringer i oppsett, navigasjon og funksjonalitet i de felles malene
  og modulene. Bruk samme kilde for felles data som møtedatoer og lenkemål.
- Når tekst legges til, endres eller fjernes, oppdater samme nøkkel for
  bokmål (`nb`), engelsk (`en`), arabisk (`ar`) og somali (`so`) i samme
  endring. Dette gjelder også skjema, statusmeldinger, søk og tilgjengelige
  navn på knapper og lenker. Behold plassholderne. Sammenlign meningen i alle
  fire tekstene. Bygget kontrollerer nøklene og plassholderne.
- Behold eksisterende side- og seksjons-ID-er. Bruk de felles rutefunksjonene
  slik at språkbytte beholder siden og seksjonen, og søket viser treff på
  valgt språk.
- Merk norske PDF-er med språk på nettsiden. Hold egne dokumentlenker samlet
  slik at de kan vise til oversatte PDF-er per språk når filene er klare.
- Kjør `node --test test/*.test.mjs` ved endringer i nettsidens kode. For
  synlige endringer, sjekk mobil og stor skjerm, inkludert arabisk fra høyre
  mot venstre. Kjør `node scripts/build.mjs` etter testene før du åpner siden
  på `localhost:8000`, siden testene også bygger for `/nettside/` i `dist/`.
- Ved nye språk eller endringer i forsidetekstene skal FAU-etiketten
  tilstrebes vist på én linje og ingressen på to linjer ved 375 px
  skjermbredde og normal tekststørrelse. Prioriter naturlig språk, korrekt
  mening og lesbarhet. Tillat flere linjer ved behov på mindre skjermer
  og ved forstørret tekst.

## Stil og innhold

Bygg videre på illustrasjonene, fargene og strekikonene. Skriv kort og varmt
til foreldre som kan være nye i norsk skole. Forklar hva de kan gjøre og
hvorfor, uten å forutsette at alle familier har samme tid, økonomi eller
erfaring. Gjenbruk enkle løsninger og prøv endringer på mobil først.
