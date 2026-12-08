import { ImapFlow } from "imapflow";
import PostalMime, { addressParser } from "postal-mime";
import { compile } from "html-to-text";
import { canEmail, receiveEnabled } from "../email.mjs";
import { isNotificationReference } from "./notifications.mjs";

const maxBytes = 256 * 1024;
const maxMessages = 10;
const messageId = /^<[^<>\s]+@[^<>\s]+>$/;
const fauMessageId = /^<fau-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}@([^<>]+)>$/i;
const utcTimestamp = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/;
const toText = compile({ wordwrap: false, selectors: [
  { selector: "img", format: "skip" }, { selector: "a", options: { ignoreHref: true } }
] });
const mimeLimits = { forceRfc822Attachments: true, maxHeadersSize: 64 * 1024, maxPartCount: 64, maxNestingDepth: 20 };

async function importKey(parts) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(parts)));
  return btoa(String.fromCharCode(...new Uint8Array(hash)));
}

async function createEmailCase(db, sender, name, subject, reply, identity, received, notify) {
  const key = await importKey([sender.toLowerCase(), ...identity]);
  const id = crypto.randomUUID();
  const navn = name.slice(0, 200);
  const [receipt] = await db.batch([
    db.prepare("INSERT INTO epost_import (nokkel, sak_id) VALUES (?, ?) ON CONFLICT(nokkel) DO NOTHING").bind(key, id),
    db.prepare("INSERT INTO saker (id, fingerprint, mottatt, melding, navn, epost, kilde, emne)"
      + " SELECT sak_id, nokkel, ?, ?, ?, ?, 'epost', ? FROM epost_import WHERE nokkel = ? AND sak_id = ?")
      .bind(received, reply.slice(0, 10000), navn, sender, subject.slice(0, 255), key, id)
  ]);
  if (receipt.meta.changes) notify?.({ id, navn, tema: "" });
}

async function relateMail(db, tokens, refs) {
  if (!tokens.length && !refs.length) return [];
  const parameters = list => list.map(() => "?").join(",") || "NULL";
  const related = await db.prepare(`SELECT s.id, s.epost, s.tema, r.kilde, r.referanse FROM saker s JOIN (
    SELECT sak_id, 'emne' AS kilde, token AS referanse FROM epost_trader WHERE token IN (${parameters(tokens)})
    UNION SELECT sak_id, 'referanse', melding_id FROM sak_epost WHERE retning = 'ut' AND melding_id IN (${parameters(refs)})
    ) r ON r.sak_id = s.id`).bind(...tokens, ...refs).all();
  return related.results;
}

