-- VaniWorks schema + RLS
create extension if not exists "pgcrypto";

create table if not exists companies (
  id bigserial primary key,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists company_members (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('admin','empresa','pm','clientefinal')),
  created_at timestamptz not null default now(),
  unique(company_id, profile_id)
);

create table if not exists clients (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  client_id bigint not null references clients(id) on delete restrict,
  name text not null,
  status text not null default 'active',
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create table if not exists project_phases (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  name text not null,
  "order" int not null,
  created_at timestamptz not null default now()
);

create table if not exists tasks (
  id bigserial primary key,
  project_id bigint not null references projects(id) on delete cascade,
  phase_id bigint references project_phases(id) on delete set null,
  title text not null,
  status text not null default 'todo',
  assignee_profile_id uuid references profiles(id) on delete set null,
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists budgets (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  project_id bigint not null references projects(id) on delete cascade,
  currency text not null,
  total_amount numeric(14,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists budget_items (
  id bigserial primary key,
  budget_id bigint not null references budgets(id) on delete cascade,
  concept text not null,
  qty numeric(14,2) not null,
  unit_price numeric(14,2) not null,
  tax_percent numeric(6,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists fund_provisions (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  project_id bigint not null references projects(id) on delete cascade,
  requested_by uuid not null references profiles(id) on delete restrict,
  amount numeric(14,2) not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','paid')),
  created_at timestamptz not null default now()
);

create table if not exists invoices (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  project_id bigint not null references projects(id) on delete cascade,
  client_id bigint not null references clients(id) on delete restrict,
  number text not null,
  issue_date date not null,
  due_date date not null,
  subtotal numeric(14,2) not null,
  tax_total numeric(14,2) not null,
  total numeric(14,2) not null,
  status text not null default 'draft' check (status in ('draft','sent','paid','overdue')),
  created_at timestamptz not null default now(),
  unique(company_id, number)
);

create table if not exists invoice_items (
  id bigserial primary key,
  invoice_id bigint not null references invoices(id) on delete cascade,
  concept text not null,
  qty numeric(14,2) not null,
  unit_price numeric(14,2) not null,
  tax_percent numeric(6,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists audit_log (
  id bigserial primary key,
  company_id bigint not null references companies(id) on delete cascade,
  actor_profile_id uuid not null references profiles(id) on delete set null,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_company_members_company_profile on company_members(company_id, profile_id);
create index if not exists idx_clients_company on clients(company_id);
create index if not exists idx_projects_company on projects(company_id);
create index if not exists idx_budgets_company on budgets(company_id);
create index if not exists idx_invoices_company_status on invoices(company_id, status);
create index if not exists idx_provisions_company_status on fund_provisions(company_id, status);

create or replace function public.current_role(company bigint)
returns text language sql stable as $$
  select role from company_members where company_id = company and profile_id = auth.uid() limit 1;
$$;

create or replace function public.is_member(company bigint)
returns boolean language sql stable as $$
  select exists(select 1 from company_members where company_id = company and profile_id = auth.uid());
$$;

create or replace function public.has_role(company bigint, allowed text[])
returns boolean language sql stable as $$
  select exists(
    select 1 from company_members
    where company_id = company and profile_id = auth.uid() and role = any(allowed)
  );
$$;

create or replace function public.clientefinal_client_ids(company bigint)
returns setof bigint language sql stable as $$
  select c.id
  from clients c
  join profiles p on p.email = c.email
  join company_members cm on cm.profile_id = p.id and cm.company_id = c.company_id
  where c.company_id = company and cm.profile_id = auth.uid() and cm.role = 'clientefinal';
$$;

create or replace function public.recalc_budget_total()
returns trigger language plpgsql as $$
begin
  update budgets b set total_amount = coalesce((
    select sum((bi.qty * bi.unit_price) * (1 + bi.tax_percent/100.0)) from budget_items bi where bi.budget_id = b.id
  ),0)
  where b.id = coalesce(new.budget_id, old.budget_id);
  return null;
end;
$$;

create or replace function public.recalc_invoice_total()
returns trigger language plpgsql as $$
begin
  update invoices i
  set subtotal = coalesce((select sum(ii.qty * ii.unit_price) from invoice_items ii where ii.invoice_id = i.id),0),
      tax_total = coalesce((select sum((ii.qty * ii.unit_price) * (ii.tax_percent/100.0)) from invoice_items ii where ii.invoice_id = i.id),0),
      total = coalesce((select sum((ii.qty * ii.unit_price) * (1 + ii.tax_percent/100.0)) from invoice_items ii where ii.invoice_id = i.id),0)
  where i.id = coalesce(new.invoice_id, old.invoice_id);
  return null;
end;
$$;

drop trigger if exists trg_recalc_budget on budget_items;
create trigger trg_recalc_budget after insert or update or delete on budget_items for each row execute function recalc_budget_total();

drop trigger if exists trg_recalc_invoice on invoice_items;
create trigger trg_recalc_invoice after insert or update or delete on invoice_items for each row execute function recalc_invoice_total();

alter table companies enable row level security;
alter table profiles enable row level security;
alter table company_members enable row level security;
alter table clients enable row level security;
alter table projects enable row level security;
alter table project_phases enable row level security;
alter table tasks enable row level security;
alter table budgets enable row level security;
alter table budget_items enable row level security;
alter table fund_provisions enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table audit_log enable row level security;

create policy "members read companies" on companies for select using (is_member(id));
create policy "admins update companies" on companies for update using (has_role(id, array['admin']));

create policy "profiles self read" on profiles for select using (id = auth.uid());
create policy "profiles self write" on profiles for all using (id = auth.uid()) with check (id = auth.uid());

create policy "members read company_members" on company_members for select using (is_member(company_id));
create policy "admins manage company_members" on company_members for all using (has_role(company_id, array['admin'])) with check (has_role(company_id, array['admin']));

create policy "clients read" on clients for select using (is_member(company_id));
create policy "clients write admin empresa pm" on clients for all using (has_role(company_id, array['admin','empresa','pm'])) with check (has_role(company_id, array['admin','empresa','pm']));

create policy "projects read by member/clientefinal own" on projects for select using (
  has_role(company_id, array['admin','empresa','pm'])
  or (has_role(company_id, array['clientefinal']) and client_id in (select clientefinal_client_ids(company_id)))
);
create policy "projects write admin pm" on projects for all using (has_role(company_id, array['admin','pm'])) with check (has_role(company_id, array['admin','pm']));

create policy "project_phases read" on project_phases for select using (
  exists(select 1 from projects p where p.id = project_id and (
    has_role(p.company_id, array['admin','empresa','pm'])
    or (has_role(p.company_id, array['clientefinal']) and p.client_id in (select clientefinal_client_ids(p.company_id)))
  ))
);
create policy "project_phases write admin pm" on project_phases for all using (
  exists(select 1 from projects p where p.id = project_id and has_role(p.company_id, array['admin','pm']))
) with check (
  exists(select 1 from projects p where p.id = project_id and has_role(p.company_id, array['admin','pm']))
);

create policy "tasks read" on tasks for select using (
  exists(select 1 from projects p where p.id = project_id and (
    has_role(p.company_id, array['admin','empresa','pm'])
    or (has_role(p.company_id, array['clientefinal']) and p.client_id in (select clientefinal_client_ids(p.company_id)))
  ))
);
create policy "tasks write admin pm" on tasks for all using (
  exists(select 1 from projects p where p.id = project_id and has_role(p.company_id, array['admin','pm']))
) with check (
  exists(select 1 from projects p where p.id = project_id and has_role(p.company_id, array['admin','pm']))
);

create policy "budgets read" on budgets for select using (is_member(company_id));
create policy "budgets write admin empresa" on budgets for all using (has_role(company_id, array['admin','empresa'])) with check (has_role(company_id, array['admin','empresa']));

create policy "budget_items read" on budget_items for select using (
  exists(select 1 from budgets b where b.id = budget_id and is_member(b.company_id))
);
create policy "budget_items write admin empresa" on budget_items for all using (
  exists(select 1 from budgets b where b.id = budget_id and has_role(b.company_id, array['admin','empresa']))
) with check (
  exists(select 1 from budgets b where b.id = budget_id and has_role(b.company_id, array['admin','empresa']))
);

create policy "provisions read" on fund_provisions for select using (is_member(company_id));
create policy "provisions request admin pm" on fund_provisions for insert with check (has_role(company_id, array['admin','pm']) and requested_by = auth.uid());
create policy "provisions update admin empresa" on fund_provisions for update using (has_role(company_id, array['admin','empresa'])) with check (has_role(company_id, array['admin','empresa']));

create policy "invoices read" on invoices for select using (
  has_role(company_id, array['admin','empresa','pm'])
  or (has_role(company_id, array['clientefinal']) and client_id in (select clientefinal_client_ids(company_id)))
);
create policy "invoices write admin empresa" on invoices for all using (has_role(company_id, array['admin','empresa'])) with check (has_role(company_id, array['admin','empresa']));

create policy "invoice_items read" on invoice_items for select using (
  exists(select 1 from invoices i where i.id = invoice_id and (
    has_role(i.company_id, array['admin','empresa','pm'])
    or (has_role(i.company_id, array['clientefinal']) and i.client_id in (select clientefinal_client_ids(i.company_id)))
  ))
);
create policy "invoice_items write admin empresa" on invoice_items for all using (
  exists(select 1 from invoices i where i.id = invoice_id and has_role(i.company_id, array['admin','empresa']))
) with check (
  exists(select 1 from invoices i where i.id = invoice_id and has_role(i.company_id, array['admin','empresa']))
);

create policy "audit read member" on audit_log for select using (is_member(company_id));
create policy "audit insert member" on audit_log for insert with check (is_member(company_id) and actor_profile_id = auth.uid());
