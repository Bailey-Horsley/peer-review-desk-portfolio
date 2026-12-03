import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { openReview } from "@/app/actions";
import { SubmitButton } from "@/components/forms";
import { invitationSubject } from "@/lib/auth";
import { reviewerManuscript } from "@/lib/desk";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Review invitation" };

export default async function Invitation({ params }: { params: Promise<{ ticket: string }> }) {
  const { ticket } = await params;
  const assignmentId = invitationSubject(ticket);
  if (!assignmentId) notFound();
  const manuscript = await reviewerManuscript(assignmentId);
  if (!manuscript) notFound();

  return (
    <main className="center-page">
      <section className="panel prose-panel invite-card" aria-labelledby="invite-title">
        <Link className="back-link" href="/">Fieldwork Review</Link>
        <h1 id="invite-title">Review invitation</h1>
        <p className="reference">{manuscript.reference}</p>
        <h2>{manuscript.title}</h2>
        <p>{manuscript.abstract}</p>
        <p className="metadata">Review due {formatDate(manuscript.dueOn)}</p>
        <form action={openReview.bind(null, ticket)}>
          <SubmitButton idle="Open review" pending="Opening…" />
        </form>
      </section>
    </main>
  );
}
