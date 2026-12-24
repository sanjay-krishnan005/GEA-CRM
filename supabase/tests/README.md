# Supabase RLS Verification Tests

Run `rls_verification.sql` against your local or staging Supabase Postgres database to assert confidentiality guarantees across all four roles:

1. University accounts cannot query `partners`, `student_invoices`, `commission_statements`, `master_expenses`, or `master_incomes`.
2. `university_applications_v` physically omits `partner_id`, `partner_code`, `vendor_name`, and `applying_agent_name`.
3. `application_documents` hides `shared_with_university = false` files from University queries.
4. `partner_commissions_v` omits `gross_commission` and `gea_net_margin` and isolates rows to the Partner's `partner_id`.
