CREATE TYPE review_outcome AS ENUM ('accept', 'revise', 'decline');
CREATE TYPE activity_kind AS ENUM ('received', 'assigned', 'reviewed', 'decided');
CREATE TYPE activity_actor AS ENUM ('system', 'editor', 'reviewer');

CREATE TABLE workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE manuscripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces (id) ON DELETE CASCADE,
  reference text NOT NULL,
  title text NOT NULL,
  authors text NOT NULL,
  subject text NOT NULL,
  abstract text NOT NULL,
  excerpt text NOT NULL,
  submitted_at timestamptz NOT NULL,
  CONSTRAINT manuscripts_workspace_reference UNIQUE (workspace_id, reference)
);

CREATE TABLE assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  manuscript_id uuid NOT NULL UNIQUE REFERENCES manuscripts (id) ON DELETE CASCADE,
  due_on date NOT NULL
);

CREATE TABLE reports (
  assignment_id uuid PRIMARY KEY REFERENCES assignments (id) ON DELETE CASCADE,
  recommendation review_outcome NOT NULL,
  body text NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE decisions (
  assignment_id uuid PRIMARY KEY REFERENCES reports (assignment_id) ON DELETE CASCADE,
  outcome review_outcome NOT NULL,
  rationale text NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE activity_events (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  manuscript_id uuid NOT NULL REFERENCES manuscripts (id) ON DELETE CASCADE,
  kind activity_kind NOT NULL,
  actor activity_actor NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX activity_events_manuscript_id_idx ON activity_events (manuscript_id);
