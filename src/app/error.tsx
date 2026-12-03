"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="center-page">
      <section className="panel prose-panel invite-card">
        <h1>The desk couldn’t load</h1>
        <p>Try again. If the issue persists in local development, check the database setup and server log.</p>
        <button className="button primary" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}
