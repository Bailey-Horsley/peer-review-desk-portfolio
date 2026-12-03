import assert from "node:assert/strict";
import { test } from "vitest";

import { cleanText, decisionMaximum, decisionMinimum, manuscriptPhase, parseOutcome, parsePhase, reviewMaximum, reviewMinimum } from "../src/lib/workflow";

test("a manuscript moves through all four phases as records arrive", () => {
  assert.equal(manuscriptPhase({}), "new");
  assert.equal(manuscriptPhase({ assignment: true }), "in-review");
  assert.equal(manuscriptPhase({ assignment: true, report: true }), "awaiting-decision");
  assert.equal(manuscriptPhase({ assignment: true, report: true, decision: true }), "decided");
});

test("a manuscript with an assignment and empty left joins is still in review", () => {
  assert.equal(manuscriptPhase({ assignment: "assignment-id", report: null, decision: null }), "in-review");
});

test("phase and outcome accept the defined values only", () => {
  assert.equal(parsePhase("awaiting-decision"), "awaiting-decision");
  assert.equal(parsePhase(["new", "decided"]), undefined);
  assert.equal(parsePhase("early-review"), undefined);
  assert.equal(parseOutcome("revise"), "revise");
  assert.equal(parseOutcome("publish"), undefined);
  assert.equal(parseOutcome(null), undefined);
});

test("review validation trims input and honours length limits", () => {
  const report = "Please explain how days were selected for the survey.";
  assert.equal(cleanText("  " + report + "\n", reviewMinimum, reviewMaximum), report);
  assert.equal(cleanText("x".repeat(reviewMinimum), reviewMinimum, reviewMaximum)?.length, reviewMinimum);
  assert.equal(cleanText("x".repeat(reviewMaximum), reviewMinimum, reviewMaximum)?.length, reviewMaximum);
  assert.equal(cleanText("x".repeat(reviewMaximum + 1), reviewMinimum, reviewMaximum), undefined);
  assert.equal(cleanText("too short", reviewMinimum, reviewMaximum), undefined);
});

test("decision validation rejects whitespace and non-text submissions", () => {
  assert.equal(cleanText("    \n    ", decisionMinimum, decisionMaximum), undefined);
  assert.equal(cleanText(new Blob(["An argument"]), decisionMinimum, decisionMaximum), undefined);
  assert.equal(cleanText("The findings merit revision.", decisionMinimum, decisionMaximum), "The findings merit revision.");
});
