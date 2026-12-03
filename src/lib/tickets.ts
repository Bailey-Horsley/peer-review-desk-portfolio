import { createHmac, timingSafeEqual } from "node:crypto";

export type Purpose = "editor" | "reviewer" | "invitation";
export const ticketLifetimeSeconds = 60 * 60 * 24;

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isRecordId(value: unknown): value is string {
  return typeof value === "string" && uuid.test(value);
}

export function signTicket(
  purpose: Purpose,
  subject: string,
  secret: string,
  now = Date.now(),
): string {
  const expires = Math.floor(now / 1000) + ticketLifetimeSeconds;
  const payload = Buffer.from(JSON.stringify({ purpose, subject, expires })).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return payload + "." + signature;
}

export function readTicket(
  ticket: string,
  purpose: Purpose,
  secret: string,
  now = Date.now(),
): string | undefined {
  if (ticket.length > 512) return undefined;
  const parts = /^([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/.exec(ticket);
  if (!parts) return undefined;

  const [, payload, signature] = parts;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return undefined;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (data.purpose !== purpose || !isRecordId(data.subject) || !Number.isInteger(data.expires)) {
      return undefined;
    }
    if (data.expires <= Math.floor(now / 1000)) return undefined;
    return data.subject;
  } catch {
    return undefined;
  }
}
