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
function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');
  sqlite.exec(readFileSync(new URL('../worker/migrations/0001_saker.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../worker/migrations/0002_epost.sql', import.meta.url), 'utf8'));
  sqlite.exec(readFileSync(new URL('../worker/migrations/0003_webhuset.sql', import.meta.url), 'utf8'));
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
function setup(extraServices) {
  const env = { DB: database(), ALLOWED_ORIGINS: origin, ADMIN_EPOSTER: user.epost,
    GOOGLE_CLIENT_ID: 'client-id', SUBMISSION_ORIGINS: origin, SUBMISSIONS_OPEN: 'true', TURNSTILE_SECRET_KEY: 'secret', TURNSTILE_HOSTNAMES: 'hellemyrfau.no',
    SUBMISSION_LIMITER: { limit: async () => ({ success: true }) } };
  const call = (path, method = 'GET', data, token = 'admin', extra = {}) => handleRequest(new Request('https://api.test' + path, {
    method, headers: { origin, 'cf-connecting-ip': '192.0.2.1', 'content-type': 'application/json', authorization: 'Bearer ' + token, ...extra },
    body: data === undefined ? undefined : JSON.stringify(data)
  }), env, { ...services, ...extraServices });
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
  const { saker } = await response.json();
  assert.equal(saker[0].melding, message.melding);
  assert.equal(saker[0].epost, '');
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

test('admin lagrer samtidige notater, ansvarlig og historikk uten å erstatte hele saken', async () => {
  const { env, call, message } = setup();
  await call('/api/saker', 'POST', message);
  const responses = await Promise.all([
    call('/api/admin', 'POST', { id: message.id, notatNy: 'Notat én' }),
    call('/api/admin', 'POST', { id: message.id, notatNy: 'Notat to' })
  ]);
  assert.ok(responses.every(r => r.status === 200));
  const response = await call('/api/admin', 'POST', { id: message.id, status: 'besvart', ansvarlig: user.epost });
  const { sak } = await response.json();
  assert.equal(sak.notater.length, 2);
  assert.equal(sak.svar.length, 0);
  assert.equal(sak.logg.length, 3);
  assert.equal(sak.status, 'besvart');
  assert.equal(sak.ansvarlig, user.epost);
  assert.equal((await call('/api/admin', 'POST', { id: message.id, ansvarlig: 'unknown@example.test' })).status, 400);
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
const ahaAccountId = '44147d2e-9adf-48b5-81b7-126c822a4dcb';

function emailSetup(sendSmtp) {
  const result = setup({ sendSmtp });
  Object.assign(result.env, {
    EMAIL_SEND_ENABLED: 'true', EMAIL_RECEIVE_ENABLED: 'true', EMAIL_FROM: replyAddress,
    WEBHUSET_MAIL_PASSWORD: 'fiktivt-passord', EMAIL_PROVIDER: 'webhuset'
  });
  const send = (data, token) => result.call('/api/admin/svar', 'POST', {
    id: result.message.id, svar: 'Oppdiktet svar', ...data
  }, token);
  return { ...result, send };
}

test('SMTP lagrer før utsending og avgrenser hva som regnes som akseptert', async () => {
  const env = { WEBHUSET_MAIL_PASSWORD: 'test' };
  const attempt = { sendekonto: replyAddress, melding_id: '<out@example.test>' };
  const mail = { from: replyAddress, to: recipient, subject: 'Test', text: 'Hei' };
  const outcomes = [
    [{ accepted: [recipient], response: '250 2.0.0 queued', messageId: attempt.melding_id }, 'sendt'],
    [Object.assign(new Error('Avvist'), { responseCode: 550 }), 'feil'],
    [Object.assign(new Error('Brudd etter DATA'), { command: 'CONN' }), 'venter']
  ];
  for (const [outcome, expected] of outcomes) {
    let closed = false;
    const result = await sendWebhuset(env, attempt, mail, options => ({
      async sendMail(message) {
        assert.equal(options.secure, true);
        assert.equal(options.port, 465);
        assert.equal(message.replyTo, replyAddress);
        assert.equal(message.messageId, attempt.melding_id);
        if (outcome instanceof Error) throw outcome;
        return outcome;
      },
      close() { closed = true; }
    }));
    assert.equal(result.status, expected);
    assert.equal(closed, true);
  }
});

test('Webhuset får bare ett SMTP-kall per forsøk, og en uavklart sending krever bekreftelse', async () => {
  let calls = 0;
  const { env, call, message, send } = emailSetup(async (env, attempt, mail) => {
    assert.equal(attempt.tilstand, 'venter');
    assert.equal(mail.to, recipient);
    assert.equal(mail.from, replyAddress);
    assert.match(mail.subject, /\[FAU-[a-f0-9]{32}\]/);
    assert.match(mail.text, /Testadministrator/);
    return { status: ++calls === 1 ? 'venter' : 'sendt' };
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
  const { sak: pending } = await (await send({ ...request, provIgjen: true })).json();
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
  assert.equal(sak.logg.filter(e => e.hva === 'sendte svar på e-post').length, 1);
});

test('AhaSend bruker samme konto, nøkkel og innhold ved tidsavbrudd og Webhuset overtar nye forsøk', async t => {
  let smtp = 0, api = 0, firstBody;
  const { env, call, message, send } = emailSetup(async () => { smtp++; return { status: 'sendt' }; });
  Object.assign(env, { EMAIL_PROVIDER: 'ahasend', AHASEND_ACCOUNT_ID: ahaAccountId, AHASEND_API_KEY: 'test-api-key' });
  await call('/api/saker', 'POST', { ...message, epost: recipient });
  const request = { sendId: crypto.randomUUID() };
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.ahasend.com/v2/accounts/' + ahaAccountId + '/messages');
    assert.equal(options.headers['idempotency-key'], 'fau-svar/' + request.sendId);
    assert.equal(options.headers.authorization, 'Bearer test-api-key');
    const payload = JSON.parse(options.body);
    assert.equal(payload.reply_to.email, replyAddress);
    assert.equal(payload.from.email, replyAddress);
    assert.deepEqual(payload.tracking, { open: false, click: false });
    assert.equal(payload.recipients[0].email, recipient);
    if (++api === 1) { firstBody = options.body; throw new Error('timeout'); }
    assert.equal(options.body, firstBody);
    return Response.json({ data: [{ id: 'provider-id', status: 'queued', message_id_header: '<aha@example.test>' }] }, { status: 202 });
  });
  const out = await (await send(request)).json();
  assert.equal(out.sak.epostmeldinger[0].nyttForsok, 'samme');
  delete env.AHASEND_API_KEY;
  const pending = await (await send({ ...request, provIgjen: true })).json();
  assert.equal(pending.sak.epostmeldinger[0].nyttForsok, 'bekreft');
  assert.equal(smtp, 0);
  assert.equal((await send({ sendId: crypto.randomUUID(), svar: 'Et annet svar' })).status, 200);
  assert.equal(smtp, 1);
  env.AHASEND_API_KEY = 'test-api-key';
  env.AHASEND_ACCOUNT_ID = crypto.randomUUID();
  await send({ ...request, provIgjen: true });
  assert.equal(api, 1);
  env.AHASEND_ACCOUNT_ID = ahaAccountId;
  await Promise.all([send({ ...request, provIgjen: true }), send({ ...request, provIgjen: true })]);
  assert.equal(api, 2);
  assert.equal(smtp, 1);
  assert.equal(env.DB.sqlite.prepare('SELECT melding_id FROM sak_epost WHERE id = ?').get(request.sendId).melding_id, '<aha@example.test>');
  env.EMAIL_PROVIDER = 'webhuset';
  await send({ sendId: crypto.randomUUID(), svar: 'Webhuset valgt eksplisitt' });
  assert.equal(smtp, 2);
});

test('et utløpt AhaSend-forsøk sendes aldri med den gamle nøkkelen', async t => {
  const { env, call, message, send } = emailSetup();
  Object.assign(env, { EMAIL_PROVIDER: 'ahasend', AHASEND_ACCOUNT_ID: ahaAccountId, AHASEND_API_KEY: 'key' });
  await call('/api/saker', 'POST', { ...message, epost: recipient });
  const fetch = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }));
  const request = { sendId: crypto.randomUUID() };
  await send(request);
  env.DB.sqlite.prepare("UPDATE sak_epost SET tid = '2020-01-01T00:00:00Z' WHERE id = ?").run(request.sendId);
  const { sak } = await (await send({ ...request, provIgjen: true })).json();
  assert.equal(sak.epostmeldinger[0].nyttForsok, 'bekreft');
  assert.equal(fetch.mock.callCount(), 1);
});

