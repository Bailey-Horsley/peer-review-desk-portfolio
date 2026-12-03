import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { database } from "./db";
import { samples } from "./demo-data";
import { activity, assignments, decisions, manuscripts, reports, workspaces } from "./schema";
import { manuscriptPhase } from "./workflow";
import type { Outcome } from "./workflow";

const dayMs = 86_400_000;

function dueIn(days: number): string {
  return new Date(Date.now() + days * dayMs).toISOString().slice(0, 10);
}

export async function workspaceExists(workspaceId: string): Promise<boolean> {
  const [row] = await database().select({ id: workspaces.id }).from(workspaces)
    .where(eq(workspaces.id, workspaceId)).limit(1);
  return Boolean(row);
}

export async function createDemoWorkspace(): Promise<string> {
  return database().transaction(async (tx) => {
    const [workspace] = await tx.insert(workspaces).values({}).returning({ id: workspaces.id });

    for (const [index, sample] of samples.entries()) {
      const submittedAt = new Date(Date.now() - (index + 1) * 3 * dayMs);
      const [manuscript] = await tx.insert(manuscripts).values({
        workspaceId: workspace.id,
        reference: sample.reference,
        title: sample.title,
        authors: sample.authors,
        subject: sample.subject,
        abstract: sample.abstract,
        excerpt: sample.excerpt,
        submittedAt,
      }).returning({ id: manuscripts.id });

      await tx.insert(activity).values({
        manuscriptId: manuscript.id, kind: "received", actor: "system", occurredAt: submittedAt,
      });
      if (sample.phase === "new") continue;

      const [assignment] = await tx.insert(assignments).values({
        manuscriptId: manuscript.id, dueOn: dueIn(5 + index),
      }).returning({ id: assignments.id });
      const assignedAt = new Date(submittedAt.getTime() + dayMs);
      await tx.insert(activity).values({
        manuscriptId: manuscript.id, kind: "assigned", actor: "editor", occurredAt: assignedAt,
      });
      if (sample.phase === "in-review") continue;

      const submittedReportAt = new Date(assignedAt.getTime() + 2 * dayMs);
      await tx.insert(reports).values({
        assignmentId: assignment.id,
        recommendation: sample.phase === "decided" ? "accept" : "revise",
        body: "The field protocol is clear. Please explain how observation windows were chosen and include the number of visits at each location.",
        submittedAt: submittedReportAt,
      });
      await tx.insert(activity).values({
        manuscriptId: manuscript.id, kind: "reviewed", actor: "reviewer", occurredAt: submittedReportAt,
      });
      if (sample.phase !== "decided") continue;

      const decidedAt = new Date(submittedReportAt.getTime() + dayMs);
      await tx.insert(decisions).values({
        assignmentId: assignment.id,
        outcome: "accept",
        rationale: "The final manuscript explains the observation windows and includes visit counts.",
        decidedAt,
      });
      await tx.insert(activity).values({
        manuscriptId: manuscript.id, kind: "decided", actor: "editor", occurredAt: decidedAt,
      });
    }

    return workspace.id;
  });
}

export async function editorialQueue(workspaceId: string) {
  const rows = await database().select({
    id: manuscripts.id,
    title: manuscripts.title,
    reference: manuscripts.reference,
    authors: manuscripts.authors,
    subject: manuscripts.subject,
    submittedAt: manuscripts.submittedAt,
    assignment: assignments.id,
    dueOn: assignments.dueOn,
    report: reports.assignmentId,
    decision: decisions.assignmentId,
  }).from(manuscripts)
    .leftJoin(assignments, eq(assignments.manuscriptId, manuscripts.id))
    .leftJoin(reports, eq(reports.assignmentId, assignments.id))
    .leftJoin(decisions, eq(decisions.assignmentId, reports.assignmentId))
    .where(eq(manuscripts.workspaceId, workspaceId))
    .orderBy(desc(manuscripts.submittedAt));

  return rows.map((row) => ({ ...row, phase: manuscriptPhase(row) }));
}

