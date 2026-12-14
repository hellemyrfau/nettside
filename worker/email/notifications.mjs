import { addresses } from "../auth.mjs";
import { canEmail, emailEnabled } from "../email.mjs";

const notificationId = /^<fau-varsel-(?:sak-)?[0-9a-f-]{36}@([^<>]+)>$/i;
const oneLine = value => value.trim().replace(/\s+/g, " ");

export const isNotificationReference = (reference, domain) => notificationId.exec(reference)?.[1].toLowerCase() === domain;

export function notificationRecipients(env) {
  return [...new Set(addresses(env.EMAIL_NOTIFY_RECIPIENTS))]
    .filter(address => canEmail(address) && address !== env.EMAIL_FROM?.toLowerCase());
}

export function caseNotifier(env, ctx, sendSmtp) {
  if (!ctx || !emailEnabled(env)) return;
  const recipients = notificationRecipients(env);
  if (!recipients.length) return;
  const domain = env.EMAIL_FROM.split("@")[1].toLowerCase();

  async function sendNotification({ id, navn, tema, reply = false }) {
    try {
      const send = sendSmtp ?? (await import("./smtp.mjs")).sendWebhuset;
      const status = await send(env, {
        from: env.EMAIL_FROM,
        bcc: recipients,
        subject: "FAU-innboksen",
        text: [reply ? "Nytt svar" : "Ny sak", "",
          `Avsender: ${oneLine(navn) || "Avsender ikke oppgitt"}`,
          `Tema eller kilde: ${oneLine(tema) || "Direkte e-post"}`, "",
          `Åpne saken: https://hellemyrfau.no/admin/#sak=${id}`].join("\n"),
        messageId: `<fau-varsel-${crypto.randomUUID()}@${domain}>`,
        references: `<fau-varsel-sak-${id}@${domain}>`,
        autoSubmitted: "auto-generated"
      });
      if (status === "sendt") return;
    } catch {
      // Ikke logg SMTP-feilen, som kan inneholde mottakeradresser.
    }
    console.error("Kunne ikke bekrefte FAU-varsel til alle mottakere.");
  }

  return notice => ctx.waitUntil(sendNotification(notice));
}
