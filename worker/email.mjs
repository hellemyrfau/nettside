const retryWindow = 23 * 60 * 60 * 1000; // Margin før Resends 24-timersgrense.
const mailbox = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z0-9-]+$/i;
const resend = "https://api.resend.com";

export function emailEnabled(env) {
  return env.EMAIL_SEND_ENABLED === "true" && Boolean(env.RESEND_SEND_KEY)
    && mailbox.test(env.EMAIL_FROM || "") && inboundEnabled(env);
}

function inboundEnabled(env) {
  return Boolean(env.RESEND_RECEIVE_KEY && env.RESEND_WEBHOOK_SECRET?.startsWith("whsec_"))
    && /^[a-z0-9-]+\.resend\.app$/.test(env.EMAIL_REPLY_DOMAIN || "");
}

export function emailStatus(row, now = Date.now()) {
  if (["venter", "feil"].includes(row.tilstand) && now - Date.parse(row.tid) >= retryWindow) return "kontroller";
  return row.tilstand;
}

export async function sendReply(env, user, { id, sendId, reply }, fail) {
  const { DB: db } = env;
  const sak = await db.prepare("SELECT navn, epost FROM saker WHERE id = ?").bind(id).first();
  if (!sak) fail(404, "Fant ikke saken.");
  if (!mailbox.test(sak.epost)) fail(400, "Saken har ingen gyldig e-postadresse.");
  if (!emailEnabled(env)) fail(503, "Sending av e-post er midlertidig stengt.");

  let attempt = await db.prepare("SELECT * FROM sak_epost WHERE retning = 'ut' AND id = ?").bind(sendId).first();
  if (!attempt) {
    await db.prepare("INSERT INTO epost_trader (sak_id, token) VALUES (?, ?) ON CONFLICT(sak_id) DO NOTHING")
      .bind(id, crypto.randomUUID().replaceAll("-", "")).run();
    const thread = await db.prepare("SELECT token FROM epost_trader WHERE sak_id = ?").bind(id).first();
    const payload = JSON.stringify({
      from: `FAU Hellemyr <${env.EMAIL_FROM}>`,
      to: [sak.epost],
      reply_to: `sak-${thread.token}@${env.EMAIL_REPLY_DOMAIN}`,
      subject: "Svar fra FAU Hellemyr",
      text: `${reply}\n\nVennlig hilsen\n${user.navn}\nFAU Hellemyr`
    });
    await db.prepare(`INSERT INTO sak_epost (id, retning, sak_id, tid, hvem, epost, tekst, tilstand, nyttelast)
      VALUES (?, 'ut', ?, ?, ?, ?, ?, 'venter', ?) ON CONFLICT(retning, id) DO NOTHING`)
      .bind(sendId, id, new Date().toISOString(), user.navn, user.epost, reply, payload).run();
    attempt = await db.prepare("SELECT * FROM sak_epost WHERE retning = 'ut' AND id = ?").bind(sendId).first();
  }
  if (!attempt || attempt.sak_id !== id || attempt.tekst !== reply) fail(409, "Sendeforsøket tilhører en annen melding.");
  if (["sendt", "kontroller"].includes(emailStatus(attempt))) return;

  // Samme nøkkel og uforandret nyttelast, også ved samtidige forsøk.
  let result, accepted;
  try {
    result = await fetch(resend + "/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env.RESEND_SEND_KEY, "content-type": "application/json", "idempotency-key": "fau-svar/" + sendId },
      body: attempt.nyttelast,
      signal: AbortSignal.timeout(8000)
    });
    if (result.ok) accepted = (await result.json()).id;
  } catch { /* Ved ukjent utfall kan samme nøkkel prøves igjen. */ }
  if (typeof accepted === "string" && accepted) {
    await db.prepare(`UPDATE sak_epost SET tilstand = 'sendt', leverandor_id = ?, nyttelast = NULL
      WHERE retning = 'ut' AND id = ? AND sak_id = ? AND tilstand <> 'sendt'`).bind(accepted, sendId, id).run();
  } else if (result && result.status >= 400 && result.status < 500 && ![408, 409, 429].includes(result.status)) {
    await db.prepare(`UPDATE sak_epost SET tilstand = 'feil' WHERE retning = 'ut' AND id = ? AND sak_id = ? AND tilstand <> 'sendt'`)
      .bind(sendId, id).run();
  }
}

