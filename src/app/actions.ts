"use server";

import { notFound, redirect } from "next/navigation";

import { invitationSubject, sessionSubject, setSession } from "@/lib/auth";
import { assignReviewer, createDemoWorkspace, recordDecision, reviewerManuscript, submitReport, workspaceExists } from "@/lib/desk";
import { isRecordId } from "@/lib/tickets";
import { cleanText, decisionMaximum, decisionMinimum, parseOutcome, reviewMaximum, reviewMinimum } from "@/lib/workflow";

type FormState = { error?: string };

export async function startDemo(): Promise<void> {
  const existing = await sessionSubject("editor");
  if (existing && await workspaceExists(existing)) redirect("/desk");

  const workspaceId = await createDemoWorkspace();
  await setSession("editor", workspaceId);
  redirect("/desk");
}

export async function assignReviewerAction(manuscriptId: string): Promise<void> {
  const workspace = await sessionSubject("editor");
  if (!workspace) redirect("/");
  if (!isRecordId(manuscriptId)) notFound();

  const result = await assignReviewer(workspace, manuscriptId);
  if (result === "missing") notFound();
  redirect("/desk/" + manuscriptId);
}

export async function openReview(ticket: string): Promise<void> {
  const assignment = typeof ticket === "string" ? invitationSubject(ticket) : undefined;
  if (!assignment || !await reviewerManuscript(assignment)) notFound();

  await setSession("reviewer", assignment);
  redirect("/review");
}

export async function submitReviewAction(_previous: FormState, form: FormData): Promise<FormState> {
  const assignment = await sessionSubject("reviewer");
  if (!assignment) return { error: "Your review session expired. Open the invitation again." };

  const recommendation = parseOutcome(form.get("outcome"));
  const body = cleanText(form.get("body"), reviewMinimum, reviewMaximum);
  if (!recommendation || !body) {
    return { error: "Choose a recommendation and write a report of 30 to 2,400 characters." };
  }

  const result = await submitReport(assignment, recommendation, body);
  if (result === "missing") notFound();
  redirect("/review");
}

export async function recordDecisionAction(
  manuscriptId: string, _previous: FormState, form: FormData,
): Promise<FormState> {
  const workspace = await sessionSubject("editor");
  if (!workspace) return { error: "Your editor session expired. Open the demo again." };
  if (!isRecordId(manuscriptId)) notFound();

  const outcome = parseOutcome(form.get("outcome"));
  const rationale = cleanText(form.get("body"), decisionMinimum, decisionMaximum);
  if (!outcome || !rationale) {
    return { error: "Choose an outcome and enter a reason of 10 to 1,200 characters." };
  }

  const result = await recordDecision(workspace, manuscriptId, outcome, rationale);
  if (result === "missing") notFound();
  if (result === "needs-review") return { error: "The editor can decide once the review arrives." };
  redirect("/desk/" + manuscriptId);
}
