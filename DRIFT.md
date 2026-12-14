# Oppsett og drift

## Førstegangsoppsett

Bruk Node.js 24 og `npm ci`. Kontooppsettet gjøres av FAU; ingen passord eller
hemmelige nøkler skal sendes i chat eller legges i GitHub.

1. Opprett en Cloudflare-konto for Hellemyr FAU. Inviter minst to driftsansvarlige
   med egne innlogginger og tofaktor. Avtal hvem som følger opp feil og sikkerhetskopi.
   Bruk Workers Free og ikke aktiver betalte tjenester.
2. Kjør `npx wrangler login`. Kontroller at riktig FAU-konto er valgt, særlig hvis
   du har flere kontoer. `account_id` i `wrangler.jsonc` peker eksplisitt til
   Hellemyr FAU. Ikke overstyr den med `CLOUDFLARE_ACCOUNT_ID` for en annen konto.
3. Databasen skal ha **EU-jurisdiksjon**, ikke bare et plasseringstips.
   Ved eventuell nyoppretting brukes:

   ```sh
   npx wrangler d1 create hellemyrfau-saker --jurisdiction=eu
   ```

   Produksjonsdatabasen er allerede opprettet og koblet til `DB` i
   `wrangler.jsonc`; ikke opprett en ny ved vanlig oppsett. Kommandoen over er
   referanse for eventuell nyoppretting. Konto- og database-ID er ikke hemmeligheter.
   Behold lokal database separat.
   Kontroller EU-jurisdiksjon i kontrollpanelet; den kan ikke endres etter opprettelse.
4. Opprett Google OAuth-klient av typen Web application i et Google-prosjekt FAU
   har tilgang til. Gi minst to driftsansvarlige tilgang der også. Tillat JavaScript-
   origin `https://hellemyrfau.no` og `https://www.hellemyrfau.no`. Bruk separat
   klient for lokal utvikling med `http://localhost:8000` og eventuelt 127.0.0.1.
   Konfigurer samtykkeskjerm/publiseringsstatus for administratorene som skal bruke den.
   Sett produksjonsklientens ID i `vars.GOOGLE_CLIENT_ID` i `wrangler.jsonc`.
5. Opprett én Turnstile-widget for hellemyrfau.no og www.hellemyrfau.no. Velg
   Managed. Domenets DNS trenger ikke ligge hos Cloudflare for dette.
   Nettstedsnøkkelen er offentlig; den hemmelige nøkkelen er bare for Worker-en.
6. Legg inn serverhemmeligheter via Wrangler; skriv verdiene i den skjulte prompten:

   ```sh
   npx wrangler secret put TURNSTILE_SECRET_KEY --env ""
   npx wrangler secret put ADMIN_EPOSTER --env ""
   ```

   `ADMIN_EPOSTER` er en kommaseparert liste med eksakte, bekreftede Google-
   e-postadresser i små bokstaver. Ikke bruk Gmail-aliasnormalisering som utvider
   listen. Kontrollpaneltilgang og tilgang til `/admin` er to separate tillatelser.
7. Ved førstegangsoppsett: sett `SUBMISSIONS_OPEN=false` før migrering og
   publisering. Den nåværende konfigurasjonen har mottak åpent etter avtale:

   ```sh
   npx wrangler d1 migrations apply DB --remote --env ""
   npm run check:worker
   npm run deploy:worker
   ```

   Kontroller kontonavn og databasenavn i Wrangler før du bekrefter en ekstern
   migrering. Noter Worker-ens faktiske HTTPS-adresse på `workers.dev`.
8. I GitHub-repoets Settings → Secrets and variables → Actions → Variables, sett:
   - `PUBLIC_API_BASE`: Worker-ens origin, f.eks. `https://hellemyrfau-api.kontonavn.workers.dev`, uten sti.
   - `PUBLIC_TURNSTILE_SITE_KEY`: Turnstile-nettstedsnøkkelen.

   Disse er offentlige variabler, ikke hemmeligheter. Cloudflare-token,
   Turnstile-hemmelighet og administratorliste skal ikke legges i GitHub.
