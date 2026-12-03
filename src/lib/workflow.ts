export const phases = ["new", "in-review", "awaiting-decision", "decided"] as const;
export type Phase = (typeof phases)[number];

export const phaseLabels: Record<Phase, string> = {
  new: "New",
  "in-review": "In review",
  "awaiting-decision": "Awaiting decision",
  decided: "Decided",
};

export const outcomes = ["accept", "revise", "decline"] as const;
export type Outcome = (typeof outcomes)[number];

export const outcomeLabels: Record<Outcome, string> = {
  accept: "Accept",
  revise: "Request revisions",
  decline: "Decline",
};

export const activityKinds = ["received", "assigned", "reviewed", "decided"] as const;
export type ActivityKind = (typeof activityKinds)[number];

export const activityLabels: Record<ActivityKind, string> = {
  received: "Manuscript received",
  assigned: "Reviewer assigned",
  reviewed: "Review submitted",
  decided: "Decision recorded",
};

export const activityActors = ["system", "editor", "reviewer"] as const;
export type ActivityActor = (typeof activityActors)[number];

export const actorLabels: Record<ActivityActor, string> = {
  system: "Submission desk",
  editor: "Editor",
  reviewer: "Reviewer",
};

export const reviewMinimum = 30;
export const reviewMaximum = 2400;
export const decisionMinimum = 10;
export const decisionMaximum = 1200;

export function manuscriptPhase(
  records: { assignment?: unknown; report?: unknown; decision?: unknown },
): Phase {
  if (records.decision) return "decided";
  if (records.report) return "awaiting-decision";
  if (records.assignment) return "in-review";
  return "new";
}

export function parsePhase(value: unknown): Phase | undefined {
  return phases.find((phase) => phase === value);
}

export function parseOutcome(value: unknown): Outcome | undefined {
  return outcomes.find((outcome) => outcome === value);
}

export function cleanText(value: unknown, minimum: number, maximum: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const text = value.trim();
  return text.length >= minimum && text.length <= maximum ? text : undefined;
}

export const reviewerName = "Morgan Lee";
export const reviewerSpecialty = "Environmental methods";