async function importMail(db, mail, imapId, domain, directReceived, notify) {
  const header = name => mail.headers.find(h => h.key === name)?.value.trim() || "";
  const automatic = header("auto-submitted").toLowerCase();
  if ((automatic && automatic !== "no") || header("return-path") === "<>"
    || /^(bulk|junk|list)$/i.test(header("precedence"))
    || /(?:report-type\s*=\s*"?|message\/)(?:delivery-status|disposition-notification)/i.test(header("content-type"))
    || header("x-autoreply") || header("x-autorespond")
    || /^(?:mailer-daemon|postmaster)@/i.test(mail.from?.address || "")) return;

  const fromFields = mail.headers.filter(h => h.key === "from");
  const from = fromFields.length === 1 ? addressParser(fromFields[0].value) : [];
  const sender = from.length === 1 ? from[0].address : "";
  if (!canEmail(sender)) return;
  const reply = mail.text?.trim() || (mail.html ? toText(mail.html).trim() : "");
  const subject = mail.subject?.trim() || "";
  if (!reply && !subject) return;
  const tokens = [...new Set([...subject.matchAll(/\[FAU-([a-f0-9]{32})\]/gi)].map(m => m[1].toLowerCase()))];
  const refs = [...new Set(((mail.inReplyTo || "") + " " + (mail.references || "")).match(/<[^<>\s]+@[^<>\s]+>/g) || [])];
  if (refs.length > 40 || tokens.length > 40 || refs.some(ref => isNotificationReference(ref, domain))) return;
  const related = await relateMail(db, tokens, refs);
  const cases = new Map(related.map(row => [row.id, row]));
  const fauRefs = refs.filter(ref => fauMessageId.exec(ref)?.[1].toLowerCase() === domain);
  // En gammel FAU-referanse uten treff skal ikke gjenopprette en sak.
  if (!cases.size && (tokens.length || fauRefs.length)) return;

  const id = mail.messageId?.trim();
  const identity = messageId.test(id || "") ? ["message-id", id, reply]
    : mail.date ? ["date", mail.date, sender.toLowerCase(), mail.subject, reply] : ["imap", imapId];
  const sak = cases.values().next().value;
  const subjectMatches = !tokens.length || (tokens.length === 1 && related.some(row => row.kilde === "emne"));
  const matchedRefs = new Set(related.filter(row => row.kilde === "referanse").map(row => row.referanse));
  const refsMatch = fauRefs.every(ref => matchedRefs.has(ref));
  if (cases.size !== 1 || !subjectMatches || !refsMatch || sak.epost.toLowerCase() !== sender.toLowerCase()) {
    if (directReceived) {
      const directIdentity = identity[0] === "imap" ? ["mottatt", directReceived, subject, reply] : identity;
      await createEmailCase(db, sender, from[0].name || "", subject, reply, directIdentity, directReceived, notify);
    }
    return;
  }
  if (!reply) return;
  const key = await importKey([sak.id, ...identity]);
  const inserted = await db.prepare(`INSERT INTO sak_epost (id, retning, sak_id, tid, hvem, epost, tekst, tilstand)
    SELECT ?, 'inn', id, ?, COALESCE(NULLIF(navn, ''), 'Innsender'), epost, ?, 'mottatt'
    FROM saker WHERE id = ? AND lower(epost) = lower(?) ON CONFLICT DO NOTHING RETURNING sak_id`)
    .bind(key, new Date().toISOString(), reply.slice(0, 10000), sak.id, sender).first();
  if (inserted) notify?.({ id: sak.id, navn: (from[0].name || "").slice(0, 200), tema: sak.tema, reply: true });
}

export async function syncInbox(env, makeClient = options => new ImapFlow(options), notify) {
  if (!receiveEnabled(env)) return;
  const { DB: db } = env;
  const address = env.EMAIL_FROM;
  const domain = address.split("@")[1].toLowerCase();
  const directSince = utcTimestamp.test(env.EMAIL_DIRECT_SINCE) ? Date.parse(env.EMAIL_DIRECT_SINCE) : NaN;
  const lease = new Date(Date.now() + 90000).toISOString();
  const previous = await db.prepare(`INSERT INTO epost_postkasse (adresse, lease) VALUES (?, ?)
    ON CONFLICT(adresse) DO UPDATE SET lease = excluded.lease
    WHERE lease IS NULL OR lease <= ? RETURNING uidvalidity, siste_uid`)
    .bind(address, lease, new Date().toISOString()).first();
  if (!previous) return false;

  let client;
  try {
    client = makeClient({
      host: "imap.webhuset.no", port: 993, secure: true,
      auth: { user: address, pass: env.WEBHUSET_MAIL_PASSWORD },
      logger: false, disableAutoIdle: true,
      connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 8000
    });
    // ImapFlow rapporterer også avbrudd via en EventEmitter. Kallet som pågår feiler separat.
    client.on("error", () => {});
    await client.connect();
    const inbox = await client.mailboxOpen("INBOX", { readOnly: true });
    const epoch = String(inbox.uidValidity);
    let cursor = epoch === previous.uidvalidity ? previous.siste_uid : 0;
    const maxUid = inbox.uidNext - 1;
    if (cursor < maxUid) {
      const uids = await client.search({ uid: `${cursor + 1}:${maxUid}` }, { uid: true });
      const next = uids.sort((a, b) => a - b).slice(0, maxMessages);
      for (const uid of next) {
        // Gi neste kjøring tid til å overta ved en treg forbindelse.
        if (Date.parse(lease) - Date.now() < 20000) break;
        const meta = await client.fetchOne(uid, { size: true, internalDate: true }, { uid: true });
        if (meta && !Number.isFinite(meta.size)) throw new Error("Manglende meldingsstørrelse.");
        if (meta && meta.size <= maxBytes) {
          const item = await client.fetchOne(uid, { source: true }, { uid: true });
          if (item) {
            if (!item.source) throw new Error("Mangler e-postinnhold.");
            const mail = await PostalMime.parse(item.source, mimeLimits).catch(error => {
              // Uvanlig store eller dypt nøstede e-poster blir liggende for manuell oppfølging.
              if (!/^EMAX/.test(error.code || "")) throw error;
              return null;
            });
            const received = new Date(meta.internalDate);
            if (mail) await importMail(db, mail, `${address}/${epoch}/${uid}`, domain,
              received.getTime() >= directSince ? received.toISOString() : null, notify);
          }
        }
        // Lagre fremdrift først etter at meldingen er håndtert.
        cursor = uid;
        await db.prepare(`UPDATE epost_postkasse SET uidvalidity = ?, siste_uid = ?
          WHERE adresse = ? AND lease = ?`).bind(epoch, cursor, address, lease).run();
      }
    }
    await db.prepare(`UPDATE epost_postkasse SET uidvalidity = ?, siste_uid = ?, siste_synk = ?
      WHERE adresse = ? AND lease = ?`).bind(epoch, cursor, new Date().toISOString(), address, lease).run();
    return true;
  } finally {
    client?.close();
    await db.prepare("UPDATE epost_postkasse SET lease = NULL WHERE adresse = ? AND lease = ?").bind(address, lease).run();
  }
}