9. Velg GitHub Actions som kilde under Settings → Pages. La Custom domain være
   tom under forhåndsvisningen. Uten `PAGES_PRODUCTION=true` bygges siden for
   `https://hellemyrfau.github.io/nettside/`, med riktige ressursstier, ingen CNAME,
   og innsending og admin deaktivert med mindre `PAGES_PREVIEW_API=true`. Forhåndsvisningen ber søkemotorer om ikke å
   indeksere siden; den er fortsatt offentlig tilgjengelig. Netlify og DNS endres
   ikke av Pages-publisering. Stans Netlifys automatiske publisering, eller suspender
   Netlify-appen i GitHub-organisasjonen, før flere endringer merges.
10. Start workflowen «Build and deploy site» manuelt på main etter oppsettet, eller la
    neste gjennomgåtte endring på main utløse publisering. PR-er kjører kontroller,
    men publiseres ikke. Statisk forhåndsvisning trenger ikke API-nøklene. API-forhåndsvisning og
    produksjonsbygg stopper med feil hvis de offentlige API-variablene mangler.

## GitHub-forhåndsvisning og åpent mottak

Forhåndsvisningen er funksjonstestet: Google-innlogging, innsending, notat,
arkivering/gjenåpning, svar og sletting fungerte, og mobilvisning er kontrollert.
Testsaken er slettet. Eieren har deretter godkjent åpent mottak både på
`https://hellemyrfau.github.io` og de to sluttdomenene `https://hellemyrfau.no`
og `https://www.hellemyrfau.no`. Alle tre finnes i `ALLOWED_ORIGINS` og
`SUBMISSION_ORIGINS`; tilsvarende vertsnavn finnes i `TURNSTILE_HOSTNAMES`.
`SUBMISSIONS_OPEN=true` i repoet trer i kraft ved manuell Worker-publisering
fra gjennomgått kode. Merge alene publiserer ikke Worker-en.

Begge nettsideadressene er offentlige innganger til samme innboks; innsendere
trenger ingen innlogging. Alle innsendelser krever gyldig Turnstile, og
trafikkbegrensning, idempotens og adminverifisering gjelder fortsatt.
CORS/Origin er ikke autentisering av innsendere. Ikke behandle github.io som en
privat testsone. Bruk bare oppdiktede opplysninger ved testing og slett testsaker.

For github.io må følgende være lagret:

1. I Google-prosjektet `hellemyr-fau`, på den eksisterende webklienten:
   `https://hellemyrfau.github.io` under Authorized JavaScript origins, i tillegg
   til begge sluttdomenene. Ingen sti eller redirect URI; innloggingen bruker
   JavaScript-callback. Ingen client secret trengs. Kontroller Audience/Test users
   ved behov mens appen står som External/Testing.
2. I eksisterende Turnstile-widget med site key `0x4AAAAAAGCd9rU6xcCb_d32`:
   `hellemyrfau.github.io` samt begge sluttvertene under Hostname Management.
   Behold Managed og pre-clearance avslått; ikke hent eller roter secret.
3. For github.io-bygget: `PAGES_PREVIEW_API=true`, `PAGES_PRODUCTION` tom/false,
   og de eksisterende offentlige API-variablene i GitHub Actions. Kjør
   «Build and deploy site» på main. Bygget beholder `/nettside/`, noindex og ingen CNAME.

Worker-publisering åpner API-mottaket for alle tre originene. Den flytter ikke
DNS eller Netlify-nettstedet. Når produksjonsbygg og Custom domain senere aktiveres,
brukes rotstier og github.io-adressen videresendes til sluttdomenet.
For å stenge mottaket må av/på-bryteren endres eksplisitt; en vanlig deploy
stenger det **ikke** når repoets konfigurasjon har `SUBMISSIONS_OPEN=true`.
Se avsnittet om feil nedenfor.

### Hvor testmeldinger lagres

