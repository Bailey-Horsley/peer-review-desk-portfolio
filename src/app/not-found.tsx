import Link from "next/link";

export default function NotFound() {
  return (
    <main className="center-page">
      <section className="panel prose-panel invite-card">
        <h1>Page unavailable</h1>
        <p>For a review invitation, use the latest link from the editorial desk.</p>
        <Link className="button primary" href="/">Return to demo</Link>
      </section>
    </main>
  );
}
