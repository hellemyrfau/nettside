import config from "./config.js";

export const enabled = config.enabled && config.allowedSiteOrigins.includes(location.origin);
export const turnstileSiteKey = config.turnstileSiteKey;
export async function request(path, { method = "GET", token, data, signal = AbortSignal.timeout(20000) } = {}) {
  if (!enabled) throw new Error("Innsending og admin er deaktivert i denne forhåndsvisningen.");
  let response;
  try { response = await fetch(config.apiBase + path, {
    method, credentials: "omit", cache: "no-store", signal,
    headers: { ...(token ? { authorization: "Bearer " + token } : {}), ...(data ? { "content-type": "application/json" } : {}) },
    body: data ? JSON.stringify(data) : undefined
  }); } catch {
    throw new Error("Kunne ikke kontakte tjenesten. Prøv igjen. Utkastet er beholdt.");
  }
  const result = await response.json().catch(() => {
    throw new Error("Fikk ikke et gyldig svar fra tjenesten. Prøv igjen.");
  });
  if (!response.ok) {
    const error = new Error(result.feil || "Tjenesten er midlertidig utilgjengelig. Prøv igjen.");
    error.status = response.status;
    error.retryAfter = Number(response.headers.get("retry-after")) || 0;
    throw error;
  }
  return result;
}