Preview bruker **samme** EU D1-database `hellemyrfau-saker`
(`aa3623ae-14fa-476d-b6aa-576b812b3b3f`), ikke en separat testdatabase.
Meldinger lagres i `saker`, svar/notater/historikk i `hendelser`. Begge avtalte
administratorer ser samme innboks. Data lagres ikke i GitHub eller Netlify.
Det finnes ingen automatisk testmerking; slett kjente testsaker i admin før
lansering. Arkivering er ikke umiddelbar sletting: arkiverte saker slettes etter
12 måneder. Vanlige lokale utkast og ubekreftede sendeforsøk følger nettleserlagringen
beskrevet under daglig drift.

Oppsettet over flytter ikke live-nettstedet. Før domeneflytting eller annen endring
som kan påvirke live-nettstedet, varsle eieren og innhent eksplisitt avtale.

Ingen domeneflytting til Cloudflare er nødvendig i denne versjonen. Cloudflare
leverer API-et, og GitHub Pages leverer nettsiden. API-et tillater bare nettleser-
originene i `ALLOWED_ORIGINS`. Direkte kommandolinjekontroller må også oppgi Origin.
CORS er ikke autentisering: alle adminoperasjoner kontrollerer Google-token og
administratorlisten på serveren.

## Forberedelse før DNS-bytte

Dette kan gjøres før den som har DNS-tilgang er tilgjengelig:

1. Gjennomgå og merge konfigurasjonsendringen. Det publiserer ikke Worker-en
   eller endrer mottakets deployede tilstand. Behold Netlify-appen suspendert.
2. Varsle før publisering: `npm run deploy:worker` fra gjennomgått main åpner
   mottaket for både sluttdomenene og github.io, etter eierens avtale. Alle bruker
   samme database. Preview-login fortsetter å fungere så lenge preview-bygget brukes.
3. Kontroller at begge sluttdomenene fortsatt er lagret i Googles Authorized
   JavaScript origins og Turnstile-widgetens hostname-liste. Ikke hent secrets.
4. Varsle om at preview-adressen endres før neste steg: produksjonsbygget bruker
   rotstier og fungerer ikke lenger som `/nettside/`-preview. Når Custom domain
   lagres, videresender github.io-adressen til hellemyrfau.no (fortsatt Netlify
   fram til DNS-bytte). Netlifys publiserte nettsted og DNS endres ikke av dette.
5. Sett `PAGES_PRODUCTION=true` i GitHub Actions-variablene og kjør «Build and deploy site»
   på main. Vent på vellykket Pages-publisering. Bygget har rotstier, endelig
   API-originliste og ingen preview-noindex på offentlig innhold. Admin beholder
   noindex. Det genererte CNAME er ikke en erstatning for Pages-innstillingen.
6. Sett Pages → Custom domain til `hellemyrfau.no` og lagre **før DNS-bytte**.
   DNS-sjekk og sertifikat kan stå som ventende til DNS peker til GitHub.
   Verifiser gjerne domenet på GitHub-organisasjonen først; TXT-verifisering
   krever at DNS-ansvarlig legger til verdien GitHub oppgir.
7. Meld «klart for DNS-bytte» først når produksjonsbygget er publisert, Pages
   Custom domain er lagret, Worker er publisert med avtalt åpent mottak for alle
   tre originer, og eksterne Google/Turnstile-innstillinger er kontrollert.

Det er ikke nødvendig å endre repoets navn for å bruke rotstien på eget domene.
Behold eksisterende Google-klient, Turnstile-widget, Worker og D1-database.

## DNS-bytte og kontroll

DNS-ansvarlig tar først en privat kopi av eksisterende DNS-poster og TTL-er.
Registraren og den aktive DNS-leverandøren kan være ulike; kontroller autoritative
navnetjenere før endring. Ikke bytt navnetjenere som en del av denne flyttingen.

- Etter eksplisitt avtale flyttes bare nettstedets apex-/www-poster til GitHub
  Pages etter GitHubs gjeldende A/AAAA/CNAME-anvisninger. www-CNAME skal peke til
  `hellemyrfau.github.io`, uten protokoll eller `/nettside/`. Fjern motstridende
  gamle nettstedsposter; behold MX/TXT, andre tjenester og Netlify som retrett.
