import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { PhaseBadge, WorkspaceShell } from "@/components/shell";
import { sessionSubject } from "@/lib/auth";
import { editorialQueue } from "@/lib/desk";
import { formatDate } from "@/lib/format";
import { parsePhase, phaseLabels, phases } from "@/lib/workflow";
import type { Phase } from "@/lib/workflow";

export const metadata: Metadata = { title: "Editorial desk" };

function deskLink(phase: Phase | undefined, query: string) {
  const params = new URLSearchParams();
  if (phase) params.set("phase", phase);
  if (query) params.set("q", query);
  return params.size ? "/desk?" + params.toString() : "/desk";
}

export default async function Desk({
  searchParams,
}: {
  searchParams: Promise<{ phase?: string | string[]; q?: string | string[] }>;
}) {
  const workspace = await sessionSubject("editor");
  if (!workspace) redirect("/");
  const rows = await editorialQueue(workspace);
  if (rows.length === 0) redirect("/");

  const params = await searchParams;
  const phase = parsePhase(params.phase);
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const needle = query.toLowerCase();
  const filtered = rows.filter((row) => {
    const text = [row.reference, row.title, row.authors, row.subject].join(" ").toLowerCase();
    return (!phase || row.phase === phase) && text.includes(needle);
  });

  return (
    <WorkspaceShell role="editor">
      <header className="page-heading">
        <h1>Editorial desk</h1>
        <p>Manage reviewer assignments, reports and decisions.</p>
      </header>

      <nav aria-label="Manuscripts by status" className="status-grid">
        {phases.map((item) => (
          <Link key={item} href={deskLink(phase === item ? undefined : item, query)}
            className="status-card" aria-current={phase === item ? "page" : undefined}>
            <PhaseBadge phase={item} />
            <strong>{rows.filter((row) => row.phase === item).length}</strong>
          </Link>
        ))}
      </nav>

      <section className="panel queue" aria-labelledby="manuscripts-title">
        <div className="queue-heading">
          <div>
            <h2 id="manuscripts-title">Manuscripts</h2>
            <p>{filtered.length} of {rows.length} manuscripts</p>
          </div>
          <form key={deskLink(phase, query)} className="filters" action="/desk" method="get" role="search">
            <label>
              <span className="sr-only">Search manuscripts</span>
              <input type="search" name="q" placeholder="Search manuscripts" defaultValue={query} maxLength={120} />
            </label>
            <label>
              <span className="sr-only">Status</span>
              <select name="phase" defaultValue={phase ?? ""}>
                <option value="">All statuses</option>
                {phases.map((item) => <option key={item} value={item}>{phaseLabels[item]}</option>)}
              </select>
            </label>
            <button className="button secondary" type="submit">Filter</button>
          </form>
        </div>
        {filtered.length > 0 ? (
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Manuscript results">
            <table>
              <caption className="sr-only">Editorial manuscript queue</caption>
              <thead><tr><th scope="col">Manuscript</th><th scope="col">Subject</th><th scope="col">Status</th><th scope="col">Submitted</th></tr></thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">
                      <span className="reference">{row.reference}</span>
                      <Link href={"/desk/" + row.id}>{row.title}</Link>
                      <small>{row.authors}</small>
                    </th>
                    <td>{row.subject}</td>
                    <td><PhaseBadge phase={row.phase} /></td>
                    <td className="date-cell">{formatDate(row.submittedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No manuscripts match these filters.</p>
            <Link href="/desk">Clear filters</Link>
          </div>
        )}
      </section>
    </WorkspaceShell>
  );
}
