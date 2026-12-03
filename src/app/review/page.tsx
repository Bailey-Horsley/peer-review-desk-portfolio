import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { ReviewForm } from "@/components/forms";
import { WorkspaceShell } from "@/components/shell";
import { sessionSubject } from "@/lib/auth";
import { reviewerManuscript } from "@/lib/desk";
import { formatDate } from "@/lib/format";
import { outcomeLabels } from "@/lib/workflow";

export const metadata: Metadata = { title: "My review" };

export default async function Review() {
  const assignment = await sessionSubject("reviewer");
  if (!assignment) redirect("/");
  const manuscript = await reviewerManuscript(assignment);
  if (!manuscript) notFound();
  const { report } = manuscript;

  return (
    <WorkspaceShell role="reviewer">
      <header className="page-heading manuscript-heading">
        <div className="meta-line">
          <span className="reference">{manuscript.reference}</span>
          <span className="phase-badge phase-in-review">Blinded manuscript</span>
        </div>
        <h1>{manuscript.title}</h1>
        <p>{manuscript.subject} <span aria-hidden="true">·</span> Review due {formatDate(manuscript.dueOn)}</p>
      </header>
      <div className="detail-grid review-grid">
        <section className="panel prose-panel" aria-labelledby="abstract-title">
          <h2 id="abstract-title">Abstract</h2>
          <p>{manuscript.abstract}</p>
          <h3>Blinded manuscript excerpt</h3>
          <p>{manuscript.excerpt}</p>
        </section>
        <section className="panel prose-panel" aria-labelledby="review-title">
          <h2 id="review-title">{report ? "Review submitted" : "Your report"}</h2>
          {report ? (
            <>
              <p className="metadata">Submitted {formatDate(report.submittedAt)}</p>
              <p><strong>Recommendation</strong> <span className="recommendation">{outcomeLabels[report.recommendation]}</span></p>
              <p className="preserve-lines">{report.body}</p>
            </>
          ) : <ReviewForm />}
        </section>
      </div>
    </WorkspaceShell>
  );
}
