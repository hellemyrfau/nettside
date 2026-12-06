import nodemailer from "nodemailer";

export async function sendWebhuset(env, attempt, mail, createTransport = nodemailer.createTransport) {
  const transport = createTransport({
    host: "smtp.webhuset.no",
    port: 465,
    secure: true,
    auth: { user: attempt.sendekonto, pass: env.WEBHUSET_MAIL_PASSWORD },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000
  });
  try {
    const info = await transport.sendMail({
      from: { name: "FAU Hellemyr", address: mail.from },
      to: mail.to,
      replyTo: mail.from,
      subject: mail.subject,
      text: mail.text,
      messageId: attempt.melding_id,
      disableFileAccess: true,
      disableUrlAccess: true,
      signal: AbortSignal.timeout(12000)
    });
    return info.accepted.includes(mail.to) && /^250\b/.test(info.response)
      ? { status: "sendt", messageId: info.messageId }
      : { status: "venter" };
  } catch (error) {
    const rejected = error.responseCode >= 400 && error.responseCode < 600;
    // Nodemailer kan også rapportere CONN ved brudd etter DATA.
    const beforeData = /^(?:EHLO|HELO|AUTH(?: |$)|MAIL FROM|RCPT TO)/.test(error.command || "")
      || ["CONNECT_TIMEOUT", "GREETING_TIMEOUT"].includes(error.timeoutType);
    return { status: rejected || beforeData ? "feil" : "venter" };
  } finally {
    transport.close();
  }
}
