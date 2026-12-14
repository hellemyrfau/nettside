import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { syncInbox } from '../worker/email/imap.mjs';
import { sendWebhuset } from '../worker/email/smtp.mjs';
import { handleRequest, purgeArchived, archiveCutoff, verifyTurnstile } from '../worker/index.mjs';
import { authenticate, verifyGoogleToken } from '../worker/auth.mjs';
import { SignJWT, generateKeyPair } from 'jose';

// Ekte SQLite med D1s prepare/bind/batch-grensesnitt. batch bruker én transaksjon.
function database(beforeSources) {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  sqlite.exec(readFileSync(new URL('../worker/migrations/0001_saker.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../worker/migrations/0002_epost.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../worker/migrations/0003_webhuset.sql', import.meta.url), 'utf8'));
  beforeSources?.(sqlite);
  sqlite.exec(readFileSync(new URL('../worker/migrations/0004_sakskilder.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../worker/migrations/0005_lesemarkering.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../worker/migrations/0006_fjern_ansvarlig.sql', import.meta.url), 'utf8'));
  const db = {
    sqlite,
    prepare(sql) {
      let args = [];
      return {
        bind(...values) { args = values; return this; },
        async first() { return sqlite.prepare(sql).get(...args) || null; },
        async all() { return { results: sqlite.prepare(sql).all(...args) }; },
        async run() { return { meta: sqlite.prepare(sql).run(...args) }; }
      };
    },
    batch(statements) {
      const result = (db.pending || Promise.resolve()).then(async () => {
        sqlite.exec('BEGIN');
        try { const results = []; for (const s of statements) results.push(await s.run()); sqlite.exec('COMMIT'); return results; }
        catch (error) { sqlite.exec('ROLLBACK'); throw error; }
      });
      db.pending = result.catch(() => {});
      return result;
    }
  };
  return db;
}
const origin = 'https://hellemyrfau.no';
const user = { epost: 'admin@example.test', navn: 'Testadministrator' };
const services = {
  authenticate: async req => req.headers.get('authorization') === 'Bearer admin' ? user : null,
  verifyTurnstile: async token => token === 'valid'
};
function setup(extraServices, ctx) {
  const env = { DB: database(), ALLOWED_ORIGINS: origin, ADMIN_EPOSTER: user.epost,
    GOOGLE_CLIENT_ID: 'client-id', SUBMISSION_ORIGINS: origin, SUBMISSIONS_OPEN: 'true', TURNSTILE_SECRET_KEY: 'secret', TURNSTILE_HOSTNAMES: 'hellemyrfau.no',
    SUBMISSION_LIMITER: { limit: async () => ({ success: true }) } };
  const call = (path, method = 'GET', data, token = 'admin', extra = {}) => handleRequest(new Request('https://api.test' + path, {
    method, headers: { origin, 'cf-connecting-ip': '192.0.2.1', 'content-type': 'application/json', authorization: 'Bearer ' + token, ...extra },
    body: data === undefined ? undefined : JSON.stringify(data)
  }), env, { ...services, ...extraServices }, ctx);
  const message = { id: crypto.randomUUID(), melding: 'En oppdiktet sak', tema: '', navn: '', epost: '', trinn: '', turnstileToken: 'valid' };
  return { env, call, message };
}

test('innsending lagres én gang; endret innhold kan ikke overskrive samme ID', async () => {
  const { env, call, message } = setup();
  assert.equal((await call('/api/saker', 'POST', message)).status, 201);
  assert.equal((await call('/api/saker', 'POST', message)).status, 201);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 1);
  assert.equal((await call('/api/saker', 'POST', { ...message, melding: 'Endret innhold' })).status, 409);
  const response = await call('/api/admin');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const { saker, manuellSak, saksemne } = await response.json();
  assert.equal(manuellSak, true);
  assert.equal(saksemne, true);
  assert.equal(saker[0].melding, message.melding);
  assert.equal(saker[0].emne, message.melding);
  assert.equal(saker[0].epost, '');
  assert.equal(saker[0].kilde, 'nettskjema');
  assert.equal(saker[0].ulest, true);
  assert.equal(saker[0].mottattVersjon, 1);
  assert.equal(saker[0].fingerprint, undefined);
});

test('tilgang, CORS og metoder avvises uten lekkasje', async () => {
  const { env, call } = setup();
  assert.equal((await call('/api/admin', 'GET', undefined, 'invalid')).status, 401);
  assert.equal((await call('/api/admin', 'GET', undefined, '', { origin: 'https://evil.test' })).status, 403);
  env.ADMIN_EPOSTER = 'someone-else@example.test';
  assert.equal((await call('/api/admin')).status, 401);
  assert.equal((await call('/api/saker')).status, 405);
  const response = await call('/api/admin', 'OPTIONS', undefined, '', { 'access-control-request-method': 'POST' });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), origin);
  assert.equal((await call('/missing')).status, 404);
});

test('ugyldig innhold, robotfelt, botsjekk og stengt mottak avvises', async () => {
  const { env, call, message } = setup();
  for (const patch of [{ melding: 'a' }, { melding: 'a'.repeat(2001) }, { melding: 42 }, { epost: 'ugyldig' }, { id: 'not-an-id' }, { 'bot-felt': 'spam' }, { turnstileToken: 'invalid' }]) {
    assert.equal((await call('/api/saker', 'POST', { ...message, ...patch })).status, 400);
  }
  assert.equal((await call('/api/saker', 'POST', { ...message, melding: 'a'.repeat(40000) })).status, 413);
  assert.equal((await call('/api/saker', 'POST', message, '', { 'content-type': 'text/plain' })).status, 415);
  env.SUBMISSIONS_OPEN = 'false';
  assert.equal((await call('/api/saker', 'POST', message)).status, 503);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 0);
});

