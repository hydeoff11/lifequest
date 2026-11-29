-- LifeQuest schema — rodar uma vez no SQL Editor do Supabase
-- Cada usuário só vê/edita os próprios dados (RLS por auth.uid()).

create table if not exists habits (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  active boolean not null default true,
  "order" int not null default 0,
  goal int not null default 7,
  category text not null default 'outro',
  created_at timestamptz not null default now()
);

create table if not exists habit_checks (
  habit_id text not null,
  "date" text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (habit_id, "date")
);

create table if not exists entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  "date" text not null,
  mood text,
  did text,
  note text,
  sleep_start text,
  sleep_end text,
  sleep_quality int,
  unique (user_id, "date")
);

create table if not exists plans (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due text,
  done boolean not null default false,
  note text,
  priority text not null default 'media',
  progress int not null default 0,
  subtasks jsonb not null default '[]',
  goal_id text,
  created_at timestamptz not null default now()
);

create table if not exists goals (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  period text not null,
  target text not null,
  done boolean not null default false,
  target_value numeric,
  unit text,
  deadline text,
  current_value numeric not null default 0
);

-- Permissões de tabela pro role authenticated (obrigatório além do RLS)
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Realtime: publica as tabelas pra sync instantâneo entre dispositivos
alter publication supabase_realtime add table habits;
alter publication supabase_realtime add table habit_checks;
alter publication supabase_realtime add table entries;
alter publication supabase_realtime add table plans;
alter publication supabase_realtime add table goals;

-- RLS: liga e cria políticas por usuário para cada tabela
alter table habits enable row level security;
alter table habit_checks enable row level security;
alter table entries enable row level security;
alter table plans enable row level security;
alter table goals enable row level security;

do $$
declare t text;
begin
  foreach t in array array['habits','habit_checks','entries','plans','goals'] loop
    execute format('drop policy if exists own_select on %I', t);
    execute format('drop policy if exists own_insert on %I', t);
    execute format('drop policy if exists own_update on %I', t);
    execute format('drop policy if exists own_delete on %I', t);
    execute format('create policy own_select on %I for select using (user_id = auth.uid())', t);
    execute format('create policy own_insert on %I for insert with check (user_id = auth.uid())', t);
    execute format('create policy own_update on %I for update using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
    execute format('create policy own_delete on %I for delete using (user_id = auth.uid())', t);
  end loop;
end $$;
