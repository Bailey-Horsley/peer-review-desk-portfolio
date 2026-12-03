import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { assignReviewerAction } from "@/app/actions";
import { DecisionForm, SubmitButton } from "@/components/forms";
import { PhaseBadge, WorkspaceShell } from "@/components/shell";
import { invitationPath, sessionSubject } from "@/lib/auth";
import { editorManuscript } from "@/lib/desk";
import { formatDate } from "@/lib/format";
import { isRecordId } from "@/lib/tickets";
import { activityLabels, actorLabels, outcomeLabels, reviewerName, reviewerSpecialty } from "@/lib/workflow";

export const metadata: Metadata = { title: "Manuscript" };

export default async function Manuscript({ params }: { params: Promise<{ id: string }> }) {
  const workspace = await sessionSubject("editor");
  if (!workspace) redirect("/");
  const { id } = await params;
  if (!isRecordId(id)) notFound();

  const entry = await editorManuscript(workspace, id);
  if (!entry) notFound();
  const { manuscript, assignment, report, decision, phase, events } = entry;

  return (
    <WorkspaceShell role="editor">
      <Link className="back-link" href="/desk">Back to manuscripts</Link>
      <header className="page-heading manuscript-heading">
        <div className="meta-line"><span className="reference">{manuscript.reference}</span><PhaseBadge phase={phase} /></div>
        <h1>{manuscript.title}</h1>
        <p>{manuscript.authors} <span aria-hidden="true">·</span> {manuscript.subject}</p>
      </header>
      <div className="detail-grid">
        <div className="panels">
          <section className="panel prose-panel" aria-labelledby="abstract-title">
            <h2 id="abstract-title">Abstract</h2>
            <p>{manuscript.abstract}</p>
            <h3>Manuscript excerpt</h3>
            <p>{manuscript.excerpt}</p>
          </section>
          {report && (
            <section className="panel prose-panel" aria-labelledby="report-title">
              <h2 id="report-title">Review report</h2>
              <p className="metadata">{reviewerName} <span aria-hidden="true">·</span> {formatDate(report.submittedAt)}</p>
              <p><strong>Recommendation</strong> <span className="recommendation">{outcomeLabels[report.recommendation]}</span></p>
              <p className="preserve-lines">{report.body}</p>
            </section>
          )}
          <section className="panel prose-panel" aria-labelledby="history-title">
            <h2 id="history-title">Activity</h2>
            <ol className="timeline">
              {events.map((event) => (
                <li key={event.id}>
                  <strong>{activityLabels[event.kind]}</strong>
                  <span>{actorLabels[event.actor]} <span aria-hidden="true">·</span> {formatDate(event.occurredAt)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <div className="panels">
          <section className="panel prose-panel action-panel" aria-labelledby="assignment-title">
            <h2 id="assignment-title">Reviewer assignment</h2>
            <div className="person">
              <span className="avatar" aria-hidden="true">ML</span>
              <span><strong>{reviewerName}</strong><small>{reviewerSpecialty}</small></span>
            </div>
            {assignment ? (
              <>
                <p className="metadata">Review due {formatDate(assignment.dueOn)}</p>
                <a className="button secondary" href={invitationPath(assignment.id)} target="_blank" rel="noreferrer">
                  Open reviewer invitation <span className="sr-only">(opens in a new tab)</span>
                </a>
                <small className="action-hint">For the interview demo, open this invitation in a separate browser session.</small>
              </>
            ) : (
              <form action={assignReviewerAction.bind(null, manuscript.id)}>
                <SubmitButton idle="Assign reviewer" pending="Assigning…" />
              </form>
            )}
          </section>
          <section className="panel prose-panel" aria-labelledby="decision-title">
            <h2 id="decision-title">Editorial decision</h2>
            {decision ? (
              <>
                <p><strong className="recommendation">{outcomeLabels[decision.outcome]}</strong></p>
                <p className="preserve-lines">{decision.rationale}</p>
                <p className="metadata">Recorded {formatDate(decision.decidedAt)}</p>
              </>
            ) : report ? (
              <DecisionForm manuscriptId={manuscript.id} />
            ) : (
              <p className="metadata">The decision form opens when the reviewer submits their report.</p>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