test('preview tillater testinnsending og admin, men stenger endelige domener', async () => {
  const { env, call, message } = setup();
  const preview = 'https://hellemyrfau.github.io';
  // Preview-policyen testes separat fra konfigurasjonen for domenelanseringen.
  Object.assign(env, {
    ALLOWED_ORIGINS: [origin, 'https://www.hellemyrfau.no', preview].join(','),
    SUBMISSION_ORIGINS: preview, SUBMISSIONS_OPEN: 'true'
  });
  for (const blocked of [origin, 'https://www.hellemyrfau.no']) {
    const response = await call('/api/saker', 'POST', message, '', { origin: blocked });
    assert.equal(response.status, 503);
  }
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 0);
  const headers = { origin: preview };
  const preflight = await call('/api/saker', 'OPTIONS', undefined, '', { ...headers, 'access-control-request-method': 'POST' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), preview);
  assert.equal((await call('/api/admin/konfig', 'GET', undefined, '', headers)).status, 200);
  assert.equal((await call('/api/admin', 'GET', undefined, '', headers)).status, 401);
  assert.equal((await call('/api/saker', 'POST', message, '', headers)).status, 201);
  assert.equal((await call('/api/admin', 'GET', undefined, 'admin', headers)).status, 200);
  for (const scope of [undefined, '', preview + '.evil.test']) {
    env.SUBMISSION_ORIGINS = scope;
    assert.equal((await call('/api/saker', 'POST', { ...message, id: crypto.randomUUID() }, '', headers)).status, 503);
  }
  env.SUBMISSION_ORIGINS = preview;
  env.SUBMISSIONS_OPEN = 'false';
  assert.equal((await call('/api/saker', 'POST', message, '', headers)).status, 503);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 1);
});

test('åpent mottak tillater sluttdomener og github.io, men krever fortsatt botsjekk og admininnlogging', async () => {
  const { env, call, message } = setup();
  const { vars } = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  Object.assign(env, vars);
  assert.equal(env.SUBMISSIONS_OPEN, 'true');
  const sites = [origin, 'https://www.hellemyrfau.no', 'https://hellemyrfau.github.io'];
  for (const site of sites) {
    const headers = { origin: site };
    const preflight = await call('/api/saker', 'OPTIONS', undefined, '', { ...headers, 'access-control-request-method': 'POST' });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), site);
    assert.equal((await call('/api/saker', 'POST', { ...message, id: crypto.randomUUID(), turnstileToken: 'invalid' }, '', headers)).status, 400);
    assert.equal((await call('/api/saker', 'POST', { ...message, id: crypto.randomUUID() }, '', headers)).status, 201);
    assert.equal((await call('/api/admin', 'GET', undefined, 'admin', headers)).status, 200);
    assert.equal((await call('/api/admin', 'GET', undefined, '', headers)).status, 401);
  }
  for (const site of ['https://evil.test', 'https://hellemyrfau.github.io.evil.test', 'http://hellemyrfau.no']) {
    const response = await call('/api/saker', 'POST', message, '', { origin: site });
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('access-control-allow-origin'), null);
    assert.equal((await call('/api/admin', 'GET', undefined, 'admin', { origin: site })).status, 403);
  }
  env.SUBMISSIONS_OPEN = 'false';
  for (const site of sites) {
    assert.equal((await call('/api/saker', 'POST', message, '', { origin: site })).status, 503);
  }
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 3);
});

test('trafikkgrense gir Retry-After og skriver ikke til databasen', async () => {
  const { env, call, message } = setup();
  env.SUBMISSION_LIMITER.limit = async ({ key }) => { assert.equal(key, '192.0.2.1'); return { success: false }; };
  const response = await call('/api/saker', 'POST', message);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '60');
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 0);
});

test('admin lagrer samtidige notater, status og historikk uten å erstatte hele saken', async () => {
  const { env, call, message } = setup();
  await call('/api/saker', 'POST', message);
  const responses = await Promise.all([
    call('/api/admin', 'POST', { id: message.id, notatNy: 'Notat én' }),
    call('/api/admin', 'POST', { id: message.id, notatNy: 'Notat to' })
  ]);
  assert.ok(responses.every(r => r.status === 200));
  const response = await call('/api/admin', 'POST', { id: message.id, status: 'besvart' });
  const { sak } = await response.json();
  assert.equal(sak.notater.length, 2);
  assert.equal(sak.svar.length, 0);
  assert.equal(sak.logg.length, 3);
  assert.equal(sak.status, 'besvart');
  assert.equal(sak.ansvarlig, undefined);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, ansvarlig: user.epost })).status, 400);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, status: 'invalid' })).status, 400);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, notatNy: 'x'.repeat(5001) })).status, 400);
  await call('/api/admin', 'POST', { id: message.id, status: 'arkivert' });
  const archived = env.DB.sqlite.prepare('SELECT arkivert FROM saker').get().arkivert;
  await call('/api/admin', 'POST', { id: message.id, status: 'arkivert' });
  assert.equal(env.DB.sqlite.prepare('SELECT arkivert FROM saker').get().arkivert, archived);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, svar: 'Gammelt svarskjema' })).status, 400);
  await call('/api/admin', 'POST', { id: message.id, status: 'under behandling' });
  assert.equal(env.DB.sqlite.prepare('SELECT arkivert FROM saker').get().arkivert, null);
  assert.equal((await call('/api/admin', 'DELETE', { id: message.id })).status, 200);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM hendelser').get().n, 0);
});

const recipient = 'forelder@example.test';
const replyAddress = 'svar@example.test';

test('migreringene gir eksisterende saker kilde og fjerner tildeling uten å fjerne historikk', () => {
  const id = crypto.randomUUID();
  const db = database(sqlite => {
    const now = '2026-01-01T00:00:00.000Z';
    sqlite.prepare('INSERT INTO saker (id, fingerprint, mottatt, melding, ansvarlig) VALUES (?, ?, ?, ?, ?)')
      .run(id, 'fingerprint', now, 'Eldre fiktiv sak', user.epost);
    sqlite.prepare("INSERT INTO hendelser (sak_id, type, tid, hvem, epost, tekst) VALUES (?, 'logg', ?, ?, ?, ?)")
      .run(id, now, user.navn, user.epost, 'sendte svar på e-post');
  });
  const sak = db.sqlite.prepare('SELECT melding, kilde, emne FROM saker WHERE id = ?').get(id);
  assert.deepEqual({ ...sak }, { melding: 'Eldre fiktiv sak', kilde: 'nettskjema', emne: '' });
  assert.equal(db.sqlite.prepare('PRAGMA table_info(saker)').all().some(column => column.name === 'ansvarlig'), false);
  const logg = db.sqlite.prepare('SELECT hvem, epost, tekst FROM hendelser WHERE sak_id = ?').get(id);
  assert.deepEqual({ ...logg }, { hvem: user.navn, epost: user.epost, tekst: 'sendte svar på e-post' });
});