- Vent på DNS og GitHubs HTTPS-sertifikat. Kontroller apex og www, HTTPS,
  ressursfiler, PDF-er og `/admin/`. Aktiver Enforce HTTPS når sertifikatet er klart.
  Ikke regn midlertidig manglende sertifikat som ferdig lansering.
- Gjennomgå databehandleravtaler og overføringsgrunnlag for Cloudflare, Google og
  GitHub. Oppdater personvernteksten hvis faktisk konfigurasjon avviker.
- Mottaket er allerede åpnet etter avtale under forberedelsen; ingen ny
  Worker-publisering trengs bare fordi DNS byttes. Kontroller HTTPS, innlogging
  og skjema på sluttdomenet før lanseringen regnes som ferdig.
- Test med en oppdiktet sak og slett den etterpå. Test av e-post følger
  prosedyren nedenfor.
- Avvikling av Netlify er et separat steg etter godkjent drift. Ikke fjern gammel
  hosting eller domenetilknytning under DNS-bytte. Ved behov gjenopprettes bare de
  lagrede nettstedspostene; behold Worker-data og øvrige DNS-poster.
- GitHub Pages støtter ikke vilkårlige HTTP-headere fra repoet. Tidligere
  Netlify-headere er ikke automatisk videreført. Admin-noindex er ikke tilgangskontroll.

## Svar på e-post

Oppsettet bruker én egen FAU-postkasse hos Webhuset for saksdialogen. Den samme adressen brukes
som avsender og svaradresse, `svar@hellemyrfau.no`. E-post sendt til
`kontakt@hellemyrfau.no` videresendes til den samme postkassen.
Worker sender over SMTP med TLS og leser INBOX
med IMAP hvert femte minutt. «Oppdater innboks» ber Worker hente e-post med en
gang og viser tidspunktet for siste vellykkede synkronisering. Knappen venter på
resultatet dersom en henting allerede pågår. Innlogging og vanlig lasting
henter bare sakslisten. Passord og meldingsinnhold skal holdes utenfor driftsloggen.

### Oppsett og verifisering

1. Etter flytting av kundeforholdet, få bekreftet tilgang for to driftsansvarlige,
   pris, databehandleravtale og at Webhuset tillater SMTP/IMAP fra Cloudflare Workers.
   Bruk en egen FAU-postkasse. Hold den tilgjengelig i webmail for oppfølging av
   returer og svar som ligger utenfor automatisk import.
2. Verifiser IMAP med separat test-Worker og D1-database. Preview-nettsiden
   bruker produksjons-API-et. Sett `EMAIL_FROM` til den fulle FAU-adressen og
   legg postkassepassordet i Worker-secret `WEBHUSET_MAIL_PASSWORD`. Slå på
   `EMAIL_RECEIVE_ENABLED` for å verifisere at Workeren kan lese postkassen.
   Stans mottaket på test-Workeren før produksjons-Workeren kobles til samme
   postkasse. Lokalt kan innstillingene legges i den ignorerte `.dev.vars.local`.
3. Avtal produksjonsmigrering og deploy hver for seg. Kjør nødvendige
   migreringer før Worker-koden publiseres. `wrangler.jsonc` inneholder
   produksjonsverdiene for avsender, sending, mottak og direkte import.
   En vanlig deploy fra gjennomgått `main` beholder e-postoppsettet:

   ```sh
   npm run deploy:worker
   ```

   `local` har sending, mottak og direkte import av som standard.
   Passordet til postkassen ligger i `WEBHUSET_MAIL_PASSWORD` i Cloudflare.
4. Opprett en oppdiktet sak med en annen adresse som FAU kontrollerer. Send fra
   admin med `svar@hellemyrfau.no` som avsender. Bruk «Svar» fra den andre
   adressen og trykk «Oppdater innboks» for å hente svaret. Kontroller at utgående
   og innkommende melding vises én gang hver,
   at en besvart eller arkivert sak gjenåpnes og at arkiveringsdatoen nullstilles.
   Test dobbeltklikk, pause, feil avsender og sak uten adresse. Kontroller at
   IMAP-jobben fullfører på Workers Free og at Webhusets spamfilter ikke skjuler
   gyldige svar. Fjern testsaken fra D1 og de oppdiktede e-postene fra postkassene
   etter testen.

