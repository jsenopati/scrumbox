-- Decks and cards for present mode: one saved deck per week.
-- Run this in the Supabase SQL editor against an existing database.

create table if not exists decks (
  id            uuid primary key default gen_random_uuid(),
  -- Monday of the week the deck is for.
  week_of       date not null unique check (extract(isodow from week_of) = 1),
  title         text not null default '',
  -- Theme and animation names are checked in the app. NULL means the default.
  theme         text,
  animation     text,
  group_by      text not null default 'none'
                check (group_by in ('none', 'person', 'status')),
  -- NULL means draft. Once set, the deck is frozen and shows its snapshots.
  presented_at  timestamptz,
  -- The week's numbers and "up next" tasks, as they were when presented.
  snapshot      jsonb,
  created_at    timestamptz not null default now()
);

create table if not exists deck_cards (
  id          uuid primary key default gen_random_uuid(),
  deck_id     uuid not null references decks(id) on delete cascade,
  kind        text not null check (kind in ('task', 'note')),
  -- Becomes NULL if the task is deleted. Presented decks still have the
  -- snapshot; in a draft, a task card with no task should be skipped.
  task_id     uuid references tasks(id) on delete set null,
  -- Empty means use the task's title.
  headline    text not null default '',
  comment     text not null default '',
  label       text check (label in ('blocked', 'shout-out')),
  -- Removed cards are kept but hidden, so they aren't suggested again.
  hidden      boolean not null default false,
  sort_order  int not null default 0,
  -- The task as it was when presented.
  snapshot    jsonb,
  created_at  timestamptz not null default now(),
  check (kind = 'task' or task_id is null),
  -- A task appears at most once per deck. Also serves lookups by deck_id.
  unique (deck_id, task_id)
);

create index if not exists deck_cards_task_id_idx on deck_cards (task_id);

-- No policies on purpose: only the server's secret key can read or write.
alter table decks enable row level security;
alter table deck_cards enable row level security;
