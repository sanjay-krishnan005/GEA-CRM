# GEA-SK CRM — Global Education Alliance Platform

> **Unified B2B Education Partner, Operations, University Admissions & Commission Management CRM**

GEA-SK CRM is a full-stack multi-role SaaS platform built for international student recruitment alliances. It connects **Education Partners (Vendors)**, **GEA Operations**, **Partner Universities**, and **Super Administrators** in a single platform with strict database-level confidentiality, single-entry document storage, automated email routing, live chat, invoice reconciliation, and automated commission settlement.

---

## Table of Contents

- [Overview & What It Does](#overview--what-it-does)
- [System Architecture & Lifecycle](#system-architecture--lifecycle)
- [Four Role-Based Consoles](#four-role-based-consoles)
- [Core Platform Capabilities](#core-platform-capabilities)
- [Security, Confidentiality & RLS](#security-confidentiality--rls)
- [Email & Notification Routing](#email--notification-routing)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database & SQL Migrations](#database--sql-migrations)
- [API Endpoints](#api-endpoints)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Development & Verification Scripts](#development--verification-scripts)

---

## Overview & What It Does

Managing international university admissions across independent recruitment agencies involves four stakeholders with overlapping workflows and strict data boundaries:

1. **Education Partners (Vendors)** register students, upload required academic & identity documents, track progress, upload student fee invoices, and monitor their partner commission share — while keeping their drafts private until submission and never seeing internal audit logs or other partners' records.
2. **GEA Operations** reviews submitted dossiers, verifies uploaded files document-by-document, requests missing/blurry corrections back from the partner, records follow-up notes, and forwards verified applications to the destination university.
3. **Partner Universities** receive only verified, **anonymized** applications (with zero partner/vendor identity or contact details exposed), issue `Conditional Offer`, `Unconditional Offer`, `More Docs Requested`, or `Rejected` decisions, upload offer letters, and confirm student enrolment.
4. **Super Admin** oversees the entire ecosystem: onboarding partners and payout sheets, inviting/deactivating users across all 4 roles, tracking collections and operating/payout expenses, reconciling invoices, settling partner commissions, managing master countries/courses/commission rules, and viewing the full audit and mail trail.

When Supabase environment keys are not configured, the application automatically runs in **Preview Mode** with sample data and an interactive role switcher so the full UI can be inspected safely without a database. Once `.env.local` credentials are configured, **Live Mode** turns on full PostgreSQL persistence, Supabase Auth, Private Storage, Realtime updates, and Resend email delivery with zero dummy seed records.

---

## System Architecture & Lifecycle

### End-to-End Application Workflow

```mermaid
flowchart LR
  D["0. Partner Draft\n(Private to Vendor)"] -->|Save / Edit / Delete| D
  D -->|Submit| S["1. Pending Verification\n(Vendor -> Operations & Admin)"]
  S -->|Needs Fix| F["Resubmit Requested\n(Back to Partner)"]
  F -->|Partner Uploads Revision| S
  S -->|All Docs Verified| U["2. Verified by GEA-SK\n(Forwarded to University)"]
  U -->|University Reviews Blinding View| O["3. Offer / Decision\n(Conditional, Unconditional, Rejected)"]
  O -->|Student Enrols| C["4. Commission Statement\n(Auto-Calculated Gross & Partner Share)"]
  C -->|Super Admin Settles| R["5. Review & Settlement\n(Settled Ledger)"]
```

### Runtime Architecture

- **Route Guarding (`src/proxy.ts`)**: Next.js 16 Proxy enforces role-based route boundaries (`/admin/*`, `/operation/*`, `/vendor/*`, `/university/*`) using verified Supabase JWT claims (`getClaims()` / `getUser()`) with IPv4-first DNS resolution and fast unauthenticated redirects to `/login`.
- **Single-Pass Live Hydration**: `RoleProvider` (`/api/auth/me`) and `CrmStoreProvider` (`/api/crm/bootstrap`) hydrate in parallel on reload, protected by an overlay loading skeleton in `WorkspaceShell` (`src/components/layout/workspace-shell.tsx`) compatible with Next.js 16 `cacheComponents` and `partialPrefetching`.
- **Incremental State Reconciliation**: Mutations (`POST /api/applications`, `PATCH /api/applications/[id]`, `DELETE /api/applications/[id]`, `POST /api/crm/mutate`) update client state immediately from returned database rows rather than re-fetching all tables, while Supabase Realtime channels refresh `applications`, `notifications`, `chat_threads`, and `chat_messages`.

---

## Four Role-Based Consoles

Every console shares a unified, Gmail-inspired workspace shell (`WorkspaceShell`) with role-specific colour accents, top global search, centralized notifications, and floating GChat communication:

| Console | Accent | Route Prefix | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **Super Admin** | Purple (`#6D28D9`) | `/admin/*` | Dashboard KPIs & revenue/payout splits, Partner directory + bank/payout sheets + Excel/CSV export, Application oversight & reminders, Invoice reconciliation, Commission settlement, Expenses (`Institution Payout`, `Sub Vendor Payout`, `Operating Expense`), Reports, Master Data, Audit Trail, User invitations & access settings |
| **Vendor / Partner** | Blue (`#1A73E8`) | `/vendor/*` | Partner dashboard, New Application form (Applying Agent, Student Details, Academic & IELTS breakdowns, University/Course picker, Document slots & multi-file attachments, Google Drive folder link), Private Draft Save/Edit/Delete, My Applications tracker, Payments & PDF Invoices, Partner Commission share view, Resources, Login History, Profile, Chat |
| **Operations** | Teal (`#0F766E`) | `/operation/*` | Daily queue dashboard, Application verification & document approval checklist, Clarification request loop with partners, Notes & Follow-ups tracker, University forwarding, Operational Reports, Communication (Chat + Tracked Email) |
| **University** | Warm Gold (`#9A5B13`) | `/university/*` | Admissions overview, Blinded Application Review (`university_applications_v` with zero partner identity), Offer & Admission issuance (`Conditional Offer`, `Unconditional Offer`, `More Docs Requested`, `Rejected`) + Offer Letter upload, Enrolment confirmation, Admission Reports, Operations Communication |

### Route Map

- **Authentication**: `/login`, `/forgot-password`, `/set-password`, `/auth/callback`
- **Super Admin**: `/admin/dashboard`, `/admin/vendors`, `/admin/applications`, `/admin/payments`, `/admin/commissions`, `/admin/expenses`, `/admin/reports`, `/admin/master-data`, `/admin/chat`, `/admin/notifications`, `/admin/audit-logs`, `/admin/settings`
- **Vendor**: `/vendor/dashboard`, `/vendor/applications`, `/vendor/applications/new`, `/vendor/payments`, `/vendor/commission`, `/vendor/messages`, `/vendor/resources`, `/vendor/profile`, `/vendor/login-history`
- **Operations**: `/operation/dashboard`, `/operation/applications`, `/operation/follow-ups`, `/operation/reports`, `/operation/communication`, `/operation/settings`
- **University**: `/university/dashboard`, `/university/applications`, `/university/offers`, `/university/enrolment`, `/university/reports`, `/university/communication`, `/university/settings`

---

## Core Platform Capabilities

### 1. GST-Style Immutable Business Identifiers
Generated automatically by PostgreSQL triggers (`202612240001_initial_schema.sql`) and preserved across every revision:
- **Partners**: `GEA-<ISO>-26-P001` (e.g. `GEA-IN-26-P001`)
- **Student Applications**: `GEA-<ISO>-26-P001-<DEST>-0001`
- **Student Invoices**: `INV-26-0001`
- **Commission Statements**: `COM-26-0001`

### 2. Draft Privacy & Full Draft Lifecycle
- Applications saved as **Draft** remain strictly isolated inside the owning Vendor's workspace (enforced in PostgreSQL RLS, `/api/crm/bootstrap`, and UI filters). Master Admin, Operations, and Universities never see unsubmitted drafts.
- Vendors can **Edit Draft** (`/vendor/applications/new?draftId=<id>`), **Update Draft**, **Delete Draft** (`DELETE /api/applications/[id]`, removing both DB rows and uploaded storage objects), or **Submit Application** cleanly.

### 3. Single-Entry Document Vault & Optional Google Drive Sync
- Files uploaded once in `POST /api/documents/upload` are stored in private Supabase Storage buckets (`application-docs`, `invoices`, `offer-letters`, `partner-assets` — auto-created if absent) with computed SHA-256 checksums (`sha256:...`).
- Private files are served via time-limited signed URLs (`POST /api/documents/[id]/signed-url`) rather than public URLs.
- When Google Drive service-account credentials are configured (`GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_DRIVE_PRIVATE_KEY`, `GOOGLE_DRIVE_ROOT_FOLDER_ID`), `src/lib/drive/google-drive.ts` mirrors uploaded files into per-application Google Drive folders automatically alongside an optional Partner reference link.

### 4. Financial Reconciliation & Commission Engine
- Partners and Super Admin upload PDF invoices (`student_invoices`) with optional sub-vendor attribution, tracked against `Pending Reconciliation`, `Partially Paid`, `Paid`, and `Reconciled` statuses.
- Master Admin tracks business outflows across `Institution Payout`, `Sub Vendor Payout`, and `Operating Expense` (`master_expenses`) alongside revenue streams (`master_incomes`).
- When a student's enrolment is confirmed (`confirm_enrolment`), the backend looks up matching commission percentages in `master_courses` and generates a `commission_statements` record splitting gross institution commission and the partner's share (`gea_net_margin` remains hidden from Vendor views via `partner_commissions_v`).

### 5. Real-Time Multi-Role Messaging
- Built-in threaded chat across all four consoles plus a persistent `FloatingGchatPopup` synced via Supabase Realtime (`chat_threads`, `chat_messages`) and scoped `?scope=chat` polling (`4s`) using real authenticated sender names (`activeUser.fullName`) and localized timestamps (`formatChatTime`).

---

## Security, Confidentiality & RLS

Confidentiality is enforced on the **database and server**, not just hidden in React components:

- **PostgreSQL Row-Level Security (`202612240002_rls_and_university_views.sql` & `202612240005_draft_isolation.sql`)**:
  - `partners` and `partner_payout_rules` are blocked from `university` accounts.
  - `applications` allows `vendor` access only where `partner_id = current_partner_id()`, and restricts `master_admin` / `operation` reads to `status <> 'Draft'`.
  - `university` accounts never query `partners` or `applications` directly; they read from the anonymized database view `public.university_applications_v` which excludes `partner_id`, `partner_code`, `vendor_name`, `applying_agent_name`, and `reference_link`, and only exposes verified/ready files (`application_documents` where `shared_with_university = TRUE`).
  - `vendor` commission queries read from `public.partner_commissions_v`, excluding `gross_commission` and `gea_net_margin`.
  - `master_expenses`, `master_incomes`, and `audit_logs` are restricted to `master_admin`.
- **RBAC Guardrails (`src/lib/permissions/rbac.ts`)** and strict role checks on every Next.js API Route Handler (`401` / `403`).

---

## Email & Notification Routing

Email notifications dispatch asynchronously via **Resend** (`src/lib/email/resend-client.ts`) using live account lookups in `src/lib/email/crm-mailer.ts` (`resolveCrmDirectory` querying active `profiles`, `partners`, and `universities`) and record delivery webhooks in `mail_logs` (`/api/webhooks/resend`):

| Event | Primary Recipient (`To`) | Copied (`CC`) |
| :--- | :--- | :--- |
| **Vendor Submits Application / Draft / Resubmission** | All active **Operation** users | All active **Master Admin** users (+ `CENTRAL_AUDIT_EMAIL` if configured) |
| **Operations / Admin Requests Fix (`Resubmit Requested`)** | Owning **Partner / Vendor** | **Master Admin** + **Operation** users |
| **Operations / Admin Forwards to University** | Target **University** users (anonymized, zero partner PII) | **Master Admin** + **Operation** users |
| **University Issues Decision / Offer / More Docs** | Separate confidential notices: **Operation** (central log) & **Vendor** (offer/decision alert) | **Master Admin** users (partner identity never exposed to University headers) |
| **Manual Reminders & Tracked Mails** | Role-resolved recipient (`Vendor`, `University`, or `Operation`) | **Master Admin** (+ Operations when targeting external parties) |
| **User Invitation / Password Recovery** | Invited / requesting user via Supabase Auth (`set-password` flow) | — |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.5.0` (App Router, Turbopack, `cacheComponents`, `partialPrefetching`) |
| **Language** | React `19.3.1`, TypeScript `^5` (strict mode) |
| **Styling & Components** | Tailwind CSS `4.3.3`, shadcn/ui (`@base-ui/react`), Lucide React, `tw-animate-css` |
| **Forms & Validation** | React Hook Form `7.93.0`, Zod `4.6.7`, `@hookform/resolvers` |
| **Tables, Charts & Files** | TanStack Table `9.3.1`, Recharts `3.11.3`, `read-excel-file`, `date-fns` `4.4.0` |
| **Backend & Database** | Supabase PostgreSQL, Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`), Private Storage, Realtime |
| **Email & Storage Sync** | Resend (`6.51.2`) + delivery webhooks, Google Drive v3 API (service-account sync) |

---

## Project Structure

```text
├── src/
│   ├── proxy.ts                            # Role-aware route protection & IPv4-first Supabase SSR client
│   ├── app/
│   │   ├── layout.tsx                      # Root fonts, TooltipProvider, RoleProvider, CrmStoreProvider, GChat
│   │   ├── (auth)/                         # /login, /forgot-password, /set-password
│   │   ├── auth/callback/                  # Supabase OAuth / invite / recovery callback exchange
│   │   ├── admin/                          # Super Admin pages
│   │   ├── vendor/                         # Partner / Vendor pages
│   │   ├── operation/                      # GEA Operations pages
│   │   ├── university/                     # Partner University pages
│   │   └── api/
│   │       ├── admin/users/                # List, invite, activate/deactivate users across all 4 roles
│   │       ├── applications/               # Create application (POST)
│   │       ├── applications/[id]/          # Update/delete draft, resubmit, stage updates, uni decisions, enrolment
│   │       ├── auth/                       # /me, /forgot-password, /login-event
│   │       ├── crm/bootstrap/              # Full & ?scope=chat live hydration endpoints
│   │       ├── crm/mutate/                 # Partners, invoices, commissions, expenses, mail, chat, notes, master data
│   │       ├── documents/upload/           # Upload to private Supabase Storage + optional Google Drive sync
│   │       ├── documents/[id]/signed-url/  # Role-checked signed download/preview URLs
│   │       ├── drive/sync/                 # Manual/background Google Drive folder sync
│   │       └── webhooks/resend/            # Resend email delivery/open tracking webhook
│   ├── components/
│   │   ├── common/                         # FloatingGchatPopup, DocumentViewer, ApplicationTracker, StatusBadge, Logo
│   │   ├── layout/                         # WorkspaceShell + Master/Vendor/Operation/University shells + RoleSwitcher
│   │   └── ui/                             # shadcn/ui primitives
│   ├── config/                             # Role metadata & navigation definitions
│   ├── features/
│   │   ├── authentication/                 # RoleContext, LoginForm, ForgotPasswordForm, SetPasswordForm
│   │   ├── crm-store/                      # Central state, sync/realtime engine, ID generators, preview seed
│   │   ├── master-portal/                  # Super Admin feature modules
│   │   ├── vendor-portal/                  # Partner feature modules
│   │   ├── operation-portal/               # Operations feature modules
│   │   ├── university-portal/              # University feature modules & visibility guards
│   │   ├── audit/                          # Audit trail view
│   │   └── notifications/                  # Shared notification views
│   ├── lib/
│   │   ├── crm/mappers.ts                  # Database row -> TypeScript domain mappers & anonymizers
│   │   ├── drive/google-drive.ts           # Google Drive JWT auth, folder creation, multipart file sync
│   │   ├── email/                          # Resend client + database role email resolver
│   │   ├── permissions/rbac.ts             # Confidentiality & role access helpers
│   │   ├── supabase/                       # Browser/server/admin clients & file upload helper
│   │   ├── utils/format.ts                 # Date, chat timestamp, currency & ID formatters
│   │   └── validation/                     # Zod validation schemas
│   └── types/crm.ts                        # Core role & user types
└── supabase/
    ├── migrations/
    │   ├── 202612240001_initial_schema.sql
    │   ├── 202612240002_rls_and_university_views.sql
    │   ├── 202612240003_storage_and_buckets.sql
    │   ├── 202612240004_reference_catalog_and_realtime.sql
    │   └── 202612240005_draft_isolation.sql
    ├── seed.sql                            # Optional sample staging partners & catalog data
    └── tests/rls_verification.sql          # SQL verification checks for RLS & confidentiality views
```

---

## Database & SQL Migrations

Apply the SQL migrations in exact numerical order in your Supabase **SQL Editor**:

1. `supabase/migrations/202612240001_initial_schema.sql` — Tables (`partners`, `partner_payout_rules`, `master_countries`, `universities`, `master_courses`, `profiles`, `applications`, `application_documents`, `student_invoices`, `commission_statements`, `master_expenses`, `master_incomes`, `operation_notes`, `mail_logs`, `chat_threads`, `chat_messages`, `notifications`, `audit_logs`, `login_history`) and GST-style sequence triggers.
2. `supabase/migrations/202612240002_rls_and_university_views.sql` — Strict RLS policies across all 19 tables plus `university_applications_v` and `partner_commissions_v`.
3. `supabase/migrations/202612240003_storage_and_buckets.sql` — Private storage buckets (`application-docs`, `invoices`, `offer-letters`, `partner-assets`) and authenticated policies.
4. `supabase/migrations/202612240004_reference_catalog_and_realtime.sql` — Base universities/countries catalog defaults and Supabase Realtime publication (`applications`, `application_documents`, `notifications`, `chat_threads`, `chat_messages`).
5. `supabase/migrations/202612240005_draft_isolation.sql` — Ensures vendor `Draft` applications are hidden from `master_admin` and `operation` queries and permits vendors to delete only their own `Draft` rows.
6. *(Optional staging only)* `supabase/seed.sql` — Adds sample partners and courses for staging/QA.

---

## API Endpoints

| Route | Methods | Purpose |
| :--- | :--- | :--- |
| `/api/auth/me` | `GET` | Returns authenticated user profile, role, and scoped partner/university IDs |
| `/api/auth/forgot-password` | `POST` | Triggers password reset email redirecting to `/set-password` |
| `/api/auth/login-event` | `POST` | Records partner/user sign-in activity into `login_history` |
| `/api/crm/bootstrap` | `GET` | Role-scoped initial hydration (`?scope=chat` for lightweight live chat polling) |
| `/api/crm/mutate` | `POST` | Handles partners, invoices, commissions, expenses, notes, mail, chat & master data |
| `/api/applications` | `POST` | Creates draft/submitted applications with GST-style ID and Operation/Master notification |
| `/api/applications/[id]` | `PATCH`, `DELETE` | Updates/deletes Vendor drafts, partner resubmissions, stage transitions, uni decisions & enrolment |
| `/api/documents/upload` | `POST` | Uploads files to private Supabase Storage buckets with SHA-256 hash & optional Google Drive sync |
| `/api/documents/[id]/signed-url` | `POST` | Generates short-lived authorized preview/download URLs |
| `/api/drive/sync` | `POST` | Syncs stored files to per-application Google Drive folders |
| `/api/admin/users` | `GET`, `POST`, `PATCH` | Manages invitations and activation across all 4 roles (Super Admin only) |
| `/api/webhooks/resend` | `POST` | Tracks Resend email delivery and open events in `mail_logs` |

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**
- A **Supabase** project (for Live Mode — optional if running UI Preview Mode)
- A **Resend** API key & verified sending domain (for live transactional emails)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd GEA-SK_CRM

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env.local
```

### Running in Preview Mode (Zero External Credentials Required)

If `.env.local` leaves the placeholder Supabase keys untouched, the platform boots directly in **Preview Mode** using `localStorage` persistence and an interactive role switcher at `/login` and in the top bar.

### Running in Live Mode

1. Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, and `RESEND_FROM_EMAIL` in `.env.local`.
2. Set `NEXT_PUBLIC_ENABLE_DEMO_MODE=false` for production.
3. Run all 5 SQL migration files (`0001` through `0005`) in the Supabase SQL Editor.
4. Configure `/set-password` and `/auth/callback` in Supabase Auth URL configuration (`Site URL` + `Redirect URLs`).
5. Create your first `master_admin` user in Supabase Auth + `public.profiles`, sign in at `/login`, and invite `operation`, `vendor`, and `university` accounts from **Super Admin → Settings**.

---

## Environment Variables

See `.env.example` for the full list:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` | Yes | Base URL (`http://localhost:3000` in dev, production origin when deployed) |
| `NEXT_PUBLIC_APP_NAME` | No | Display title (`"GEA-SK CRM"`) |
| `NEXT_PUBLIC_ENABLE_DEMO_MODE` | No | Set `"false"` in production to disable Preview Role Switcher |
| `NEXT_PUBLIC_SUPABASE_URL` | Live Mode | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Live Mode | Supabase anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Live Mode | Server-only service role key (never expose to client bundles) |
| `RESEND_API_KEY` | Live Email | Resend API key for transactional workflow notifications |
| `RESEND_FROM_EMAIL` | Live Email | Verified sender address (e.g. `notifications@yourdomain.com`) |
| `RESEND_WEBHOOK_SECRET` | Optional | Signing secret for `/api/webhooks/resend` delivery events |
| `CENTRAL_AUDIT_EMAIL` | Optional | Additional central audit inbox copied on workflow emails |
| `GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL` | Optional | Service account email for Google Drive mirror sync |
| `GOOGLE_DRIVE_PRIVATE_KEY` | Optional | Service account private key (PEM) |
| `GOOGLE_DRIVE_ROOT_FOLDER_ID` | Optional | Shared Drive root folder ID where `app_ref` folders are created |

---

## Development & Verification Scripts

```bash
# Start local development server (Turbopack)
npm run dev

# Generate Next.js route types & run strict TypeScript check
npx next typegen && npx tsc --noEmit

# Run ESLint
npm run lint

# Build production bundle
npm run build

# Start production server
npm run start
```

Open [http://localhost:3000/login](http://localhost:3000/login) after starting the server.
