import hjem from "./hjem.js";
import digitalveileder from "./digital-veileder.js";
import klassen from "./klassen.js";
import dialog from "./dialog.js";
import tester from "./tester.js";
import kontakt from "./kontakt.js";
import personvern from "./personvern.js";
import { dokument } from "../ressurser.js";
import { htmlTekst, oversetter } from "../sprak.js";

const maler = { hjem, "digital-veileder": digitalveileder, klassen, dialog, tester, kontakt, personvern };
export const sideSlugs = Object.keys(maler);

export function hentSider(sprak) {
  const t = oversetter(sprak);
  const tHtml = (nokkel, ...verdier) => htmlTekst(t(nokkel, ...verdier));
  return Object.values(maler).map(lagSide => lagSide(tHtml, dokument, sprak));
}
