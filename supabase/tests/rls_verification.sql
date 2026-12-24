-- ============================================================================
-- GEA-SK CRM — Automated SQL Verification of Confidentiality Views & Policies
-- Run inside a transaction (ROLLBACK at end) via psql / Supabase SQL Editor.
-- ============================================================================

BEGIN;

-- 1. Confirm university_applications_v does NOT expose Partner / Sub-vendor PII columns
DO $$
DECLARE
  forbidden_col_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO forbidden_col_count
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'university_applications_v'
    AND column_name IN ('partner_id', 'partner_code', 'vendor_name', 'applying_agent_name');

  IF forbidden_col_count > 0 THEN
    RAISE EXCEPTION 'Confidentiality Violation: university_applications_v exposes partner columns!';
  END IF;
END;
$$;

-- 2. Confirm partner_commissions_v does NOT expose GEA gross commission or net margin
DO $$
DECLARE
  margin_col_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO margin_col_count
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'partner_commissions_v'
    AND column_name IN ('gross_commission', 'gea_net_margin');

  IF margin_col_count > 0 THEN
    RAISE EXCEPTION 'Confidentiality Violation: partner_commissions_v exposes internal margin columns!';
  END IF;
END;
$$;

-- 3. Confirm RLS is enabled on all 19 public tables
DO $$
DECLARE
  unprotected_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO unprotected_count
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename IN (
      'partners', 'partner_payout_rules', 'master_countries', 'universities',
      'master_courses', 'profiles', 'applications', 'application_documents',
      'student_invoices', 'commission_statements', 'master_expenses', 'master_incomes',
      'operation_notes', 'mail_logs', 'chat_threads', 'chat_messages',
      'notifications', 'audit_logs', 'login_history'
    )
    AND rowsecurity = FALSE;

  IF unprotected_count > 0 THEN
    RAISE EXCEPTION 'RLS Violation: % table(s) missing ROW LEVEL SECURITY!', unprotected_count;
  END IF;
END;
$$;

ROLLBACK;
