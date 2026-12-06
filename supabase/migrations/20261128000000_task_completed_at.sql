-- Migration 4: record when tasks are completed. Non-destructive. Run once.
-- Tasks already done stay NULL (completion date unknown); it is not guessed.
begin;
alter table public.tasks add column completed_at timestamptz;
create function public.set_task_completed_at() returns trigger language plpgsql set search_path='' as $$
begin
  if new.status <> 'done' then new.completed_at := null;
  elsif tg_op = 'INSERT' then new.completed_at := now();
  elsif old.status <> 'done' then new.completed_at := now();
  else new.completed_at := old.completed_at;
  end if;
  return new;
end $$;
create trigger tasks_completed_at before insert or update on public.tasks
  for each row execute function public.set_task_completed_at();
commit;
