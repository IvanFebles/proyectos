# VaniWorks MVP

Production-ready MVP for multi-tenant project + financial management on Next.js + Supabase.

## Stack
- Next.js 14 App Router + TypeScript
- TailwindCSS
- Supabase PostgreSQL + Supabase Auth + Supabase JS

## Folder structure

```txt
.
├── app
│   ├── (dashboard)
│   │   ├── budgets/page.tsx
│   │   ├── clients/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── invoices/page.tsx
│   │   ├── layout.tsx
│   │   ├── projects/page.tsx
│   │   └── provisions/page.tsx
│   ├── api/health/route.ts
│   ├── components
│   │   ├── AppShell.tsx
│   │   ├── AuthProvider.tsx
│   │   ├── Guard.tsx
│   │   └── KpiCard.tsx
│   ├── login/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib
│   ├── rbac.ts
│   ├── supabase.ts
│   └── types.ts
├── sql
│   ├── 001_schema_rls.sql
│   └── 002_seed.sql
└── README.md
```

## Supabase setup
1. Create a new Supabase project.
2. Go to **SQL Editor** and run `sql/001_schema_rls.sql`.
3. Create users in **Authentication > Users** for your test roles.
4. Replace UUIDs in `sql/002_seed.sql` with your real `auth.users.id` values.
5. Run `sql/002_seed.sql` in SQL Editor.

## App setup
1. Create `.env.local` in the repo root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

2. Install dependencies:

```bash
npm install
```

3. Start dev server:

```bash
npm run dev
```

4. Open `http://localhost:3000` and login with a seeded/test account.

## MVP capabilities
- Auth login/logout (Supabase Auth)
- Multi-company selection from memberships
- Role-aware UI for `admin`, `empresa`, `pm`, `clientefinal`
- KPI dashboard (active projects, pending provisions, unpaid invoices, total budget)
- CRUD-ish pages for clients, projects, budgets, fund provisions, invoices
- Search/filters for projects, invoices, provisions
- Automatic totals via SQL triggers for budgets and invoices
- Full RLS across all business tables

## RLS model summary
- All tables have RLS enabled.
- Membership checks are centralized in SQL helper functions (`is_member`, `has_role`, `clientefinal_client_ids`).
- `clientefinal` can only read own client projects/invoices.
- `pm` can manage projects/phases/tasks and request fund provisions.
- `empresa` can manage budgets/invoices and approve/reject/pay provisions.
- `admin` has full company-level permissions.

## Notes for production hardening
- Add server-side session handling with `@supabase/ssr` and route middleware.
- Add audit trail insert triggers for write operations.
- Add pagination and optimistic updates.
- Add automated tests + CI.
