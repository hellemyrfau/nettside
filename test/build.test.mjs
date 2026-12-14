import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, dirname, relative } from 'node:path';
import { kalenderfil, moter, moteSlutt, moteStart, moteTidssone } from '../fau-nettside/assets/nettside/innhold/motedata.js';
import { sprakvalg } from '../fau-nettside/assets/nettside/sprakvalg.js';
import { oversetter } from '../fau-nettside/assets/nettside/sprak.js';

const root = resolve(import.meta.dirname, '..');
const runBuild = (args = [], extra = {}) => spawnSync(process.execPath, ['scripts/build.mjs', ...args], {
  cwd: root, env: { ...process.env, PUBLIC_API_BASE: '', PUBLIC_TURNSTILE_SITE_KEY: '', PUBLIC_BASE_PATH: '', ...extra }, encoding: 'utf8'
});
const read = path => readFile(resolve(root, path), 'utf8');

test('den offentlige nettsiden bruker alltid lys palett', async () => {
  for (const fil of ['index.html', 'meldingsside.html', 'qr-ukeplan.html']) {
    assert.match(await read('fau-nettside/' + fil), /<meta name="color-scheme" content="only light">/);
  }
  const stil = await read('fau-nettside/assets/nettside/stil.css');
  assert.match(stil, /color-scheme: only light;/);
});

async function sjekkNettsidemoduler(basePath) {
  const forside = await read('dist/index.html');
  const script = /<script type="module" src="([^"]+)"/.exec(forside)?.[1];
  const stilark = /<link rel="stylesheet" href="([^"]+)"/.exec(forside)?.[1];
  assert.equal(script, basePath + 'assets/nettside/index.js');
  assert.equal(stilark, basePath + 'assets/nettside/stil.css');
  const css = await read('dist/' + stilark.slice(basePath.length));
  for (const [, font] of css.matchAll(/url\("(\.\.\/\.\.\/fonts\/[^"]+)"\)/g)) {
    assert.ok((await readFile(resolve(root, 'dist/assets/nettside', font))).length);
  }
  assert.equal([...css.matchAll(/url\("\.\.\/\.\.\/fonts\//g)].length, 3);

  const sett = new Set();
  async function sjekkModul(path) {
    if (sett.has(path)) return;
    sett.add(path);
    const code = await read(path);
    const syntax = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: code, encoding: 'utf8' });
    assert.equal(syntax.status, 0, syntax.stderr);
    for (const [, sti] of code.matchAll(/^import .* from "([^"]+)";$/gm)) {
      assert.match(sti, /^\.\.?\//);
      await sjekkModul(relative(root, resolve(root, dirname(path), sti)));
    }
    for (const [, fil] of code.matchAll(/ressurs\("((?:dokumenter\/[^"]+)|moter\.ics)"\)/g)) {
      assert.ok((await readFile(resolve(root, 'dist', fil))).length);
    }
  }
  await sjekkModul('dist/' + script.slice(basePath.length));
  for (const sti of ['assets/api.js', 'assets/config.js', 'assets/nettside/saksdialog.js', 'assets/nettside/innhold/hjem.js']) {
    assert.ok(sett.has('dist/' + sti), sti);
  }
}

async function sjekkMoteKalender(sprak) {
  const ics = await read('dist/' + kalenderfil(sprak));
  const t = oversetter(sprak);
  assert.ok(ics.replaceAll('\r\n ', '').includes('SUMMARY:' + t('felles.kalender-tittel')));
  if (sprak !== 'nb') assert.ok(ics.includes('https://hellemyrfau.no/#/' + sprak));
  for (const line of ics.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  const oslo = new Intl.DateTimeFormat('sv-SE', {
    timeZone: moteTidssone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  });
  const somLokalTid = stamp => {
    assert.match(stamp, /^\d{8}T\d{6}Z$/);
    const iso = stamp.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/, '$1-$2-$3T$4:$5:$6Z');
    return oslo.format(new Date(iso));
  };
  const hendelser = [...ics.replaceAll('\r\n ', '').matchAll(
    /^UID:(.+)\r\nDTSTAMP:.+\r\nDTSTART:(.+)\r\nDTEND:(.+)\r$/gm
  )].map(([, uid, start, slutt]) => [uid, somLokalTid(start), somLokalTid(slutt)]);
  assert.deepEqual(hendelser, moter.filter(mote => !mote.kunNettside).map(({ dato }) => [
    `fau-mote-${dato.replaceAll('-', '')}@hellemyrfau.no`, `${dato} ${moteStart}`, `${dato} ${moteSlutt}`
  ]));
}

