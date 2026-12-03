CREATE TABLE desks (
  id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL REFERENCES user(id),
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity BETWEEN 2 AND 8),
  status TEXT NOT NULL DEFAULT 'recruiting' CHECK (status IN ('recruiting', 'active', 'completed')),
  outcome TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE desk_members (
  desk_id TEXT NOT NULL REFERENCES desks(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES user(id),
  joined_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (desk_id, user_id)
);

CREATE TABLE desk_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  desk_id TEXT NOT NULL REFERENCES desks(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES user(id),
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE desk_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  desk_id TEXT NOT NULL REFERENCES desks(id) ON DELETE CASCADE,
  created_by TEXT NOT NULL REFERENCES user(id),
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'done')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX desks_created ON desks(created_at DESC);
CREATE INDEX desks_status_subject_created ON desks(status, subject, created_at DESC);
CREATE INDEX desk_members_user ON desk_members(user_id, desk_id);
CREATE INDEX desk_messages_desk ON desk_messages(desk_id, id);
CREATE INDEX desk_tasks_desk ON desk_tasks(desk_id, id);