test('admin kan opprette en tom sak eller lagre bakgrunn én gang uten å sende', async () => {
  const deliveries = [];
  const { call, send } = emailSetup(async (_env, mail) => { deliveries.push(mail); return 'sendt'; });
  const path = '/api/admin/saker';
  const form = { id: crypto.randomUUID(), emne: ' Fiktiv SMS ', bakgrunn: '  Tidligere kommunikasjon  ' };
  assert.equal((await call(path, 'POST', form, 'invalid')).status, 401);
  assert.equal((await call(path)).status, 405);
  assert.equal((await call(path, 'POST', { ...form, emne: ' ' })).status, 400);
  assert.equal((await call(path, 'POST', { ...form, emne: 'x'.repeat(256) })).status, 400);
  assert.equal((await call(path, 'POST', { ...form, epost: 'ingen adresse' })).status, 400);
  const saves = await Promise.all([call(path, 'POST', form), call(path, 'POST', form)]);
  for (const response of saves) {
    assert.equal(response.status, 201);
    const { sak } = await response.json();
    assert.equal(sak.id, form.id);
    assert.equal(sak.emne, 'Fiktiv SMS');
    assert.equal(sak.melding, '');
    assert.equal(sak.notater.length, 1);
    assert.equal(sak.notater[0].tekst, 'Tidligere kommunikasjon');
    assert.equal(sak.notater[0].hvem, user.navn);
    assert.equal(sak.kilde, 'manuell');
    assert.equal(sak.status, 'under behandling');
    assert.equal(sak.ulest, false);
    assert.equal(sak.kanSvarePaEpost, false);
    assert.equal(sak.logg.length, 1);
    assert.equal(sak.logg[0].hvem, user.navn);
    assert.match(sak.logg[0].hva, /opprettet saken manuelt/);
  }
  assert.equal((await call(path, 'POST', { ...form, bakgrunn: 'Endret bakgrunn' })).status, 409);
  assert.equal((await send({ id: form.id, sendId: crypto.randomUUID() })).status, 400);
  const titleOnly = { id: crypto.randomUUID(), emne: 'En sak uten kontaktopplysninger' };
  const { sak: withoutContact } = await (await call(path, 'POST', titleOnly)).json();
  assert.equal(withoutContact.epost, '');
  assert.equal(withoutContact.navn, '');
  assert.deepEqual(withoutContact.notater, []);

  const withEmail = { id: crypto.randomUUID(), epost: recipient, emne: 'Internt emne', bakgrunn: '' };
  const { sak } = await (await call(path, 'POST', withEmail)).json();
  assert.equal(sak.kanSvarePaEpost, true);
  assert.equal(sak.epost, recipient);
  assert.equal(sak.melding, '');
  assert.deepEqual(sak.notater, []);
  assert.deepEqual(sak.epostmeldinger, []);
  assert.equal(deliveries.length, 0);
  assert.equal((await send({ id: withEmail.id, sendId: crypto.randomUUID() })).status, 200);
  assert.equal(deliveries.length, 1);
  assert.match(deliveries[0].subject, /^Melding fra FAU Hellemyr \[FAU-[a-f0-9]{32}\]$/);
});

test('saksemner kan genereres og redigeres uten å endre meldingen eller lesemarkeringen', async () => {
  const { env, call, message } = setup();
  const melding = 'En   lengre\n melding med flere ord enn seks';
  await call('/api/saker', 'POST', { ...message, tema: 'Skolemiljø og trivsel', melding });
  const insert = env.DB.sqlite.prepare("INSERT INTO saker (id, fingerprint, mottatt, melding, kilde) VALUES (?, ?, ?, ?, 'epost')");
  const oldEmail = crypto.randomUUID();
  const oldEmpty = crypto.randomUUID();
  insert.run(oldEmail, 'id-1', '2026-12-08T20:00:00Z', 'Fiktiv e-post uten emne');
  insert.run(oldEmpty, 'id-2', '2026-12-08T20:00:00Z', '');
  const { saker } = await (await call('/api/admin')).json();
  assert.equal(saker.find(s => s.id === message.id).emne, 'En lengre melding med flere ord');
  assert.equal(saker.find(s => s.id === message.id).tema, 'Skolemiljø og trivsel');
  assert.equal(saker.find(s => s.id === oldEmail).emne, 'Fiktiv e-post uten emne');
  assert.equal(saker.find(s => s.id === oldEmpty).emne, 'Sak uten emne');
  assert.equal((await call('/api/admin', 'POST', { id: message.id, emne: '' })).status, 400);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, emne: 'Endret' }, 'uenig')).status, 401);
  const { sak } = await (await call('/api/admin', 'POST', { id: message.id, emne: '  Nytt\n emne  ' })).json();
  assert.equal(sak.emne, 'Nytt emne');
  assert.equal(sak.melding, melding);
  assert.equal(sak.status, 'ny');
  assert.equal(sak.ulest, true);
  assert.equal(sak.mottattVersjon, 1);
  assert.ok(sak.logg.some(h => h.hva === 'oppdaterte emnet' && h.hvem === user.navn));
});

function emailSetup(sendSmtp, sync, ctx) {
  const result = setup({ sendSmtp, syncInbox: sync }, ctx);
  Object.assign(result.env, {
    EMAIL_SEND_ENABLED: 'true', EMAIL_RECEIVE_ENABLED: 'true', EMAIL_FROM: replyAddress,
    WEBHUSET_MAIL_PASSWORD: 'fiktivt-passord'
  });
  const send = (data, token) => result.call('/api/admin/svar', 'POST', {
    id: result.message.id, svar: 'Oppdiktet svar', ...data
  }, token);
  return { ...result, send };
}

