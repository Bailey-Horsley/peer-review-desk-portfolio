import Link from "next/link";
import type { ReactNode } from "react";

import { phaseLabels, reviewerName } from "@/lib/workflow";
import type { Phase } from "@/lib/workflow";

export function PhaseBadge({ phase }: { phase: Phase }) {
  return <span className={"phase-badge phase-" + phase}>{phaseLabels[phase]}</span>;
}

export function WorkspaceShell({ role, children }: { role: "editor" | "reviewer"; children: ReactNode }) {
  const editor = role === "editor";
  return (
    <div className="workspace">
      <a href="#content" className="skip-link">Skip to content</a>
      <aside className="rail">
        <Link href="/" className="rail-brand">
          <span className="brand-mark" aria-hidden="true">F</span>
          <span><strong>Fieldwork Review</strong><small>Journal workspace</small></span>
        </Link>
        <nav aria-label="Workspace" className="rail-nav">
          <Link href={editor ? "/desk" : "/review"} className="rail-active">
            {editor ? "Editorial desk" : "My review"}
          </Link>
          <Link href="/">Demo home</Link>
        </nav>
        <div className="rail-account">
          <span className="avatar" aria-hidden="true">{editor ? "ED" : "ML"}</span>
          <span><strong>{editor ? "Editorial desk" : reviewerName}</strong><small>{editor ? "Editor" : "Reviewer"}</small></span>
        </div>
      </aside>
      <main id="content" className="workspace-main">{children}</main>
    </div>
  );
}
