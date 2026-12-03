import "server-only";

import { cookies } from "next/headers";
import { readTicket, signTicket, ticketLifetimeSeconds } from "./tickets";

const sessionCookies = {
  editor: "review_desk_editor",
  reviewer: "review_desk_reviewer",
} as const;

type Role = keyof typeof sessionCookies;

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("Set SESSION_SECRET to a random value of at least 32 characters.");
  }
  return secret;
}

export async function sessionSubject(role: Role): Promise<string | undefined> {
  const value = (await cookies()).get(sessionCookies[role])?.value;
  return value ? readTicket(value, role, sessionSecret()) : undefined;
}

export async function setSession(role: Role, subject: string): Promise<void> {
  (await cookies()).set(sessionCookies[role], signTicket(role, subject, sessionSecret()), {
    httpOnly: true,
    secure: process.env.SECURE_COOKIES === "1",
    sameSite: "lax",
    maxAge: ticketLifetimeSeconds,
    path: "/",
  });
}

export function invitationPath(assignmentId: string): string {
  return "/invitation/" + signTicket("invitation", assignmentId, sessionSecret());
}

export function invitationSubject(ticket: string): string | undefined {
  return readTicket(ticket, "invitation", sessionSecret());
}
