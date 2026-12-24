# Database & RLS Migrations (GEA-SK CRM)

Run the SQL files in order inside your Supabase Dashboard **SQL Editor** or via the Supabase CLI (`supabase db push`):

1. `202612240001_initial_schema.sql` — Normalized tables, GST-style sequences (`GEA-IN-26-P001`, `GEA-26-P001-DE-0001`, `INV-26-0001`, `COM-26-0001`), and triggers.
2. `202612240002_rls_and_university_views.sql` — Row-Level Security across all 4 roles (`master_admin`, `operation`, `vendor`, `university`) plus `university_applications_v` (partner-blinded) and `partner_commissions_v` (margin-blinded).
3. `202612240003_storage_and_buckets.sql` — Private Supabase Storage buckets (`application-docs`, `invoices`, `offer-letters`, `partner-assets`).
4. Optional staging seed: `../seed.sql`.
