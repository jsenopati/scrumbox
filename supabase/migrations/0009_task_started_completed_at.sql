-- Track when tasks were started and completed, for "what changed this week".
-- Run this in the Supabase SQL editor against an existing database.
-- A trigger maintains both columns, so every write path stays correct.

alter table tasks
  add column if not exists started_at timestamptz,
  add column if not exists completed_at timestamptz;

-- Best guess for existing tasks: the last time they were edited.
update tasks set completed_at = updated_at
  where status = 'completed' and completed_at is null;
update tasks set started_at = updated_at
  where status = 'in-progress' and started_at is null;

create or replace function set_task_status_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.status = old.status then
    return new;
  end if;

  if new.status = 'not-started' then
    new.started_at := null;
    new.completed_at := null;
  elsif new.status = 'in-progress' then
    new.started_at := now();
    new.completed_at := null;
  else
    new.completed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_status_timestamps on tasks;
create trigger tasks_status_timestamps
  before insert or update on tasks
  for each row execute function set_task_status_timestamps();
