export default (t, dokument) => ({
  slug: "klassen",
  meny: t("klassen.side.klassen"),
  title: t("klassen.side.tips-til-klassen"),
  etikett: t("klassen.side.praktiske-tips"),
  intro_html: `
    <p>${t("klassen.side.bursdager-vennegrupper-turma-l")}</p>
    <p>${t("klassen.side.velg-ett-tips-og")}</p>
  `,
  sections: [
    {
      id: "bursdager",
      ikon: "ik-gave",
      heading: t("klassen.bursdager.bursdager"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-gave"/></svg></span><strong>${t("klassen.bursdager.inviter-alle")}</strong><span>${t("klassen.bursdager.hele-klassen-jentene-eller")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-kalender"/></svg></span><strong>${t("klassen.bursdager.avtal-i-klassen")}</strong><span>${t("klassen.bursdager.ta-det-opp-pa")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>${t("klassen.bursdager.spor-klassekontakten")}</strong><span>${t("klassen.bursdager.hor-hva-din-klasse")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("klassen.bursdager.bursdager-er-hoydepunkter-og")}</p>
      `
    },
    {
      id: "vennegrupper",
      ikon: "ik-hjerte",
      heading: t("klassen.vennegrupper.vennegrupper"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>${t("klassen.vennegrupper.1-og-2-trinn")}</strong><span>${t("klassen.vennegrupper.her-anbefaler-fau-vennegrupper")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-kalender"/></svg></span><strong>${t("klassen.vennegrupper.5-6-treff-i")}</strong><span>${t("klassen.vennegrupper.korte-treff-enkel-mat")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span><strong>${t("klassen.vennegrupper.hjemme-eller-ute")}</strong><span>${t("klassen.vennegrupper.med-eller-uten-foreldre")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("klassen.vennegrupper.spor-klassekontakten-hvordan-din")}</p>
      `
    },
    {
      id: "klassearet-i-fire-arstider",
      ikon: "ik-kalender",
      heading: t("klassen.klassearet-i-fire-arstider.klassea-ret-i-fire"),
      body_html: `
        <p>${t("klassen.klassearet-i-fire-arstider.fau-anbefaler-fire-sma")}</p>
        <div class="stabel">
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span>
            <h3>${t("klassen.klassearet-i-fire-arstider.host-halloween")}</h3>
            <p>${t("klassen.klassearet-i-fire-arstider.mange-barn-blir-ufrivillig")}</p>
          </div>
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-gave"/></svg></span>
            <h3>${t("klassen.klassearet-i-fire-arstider.jul")}</h3>
            <p>${t("klassen.klassearet-i-fire-arstider.en-liten-avslutning-avtal")}</p>
          </div>
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-telt"/></svg></span>
            <h3>${t("klassen.klassearet-i-fire-arstider.vinter")}</h3>
            <p>${t("klassen.klassearet-i-fire-arstider.en-enkel-aktivitet-ute")}</p>
          </div>
          <div class="stabel-kort"><span class="stabel-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-flagg"/></svg></span>
            <h3>${t("klassen.klassearet-i-fire-arstider.va-r-og-sommer")}</h3>
            <p>${t("klassen.klassearet-i-fire-arstider.avrunding-for-sommerferien-gjerne")}</p>
          </div>
        </div>
      `
    },
    {
      id: "faus-arshjul-for-klassen",
      ikon: "ik-kalender",
      heading: t("klassen.faus-arshjul-for-klassen.faus-a-rshjul-for"),
      body_html: `
        <p>${t("klassen.faus-arshjul-for-klassen.hva-skjer-na-r")}</p>
        <ol class="aarshjul">
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.september")}</span><strong>${t("klassen.faus-arshjul-for-klassen.fau-mote-med-alle")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.fau-forteller-om-arbeidet")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.september")}</span><strong>${t("klassen.faus-arshjul-for-klassen.forste-foreldremote")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.velg-klassekontakt-og-fau")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.oktober")}</span><strong>${t("klassen.faus-arshjul-for-klassen.host-halloween")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.hostgruppa-lager-en-liten")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.desember")}</span><strong>${t("klassen.faus-arshjul-for-klassen.jul")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.julegruppa-avslutter-for-jul")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.januar-mars")}</span><strong>${t("klassen.faus-arshjul-for-klassen.vinter")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.vintergruppa-finner-pa-noe")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.vinter")}</span><strong>${t("klassen.faus-arshjul-for-klassen.7-trinn-ga-r")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.foreldrene-pa-7-trinn")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.16-mai")}</span><strong>${t("klassen.faus-arshjul-for-klassen.5-trinn-pynter-skolega")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.klar-til-17-mai")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.17-mai")}</span><strong>${t("klassen.faus-arshjul-for-klassen.6-trinn-arrangerer-17")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.med-vakthold-natt-til")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.mai-juni")}</span><strong>${t("klassen.faus-arshjul-for-klassen.andre-foreldremote")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.velg-klassekontakt-for-neste")}</span>
          </li>
          <li><span class="aar-tid">${t("klassen.faus-arshjul-for-klassen.juni")}</span><strong>${t("klassen.faus-arshjul-for-klassen.sommeravslutning-og-7-tur")}</strong><span class="aar-txt">${t("klassen.faus-arshjul-for-klassen.sommergruppa-runder-av-skolea")}</span>
          </li>
        </ol>
        <p class="kilde">${t("klassen.faus-arshjul-for-klassen.kilde")} <a href="${dokument("klassekontakt")}">${t("klassen.faus-arshjul-for-klassen.klassekontakt-foreldrenettverk-og-valg")} · ${t("felles.pdf-sprak")}</a>${t("klassen.faus-arshjul-for-klassen.sist-oppdatert-20-oktober")}</p>
      `
    },
    {
      id: "turer-i-naermiljoet",
      ikon: "ik-sol",
      heading: t("klassen.turer-i-naermiljoet.turer-i-naermiljoet"),
      body_html: `
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-telt"/></svg></span><strong>${t("klassen.turer-i-naermiljoet.flatfjellet")}</strong><span><a href="https://hellemyrvel.no/hvaskjer/aktuelt/ny-balplass-pa-flatfjellet">${t("klassen.turer-i-naermiljoet.ba-lplass-med-benker")}</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-sol"/></svg></span><strong>${t("klassen.turer-i-naermiljoet.eigevannet")}</strong><span><a href="https://hellemyrvel.no/turer/badeplasser-pa-hellemyr">${t("klassen.turer-i-naermiljoet.familievennlig-badeplass")}</a></span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-telt"/></svg></span><strong>${t("klassen.turer-i-naermiljoet.donevann")}</strong><span><a href="https://www.midt-agderfriluft.no/naturskole/leirsteder/donevann-naturskole">${t("klassen.turer-i-naermiljoet.overnatting-for-opptil-30")}</a></span>
          </li>
        </ul>
        <p class="tp-setning">${t("klassen.turer-i-naermiljoet.flere-turma-l-i")} <a href="https://hellemyrvel.no/turer/last-ned-hellemyrheftet">${t("klassen.turer-i-naermiljoet.hellemyrheftet")}</a>.</p>
      `
    },
    {
      id: "felles-kjoreregler-og-foreldremotet",
      ikon: "ik-kalender",
      heading: t("klassen.felles-kjoreregler-og-foreldremotet.felles-kjoreregler-og-foreldremotet"),
      body_html: `
        <p class="tp-intro"><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.smarttelefonfri-klasse")}</strong> ${t("klassen.felles-kjoreregler-og-foreldremotet.fau-oppfordrer-alle-1")} <a href="${dokument("klassevalg")}">${t("klassen.felles-kjoreregler-og-foreldremotet.last-ned-skjemaet")} · ${t("felles.pdf-sprak")}</a>.</p>
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-mobil"/></svg></span><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.vent-sammen")}</strong><span>${t("klassen.felles-kjoreregler-og-foreldremotet.snakk-om-na-r")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-avtale"/></svg></span><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.folg-aldersgrensene")}</strong><span>${t("klassen.felles-kjoreregler-og-foreldremotet.pa-apper-og-spill")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-folk"/></svg></span><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.alle-skal-med")}</strong><span>${t("klassen.felles-kjoreregler-og-foreldremotet.ingen-utenfor-klasse-og")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("klassen.felles-kjoreregler-og-foreldremotet.velg-2-3-punkter")}</p>
        <h3 class="tp-under">${t("klassen.felles-kjoreregler-og-foreldremotet.slik-tar-du-det")}</h3>
        <ul class="tre-punkt">
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-lyspaere"/></svg></span><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.intro-3-min")}</strong><span>${t("klassen.felles-kjoreregler-og-foreldremotet.felles-regler-letter-presset")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-spm"/></svg></span><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.quiz-5-min")}</strong><span><a href="#/tester">${t("klassen.felles-kjoreregler-og-foreldremotet.aldersgrense-quizen")}</a> ${t("klassen.felles-kjoreregler-og-foreldremotet.pa-storskjerm")}</span>
          </li>
          <li><span class="tp-ikon"><svg class="strek-ikon" aria-hidden="true"><use href="#ik-hake"/></svg></span><strong>${t("klassen.felles-kjoreregler-og-foreldremotet.land-2-3-punkter")}</strong><span>${t("klassen.felles-kjoreregler-og-foreldremotet.og-del-dem-i")}</span>
          </li>
        </ul>
        <p class="tp-setning">${t("klassen.felles-kjoreregler-og-foreldremotet.be-om-15-30")} <a href="https://www.medietilsynet.no/digitale-medier/skole/">${t("klassen.felles-kjoreregler-og-foreldremotet.medietilsynet")}</a> ${t("klassen.felles-kjoreregler-og-foreldremotet.har-ferdig-samtaleverktoy")}</p>
      `
    },
    {
      id: "for-klassekontakter",
      ikon: "ik-folk",
      heading: t("klassen.for-klassekontakter.for-klassekontakter"),
      body_html: `
        <p>${t("klassen.for-klassekontakter.klassekontakt-er-den-viktigste")}</p>
        <ul>
          <li><strong><a href="https://foreldreutvalgene.no/fug/klassekontakt/">${t("klassen.for-klassekontakter.klassekontakt-siden")}</a>.</strong> ${t("klassen.for-klassekontakter.rollen-og-oppgavene-kort")}</li>
          <li><strong><a href="https://foreldreutvalgene.no/fug/slik-jobber-du-for-et-godt-klassemiljo/">${t("klassen.for-klassekontakter.slik-jobber-du-for")}</a>.</strong> ${t("klassen.for-klassekontakter.moteplasser-sosiale-foreldremoter-og")}</li>
          <li><strong><a href="https://foreldreutvalgene.no/fug/materiell/kjaere-foreldre/">${t("klassen.for-klassekontakter.plakaten-kjaere-foreldre")}</a>.</strong> ${t("klassen.for-klassekontakter.ti-ra-d-for")}</li>
        </ul>
        <div class="callout"><strong>${t("klassen.for-klassekontakter.husk-taushetsplikten")}</strong> ${t("klassen.for-klassekontakter.sensitive-opplysninger-om-barn")}</div>
        <p><a class="knapp" href="#/kontakt">${t("klassen.for-klassekontakter.ta-kontakt-med-fau")}</a>
        </p>
      `
    },
    {
      id: "dokument-om-foreldrenettverk",
      ikon: "ik-bok",
      heading: t("klassen.dokument-om-foreldrenettverk.dokument-om-foreldrenettverk"),
      body_html: `
        <p>${t("klassen.dokument-om-foreldrenettverk.veilederen-for-klassekontakter-og")}</p>
        <ul class="dokliste">
          <li><a href="${dokument("klassekontakt")}"><strong>${t("klassen.dokument-om-foreldrenettverk.klassekontakt-foreldrenettverk-og-valg")}</strong><span>${t("klassen.dokument-om-foreldrenettverk.veileder-for-klassekontakter-og")} · ${t("felles.pdf-sprak")}</span></a>
          </li>
        </ul>
      `
    }
  ]
});
