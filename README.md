# GEA-SK CRM — Vendor Management & Document Verification Platform

**Phase 1: Project Initialization & UI Foundation**

GEA-SK CRM is a B2B platform for vendor registration, company/B2B application lifecycle management, payment tracking, versioned document uploads, and blinded independent verification.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript strict mode)
- **Styling & UI:** Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide React
- **Forms & Validation:** React Hook Form + Zod
- **Tables & Charts:** TanStack Table v9 + Recharts v3
- **Dates:** `date-fns`
- **Planned Phase 2 Backend:** Supabase (PostgreSQL, Auth, Storage) & Resend

## Role Workspaces (Phase 1 Preview)

Use the **Preview Role Switcher** in the top navigation bar or select a role on `/login` to explore each isolated workspace:

1. **Master Admin (`/admin/dashboard`)** — Full oversight over vendors, initial credential issuance, applications, payment records, redaction checks, reviewer assignments, and audit history.
2. **Vendor (`/vendor/dashboard`)** — Company/B2B/payment application creation (independently or with optional sub-vendors), versioned document tracking, and clarification resolution without seeing reviewer identities.
3. **Sub-vendor (`/sub-vendor/dashboard`)** — Scoped workspace for assigned applications, document uploads, and correction tasks isolated to the parent vendor.
4. **C Verification (`/verification/dashboard`)** — Strictly blinded workspace displaying anonymized case references (`ANON-xxxx`) and approved redacted copies only, with zero vendor PII or contact exposure.

## Project Structure

```text
src/
  app/
    (auth)/login, forgot-password
    admin/*
    vendor/*
    sub-vendor/*
    verification/*
  components/
    ui/         # shadcn/ui primitives
    layout/     # Horizontal glassmorphic navbar, CrmShell, RoleSwitcher
    dashboard/  # StatCard, ActivityChart, StatusOverviewCard
    tables/     # Reusable TanStack DataTable & role-scoped column sets
    common/     # BrandLogo, StatusBadges, PageHeader, StatePanels
  features/     # Domain modules & Phase 1 mock datasets
  lib/          # RBAC confidentiality projections, Zod schemas, Phase 2 stubs
  config/       # Role metadata & horizontal navigation config
  types/        # Strict TypeScript domain contracts
supabase/       # Reserved for Phase 2 migrations & RLS policy tests
tests/          # Reserved for Phase 2+ unit, integration, and e2e suites
```

## Development Commands

```bash
npm install
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```

Open [http://localhost:3000/login](http://localhost:3000/login) to inspect the login screen and switch across all four role dashboards.
