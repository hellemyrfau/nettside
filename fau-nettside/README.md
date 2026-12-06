# Nettsiden til Hellemyr FAU

Statisk HTML, CSS og JavaScript med hash-navigasjon. `index.html` inneholder
den faste siden med illustrasjonen, menyen og dialogene.
Nettsiden, dokumenter, skrifttyper og admin publiseres samlet på GitHub Pages.
Skjemaet bruker Cloudflare Worker og D1; ingen serverkode kjøres på GitHub Pages.

Kjør bygg og lokal visning fra repoets rotmappe som beskrevet i
[README](../README.md). Offentlige rotfiler listes eksplisitt i
`scripts/build.mjs`. Bare offentlige filer skal legges i dokument- og fontmappene.

## Endre nettsiden

- Tekst, lenker, quizspørsmål og samtalekort ligger i `assets/nettside/innhold/`,
  med én fil per side. Behold seksjonens `id` når du endrer en overskrift,
  slik at gamle lenker fortsatt virker.
- Stilene til den offentlige nettsiden ligger i `assets/nettside/stil.css`.
- `assets/nettside/index.js` bygger menyen og viser innholdet. Søk, rulling,
  tester, samtalekort og saksdialog har egne moduler i samme mappe.
- Endre møtedatoer og klokkeslett i `assets/nettside/innhold/motedata.js`.
  Nettsiden bruker disse dataene, og bygget genererer `moter.ics`. Oppdater
  `kalenderOppdatert` når du endrer den publiserte møteplanen.

Forhåndsvisninger viser skjemaet, men innsending er deaktivert. Bruk lokal
API-konfigurasjon og oppdiktede saker ved utvikling.