test('bygg publiserer bare offentlige filer og isolerer forhåndsvisninger', async () => {
  let result = runBuild();
  assert.equal(result.status, 0, result.stderr);
  let config = await read('dist/assets/config.js');
  assert.match(config, /"enabled":false/);
  assert.doesNotMatch(config, /workers\.dev|localhost/);
  const entries = await readdir(resolve(root, 'dist'));
  for (const name of ['README.md', 'wrangler.jsonc', 'worker', '.dev.vars', 'node_modules', 'package.json', 'CNAME']) assert.ok(!entries.includes(name), name);
  for (const name of ['index.html', 'moter.ics', 'dokumenter/smarttelefon-i-barneskolen.pdf', 'fonts/sofia-sans-var.woff2', 'admin/index.html', 'assets/api.js', '.nojekyll']) {
    assert.ok((await readFile(resolve(root, 'dist', name))).length >= 0);
  }
  for (const sprak of Object.keys(sprakvalg)) await sjekkMoteKalender(sprak);
  assert.equal(runBuild(['--production']).status, 1);
  assert.equal(runBuild(['--production'], { PUBLIC_API_BASE: 'http://unsafe.test', PUBLIC_TURNSTILE_SITE_KEY: 'public-key' }).status, 1);
  assert.equal(runBuild(['--production'], { PUBLIC_API_BASE: 'https://user:password@api.test', PUBLIC_TURNSTILE_SITE_KEY: 'public-key' }).status, 1);
  assert.equal(runBuild(['--production'], { PUBLIC_API_BASE: 'https://api.test', PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' }).status, 1);
  result = runBuild(['--production'], { PUBLIC_API_BASE: 'https://api.example.workers.dev', PUBLIC_TURNSTILE_SITE_KEY: 'public-key' });
  assert.equal(result.status, 0, result.stderr);
  config = await read('dist/assets/config.js');
  assert.match(config, /"enabled":true/);
  assert.match(config, /https:\/\/api.example.workers.dev/);
  assert.doesNotMatch(config, /ADMIN_EPOSTER|TURNSTILE_SECRET_KEY|localhost/);
  assert.equal(await read('dist/CNAME'), 'hellemyrfau.no\n');
  await sjekkNettsidemoduler('/');
  for (const file of ['dist/admin/index.html']) {
    const html = await read(file);
    const source = /<script type="module">([\s\S]*?)<\/script>/.exec(html)?.[1];
    assert.ok(source, file + ' må laste API-modulen');
    assert.match(source, /from "\/assets\/api\.js"/);
    const syntax = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: source, encoding: 'utf8' });
    assert.equal(syntax.status, 0, syntax.stderr);
  }

  result = runBuild(['--local']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(await read('dist/assets/config.js'), /http:\/\/localhost:8787/);
  assert.ok(!(await readdir(resolve(root, 'dist'))).includes('CNAME'));
  assert.equal(runBuild().status, 0);

  result = runBuild([], { PUBLIC_BASE_PATH: '/nettside/' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(await read('dist/assets/config.js'), /"enabled":false/);
  assert.ok(!(await readdir(resolve(root, 'dist'))).includes('CNAME'));
  assert.equal(await read('dist/robots.txt'), 'User-agent: *\nDisallow: /\n');
  for (const file of ['index.html', 'admin/index.html', '404.html', 'takk.html', 'qr-ukeplan.html']) {
    const html = await read('dist/' + file);
    assert.match(html, /name="robots" content="noindex, nofollow"/);
    assert.doesNotMatch(html, /["'(]\/(?:assets|fonts|dokumenter)\//);
    assert.doesNotMatch(html, /href=["']\/["'#]/);
    const source = /<script type="module">([\s\S]*?)<\/script>/.exec(html)?.[1];
    if (source) {
      assert.match(source, /from "\/nettside\/assets\/api\.js"/);
      const syntax = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: source, encoding: 'utf8' });
      assert.equal(syntax.status, 0, syntax.stderr);
    }
  }
  await sjekkNettsidemoduler('/nettside/');
  assert.match(await read('dist/assets/nettside/saksdialog.js'), /request\("\/api\/saker"/);
  const previewEnv = { PUBLIC_BASE_PATH: '/nettside/', PUBLIC_API_BASE: 'https://api.example.workers.dev', PUBLIC_TURNSTILE_SITE_KEY: 'public-key' };
  assert.equal(runBuild(['--preview-api']).status, 1);
  assert.equal(runBuild(['--preview-api'], { ...previewEnv, PUBLIC_BASE_PATH: '/' }).status, 1);
  assert.equal(runBuild(['--preview-api', '--production'], previewEnv).status, 1);
  assert.equal(runBuild(['--preview-api', '--local'], previewEnv).status, 1);
  assert.equal(runBuild(['--preview-api'], { ...previewEnv, PUBLIC_API_BASE: '' }).status, 1);
  assert.equal(runBuild(['--preview-api'], { ...previewEnv, PUBLIC_API_BASE: 'http://api.test' }).status, 1);
  assert.equal(runBuild(['--preview-api'], { ...previewEnv, PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' }).status, 1);
  result = runBuild(['--preview-api'], previewEnv);
  assert.equal(result.status, 0, result.stderr);
  config = await read('dist/assets/config.js');
  assert.match(config, /"enabled":true/);
  assert.match(config, /"allowedSiteOrigins":\["https:\/\/hellemyrfau.github.io"\]/);
  assert.doesNotMatch(config, /"https:\/\/(?:www\.)?hellemyrfau.no"|localhost/);
  assert.ok(!(await readdir(resolve(root, 'dist'))).includes('CNAME'));
  assert.equal(await read('dist/robots.txt'), 'User-agent: *\nDisallow: /\n');
  await sjekkNettsidemoduler('/nettside/');
  for (const file of ['admin/index.html']) {
    const html = await read('dist/' + file);
    assert.match(html, /name="robots" content="noindex, nofollow"/);
    assert.match(html, /from "\/nettside\/assets\/api\.js"/);
  }
  assert.equal(runBuild([], { PUBLIC_BASE_PATH: '//other.test/' }).status, 1);
  assert.equal(runBuild([], { PUBLIC_BASE_PATH: '/../' }).status, 1);
  assert.equal(runBuild().status, 0);
});

test('alle strekikoner på nettsiden har et unikt symbol og er i bruk', async () => {
  const html = await read('fau-nettside/index.html');
  const symboler = [...html.matchAll(/<symbol id="(ik-[\w-]+)"/g)].map(m => m[1]);
  const mappe = 'fau-nettside/assets/nettside';
  const filer = await readdir(resolve(root, mappe), { recursive: true });
  const js = await Promise.all(filer.filter(f => f.endsWith('.js')).map(f => read(mappe + '/' + f)));
  const kode = [html.replaceAll(/<symbol .*?<\/symbol>/g, ''), ...js].join('\n');
  const brukt = [...kode.matchAll(/["']#?(ik-[\w-]+)["']/g)].map(m => m[1]);
  assert.equal(new Set(symboler).size, symboler.length);
  assert.deepEqual(new Set(brukt), new Set(symboler));
});
