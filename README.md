# VaniWorks

VaniWorks is a production-oriented multi-tenant SaaS built with Next.js App Router + Supabase Auth + PostgreSQL.

## 1) Folder structure

```text
.
├── app
│   ├── (auth)
│   │   ├── actions.ts
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── projects/{actions.ts,page.tsx}
│   │   ├── invoices/{actions.ts,page.tsx}
│   │   └── fund-provisions/{actions.ts,page.tsx}
│   ├── api/auth/logout/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components
│   └── nav.tsx
├── db
│   └── schema.sql
├── lib
│   ├── auth/{permissions.ts,session.ts}
│   ├── data/queries.ts
│   ├── supabase/{browser.ts,env.ts,server.ts}
│   ├── types.ts
├── middleware.ts
├── .env.example
└── README.md
```

## 2) SQL schema

Apply `db/schema.sql` in Supabase SQL Editor (or via psql migration).

## 3) Local setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   cp .env.example .env.local
   ```
3. Fill Supabase credentials in `.env.local`.
4. In Supabase, run `db/schema.sql`.
5. Start app:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:3000`.

## 4) RBAC behavior

- `admin`: global read/write/delete across all empresas.
- `empresa`: full CRUD inside own empresa.
- `pm`: create/update records in own empresa, no delete on company-level entities.
- `clientefinal`: read-only access to own empresa data.

Enforcement points:
- `middleware.ts`: blocks unauthenticated users and disallowed roles at route level.
- Server actions: enforce mutation/delete rules per role.
- PostgreSQL RLS (`db/schema.sql`): enforces tenant boundaries and role constraints.

## 5) Deploy to Vercel

1. Push this repository to GitHub.
2. Import project in Vercel.
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_APP_URL`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.
5. Set `NEXT_PUBLIC_APP_URL` to your production URL.
6. Confirm middleware-protected routes and auth callbacks use HTTPS domain.

## 6) Security notes

- No service role key is required in the app runtime.
- All data access is constrained by Supabase Auth session + RLS.
- Route protection is in `middleware.ts` and repeated in server actions (defense in depth).