test('bare administratorer kan lese tilgang og varselmottakere', async () => {
  const { env, call } = emailSetup();
  const path = '/api/admin/tilgang';
  env.ADMIN_EPOSTER = 'ADMIN@example.test, andre@example.test, admin@example.test';
  env.EMAIL_NOTIFY_RECIPIENTS = 'ANDRE@example.test, varsel@example.test, andre@example.test, ugyldig, ' + replyAddress;
  const response = await call(path);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), {
    administratorer: [user.epost, 'andre@example.test'],
    varselmottakere: ['andre@example.test', 'varsel@example.test'],
    epostSending: true
  });
  for (const method of ['POST', 'DELETE']) assert.equal((await call(path, method)).status, 405);
  assert.equal((await call(path, 'GET', undefined, '')).status, 401);
  env.EMAIL_SEND_ENABLED = 'false';
  assert.equal((await (await call(path)).json()).epostSending, false);
  delete env.EMAIL_NOTIFY_RECIPIENTS;
  assert.deepEqual((await (await call(path)).json()).varselmottakere, []);
  env.ADMIN_EPOSTER = 'andre@example.test';
  assert.equal((await call(path)).status, 401);
});

test('nettskjema varsler i bakgrunnen én gang, uten saksinnhold eller adminrettigheter', async t => {
  const notices = [], tasks = [];
  const { promise, resolve } = Promise.withResolvers();
  const log = t.mock.method(console, 'error', () => {});
  const { env, call, message } = emailSetup(async (_env, mail) => {
    notices.push(mail);
    return promise;
  }, undefined, { waitUntil: task => tasks.push(task) });
  env.EMAIL_NOTIFY_RECIPIENTS = 'VARSEL@example.test, varsel@example.test, andre@example.test';
  const fields = { ...message, navn: 'Eksempel Navn', tema: 'Eksempeltema', epost: recipient };
  assert.equal((await call('/api/saker', 'POST', fields)).status, 201);
  assert.equal((await call('/api/saker', 'POST', fields)).status, 201);
  assert.equal(tasks.length, 1);
  assert.equal(notices.length, 1);
  const [notice] = notices;
  assert.deepEqual(notice.bcc, ['varsel@example.test', 'andre@example.test']);
  assert.equal(notice.subject, 'FAU-innboksen');
  assert.match(notice.text, /^Ny sak\n\nAvsender: Eksempel Navn\nTema eller kilde: Eksempeltema\n/);
  assert.ok(notice.text.includes('https://hellemyrfau.no/admin/#sak=' + message.id));
  assert.ok(!notice.text.includes(recipient));
  assert.ok(!notice.text.includes(message.melding));
  assert.equal((await call('/api/admin', 'GET', undefined, 'varsel@example.test')).status, 401);
  resolve('feil');
  await Promise.all(tasks);
  assert.deepEqual(log.mock.calls.map(entry => entry.arguments), [['Kunne ikke bekrefte FAU-varsel til alle mottakere.']]);
  const { saker } = await (await call('/api/admin')).json();
  assert.equal(saker[0].id, message.id);
  assert.equal(saker[0].ulest, true);

  env.EMAIL_SEND_ENABLED = 'false';
  assert.equal((await call('/api/saker', 'POST', { ...fields, id: crypto.randomUUID() })).status, 201);
  env.EMAIL_SEND_ENABLED = 'true';
  env.EMAIL_NOTIFY_RECIPIENTS = '';
  assert.equal((await call('/api/saker', 'POST', { ...fields, id: crypto.randomUUID() })).status, 201);
  assert.equal(tasks.length, 1);
});

test('SMTP skiller tydelig aksept og avslag fra ukjent utfall', async () => {
  const env = { WEBHUSET_MAIL_PASSWORD: 'test' };
  const mail = { from: replyAddress, to: recipient, subject: 'Test', text: 'Hei', messageId: '<out@example.test>',
    inReplyTo: '<first@example.test>', references: '<first@example.test>' };
  const outcomes = [
    [{ accepted: [recipient], response: '250 2.0.0 queued' }, 'sendt'],
    [Object.assign(new Error('Avvist'), { responseCode: 550 }), 'feil'],
    [Object.assign(new Error('TLS-tilkobling feilet'), { command: 'CONNECT' }), 'feil'],
    [Object.assign(new Error('Brudd etter DATA'), { command: 'CONN' }), 'venter']
  ];
  for (const [outcome, expected] of outcomes) {
    let closed = false;
    const result = await sendWebhuset(env, mail, options => ({
      async sendMail(message) {
        assert.equal(options.secure, true);
        assert.equal(options.port, 465);
        assert.equal(typeof options.getSocket, 'function');
        assert.equal(message.replyTo, replyAddress);
        assert.equal(message.messageId, mail.messageId);
        assert.equal(message.inReplyTo, mail.inReplyTo);
        assert.equal(message.references, mail.references);
        if (outcome instanceof Error) throw outcome;
        return outcome;
      },
      close() { closed = true; }
    }));
    assert.equal(result, expected);
    assert.equal(closed, true);
  }
});

test('Webhuset får bare ett SMTP-kall per forsøk, og en uavklart sending krever bekreftelse', async () => {
  let calls = 0;
  const { env, call, message, send } = emailSetup(async (env, mail) => {
    const saved = env.DB.sqlite.prepare('SELECT tilstand, nyttelast FROM sak_epost WHERE melding_id = ?').get(mail.messageId);
    assert.equal(saved.tilstand, 'venter');
    assert.equal(saved.nyttelast, null);
    assert.equal(mail.to, recipient);
    assert.equal(mail.from, replyAddress);
    assert.match(mail.subject, /\[FAU-[a-f0-9]{32}\]/);
    assert.match(mail.text, /Testadministrator/);
    return ++calls === 1 ? 'venter' : 'sendt';
  });
  await call('/api/saker', 'POST', message);
  const request = { sendId: crypto.randomUUID(), epost: 'feil@example.test' };
  assert.equal((await send(request, 'no')).status, 401);
  assert.equal((await send(request)).status, 400);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, notatNy: 'Internt' })).status, 200);
  env.DB.sqlite.prepare('UPDATE saker SET epost = ?').run(recipient);
  env.EMAIL_SEND_ENABLED = 'false';
  assert.equal((await send(request)).status, 503);
  assert.equal(calls, 0);
  env.EMAIL_SEND_ENABLED = 'true';

  await Promise.all([send(request), send(request)]);
  const { sak: pending } = await (await send(request)).json();
  assert.equal(pending.status, 'ny');
  assert.equal(pending.epostmeldinger[0].nyttForsok, 'bekreft');
  assert.equal(pending.epostmeldinger[0].tekst, 'Oppdiktet svar');
  assert.equal(calls, 1);
  assert.equal((await send({ sendId: crypto.randomUUID() })).status, 409);
  const replacement = { sendId: crypto.randomUUID(), erstatter: request.sendId };
  assert.equal((await send(replacement)).status, 409);

  const replacementResponses = await Promise.all([
    send({ ...replacement, bekreftet: true }),
    send({ ...replacement, sendId: crypto.randomUUID(), bekreftet: true })
  ]);
  assert.deepEqual(replacementResponses.map(r => r.status).sort(), [200, 409]);
  assert.equal(calls, 2);
  const { saker: [sak] } = await (await call('/api/admin')).json();
  assert.equal(sak.status, 'besvart');
  assert.equal(sak.epostmeldinger.filter(m => m.tilstand === 'sendt').length, 1);
  assert.equal(sak.epostmeldinger.find(m => m.id === request.sendId).erstattet, true);
  const sendeloggen = sak.logg.filter(e => e.hva === 'sendte svar på e-post');
  assert.equal(sendeloggen.length, 1);
  assert.equal(sendeloggen[0].hvem, user.navn);
  assert.equal(sak.epostmeldinger.find(m => m.tilstand === 'sendt').hvem, user.navn);
});

