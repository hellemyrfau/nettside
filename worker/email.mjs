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
  return row.tilstand === "venter" ? "bekreft" : null;
}

export const emailSending = (row, now = Date.now()) => row.startet && Date.parse(row.startet) > now - sendLock;

export async function sendReply(env, user, { id, sendId, reply, replaces, confirmed }, fail, sendSmtp) {
  const { DB: db } = env;
  const sak = await db.prepare("SELECT epost FROM saker WHERE id = ?").bind(id).first();
  if (!sak) fail(404, "Fant ikke saken.");
  if (!canEmail(sak.epost)) fail(400, "Saken har ingen gyldig e-postadresse.");
  if (!emailEnabled(env)) fail(503, "Sending av e-post er midlertidig stengt.");

  const now = new Date();
  const started = now.toISOString();
  const stale = new Date(+now - sendLock).toISOString();
  const find = sendId => db.prepare(`SELECT e.sak_id, e.tekst, e.tilstand, e.startet,
    EXISTS (SELECT 1 FROM sak_epost AS n WHERE n.erstatter = e.id) AS erstattet
    FROM sak_epost AS e WHERE e.retning = 'ut' AND e.id = ?`).bind(sendId).first();

  const existing = await find(sendId);
  if (existing) {
    if (existing.sak_id !== id || existing.tekst !== reply) fail(409, "Sendeforsøket tilhører en annen melding.");
    return;
  }
  if (replaces) {
    const previous = await find(replaces);
    if (!previous || previous.sak_id !== id || previous.tekst !== reply) fail(409, "Fant ikke det tidligere sendeforsøket.");
    const retry = emailRetry(previous, env, +now);
    if (!retry || (retry === "bekreft" && !confirmed)) {
      fail(409, "Forny innboksen og bekreft eventuelt et nytt sendeforsøk.");
    }
  }

  await db.prepare("INSERT INTO epost_trader (sak_id, token) SELECT id, ? FROM saker WHERE id = ? ON CONFLICT(sak_id) DO NOTHING")
    .bind(crypto.randomUUID().replaceAll("-", ""), id).run();
  const thread = await db.prepare("SELECT token FROM epost_trader WHERE sak_id = ?").bind(id).first();
  if (!thread) fail(404, "Fant ikke saken.");

  // E-postklienter kan gruppere senere svar rundt den første aksepterte meldingen.
  const firstSent = await db.prepare(`SELECT melding_id FROM sak_epost
    WHERE sak_id = ? AND retning = 'ut' AND tilstand = 'sendt' AND melding_id IS NOT NULL
    ORDER BY tid, id LIMIT 1`).bind(id).first();

  const mail = {
    from: env.EMAIL_FROM,
    to: sak.epost,
    subject: `Melding fra FAU Hellemyr [FAU-${thread.token}]`,
    text: `${reply}\n\nVennlig hilsen\n${user.navn}\nFAU Hellemyr\nhttps://hellemyrfau.no`,
    messageId: `<fau-${sendId}@${env.EMAIL_FROM.split("@")[1]}>`,
    inReplyTo: firstSent?.melding_id,
    references: firstSent?.melding_id
  };
  // Bare kallet som oppretter raden får sende. Et gammelt forsøk kan erstattes én gang.
  const attempt = await db.prepare(`INSERT INTO sak_epost
      (id, retning, sak_id, tid, hvem, epost, tekst, tilstand, melding_id, startet, erstatter)
      SELECT ?, 'ut', s.id, ?, ?, ?, ?, 'venter', ?, ?, ?
      FROM saker AS s WHERE s.id = ? AND s.epost = ? AND (
        (? IS NULL AND NOT EXISTS (
          SELECT 1 FROM sak_epost AS e WHERE e.retning = 'ut' AND e.sak_id = s.id AND e.tekst = ?
            AND e.tilstand IN ('venter', 'feil') AND NOT EXISTS (SELECT 1 FROM sak_epost WHERE erstatter = e.id)
        )) OR EXISTS (
          SELECT 1 FROM sak_epost AS e WHERE e.retning = 'ut' AND e.sak_id = s.id AND e.id = ?
            AND (e.tilstand = 'feil' OR (e.tilstand = 'venter' AND ? = 1))
            AND (e.startet IS NULL OR e.startet <= ?)
        )
      ) ON CONFLICT DO NOTHING RETURNING id`)
    .bind(sendId, started, user.navn, user.epost, reply, mail.messageId, started, replaces,
      id, sak.epost, replaces, reply, replaces, Number(confirmed), stale).first();
  if (!attempt) {
    const concurrent = await find(sendId);
    if (concurrent?.sak_id === id && concurrent.tekst === reply) return;
    fail(409, "Oppdater innboksen og bruk det eksisterende sendeforsøket.");
  }

  let status;
  try {
    const send = sendSmtp ?? (await import("./email/smtp.mjs")).sendWebhuset;
    status = await send(env, mail);
  } catch {
    status = "venter";
  }
  await db.prepare(`UPDATE sak_epost SET tilstand = ?, startet = NULL
    WHERE retning = 'ut' AND id = ? AND startet = ?`)
    .bind(status, sendId, started).run();
}