async function verified(raw, headers, secret) {
  const id = headers.get("svix-id");
  const time = headers.get("svix-timestamp") || "";
  const signatures = headers.get("svix-signature") || "";
  if (!id || !/^\d{1,12}$/.test(time) || Math.abs(Date.now() / 1000 - Number(time)) > 300 || !secret.startsWith("whsec_")) return false;
  try {
    const key = await crypto.subtle.importKey("raw", Uint8Array.from(atob(secret.slice(6)), c => c.charCodeAt(0)),
      { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const prefix = new TextEncoder().encode(`${id}.${time}.`);
    const signed = new Uint8Array(prefix.length + raw.length);
    signed.set(prefix);
    signed.set(raw, prefix.length);
    for (const signature of signatures.split(" ")) {
      const [, value] = /^v1,([A-Za-z0-9+/]+={0,2})$/.exec(signature) || [];
      if (value && await crypto.subtle.verify("HMAC", key, Uint8Array.from(atob(value), c => c.charCodeAt(0)), signed)) return true;
    }
  } catch { /* Ugyldig signatur eller nøkkel. */ }
  return false;
}

const address = value => {
  if (typeof value !== "string") return "";
  const candidate = (/<([^<>]+)>\s*$/.exec(value)?.[1] || value).trim().toLowerCase();
  return mailbox.test(candidate) ? candidate : "";
};

export async function receiveReply(env, req, readBytes, fail) {
  if (!inboundEnabled(env)) fail(503, "E-postmottak er ikke satt opp.");
  const raw = await readBytes(req);
  if (!await verified(raw, req.headers, env.RESEND_WEBHOOK_SECRET)) fail(401, "Ugyldig webhook-signatur.");
  let event;
  try { event = JSON.parse(new TextDecoder().decode(raw)); } catch { fail(400, "Ugyldig innhold."); }
  const data = event?.data;
  if (event?.type !== "email.received" || typeof data?.email_id !== "string" || !/^[\w-]{1,128}$/.test(data.email_id)) return;
  const routes = [...new Set((Array.isArray(data.to) ? data.to : []).map(address)
    .filter(to => to.endsWith("@" + env.EMAIL_REPLY_DOMAIN) && /^sak-[a-f0-9]{32}@/.test(to)))];
  if (routes.length !== 1) return;
  const { DB: db } = env;
  const sak = await db.prepare(`SELECT s.id, s.navn, s.epost FROM epost_trader AS t
    JOIN saker AS s ON s.id = t.sak_id WHERE t.token = ?`).bind(routes[0].slice(4, 36)).first();
  if (!sak || !address(data.from) || address(data.from) !== address(sak.epost)) return;
  if (await db.prepare("SELECT id FROM sak_epost WHERE retning = 'inn' AND id = ?").bind(data.email_id).first()) return;

  const response = await fetch(resend + "/emails/receiving/" + data.email_id + "?html_format=cid", {
    headers: { authorization: "Bearer " + env.RESEND_RECEIVE_KEY },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error("Kunne ikke hente e-post.");
  const mail = JSON.parse(new TextDecoder().decode(await readBytes(response, 2 * 1024 * 1024)));
  const headers = Object.fromEntries(Object.entries(mail.headers || {}).map(([k, v]) => [k.toLowerCase(), String(v)]));
  if (mail.authentication?.dmarc === "fail" || address(mail.from) !== address(sak.epost) || !Array.isArray(mail.to) || !mail.to.map(address).includes(routes[0])
    || (headers["auto-submitted"] && headers["auto-submitted"].trim().toLowerCase() !== "no")
    || headers["return-path"]?.trim() === "<>" || /^(bulk|junk|list)$/i.test(headers.precedence?.trim() || "")
    || /report-type\s*=\s*"?delivery-status/i.test(headers["content-type"] || "")
    || headers["x-autoreply"] || headers["x-autorespond"]) return;
  const reply = typeof mail.text === "string" ? mail.text.trim().slice(0, 10000) : "";
  if (!reply) return;

  await db.prepare(`INSERT INTO sak_epost (id, retning, sak_id, tid, hvem, epost, tekst, tilstand)
    SELECT ?, 'inn', id, ?, ?, epost, ?, 'mottatt' FROM saker WHERE id = ?
    ON CONFLICT(retning, id) DO NOTHING`)
    .bind(data.email_id, new Date().toISOString(), sak.navn || "Innsender", reply, sak.id).run();
}