test('Manuell IMAP-henting viser ett utgående og ett innkommende svar, også etter ny levering og bytte av UIDVALIDITY', async () => {
  let outgoing, subject;
  const { env, call, message, send } = emailSetup(async (env, mail) => {
    outgoing = mail.messageId;
    subject = mail.subject;
    return 'sendt';
  }, env => syncInbox(env, makeClient));
  await call('/api/saker', 'POST', { ...message, epost: recipient });
  await send({ sendId: crypto.randomUUID() });
  await call('/api/admin', 'POST', { id: message.id, status: 'arkivert' });
  env.EMAIL_SEND_ENABLED = 'false';
  let uidValidity = 1n;
  const headers = (from = recipient, comment = '', id = 'fake-mail') => [
    'From: ' + from, 'To: ' + replyAddress, 'Message-ID: <' + id + '@example.test>',
    'MIME-Version: 1.0', 'Content-Type: text/html; charset=utf-8', comment,
    '', '<p>Et svar fra forelderen <b>i ren tekst</b></p>'
  ].filter((v, i) => v || i !== 5).join('\r\n');
  const messages = new Map([
    [1, headers('annen@example.test', 'Subject: ' + subject)],
    [2, headers(recipient, 'Subject: ' + subject + '\r\nAuto-Submitted: auto-replied')],
    [3, headers(recipient, 'Subject: ' + subject + '\r\nReturn-Path: <>')],
    [4, headers(recipient, 'In-Reply-To: ' + outgoing)],
    [5, headers(recipient, 'Subject: ' + subject)],
    [6, headers(recipient, 'Subject: Uten sak', 'unknown')]
  ]);
  let latestClosed = false, failOnce = true;
  const makeClient = options => ({
    on() {},
    async connect() { assert.equal(options.port, 993); },
    async mailboxOpen(name, opts) {
      assert.equal(name, 'INBOX');
      assert.equal(opts.readOnly, true);
      return { uidValidity, uidNext: Math.max(...messages.keys()) + 1 };
    },
    async search({ uid }) { return [...messages.keys()].filter(n => n >= Number(uid.split(':')[0])); },
    async fetchOne(uid, fields) {
      if (!fields.size && uid === 5 && failOnce) { failOnce = false; throw new Error('IMAP avbrutt'); }
      return fields.size ? { size: Buffer.byteLength(messages.get(uid)) } : { source: Buffer.from(messages.get(uid)) };
    },
    close() { latestClosed = true; }
  });

  await assert.rejects(syncInbox(env, makeClient), /IMAP avbrutt/);
  assert.equal(latestClosed, true);
  assert.equal(env.DB.sqlite.prepare('SELECT siste_uid FROM epost_postkasse').get().siste_uid, 4);
  assert.deepEqual(await (await call('/api/admin/epost/synk', 'POST')).json(), { venter: false });
  const { saker: [sak], epostSynk } = await (await call('/api/admin')).json();
  assert.ok(epostSynk);
  assert.equal(sak.status, 'under behandling');
  assert.equal(sak.ulest, true);
  assert.equal(sak.mottattVersjon, 2);
  assert.equal(sak.epostmeldinger.filter(e => e.retning === 'inn').length, 1);
  assert.equal(sak.epostmeldinger.filter(e => e.retning === 'ut').length, 1);
  assert.match(sak.epostmeldinger.find(e => e.retning === 'inn').tekst, /i ren tekst/);
  assert.doesNotMatch(sak.epostmeldinger.find(e => e.retning === 'inn').tekst, /<b>/);
  assert.equal(env.DB.sqlite.prepare('SELECT arkivert FROM saker').get().arkivert, null);
  await call('/api/admin', 'POST', { id: message.id, status: 'arkivert' });
  uidValidity++;
  await syncInbox(env, makeClient);
  assert.equal(env.DB.sqlite.prepare('SELECT status FROM saker').get().status, 'arkivert');
  assert.equal(env.DB.sqlite.prepare('SELECT mottatt_versjon FROM saker').get().mottatt_versjon, 2);
  await call('/api/admin', 'DELETE', { id: message.id });
  messages.set(7, headers(recipient, 'Subject: ' + subject, 'deleted'));
  await syncInbox(env, makeClient);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM sak_epost').get().n, 0);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM epost_trader').get().n, 0);
});

