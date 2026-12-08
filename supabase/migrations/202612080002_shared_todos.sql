begin;

create table public.shared_todos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 200),
  is_complete boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.shared_todos enable row level security;
revoke all on public.shared_todos from public, anon, authenticated;
grant select, delete on public.shared_todos to anon;
grant insert (title), update (title, is_complete) on public.shared_todos to anon;

create policy "Visitors manage shared tasks" on public.shared_todos
  for all to anon using (true) with check (true);

commit;
