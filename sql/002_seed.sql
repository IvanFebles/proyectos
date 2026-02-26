-- Run after creating users in Supabase Auth, replace UUIDs with real auth.users ids.
insert into companies (id, name) values
  (1, 'VaniWorks Agency'),
  (2, 'Northwind Studio')
on conflict do nothing;

insert into profiles (id, full_name, email) values
  ('11111111-1111-1111-1111-111111111111', 'Alice Admin', 'alice@vaniworks.com'),
  ('22222222-2222-2222-2222-222222222222', 'Evan Empresa', 'evan@vaniworks.com'),
  ('33333333-3333-3333-3333-333333333333', 'Paula PM', 'paula@vaniworks.com'),
  ('44444444-4444-4444-4444-444444444444', 'Carlos Cliente', 'carlos@client.com')
on conflict do nothing;

insert into company_members (company_id, profile_id, role) values
  (1, '11111111-1111-1111-1111-111111111111', 'admin'),
  (1, '22222222-2222-2222-2222-222222222222', 'empresa'),
  (1, '33333333-3333-3333-3333-333333333333', 'pm'),
  (1, '44444444-4444-4444-4444-444444444444', 'clientefinal')
on conflict do nothing;

insert into clients (id, company_id, name, email) values
  (1, 1, 'Carlos Cliente', 'carlos@client.com'),
  (2, 1, 'Globex Corp', 'ops@globex.com')
on conflict do nothing;

insert into projects (id, company_id, client_id, name, status, start_date) values
  (1, 1, 1, 'Mobile App Revamp', 'active', current_date - 20),
  (2, 1, 2, 'Website Migration', 'active', current_date - 10)
on conflict do nothing;

insert into budgets (id, company_id, project_id, currency, total_amount) values
  (1, 1, 1, 'USD', 0)
on conflict do nothing;

insert into budget_items (budget_id, concept, qty, unit_price, tax_percent) values
  (1, 'UX Design', 10, 80, 16),
  (1, 'Frontend Dev', 25, 100, 16)
on conflict do nothing;

insert into fund_provisions (company_id, project_id, requested_by, amount, reason, status) values
  (1, 1, '33333333-3333-3333-3333-333333333333', 1200, '3rd party API credits', 'pending')
on conflict do nothing;

insert into invoices (id, company_id, project_id, client_id, number, issue_date, due_date, subtotal, tax_total, total, status) values
  (1, 1, 1, 1, 'INV-001', current_date - 3, current_date + 7, 1000, 160, 1160, 'sent')
on conflict do nothing;

insert into invoice_items (invoice_id, concept, qty, unit_price, tax_percent) values
  (1, 'Sprint 1 delivery', 1, 1000, 16)
on conflict do nothing;