### Direkte e-post og manuelle saker

- Bruk **Ny sak** for å starte en dialog eller registrere en henvendelse fra
  SMS, privat e-post eller andre kanaler. Fyll inn et emne og de øvrige
  opplysningene som trengs for oppfølging. Eventuell bakgrunn vises som et
  internt notat. Lagre saken før du sender fra samtalen. Uten e-postadresse
  kan saken følges opp med interne notater.
- Sakslisten og samtalehodet viser emne, tema eller kilde, og kontakt på hver
  sin linje. For skjemasaker blir de første seks ordene i meldingen emnet.
- **Rediger emne** endrer overskriften i admin. Utgående e-post beholder
  standardemnet «Melding fra FAU Hellemyr» og sakskoden som knytter svarene til saken.
- Produksjon bruker `EMAIL_DIRECT_SINCE=1970-01-01T00:00:00Z` for å ta med både
  eldre og nye meldinger. Worker bruker IMAP-postkassens mottakstid og
  fortsetter fra siste lagrede posisjon. En vanlig deploy starter ikke
  gjennomgangen av postkassen på nytt. En tom verdi slår av direkte import.
- Nye direkte e-poster vises i sakslisten. Ved motstridende saksreferanser eller
  annen avsender enn den på saken opprettes en ny sak. Kvitteringen i D1
  inneholder bare en hash og saks-ID og beholdes ved sletting, slik at ny
  levering eller ny gjennomgang av postkassen ikke gjenoppretter samme sak.
