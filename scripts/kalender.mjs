import { moter, moteStart, moteSlutt, moteTidssone, kalenderOppdatert } from "../fau-nettside/assets/nettside/innhold/motedata.js";

const osloTid = new Intl.DateTimeFormat("en-GB", {
  timeZone: moteTidssone, timeZoneName: "longOffset"
});
const sted = "Personalrommet (lærerværelset), Hellemyr skole, Hellemyrtoppen 3, Kristiansand";
const tidspunkt = `${moteStart.replace(":", ".")}–${moteSlutt.replace(":", ".")}`;
const adresse = "https://hellemyrfau.no";

function somKalenderdato(dato, tid) {
  const lokalt = `${dato}T${tid}:00`;
  const offset = osloTid.formatToParts(new Date(lokalt + "Z")).find(del => del.type === "timeZoneName").value;
  return new Date(lokalt + offset.slice(3)).toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function kalendertekst(tekst) {
  return tekst.replace(/[\\,;]/g, "\\$&").replace(/\r?\n/g, "\\n");
}

function foldLinje(linje) {
  // Kalenderlinjer foldes ved 75 byte uten å dele UTF-8-tegn.
  let resultat = "";
  let byte = 0;
  for (const tegn of linje) {
    const lengde = Buffer.byteLength(tegn);
    if (byte + lengde > 75) {
      resultat += "\r\n ";
      byte = 1;
    }
    resultat += tegn;
    byte += lengde;
  }
  return resultat;
}

export function lagMoteKalender() {
  const hendelser = moter.filter(mote => !mote.kunNettside).flatMap(({ dato }) => [
    "BEGIN:VEVENT",
    `UID:fau-mote-${dato.replaceAll("-", "")}@hellemyrfau.no`,
    `DTSTAMP:${kalenderOppdatert.replace(/[-:]/g, "")}`,
    `DTSTART:${somKalenderdato(dato, moteStart)}`,
    `DTEND:${somKalenderdato(dato, moteSlutt)}`,
    "SUMMARY:FAU-møte – Hellemyr skole",
    `LOCATION:${kalendertekst(sted)}`,
    `DESCRIPTION:${kalendertekst(`Kl. ${tidspunkt}. Har du en sak til møtet? Meld den inn på ${adresse}`)}`,
    `URL:${adresse}`,
    "END:VEVENT"
  ]);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//FAU Hellemyr//NO",
    "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:FAU Hellemyr",
    `X-WR-TIMEZONE:${moteTidssone}`, ...hendelser, "END:VCALENDAR", ""
  ].map(foldLinje).join("\r\n");
}
