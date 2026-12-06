-- Profile editing: optional contact number
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30);

-- Planning checklist for each event
CREATE TABLE IF NOT EXISTS event_tasks (
  task_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id   UUID NOT NULL REFERENCES events(event_id) ON DELETE CASCADE,
  title      VARCHAR(200) NOT NULL,
  due_date   DATE,
  done       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_tasks_event
  ON event_tasks(event_id, done, due_date);