- Hvis aliaset `kontakt@hellemyrfau.no` endres i Webhuset, send en oppdiktet
  melding til aliaset og sjekk at den vises én gang i admin. Behold `svar@`
  som avsender og svaradresse.
  [Webhusets veiledning om alias](https://www.webhuset.no/hjelp/email/slik-setter-du-opp-epost-alias-og-videresending)

### Tilgang og varsler

Åpne **Tilgang og varsler** i toppmenyen i admin (`/admin/#tilgang`).
Alle innloggede administratorer kan se hvem som kan logge inn og hvem som
står på varslingslisten. Oversikten viser også om utsending er aktiv.
Den viser ikke om en bestemt e-post kom fram. Listene kan bare endres
i Cloudflare. Åpne oversikten på nytt etter endringer.

### E-postvarsler til FAU

- Legg den kommaseparerte mottakerlisten i Worker-secreten `EMAIL_NOTIFY_RECIPIENTS`
  etter avtalt aktivering. Varslene bruker Webhuset og pauses sammen med annen
  utsending. En tom liste slår av varsling. Oppdater listen ved styrebytte.
- Hver ny innkommende melding kan gi ett varsel med avsendernavn, tema eller
  kilde, og lenke til saken. Saken kan åpnes av administratorer med Google-
  innlogging. Vanlige e-postsvar på varslene ignoreres ved import. Gmail kan
  samle varsler for samme sak i en egen tråd.
- Varsler sendes etter lagring, uten automatisk nytt forsøk. Ved feil ligger
  meldingen fortsatt i innboksen. Kontroller med oppdiktede saker fra både
  skjema og direkte e-post, og med et nytt svar i hver av sakene.

### Sending, mottak og pause

- «Akseptert av e-posttjenesten» betyr at sendetjenesten har tatt imot
  meldingen. Kontroller returer i webmail. «Sending ikke bekreftet» betyr
  at utfallet er ukjent. Sjekk først Webhuset og velg deretter eventuelt «Vurder ny
  utsending» i admin. Et nytt SMTP-forsøk kan gi mottakeren en kopi.
- Aktive forsøk sperrer samtidige nye forsøk på samme melding. En Worker
  som avbrytes før utfallet er lagret, viser forsøket som uavklart etter
  ett minutt. Ved et nytt forsøk beholdes det opprinnelige i saksloggen.
- Ved feil i IMAP-jobben kan svar fortsatt leses i webmail. Kontroller
  tidspunktet for siste synkronisering og Cron-hendelser i Cloudflare. La
  meldinger bli i INBOX til de er importert. Worker husker hvor den slapp
  når et oppslag feiler. Meldinger som bare viser til ukjente eller slettede
  FAU-saker, autosvar og returer importeres ikke. E-poster over 256 KiB håndteres
  manuelt i webmail. Importen lagrer inntil 10 000 tegn som ren tekst.
- Bruk admin til å svare i saker. Svar fra webmail blir ikke registrert i
  saken. Bruk webmail til returer og meldinger som ikke ble importert,
  og sjekk SpamExperts-karantenen i Webhusets kundesenter ved manglende svar.
- Pause utsending med `npm run deploy:worker -- --var EMAIL_SEND_ENABLED:false`.
  Mottak, skjemainnsending og interne notater fortsetter. En vanlig deploy med
  `EMAIL_SEND_ENABLED=true` starter utsending igjen. Hvis pausen skal vare
  gjennom flere deploys, sett `EMAIL_SEND_ENABLED` til `false` i
  `wrangler.jsonc` fram til utsending skal gjenopptas.
- Arkivering og sletting i D1 sletter ikke kopiene i postkassen. Avtal en
  rutine for sletting av disse kopiene, inkludert papirkurven, i tråd med
  FAUs personvern og oppbevaring.

- [Serverinnstillinger hos Webhuset](https://www.webhuset.no/hjelp/email/serverinnstillinger-for-epost-komplett-referanse)

## Daglig drift og tilgang

Bruk `/admin` til behandling. Innboksen viser også besvarte saker fram til de
arkiveres. Blå prikk betyr ulest sak eller svar for FAU. Når én administrator
åpner saken, blir den lest for alle. Oransje prikk betyr en lest sak under
behandling. Bruk et internt notat hvis dere venter på noe. Manuelt registrerte
saker starter som lest og under behandling.

Arkiver ferdigbehandlede saker. De slettes med tilhørende historikk
12 måneder etter arkivering. Gjentatt arkivering endrer ikke fristen.
Gjenåpning nullstiller den. Gå gjennom aktive,
gamle saker ved hver overlevering. Slett særskilte saker manuelt ved behov.

Automatisk sletting kjøres daglig kl. 03:15 UTC. Kontroller Scheduled Events og
D1-data ved driftsgjennomgang. Worker logger ikke innhold eller tokens, og
observability/request logging er deaktivert i konfigurasjonen. En eventuell
slettefeil logger bare en fast feilmelding. Undersøk med oppdiktede data, og
unngå å aktivere logging av meldingsinnhold.

Ved styrebytte: oppdater `ADMIN_EPOSTER` med secret put, og fjern gamle tilganger
hos Cloudflare, Google og GitHub. Gi minst to navngitte driftsansvarlige egne
innlogginger med tofaktor hos Webhuset der det støttes.
Overlever fakturakontakt, ansvar for driftspostkasse og returer,
DNS-oppføringer, mottaksadresse, Worker-secrets og rutinen for å pause utsending.
Roter nøkler ved behov og test med en oppdiktet sak etter bytte. Google-token
ligger bare i adminnettleserens sessionStorage til utlogging eller utløp. Foreldre trenger ingen konto. IP-adresse brukes
kortvarig som nøkkel i Cloudflares trafikkbegrenser, ikke i saksdatabasen.

Et ubekreftet sendeforsøk lagres med hele skjemainnholdet (også eventuelt navn,
e-post og trinn), fingeravtrykk og UUID i fanens sessionStorage. Ved omlasting
gjenopprettes innholdet sammen med ID-en, slik at nytt forsøk ikke lager en kopi.
Denne kopien fjernes ved bekreftet sending, nullstilling eller når faneøkten
avsluttes. Det vanlige utkastet i localStorage inneholder bare melding og tema.

## Sikkerhetskopi og gjenoppretting

Én navngitt driftsansvarlig tar månedlig eksport til privat, tilgangsbegrenset og
kryptert lagring. Eksporten inneholder personopplysninger. Ikke bruk en offentlig
GitHub-artifact eller last den opp til repo/chat. En lokal mappe alene er ikke
kryptert sikkerhetskopi. Slett eksporter etter senest 30 dager, også ekstra kopier.
D1 Free har i tillegg syv dagers Time Travel; dette erstatter ikke eksporten.

Eksempel på eksport (velg faktisk dato i filnavnet):

```sh
mkdir -p private
npx wrangler d1 export DB --remote --env "" --output private/saker-YYYY-MM-DD.sql
```

Prøv gjenoppretting mot **en tom lokal testdatabase**, aldri direkte i produksjon.
Bruk en egen lokal persist-mappe og produksjonsbindingens navn, men behold `--local`:

```sh
npx wrangler d1 execute DB --local --env "" --persist-to .wrangler/restore-test --file private/saker-YYYY-MM-DD.sql
npx wrangler d1 execute DB --local --env "" --persist-to .wrangler/restore-test --command "SELECT COUNT(*) FROM saker; SELECT COUNT(*) FROM hendelser;"
```

Kontroller antall saker og hendelser og én kjent testsak. Databaseeksporten
inneholder skjemaet; ikke kjør førstegangsmigrering oppå den samme gjenopprettingen.
Test med oppdiktede data under utvikling. SQL-eksport kan åpnes med SQLite-verktøy;
D1 kan også inspiseres gjennom Cloudflare Dashboard.

Produksjonsgjenoppretting er en egen driftsoperasjon: steng mottak, ta vare på
nåværende tilstand, test eksporten lokalt og avtal avbrudd før gjenoppretting.
Saker slettet etter eksporten kan komme tilbake; disse må slettes igjen, og
arkiveringsfristen må håndheves før tjenesten åpnes. Eksporter skal aldri beholdes
utover 30 dager for å omgå sletterutinen.

## Endringer og feil

Kjør `npm test`, `npm run build` og `npm run check:worker`. Lokal database er
uavhengig av produksjon. Gjennomgå PR før merge. Worker publiseres fra gjennomgått
commit med `npm run deploy:worker`; nye migreringer kjøres før kode som trenger dem.
GitHub Actions bygger og publiserer bare nettsiden. Ikke kjør deploy-kommandoer fra
uavklart bidragskode med innlogget Wrangler.

Ved API-feil: steng nye innsendinger med:

```sh
npx wrangler deploy --env "" --var SUBMISSIONS_OPEN:false
```

Dette overstyrer bryteren i denne publiseringen. Sett også `SUBMISSIONS_OPEN=false`
i repoet gjennom en PR ved vedvarende stenging; ellers åpner neste vanlige deploy
mottaket igjen. Bare å sette `PAGES_PREVIEW_API=false` stenger ikke Worker-mottaket.
Behold utkastene i nettleserne. Gjenopprett en kjent fungerende Worker-versjon via
Cloudflare Dashboard ved kodefeil; ikke rull tilbake database eller slett saker
som del av vanlig kode-rollback. Nettsiden kan publiseres på nytt fra en tidligere
commit. Første lansering har ingen gammel produksjonsversjon å gå tilbake til.

Gratisgrenser: Worker 100 000 kall/døgn og 10 ms CPU per kall; D1 500 MB per database,
5 millioner leste og 100 000 skrevne rader/døgn. Indekser og gjentatt innbokslasting
teller også. Trafikkgrensen er omtrent fem innsendinger/minutt/IP per Cloudflare-
datasenter, ikke en nøyaktig global teller. Turnstile og feltvalidering kommer i tillegg.
Kvotefeil kan gi midlertidig utilgjengelighet; ikke oppgrader automatisk til betalt plan.

Gjeldende leverandørdokumentasjon:
- https://developers.cloudflare.com/d1/configuration/data-location/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site

Dokumentasjon for preview-oppsett:
- https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid
- https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/
