"use client";

import { useActionState, useId } from "react";
import { useFormStatus } from "react-dom";

import { recordDecisionAction, submitReviewAction } from "@/app/actions";
import { decisionMaximum, decisionMinimum, outcomeLabels, outcomes, reviewMaximum, reviewMinimum } from "@/lib/workflow";

export function SubmitButton({ idle, pending }: { idle: string; pending: string }) {
  const status = useFormStatus();
  return (
    <button className="button primary" type="submit" disabled={status.pending} aria-busy={status.pending}>
      {status.pending ? pending : idle}
    </button>
  );
}

function OutcomeField({ label }: { label: string }) {
  const id = useId();

  return (
    <div className="field">
      <label htmlFor={id}><span>{label}</span></label>
      <select id={id} name="outcome" defaultValue="" required>
        <option value="" disabled>Choose an outcome</option>
        {outcomes.map((outcome) => (
          <option value={outcome} key={outcome}>
            {outcomeLabels[outcome]}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ReviewForm() {
  const [state, action] = useActionState(submitReviewAction, {});
  return (
    <form action={action} className="stack-form">
      <OutcomeField label="Recommendation" />
      <label className="field">
        <span>Review report</span>
        <textarea name="body" rows={7} required minLength={reviewMinimum} maxLength={reviewMaximum}
          aria-describedby="review-hint" />
        <small id="review-hint">Explain the strongest part of the manuscript and what needs work. Use 30 to 2,400 characters.</small>
      </label>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      <SubmitButton idle="Submit review" pending="Submitting…" />
    </form>
  );
}

export function DecisionForm({ manuscriptId }: { manuscriptId: string }) {
  const [state, action] = useActionState(recordDecisionAction.bind(null, manuscriptId), {});
  return (
    <form action={action} className="stack-form">
      <OutcomeField label="Decision" />
      <label className="field">
        <span>Reason for decision</span>
        <textarea name="body" rows={4} required minLength={decisionMinimum} maxLength={decisionMaximum} />
      </label>
      {state.error && <p role="alert" className="form-error">{state.error}</p>}
      <SubmitButton idle="Record decision" pending="Recording…" />
    </form>
  );
}
