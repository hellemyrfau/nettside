import hjem from "./hjem.js";
import digitalveileder from "./digital-veileder.js";
import klassen from "./klassen.js";
import dialog from "./dialog.js";
import tester from "./tester.js";
import kontakt from "./kontakt.js";
import en from "./en.js";
import ar from "./ar.js";
import so from "./so.js";
import personvern from "./personvern.js";

export const sider = [hjem, digitalveileder, klassen, dialog, tester, kontakt, en, ar, so, personvern];
export const menysider = sider.filter(side => side.meny);