test('Manuell henting krever admintilgang og bruker samme lås som planlagt henting', async () => {
  const path = '/api/admin/epost/synk';
  const connected = Promise.withResolvers();
  const resume = Promise.withResolvers();
  let connections = 0;
  let failConnection = false;
  const makeClient = () => ({
    on() {},
    async connect() {
      connections++;
      if (failConnection) throw new Error('Private IMAP-detaljer');
      connected.resolve();
      await resume.promise;
    },
    async mailboxOpen() { return { uidValidity: 1n, uidNext: 1 }; },
    close() {}
  });
  const { env, call } = emailSetup(undefined, env => syncInbox(env, makeClient));
  assert.equal((await call(path, 'POST', undefined, 'invalid')).status, 401);
  assert.equal((await call(path, 'POST', undefined, 'admin', { origin: 'https://other.test' })).status, 403);
  assert.equal((await call(path)).status, 405);
  assert.equal((await call('/api/admin')).status, 200);
  assert.equal(connections, 0);

  env.EMAIL_RECEIVE_ENABLED = 'false';
  assert.deepEqual(await (await call(path, 'POST')).json(), { venter: false });
  assert.equal(connections, 0);
  env.EMAIL_RECEIVE_ENABLED = 'true';

  const previousSync = '2026-01-01T00:00:00.000Z';
  env.DB.sqlite.prepare('INSERT INTO epost_postkasse (adresse, siste_synk) VALUES (?, ?)').run(replyAddress, previousSync);
  const automatic = syncInbox(env, makeClient);
  await connected.promise;
  try {
    const response = await call(path, 'POST');
    assert.equal(response.status, 202);
    assert.deepEqual(await response.json(), { venter: true, epostSynk: previousSync });
    assert.equal(connections, 1);
  } finally {
    resume.resolve();
    await automatic;
  }
  const { epostSynk } = await (await call('/api/admin')).json();
  assert.ok(epostSynk > previousSync);

  failConnection = true;
  const failure = await call(path, 'POST');
  assert.equal(failure.status, 503);
  assert.doesNotMatch(await failure.text(), /Private IMAP-detaljer/);
  assert.equal((await (await call('/api/admin')).json()).epostSynk, epostSynk);
  assert.equal(env.DB.sqlite.prepare('SELECT lease FROM epost_postkasse').get().lease, null);
});

test('direkte e-post gir én ny sak og gjenbruker eksisterende svarflyt uten å gjenopprette slettede saker', async () => {
  const deliveries = [], notices = [], tasks = [];
  const { env, call, message, send } = emailSetup(async (_env, mail) => {
    (mail.bcc ? notices : deliveries).push(mail);
    return 'sendt';
  }, (env, notify) => syncInbox(env, makeClient, notify), { waitUntil: task => tasks.push(task) });
  env.EMAIL_NOTIFY_RECIPIENTS = 'varsel@example.test';
  const activation = '2026-11-01T10:00:00.000Z';
  const after = '2026-11-01T10:01:00.000Z';
  const before = '2026-11-01T09:59:59.000Z';
  const queue = [];
  const add = (id, { subject = 'Spørsmål til FAU', from = recipient, extra = [], received = after } = {}) => {
    queue.push({ received, source: Buffer.from([
      'From: Testforelder <' + from + '>', 'To: kontakt@example.test',
      'Subject: ' + subject, 'Message-ID: <' + id + '@example.test>',
      'Date: Sun, 01 Nov 2026 12:05:00 +0000', // Avsenderens Date er ikke mottakstidspunktet.
      'Content-Type: text/html; charset=utf-8', ...extra, '', '<p>Fiktiv <b>melding</b></p>'
    ].join('\r\n')) });
  };
  let epoch = 1n;
  const makeClient = () => ({
    on() {}, async connect() {}, close() {},
    async mailboxOpen() { return { uidValidity: epoch, uidNext: queue.length + 1 }; },
    async search({ uid }) {
      const [first, last] = uid.split(':').map(Number);
      return queue.map((_, index) => index + 1).filter(value => value >= first && value <= last);
    },
    async fetchOne(uid, fields) {
      const mail = queue[uid - 1];
      return fields.size ? { size: mail.source.length, internalDate: new Date(mail.received) } : { source: mail.source };
    }
  });
  const manualSync = async () => {
    const response = await call('/api/admin/epost/synk', 'POST');
    assert.equal(response.status, 200);
    await Promise.all(tasks.splice(0));
    return (await (await call('/api/admin')).json()).saker;
  };
  add('disallowed-while-disabled', { received: before });
  assert.deepEqual(await manualSync(), []);
  env.EMAIL_DIRECT_SINCE = activation;

  add('for-gammel', { received: before });
  add('direct', { extra: ['References: <privat-samtale@example.test>'] });
  add('direct', { extra: ['References: <privat-samtale@example.test>'] });
  add('auto', { extra: ['Auto-Submitted: auto-replied'] });
  add('retur', { extra: ['Return-Path: <>'] });
  add('ukjent-sak', { subject: 'Ukjent [FAU-abcdef0123456789abcdef0123456789]' });
  let saker = await manualSync();
  assert.equal(saker.length, 1);
  const direct = saker[0];
  assert.equal(direct.kilde, 'epost');
  assert.equal(direct.status, 'ny');
  assert.equal(direct.ulest, true);
  assert.equal(direct.mottatt, after);
  assert.equal(direct.navn, 'Testforelder');
  assert.equal(direct.epost, recipient);
  assert.equal(direct.emne, 'Spørsmål til FAU');
  assert.equal(direct.melding, 'Fiktiv melding');
  assert.equal(notices.length, 1);
  const [initialNotice] = notices;
  assert.match(initialNotice.text, /^Ny sak\n\nAvsender: Testforelder\nTema eller kilde: Direkte e-post/);
  assert.ok(!initialNotice.text.includes(direct.emne));
  assert.ok(!initialNotice.text.includes(direct.melding));

  await call('/api/saker', 'POST', { ...message, epost: recipient });
  await call('/api/admin', 'POST', { id: direct.id, emne: 'Omformulert, internt emne' });
  assert.equal((await send({ id: direct.id, sendId: crypto.randomUUID() })).status, 200);
  assert.equal((await send({ sendId: crypto.randomUUID() })).status, 200);
  const [directReply, otherReply] = deliveries;
  assert.match(directReply.subject, /^Melding fra FAU Hellemyr \[FAU-[a-f0-9]{32}\]$/);
  assert.equal(directReply.references, undefined);
  assert.equal(otherReply.references, undefined);
  assert.match(directReply.text, /Vennlig hilsen\nTestadministrator\nFAU Hellemyr\nhttps:\/\/hellemyrfau\.no$/);
  assert.equal(notices.length, 2);
  assert.notEqual(initialNotice.references, notices[1].references);
  await call('/api/admin', 'POST', { id: direct.id, status: 'arkivert' });
  add('valid-reply', { subject: 'Endret emne', extra: ['In-Reply-To: ' + directReply.messageId] });
  add('other-sender', { subject: directReply.subject, from: 'annen@example.test' });
  add('conflict', { subject: otherReply.subject, extra: ['In-Reply-To: ' + directReply.messageId] });
  add('reply-to-notice', { subject: 'Re: FAU-innboksen', extra: ['In-Reply-To: ' + initialNotice.messageId] });

  saker = await manualSync();
  assert.equal(saker.filter(s => s.kilde === 'epost').length, 3);
  const reopened = saker.find(s => s.id === direct.id);
  assert.equal(reopened.status, 'under behandling');
  assert.equal(reopened.emne, 'Omformulert, internt emne');
  assert.equal(reopened.ulest, true);
  assert.equal(reopened.epostmeldinger.filter(e => e.retning === 'inn').length, 1);
  assert.equal(saker.find(s => s.id === message.id).epostmeldinger.filter(e => e.retning === 'inn').length, 0);
  assert.equal(saker.filter(s => s.id !== direct.id && s.kilde === 'epost' && s.status === 'ny').length, 2);
  assert.equal(saker.filter(s => s.kilde === 'epost' && s.epost === 'annen@example.test').length, 1);
  assert.equal(notices.length, 5);
  assert.equal(notices[2].references, initialNotice.references);
  assert.match(notices[2].text, /^Nytt svar\n/);

  assert.equal((await send({ id: direct.id, sendId: crypto.randomUUID(), svar: 'Andre svar fra FAU' })).status, 200);
  const followUp = deliveries.at(-1);
  assert.equal(followUp.subject, directReply.subject);
  assert.notEqual(followUp.messageId, directReply.messageId);
  assert.equal(followUp.inReplyTo, directReply.messageId);
  assert.equal(followUp.references, directReply.messageId);
  const followUpHeaders = ['In-Reply-To: ' + followUp.messageId, 'References: ' + followUp.references + ' ' + followUp.messageId];
  add('follow-up-reply', { subject: followUp.subject, extra: followUpHeaders });
  add('follow-up-reply', { subject: followUp.subject, extra: followUpHeaders });
  saker = await manualSync();
  assert.equal(saker.filter(s => s.kilde === 'epost').length, 3);
  assert.equal(saker.find(s => s.id === direct.id).epostmeldinger.filter(e => e.retning === 'inn').length, 2);
  assert.equal(notices.length, 6);
  assert.equal(notices[5].subject, initialNotice.subject);
  assert.equal(notices[5].references, initialNotice.references);
  assert.notEqual(notices[5].messageId, notices[2].messageId);
  assert.notEqual(notices[5].references, followUp.references);

  await call('/api/admin', 'DELETE', { id: direct.id });
  add('deleted', { extra: ['In-Reply-To: ' + directReply.messageId] });
  saker = await manualSync();
  assert.equal(saker.filter(s => s.kilde === 'epost').length, 2);
  epoch++;
  // Reskann den opprinnelige meldingen etter UIDVALIDITY-bytte uten å gjenopprette saken.
  saker = await manualSync();
  assert.equal(saker.filter(s => s.kilde === 'epost').length, 2);
  assert.equal(saker.find(s => s.id === message.id).epostmeldinger.filter(e => e.retning === 'inn').length, 0);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM epost_import').get().n, 3);
  assert.equal(notices.length, 6);

  add('retry-after-d1-failure', { subject: 'Feiltest' });
  env.DB.sqlite.exec("CREATE TRIGGER fail_email_case BEFORE INSERT ON saker WHEN NEW.emne = 'Feiltest' BEGIN SELECT RAISE(ABORT, 'test'); END");
  assert.equal((await call('/api/admin/epost/synk', 'POST')).status, 503);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM epost_import').get().n, 3);
  env.DB.sqlite.exec('DROP TRIGGER fail_email_case');
  saker = await manualSync();
  assert.equal(saker.filter(s => s.emne === 'Feiltest').length, 1);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM epost_import').get().n, 4);
});

