-- Habits (recurring) and milestones (linear) are separate tables on purpose.
create table if not exists goals (
  id text primary key,
  user_id text not null,
  title text not null,
  intent text not null default '',
  kind text not null default 'career',
  created_at timestamptz not null default now()
);
create index if not exists goals_user_idx on goals (user_id, created_at);

create table if not exists milestones (
  id text primary key,
  user_id text not null,
  goal_id text not null references goals (id) on delete cascade,
  name text not null,
  detail text not null default '',
  status text not null default 'todo',
  target_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists milestones_user_idx on milestones (user_id, goal_id);

create table if not exists tasks (
  id text primary key,
  user_id text not null,
  milestone_id text not null references milestones (id) on delete cascade,
  name text not null,
  done boolean not null default false,
  due_date date,
  sort_order integer not null default 0
);
create index if not exists tasks_user_idx on tasks (user_id, milestone_id);

create table if not exists habits (
  id text primary key,
  user_id text not null,
  name text not null,
  note text not null default '',
  frequency_cron text not null default '0 8 * * *',
  streak_count integer not null default 0,
  last_completed date,
  paused_until date,
  created_at timestamptz not null default now()
);
create index if not exists habits_user_idx on habits (user_id);

create table if not exists habit_logs (
  habit_id text not null references habits (id) on delete cascade,
  user_id text not null,
  completed_on date not null,
  primary key (habit_id, completed_on)
);
create index if not exists habit_logs_user_idx on habit_logs (user_id, completed_on);

create table if not exists interventions (
  id text primary key,
  user_id text not null,
  kind text not null,
  subject_id text not null,
  prompt text not null,
  status text not null default 'open',
  resolution text,
  created_at timestamptz not null default now()
);
create index if not exists interventions_user_idx on interventions (user_id, status, created_at);
