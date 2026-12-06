export const moteTidssone = "Europe/Oslo";
export const moteStart = "17:30";
export const moteSlutt = "19:00";
export const moteSeksjon = "fau-moter-2026-2027";
export const kalenderOppdatert = "2026-10-20T12:00:00Z";

// De to første møtene ble holdt før den nedlastbare kalenderen ble publisert.
export const moter = [
  { dato: "2026-09-07", kunNettside: true },
  { dato: "2026-10-05", kunNettside: true },
  { dato: "2026-11-16" },
  { dato: "2027-01-11" },
  { dato: "2027-02-22" },
  { dato: "2027-04-19" },
  { dato: "2027-05-31" }
];

export function kalenderfil(sprak) {
  return sprak === "nb" ? "moter.ics" : `moter-${sprak}.ics`;
}
