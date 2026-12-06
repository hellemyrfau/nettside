export function ahaAccount(env) {
  const id = env.AHASEND_ACCOUNT_ID;
  return env.AHASEND_API_KEY && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id || "") ? id.toLowerCase() : null;
}

export const ahaPayload = mail => JSON.stringify({
  from: { email: mail.from, name: "FAU Hellemyr" },
  recipients: [{ email: mail.to }],
  reply_to: { email: mail.from, name: "FAU Hellemyr" },
  subject: mail.subject,
  text_content: mail.text,
  tracking: { open: false, click: false }
});

export async function sendAha(env, attempt) {
  const response = await fetch(`https://api.ahasend.com/v2/accounts/${attempt.sendekonto}/messages`, {
    method: "POST",
    headers: {
      authorization: "Bearer " + env.AHASEND_API_KEY,
      "content-type": "application/json",
      "idempotency-key": "fau-svar/" + attempt.id
    },
    body: attempt.nyttelast,
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) {
    // Ved 408, 409, 429 og 5xx beholdes samme nøkkel for et nytt forsøk.
    const rejected = [400, 401, 403, 404, 422].includes(response.status);
    return { status: rejected ? "feil" : "venter" };
  }
  const { data } = await response.json();
  const result = Array.isArray(data) && data.length === 1 ? data[0] : null;
  if (result?.id && result.status === "queued" && !result.error) {
    return { status: "sendt", id: result.id, messageId: result.message_id_header };
  }
  return { status: result?.error ? "feil" : "venter" };
}