test('IMAP viser ett utgående og ett innkommende svar, også etter ny levering og bytte av UIDVALIDITY', async () => {
  let outgoing, subject;
  const { env, call, message, send } = emailSetup(async (env, attempt, mail) => {
    outgoing = attempt.melding_id;
    subject = mail.subject;
    return { status: 'sendt' };
  });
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
  await syncInbox(env, makeClient);
  const { saker: [sak], epostSynk } = await (await call('/api/admin')).json();
  assert.ok(epostSynk);
  assert.equal(sak.status, 'under behandling');
  assert.equal(sak.epostmeldinger.filter(e => e.retning === 'inn').length, 1);
  assert.equal(sak.epostmeldinger.filter(e => e.retning === 'ut').length, 1);
  assert.match(sak.epostmeldinger.find(e => e.retning === 'inn').tekst, /i ren tekst/);
  assert.doesNotMatch(sak.epostmeldinger.find(e => e.retning === 'inn').tekst, /<b>/);
  assert.equal(env.DB.sqlite.prepare('SELECT arkivert FROM saker').get().arkivert, null);
  await call('/api/admin', 'POST', { id: message.id, status: 'arkivert' });
  uidValidity++;
  await syncInbox(env, makeClient);
  assert.equal(env.DB.sqlite.prepare('SELECT status FROM saker').get().status, 'arkivert');
  await call('/api/admin', 'DELETE', { id: message.id });
  messages.set(7, headers(recipient, 'Subject: ' + subject, 'deleted'));
  await syncInbox(env, makeClient);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM sak_epost').get().n, 0);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM epost_trader').get().n, 0);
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
