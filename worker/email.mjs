import { ahaAccount, ahaPayload, sendAha } from "./email/ahasend.mjs";

const retryWindow = 23 * 60 * 60 * 1000; // Margin før AhaSends 24-timersgrense.
const sendLock = 60 * 1000;
const mailbox = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z0-9-]+$/i;

export const canEmail = value => typeof value === "string" && value.length <= 254 && mailbox.test(value);

export function receiveEnabled(env) {
  return env.EMAIL_RECEIVE_ENABLED === "true" && canEmail(env.EMAIL_FROM) && Boolean(env.WEBHUSET_MAIL_PASSWORD);
}

export function emailEnabled(env) {
  return env.EMAIL_SEND_ENABLED === "true" && receiveEnabled(env);
}

export function emailRetry(row, env, now = Date.now()) {
  if (!emailEnabled(env) || row.erstattet || emailSending(row, now)) return null;
  if (row.tilstand === "feil") return "ny";
  if (row.tilstand !== "venter") return null;
  const safe = row.leverandor === "ahasend" && row.sendekonto === ahaAccount(env) && now - Date.parse(row.tid) < retryWindow;
  return safe ? "samme" : "bekreft";
}

export const emailSending = (row, now = Date.now()) => row.startet && Date.parse(row.startet) > now - sendLock;

export async function sendReply(env, user, { id, sendId, reply, retry, replaces, confirmed }, fail, sendSmtp) {
  const { DB: db } = env;
  const sak = await db.prepare("SELECT epost FROM saker WHERE id = ?").bind(id).first();
  if (!sak) fail(404, "Fant ikke saken.");
  if (!canEmail(sak.epost)) fail(400, "Saken har ingen gyldig e-postadresse.");
  if (!emailEnabled(env)) fail(503, "Sending av e-post er midlertidig stengt.");

  const now = new Date();
  const started = now.toISOString();
  const stale = new Date(+now - sendLock).toISOString();
  const find = sendId => db.prepare(`SELECT e.*,
    EXISTS (SELECT 1 FROM sak_epost AS n WHERE n.erstatter = e.id) AS erstattet
    FROM sak_epost AS e WHERE e.retning = 'ut' AND e.id = ?`).bind(sendId).first();

  let attempt = await find(sendId);
  if (attempt) {
    if (attempt.sak_id !== id || attempt.tekst !== reply) fail(409, "Sendeforsøket tilhører en annen melding.");
    if (!retry) return;
    if (emailRetry(attempt, env, +now) !== "samme") return;
    const claimed = await db.prepare(`UPDATE sak_epost SET startet = ?
      WHERE retning = 'ut' AND id = ? AND tilstand = 'venter' AND (startet IS NULL OR startet <= ?)
      AND NOT EXISTS (SELECT 1 FROM sak_epost WHERE erstatter = ?) RETURNING *`)
      .bind(started, sendId, stale, sendId).first();
    if (!claimed) return;
    attempt = claimed;
  } else {
    if (retry) fail(404, "Fant ikke sendeforsøket.");
    if (replaces) {
      const previous = await find(replaces);
      if (!previous || previous.sak_id !== id || previous.tekst !== reply) fail(409, "Fant ikke det tidligere sendeforsøket.");
      if (!emailRetry(previous, env, +now) || (previous.tilstand === "venter" && !confirmed)) {
        fail(409, "Forny innboksen og bekreft eventuelt et nytt sendeforsøk.");
      }
    }

    const aha = env.EMAIL_PROVIDER === "ahasend" && ahaAccount(env);
    const provider = aha ? "ahasend" : "webhuset";
    await db.prepare("INSERT INTO epost_trader (sak_id, token) SELECT id, ? FROM saker WHERE id = ? ON CONFLICT(sak_id) DO NOTHING")
      .bind(crypto.randomUUID().replaceAll("-", ""), id).run();
    const thread = await db.prepare("SELECT token FROM epost_trader WHERE sak_id = ?").bind(id).first();
    if (!thread) fail(404, "Fant ikke saken.");

    const mail = {
      from: env.EMAIL_FROM,
      to: sak.epost,
      subject: "Svar fra FAU Hellemyr [FAU-" + thread.token + "]",
      text: `${reply}\n\nVennlig hilsen\n${user.navn}\nFAU Hellemyr`
    };
    const payload = aha ? ahaPayload(mail) : JSON.stringify(mail);
    const messageId = aha ? null : `<fau-${sendId}@${env.EMAIL_FROM.split("@")[1]}>`;
    // Samme melding kan ha flere forsøk. Bare ett nytt forsøk kan erstatte det forrige.
    attempt = await db.prepare(`INSERT INTO sak_epost
      (id, retning, sak_id, tid, hvem, epost, tekst, tilstand, nyttelast, leverandor, sendekonto, melding_id, startet, erstatter)
      SELECT ?, 'ut', s.id, ?, ?, ?, ?, 'venter', ?, ?, ?, ?, ?, ?
      FROM saker AS s WHERE s.id = ? AND s.epost = ? AND (
        (? IS NULL AND NOT EXISTS (
          SELECT 1 FROM sak_epost AS e WHERE e.retning = 'ut' AND e.sak_id = s.id AND e.tekst = ?
            AND e.tilstand IN ('venter', 'feil') AND NOT EXISTS (SELECT 1 FROM sak_epost WHERE erstatter = e.id)
        )) OR EXISTS (
          SELECT 1 FROM sak_epost AS e WHERE e.retning = 'ut' AND e.sak_id = s.id AND e.id = ?
            AND (e.tilstand = 'feil' OR (e.tilstand = 'venter' AND ? = 1))
            AND (e.startet IS NULL OR e.startet <= ?)
        )
      ) ON CONFLICT DO NOTHING RETURNING *`)
      .bind(sendId, started, user.navn, user.epost, reply, payload, provider, aha || env.EMAIL_FROM,
        messageId, started, replaces, id, sak.epost, replaces, reply, replaces, Number(confirmed), stale).first();
    if (!attempt) {
      const existing = await find(sendId);
      if (existing?.sak_id === id && existing.tekst === reply) return;
      fail(409, "Oppdater innboksen og bruk det eksisterende sendeforsøket.");
    }
  }

  let result;
  try {
    if (attempt.leverandor === "ahasend") {
      result = await sendAha(env, attempt);
    } else {
      const send = sendSmtp ?? (await import("./email/smtp.mjs")).sendWebhuset;
      result = await send(env, attempt, JSON.parse(attempt.nyttelast));
    }
  } catch {
    result = { status: "venter" };
  }
  // Et avslag ved gjentakelse av et tidligere uavklart API-kall beviser ikke utfallet av første kall.
  const status = retry && result.status === "feil" ? "venter" : result.status;
  await db.prepare(`UPDATE sak_epost SET tilstand = ?, startet = NULL, leverandor_id = ?,
      melding_id = COALESCE(?, melding_id), nyttelast = CASE WHEN ? = 'sendt' THEN NULL ELSE nyttelast END
    WHERE retning = 'ut' AND id = ? AND startet = ?`)
    .bind(status, result.id || null, result.messageId || null, status, sendId, started).run();
}
