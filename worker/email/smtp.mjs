import { connect as connectTls } from "node:tls";
import nodemailer from "nodemailer";

// Workerd kan koble til SMTP-vertsnavnet direkte. Bruk den TLS-sokkelen
// fremfor å la Nodemailer slå opp en adresse før tilkobling.
function openSmtpSocket({ host, port, tls, connectionTimeout }, callback) {
  const socket = connectTls({ ...tls, host, port, servername: tls?.servername || host });
  const timer = setTimeout(() => socket.destroy(new Error("SMTP connection timeout")), connectionTimeout);
  const ready = () => finish();

  function finish(error) {
    clearTimeout(timer);
    socket.removeListener("error", finish);
    socket.removeListener("secureConnect", ready);
    if (error) {
      error.command = "CONNECT";
      callback(error);
    } else {
      callback(null, { connection: socket, secured: true });
    }
  }

  socket.once("error", finish);
  socket.once("secureConnect", ready);
}

export async function sendWebhuset(env, mail, createTransport = nodemailer.createTransport) {
  const transport = createTransport({
    host: "smtp.webhuset.no",
    port: 465,
    secure: true,
    getSocket: openSmtpSocket,
    auth: { user: mail.from, pass: env.WEBHUSET_MAIL_PASSWORD },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000
  });
  try {
    const info = await transport.sendMail({
      from: { name: "FAU Hellemyr", address: mail.from },
      to: mail.to,
      bcc: mail.bcc,
      replyTo: mail.from,
      subject: mail.subject,
      text: mail.text,
      messageId: mail.messageId,
      inReplyTo: mail.inReplyTo,
      references: mail.references,
      headers: mail.autoSubmitted ? { "Auto-Submitted": mail.autoSubmitted } : undefined,
      disableFileAccess: true,
      disableUrlAccess: true,
      signal: AbortSignal.timeout(12000)
    });
    const recipients = mail.bcc ?? [mail.to];
    return recipients.every(address => info.accepted.includes(address)) && /^250\b/.test(info.response) ? "sendt" : "venter";
  } catch (error) {
    const rejected = error.responseCode >= 400 && error.responseCode < 600;
    // Nodemailer kan også rapportere CONN ved brudd etter DATA.
    const beforeData = error.command === "CONNECT" || /^(?:EHLO|HELO|AUTH(?: |$)|MAIL FROM|RCPT TO)/.test(error.command || "")
      || ["CONNECT_TIMEOUT", "GREETING_TIMEOUT"].includes(error.timeoutType);
    return rejected || beforeData ? "feil" : "venter";
  } finally {
    transport.close();
  }
}
