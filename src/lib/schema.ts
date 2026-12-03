import { date, index, integer, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

import { activityActors, activityKinds, outcomes } from "./workflow";

const reviewOutcome = pgEnum("review_outcome", [...outcomes]);
const activityKind = pgEnum("activity_kind", [...activityKinds]);
const activityActor = pgEnum("activity_actor", [...activityActors]);

export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const manuscripts = pgTable("manuscripts", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  reference: text("reference").notNull(),
  title: text("title").notNull(),
  authors: text("authors").notNull(),
  subject: text("subject").notNull(),
  abstract: text("abstract").notNull(),
  excerpt: text("excerpt").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull(),
}, (table) => [unique("manuscripts_workspace_reference").on(table.workspaceId, table.reference)]);

export const assignments = pgTable("assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  manuscriptId: uuid("manuscript_id").notNull().unique().references(() => manuscripts.id, { onDelete: "cascade" }),
  dueOn: date("due_on", { mode: "string" }).notNull(),
});

export const reports = pgTable("reports", {
  assignmentId: uuid("assignment_id").primaryKey().references(() => assignments.id, { onDelete: "cascade" }),
  recommendation: reviewOutcome("recommendation").notNull(),
  body: text("body").notNull(),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
});

export const decisions = pgTable("decisions", {
  assignmentId: uuid("assignment_id").primaryKey().references(() => reports.assignmentId, { onDelete: "cascade" }),
  outcome: reviewOutcome("outcome").notNull(),
  rationale: text("rationale").notNull(),
  decidedAt: timestamp("decided_at", { withTimezone: true }).notNull().defaultNow(),
});

export const activity = pgTable("activity_events", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  manuscriptId: uuid("manuscript_id").notNull().references(() => manuscripts.id, { onDelete: "cascade" }),
  kind: activityKind("kind").notNull(),
  actor: activityActor("actor").notNull(),
  occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("activity_events_manuscript_id_idx").on(table.manuscriptId)]);