export async function editorManuscript(workspaceId: string, manuscriptId: string) {
  const db = database();
  const [row] = await db.select({
    manuscript: manuscripts, assignment: assignments, report: reports, decision: decisions,
  }).from(manuscripts)
    .leftJoin(assignments, eq(assignments.manuscriptId, manuscripts.id))
    .leftJoin(reports, eq(reports.assignmentId, assignments.id))
    .leftJoin(decisions, eq(decisions.assignmentId, reports.assignmentId))
    .where(and(eq(manuscripts.workspaceId, workspaceId), eq(manuscripts.id, manuscriptId)));
  if (!row) return undefined;

  const events = await db.select().from(activity).where(eq(activity.manuscriptId, manuscriptId))
    .orderBy(desc(activity.occurredAt), desc(activity.id));

  return { ...row, events, phase: manuscriptPhase(row) };
}

export async function reviewerManuscript(assignmentId: string) {
  const [row] = await database().select({
    reference: manuscripts.reference,
    title: manuscripts.title,
    subject: manuscripts.subject,
    abstract: manuscripts.abstract,
    excerpt: manuscripts.excerpt,
    dueOn: assignments.dueOn,
    report: {
      assignmentId: reports.assignmentId,
      recommendation: reports.recommendation,
      body: reports.body,
      submittedAt: reports.submittedAt,
    },
  }).from(assignments)
    .innerJoin(manuscripts, eq(manuscripts.id, assignments.manuscriptId))
    .leftJoin(reports, eq(reports.assignmentId, assignments.id))
    .where(eq(assignments.id, assignmentId));
  return row;
}

type WriteResult = "saved" | "exists" | "missing" | "needs-review";

export async function assignReviewer(workspaceId: string, manuscriptId: string): Promise<WriteResult> {
  return database().transaction(async (tx): Promise<WriteResult> => {
    const [manuscript] = await tx.select({ id: manuscripts.id }).from(manuscripts)
      .where(and(eq(manuscripts.workspaceId, workspaceId), eq(manuscripts.id, manuscriptId)));
    if (!manuscript) return "missing";

    const [assignment] = await tx.insert(assignments).values({
      manuscriptId, dueOn: dueIn(7),
    }).onConflictDoNothing({ target: assignments.manuscriptId }).returning({ id: assignments.id });
    if (!assignment) return "exists";

    await tx.insert(activity).values({ manuscriptId, kind: "assigned", actor: "editor" });
    return "saved";
  });
}

export async function submitReport(
  assignmentId: string, recommendation: Outcome, body: string,
): Promise<WriteResult> {
  return database().transaction(async (tx): Promise<WriteResult> => {
    const [assignment] = await tx.select({ manuscriptId: assignments.manuscriptId }).from(assignments)
      .where(eq(assignments.id, assignmentId));
    if (!assignment) return "missing";

    const [report] = await tx.insert(reports).values({ assignmentId, recommendation, body })
      .onConflictDoNothing({ target: reports.assignmentId }).returning({ id: reports.assignmentId });
    if (!report) return "exists";

    await tx.insert(activity).values({
      manuscriptId: assignment.manuscriptId, kind: "reviewed", actor: "reviewer",
    });
    return "saved";
  });
}

export async function recordDecision(
  workspaceId: string, manuscriptId: string, outcome: Outcome, rationale: string,
): Promise<WriteResult> {
  return database().transaction(async (tx): Promise<WriteResult> => {
    const [row] = await tx.select({ reportId: reports.assignmentId }).from(manuscripts)
      .leftJoin(assignments, eq(assignments.manuscriptId, manuscripts.id))
      .leftJoin(reports, eq(reports.assignmentId, assignments.id))
      .where(and(eq(manuscripts.workspaceId, workspaceId), eq(manuscripts.id, manuscriptId)));
    if (!row) return "missing";
    if (!row.reportId) return "needs-review";

    const [decision] = await tx.insert(decisions).values({
      assignmentId: row.reportId, outcome, rationale,
    }).onConflictDoNothing({ target: decisions.assignmentId }).returning({ id: decisions.assignmentId });
    if (!decision) return "exists";

    await tx.insert(activity).values({ manuscriptId, kind: "decided", actor: "editor" });
    return "saved";
  });
}
