import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { lagMoteKalender } from "./kalender.mjs";
import { kontrollerTekster } from "./tekster.mjs";
import { kalenderfil } from "../fau-nettside/assets/nettside/innhold/motedata.js";
import { sprakvalg } from "../fau-nettside/assets/nettside/sprakvalg.js";

const root = fileURLToPath(new URL("../", import.meta.url));

function sistOppdatert() {
  const git = args => execFileSync("git", args, {
    cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]
  }).trim();
  let tidspunkt;
  try {
    if (git(["rev-parse", "--is-shallow-repository"]) === "true") return "";
    tidspunkt = git(["log", "-1", "--format=%cI", "HEAD", "--", "fau-nettside/", "shared/"]);
  } catch {
    return "";
  }

  const dato = new Date(tidspunkt);
  if (Number.isNaN(dato.getTime())) return "";
  const timeZone = "Europe/Oslo";
  const kalenderdato = new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  }).format(dato);
  return `<span class="foot-dato"><time datetime="${kalenderdato}"></time></span>`;
}

const production = process.argv.includes("--production");
const local = process.argv.includes("--local");
const previewApi = process.argv.includes("--preview-api");
if ([local, production, previewApi].filter(Boolean).length > 1) throw new Error("Velg bare én byggmodus.");
if (previewApi && process.env.PUBLIC_BASE_PATH !== "/nettside/") throw new Error("API-forhåndsvisning krever PUBLIC_BASE_PATH=/nettside/.");
const remoteApi = production || previewApi;
const basePath = production || local ? "/" : process.env.PUBLIC_BASE_PATH || "/";
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(basePath)) throw new Error("PUBLIC_BASE_PATH må være en absolutt katalogsti med avsluttende skråstrek.");
const apiBase = remoteApi ? process.env.PUBLIC_API_BASE : local ? "http://localhost:8787" : "";
const turnstileSiteKey = remoteApi ? process.env.PUBLIC_TURNSTILE_SITE_KEY : local ? "1x00000000000000000000AA" : "";
if (remoteApi) {
  if (!apiBase || !turnstileSiteKey) throw new Error("Sett PUBLIC_API_BASE og PUBLIC_TURNSTILE_SITE_KEY før API-bygg.");
  const url = new URL(apiBase);
  if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("PUBLIC_API_BASE må være en HTTPS-origin uten sti eller tilgangsopplysninger.");
  }
  if (turnstileSiteKey.startsWith("1x000000") || turnstileSiteKey.startsWith("2x000000") || turnstileSiteKey.startsWith("3x000000")) {
    throw new Error("Turnstile-testnøkler er ikke tillatt i eksterne API-bygg.");
  }
}
const lokaliserteMaler = await kontrollerTekster(resolve(root, "fau-nettside"));
const site = resolve(root, "dist");
const publicFiles = [
  "qr-ukeplan.html", "robots.txt", "sitemap.xml",
  "dokumenter", "fonts", "favicon.ico", "favicon.svg", "apple-touch-icon.png", "og-bilde.png", "hellemyr-ikon.svg"
];
await rm(site, { recursive: true, force: true });
await mkdir(site, { recursive: true });
for (const name of publicFiles) await cp(resolve(root, "fau-nettside", name), resolve(site, name), { recursive: true });
for (const [navn, html] of Object.entries(lokaliserteMaler)) await writeFile(resolve(site, navn), html);
await cp(resolve(root, "fau-admin/admin"), resolve(site, "admin"), { recursive: true });
await cp(resolve(root, "shared"), resolve(site, "assets"), { recursive: true });
await cp(resolve(root, "fau-nettside/assets/nettside"), resolve(site, "assets/nettside"), { recursive: true });
for (const sprak of Object.keys(sprakvalg)) await writeFile(resolve(site, kalenderfil(sprak)), lagMoteKalender(sprak));
if (basePath !== "/") {
  // Bare nettstedsressurser skrives om; API-stier og hash-ruter beholdes.
  for (const name of [...Object.keys(lokaliserteMaler), ...publicFiles.filter(name => name.endsWith(".html")), "admin/index.html"]) {
    const path = resolve(site, name);
    const html = (await readFile(path, "utf8"))
      .replace(/(["'(])\/(?=(?:assets|fonts|dokumenter)\/|(?:favicon\.(?:ico|svg)|apple-touch-icon\.png|hellemyr-ikon\.svg|moter\.ics|og-bilde\.png)\b)/g, `$1${basePath}`)
      .replace(/(href=["'])\/(?=["'#])/g, `$1${basePath}`)
      .replace("</head>", '<meta name="robots" content="noindex, nofollow">\n</head>');
    await writeFile(path, html);
  }
  await writeFile(resolve(site, "robots.txt"), "User-agent: *\nDisallow: /\n");
}
const forside = resolve(site, "index.html");
const html = await readFile(forside, "utf8");
await writeFile(forside, html.replace("<!-- SIST_OPPDATERT -->", sistOppdatert()));
await writeFile(resolve(site, "assets/config.js"), `export default ${JSON.stringify({
  apiBase: apiBase ? new URL(apiBase).origin : "", turnstileSiteKey, enabled: remoteApi || local,
  allowedSiteOrigins: production ? ["https://hellemyrfau.no", "https://www.hellemyrfau.no"] : previewApi ? ["https://hellemyrfau.github.io"] : local ? ["http://localhost:8000", "http://127.0.0.1:8000"] : []
})};\n`);
await writeFile(resolve(site, ".nojekyll"), "");
if (production) await writeFile(resolve(site, "CNAME"), "hellemyrfau.no\n");
console.log(`Bygget dist/ (${production ? "produksjon" : local ? "lokal API" : previewApi ? "API-forhåndsvisning" : "innsending og admin deaktivert"}).`);