test('lesemarkeringen deles mellom administratorer og kvitterer bare for meldinger som ble vist', async () => {
  const other = { epost: 'annen-admin@example.test', navn: 'Annen administrator' };
  const sending = Promise.withResolvers();
  const accepted = Promise.withResolvers();
  const { env, call, message } = setup({
    authenticate: async req => req.headers.get('authorization') === 'Bearer andre' ? other : services.authenticate(req),
    async sendSmtp() {
      sending.resolve();
      await accepted.promise;
      return 'sendt';
    }
  });
  Object.assign(env, {
    ADMIN_EPOSTER: user.epost + ',' + other.epost, EMAIL_SEND_ENABLED: 'true', EMAIL_RECEIVE_ENABLED: 'true',
    EMAIL_FROM: replyAddress, WEBHUSET_MAIL_PASSWORD: 'fiktivt'
  });
  const vistSak = async token => {
    const res = await call('/api/admin', 'GET', undefined, token);
    return (await res.json()).saker.find(s => s.id === message.id);
  };
  const merkLest = (versjon, token) => call('/api/admin/lest', 'POST', { id: message.id, versjon }, token);
  const motta = () => env.DB.sqlite.prepare(`INSERT INTO sak_epost (id, sak_id, retning, tid, hvem, epost, tekst, tilstand)
    VALUES (?, ?, 'inn', ?, 'Fiktiv forelder', ?, 'Fiktivt svar', 'mottatt')`)
    .run(crypto.randomUUID(), message.id, new Date().toISOString(), recipient);

  await call('/api/saker', 'POST', { ...message, epost: recipient });
  const seen = await vistSak('admin');
  assert.equal(seen.ulest, true);
  assert.equal((await merkLest(seen.mottattVersjon, 'uten-tilgang')).status, 401);
  assert.equal((await merkLest(0, 'admin')).status, 400);
  assert.equal((await merkLest(seen.mottattVersjon + 4, 'admin')).status, 409);
  assert.equal((await vistSak('andre')).ulest, true);

  assert.equal((await merkLest(seen.mottattVersjon, 'admin')).status, 200);
  const readByEveryone = await vistSak('andre');
  assert.equal(readByEveryone.ulest, false);
  assert.equal(readByEveryone.status, 'under behandling');
  assert.equal(readByEveryone.logg.filter(h => h.hva === 'status: under behandling').length, 1);

  const sendingReply = call('/api/admin/svar', 'POST', { id: message.id, sendId: crypto.randomUUID(), svar: 'Fiktivt svar fra FAU' });
  await sending.promise;
  try {
    motta();
    const stale = await (await merkLest(seen.mottattVersjon, 'andre')).json();
    assert.equal(stale.lestVersjon, seen.mottattVersjon);
    assert.equal((await vistSak('andre')).ulest, true);
  } finally {
    accepted.resolve();
    assert.equal((await sendingReply).status, 200);
  }
  const afterSend = await vistSak('admin');
  assert.equal(afterSend.ulest, true);
  assert.equal(afterSend.status, 'under behandling');

  assert.equal((await merkLest(afterSend.mottattVersjon, 'andre')).status, 200);
  assert.equal((await vistSak('admin')).ulest, false);
  await call('/api/admin', 'POST', { id: message.id, status: 'arkivert' });
  assert.equal((await vistSak('admin')).status, 'arkivert');
  motta();
  const reopened = await vistSak('andre');
  assert.equal(reopened.status, 'under behandling');
  assert.equal(reopened.ulest, true);
  assert.equal(reopened.mottattVersjon, afterSend.mottattVersjon + 1);
});

