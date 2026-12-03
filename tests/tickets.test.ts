import assert from "node:assert/strict";
import { test } from "vitest";

import { isRecordId, readTicket, signTicket, ticketLifetimeSeconds } from "../src/lib/tickets";

const id = "765a0e72-d0f8-4ee1-9360-be5ef3698ccb";
const secret = "test-only-secret-synthetic-journal-fixture";
const now = Date.UTC(2026, 0, 1);

test("a valid invitation resolves to its assignment", () => {
  const ticket = signTicket("invitation", id, secret, now);
  assert.equal(readTicket(ticket, "invitation", secret, now), id);
});

test("an invitation cannot stand in for either role session", () => {
  const ticket = signTicket("invitation", id, secret, now);
  assert.equal(readTicket(ticket, "editor", secret, now), undefined);
  assert.equal(readTicket(ticket, "reviewer", secret, now), undefined);
});

test("a reviewer session cannot stand in for an editor session", () => {
  const ticket = signTicket("reviewer", id, secret, now);
  assert.equal(readTicket(ticket, "editor", secret, now), undefined);
  assert.equal(readTicket(ticket, "reviewer", secret, now), id);
});

test("tickets expire at the boundary", () => {
  const ticket = signTicket("reviewer", id, secret, now);
  const expiresAt = now + ticketLifetimeSeconds * 1_000;
  assert.equal(readTicket(ticket, "reviewer", secret, expiresAt - 1), id);
  assert.equal(readTicket(ticket, "reviewer", secret, expiresAt), undefined);
});

test("signature changes, malformed tickets and a different secret are rejected", () => {
  const original = signTicket("editor", id, secret, now);
  const last = original.at(-1);
  const tampered = original.slice(0, -1) + (last === "a" ? "b" : "a");
  assert.equal(readTicket(tampered, "editor", secret, now), undefined);
  assert.equal(readTicket(original, "editor", secret + "different", now), undefined);
  assert.equal(readTicket("missing-signature", "editor", secret, now), undefined);
});

test("a signed ticket must identify a valid record", () => {
  assert.equal(isRecordId(id), true);
  assert.equal(isRecordId("example"), false);
  assert.equal(readTicket(signTicket("editor", "example", secret, now), "editor", secret, now), undefined);
});
