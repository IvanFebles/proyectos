-- VaniWorks core schema for Supabase/PostgreSQL
create extension if not exists "pgcrypto";

create type app_role as enum ('admin', 'empresa', 'pm', 'clientefinal');

create table if not exists empresas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role app_role not null,
  empresa_id uuid null references empresas(id) on delete set null
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  name text not null,
  description text,
  status text not null,
  budget numeric(14,2) not null check (budget >= 0),
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  amount numeric(14,2) not null check (amount >= 0),
  status text not null,
  issue_date date not null,
  due_date date not null
);

create table if not exists fund_provisions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  amount numeric(14,2) not null check (amount >= 0),
  description text,
  created_at timestamptz not null default now()
);

alter table users enable row level security;
alter table empresas enable row level security;
alter table projects enable row level security;
alter table invoices enable row level security;
alter table fund_provisions enable row level security;

create or replace function current_role() returns app_role as $$
  select role from users where id = auth.uid()
$$ language sql stable security definer;

create or replace function current_empresa() returns uuid as $$
  select empresa_id from users where id = auth.uid()
$$ language sql stable security definer;

create policy "users can read own profile" on users
  for select using (id = auth.uid() or current_role() = 'admin');

create policy "users can update own profile" on users
  for update using (id = auth.uid() or current_role() = 'admin');

create policy "insert profile for own auth user" on users
  for insert with check (id = auth.uid() or current_role() = 'admin');

create policy "admin sees empresas" on empresas
  for select using (current_role() = 'admin');

create policy "empresa can see own empresa" on empresas
  for select using (id = current_empresa());

create policy "admin manages empresas" on empresas
  for all using (current_role() = 'admin') with check (current_role() = 'admin');

create policy "read projects in scope" on projects
  for select using (
    current_role() = 'admin' or empresa_id = current_empresa()
  );

create policy "mutate projects by role" on projects
  for insert with check (
    current_role() in ('admin','empresa','pm')
    and (current_role() = 'admin' or empresa_id = current_empresa())
  );

create policy "update projects by role" on projects
  for update using (
    current_role() in ('admin','empresa','pm')
    and (current_role() = 'admin' or empresa_id = current_empresa())
  ) with check (
    current_role() in ('admin','empresa','pm')
    and (current_role() = 'admin' or empresa_id = current_empresa())
  );

create policy "delete projects by admin_empresa" on projects
  for delete using (
    current_role() in ('admin','empresa')
    and (current_role() = 'admin' or empresa_id = current_empresa())
  );

create policy "read invoices scoped" on invoices
  for select using (
    current_role() = 'admin' or exists (
      select 1 from projects p
      where p.id = invoices.project_id and p.empresa_id = current_empresa()
    )
  );

create policy "mutate invoices by role" on invoices
  for all using (
    current_role() in ('admin','empresa','pm') and (
      current_role() = 'admin' or exists (
        select 1 from projects p
        where p.id = invoices.project_id and p.empresa_id = current_empresa()
      )
    )
  ) with check (
    current_role() in ('admin','empresa','pm') and (
      current_role() = 'admin' or exists (
        select 1 from projects p
        where p.id = invoices.project_id and p.empresa_id = current_empresa()
      )
    )
  );

create policy "delete invoices by admin_empresa" on invoices
  for delete using (
    current_role() in ('admin','empresa') and (
      current_role() = 'admin' or exists (
        select 1 from projects p
        where p.id = invoices.project_id and p.empresa_id = current_empresa()
      )
    )
  );

create policy "read provisions scoped" on fund_provisions
  for select using (
    current_role() = 'admin' or exists (
      select 1 from projects p
      where p.id = fund_provisions.project_id and p.empresa_id = current_empresa()
    )
  );

create policy "mutate provisions by role" on fund_provisions
  for all using (
    current_role() in ('admin','empresa','pm') and (
      current_role() = 'admin' or exists (
        select 1 from projects p
        where p.id = fund_provisions.project_id and p.empresa_id = current_empresa()
      )
    )
  ) with check (
    current_role() in ('admin','empresa','pm') and (
      current_role() = 'admin' or exists (
        select 1 from projects p
        where p.id = fund_provisions.project_id and p.empresa_id = current_empresa()
      )
    )
  );

create policy "delete provisions by admin_empresa" on fund_provisions
  for delete using (
    current_role() in ('admin','empresa') and (
      current_role() = 'admin' or exists (
        select 1 from projects p
        where p.id = fund_provisions.project_id and p.empresa_id = current_empresa()
      )
    )
  );