test('feil i historikklagring ruller tilbake statusendring; detaljer lekkes ikke', async () => {
  const { env, call, message } = setup();
  await call('/api/saker', 'POST', message);
  env.DB.sqlite.exec("CREATE TRIGGER fail_log BEFORE INSERT ON hendelser BEGIN SELECT RAISE(ABORT, 'private details'); END");
  const response = await call('/api/admin', 'POST', { id: message.id, status: 'arkivert', notatNy: 'Hemmelig tekst' });
  assert.equal(response.status, 503);
  assert.doesNotMatch(await response.text(), /private details|Hemmelig/);
  assert.equal(env.DB.sqlite.prepare('SELECT status FROM saker').get().status, 'ny');
});

test('sletter bare saker som har vært arkivert i minst tolv måneder, med tilhørende hendelser', async () => {
  const { env, call, message } = setup();
  const now = new Date('2026-11-15T12:00:00.000Z');
  for (const [status, date] of [['arkivert', '2025-11-15T12:00:00.000Z'], ['arkivert', '2025-11-15T12:00:00.001Z'], ['ny', null]]) {
    const id = crypto.randomUUID();
    await call('/api/saker', 'POST', { ...message, id });
    await call('/api/admin', 'POST', { id, notatNy: 'Internt notat' });
    env.DB.sqlite.prepare('UPDATE saker SET status = ?, arkivert = ? WHERE id = ?').run(status, date, id);
  }
  await purgeArchived(env, now);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM saker').get().n, 2);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM hendelser').get().n, 4);
  assert.equal(archiveCutoff(new Date('2024-02-29T12:00:00Z')), '2023-02-28T12:00:00.000Z');
});

test('Google-signatur, mottaker, utløp og verifisert e-post kontrolleres', async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const sign = async (patch = {}, audience = 'client', issuer = 'https://accounts.google.com', expiry = '1h') => new SignJWT({ email: user.epost, email_verified: true, ...patch })
    .setProtectedHeader({ alg: 'RS256' }).setSubject('google-user').setAudience(audience).setIssuer(issuer).setExpirationTime(expiry).sign(privateKey);
  const good = await sign();
  assert.equal((await verifyGoogleToken(good, 'client', publicKey)).epost, user.epost);
  for (const token of [await sign({}, 'other'), await sign({}, 'client', 'https://evil.test'), await sign({}, 'client', 'accounts.google.com', '0s'), await sign({ email_verified: false })]) {
    await assert.rejects(() => verifyGoogleToken(token, 'client', publicKey));
  }
  const otherKeys = await generateKeyPair('RS256');
  await assert.rejects(() => verifyGoogleToken(good, 'client', otherKeys.publicKey));
  assert.equal(await authenticate(new Request('https://api.test'), { GOOGLE_CLIENT_ID: 'client' }), null);
  assert.equal(await authenticate(new Request('https://api.test', { headers: { authorization: 'Bearer garbage' } }), { GOOGLE_CLIENT_ID: 'client', ADMIN_EPOSTER: user.epost }), null);
});

test('Turnstile krever gyldig resultat, riktig vert og riktig handling', async t => {
  let result = { success: true, hostname: 'hellemyrfau.no', action: 'send-sak' };
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    assert.equal(JSON.parse(options.body).secret, 'secret');
    return Response.json(result);
  });
  const env = { TURNSTILE_SECRET_KEY: 'secret', TURNSTILE_HOSTNAMES: 'hellemyrfau.no' };
  assert.equal(await verifyTurnstile('token', env), true);
  for (const patch of [{ success: false }, { hostname: 'evil.test' }, { action: 'other' }]) {
    result = { success: true, hostname: 'hellemyrfau.no', action: 'send-sak', ...patch };
    assert.equal(await verifyTurnstile('token', env), false);
  }
});


test('åpent mottak godtar Turnstile fra sluttdomener og github.io', async t => {
  const { vars: env } = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  env.TURNSTILE_SECRET_KEY = 'secret';
  let result = { success: true, hostname: 'hellemyrfau.no', action: 'send-sak' };
  t.mock.method(globalThis, 'fetch', async () => Response.json(result));
  for (const hostname of ['hellemyrfau.no', 'www.hellemyrfau.no', 'hellemyrfau.github.io']) {
    result.hostname = hostname;
    assert.equal(await verifyTurnstile('token', env), true);
  }
  for (const hostname of ['evil.test', 'hellemyrfau.github.io.evil.test']) {
    result.hostname = hostname;
    assert.equal(await verifyTurnstile('token', env), false);
  }
});

test('Turnstile-testnøkkel godtas bare med lokale originer', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true, hostname: 'example.com' }));
  const env = { TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA', ALLOWED_ORIGINS: 'http://localhost:8000' };
  assert.equal(await verifyTurnstile('XXXX.DUMMY.TOKEN.XXXX', env), true);
  env.ALLOWED_ORIGINS = 'https://hellemyrfau.no';
  assert.equal(await verifyTurnstile('XXXX.DUMMY.TOKEN.XXXX', env), false);
  env.ALLOWED_ORIGINS = '';
  assert.equal(await verifyTurnstile('XXXX.DUMMY.TOKEN.XXXX', env), false);
});
