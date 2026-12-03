import { SubmitButton } from "@/components/forms";
import { sessionSubject } from "@/lib/auth";

import { startDemo } from "./actions";

export default async function Home() {
  const hasSession = Boolean(await sessionSubject("editor"));

  return (
    <main className="landing">
      <div className="landing-inner">
        <header className="landing-brand">
          <span className="brand-mark" aria-hidden="true">F</span>
          <strong>Fieldwork Review</strong>
        </header>
        <div className="landing-grid">
          <section className="landing-intro" aria-labelledby="home-title">
            <h1 id="home-title">Peer Review Desk</h1>
            <p>Follow a manuscript from reviewer assignment to editorial decision at a fictional research journal.</p>
            <form action={startDemo}>
              <SubmitButton idle={hasSession ? "Continue as editor" : "Start the demo"} pending="Opening the desk…" />
            </form>
            <small>Sample manuscripts are ready to review.</small>
          </section>
          <section className="landing-guide" aria-labelledby="guide-title">
            <h2 id="guide-title">Try the workflow</h2>
            <ol>
              <li><strong>Assign a reviewer</strong><span>Open a new manuscript from the editorial queue.</span></li>
              <li><strong>Submit a blinded review</strong><span>Open the invitation and write a short report.</span></li>
              <li><strong>Record a decision</strong><span>Return to the desk to read the report and decide.</span></li>
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
