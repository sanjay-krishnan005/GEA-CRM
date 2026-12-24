-- ============================================================================
-- GEA-SK CRM — Phase 2 Initial PostgreSQL Schema & Sequence Generators
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Sequence counters for GST-style business identifiers
CREATE SEQUENCE IF NOT EXISTS public.partner_code_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.application_ref_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.invoice_number_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.commission_statement_seq START WITH 1 INCREMENT BY 1;

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Country ISO helper for GEA-style GST codes
CREATE OR REPLACE FUNCTION public.to_country_iso(country_name TEXT)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  cleaned TEXT;
BEGIN
  cleaned := LOWER(TRIM(COALESCE(country_name, '')));
  IF cleaned = 'india' THEN RETURN 'IN';
  ELSIF cleaned = 'germany' THEN RETURN 'DE';
  ELSIF cleaned = 'sweden' THEN RETURN 'SE';
  ELSIF cleaned IN ('united kingdom', 'uk') THEN RETURN 'UK';
  ELSIF cleaned = 'canada' THEN RETURN 'CA';
  ELSIF cleaned = 'australia' THEN RETURN 'AU';
  ELSIF cleaned IN ('south korea', 'korea') THEN RETURN 'KR';
  ELSIF cleaned IN ('united states', 'usa') THEN RETURN 'US';
  END IF;
  cleaned := UPPER(REGEXP_REPLACE(COALESCE(country_name, ''), '[^a-zA-Z]', '', 'g'));
  IF LENGTH(cleaned) >= 2 THEN
    RETURN SUBSTRING(cleaned FROM 1 FOR 2);
  END IF;
  RETURN 'GL';
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. Partners & Payout Agreements
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  contact_number_1 TEXT NOT NULL,
  contact_number_2 TEXT,
  district TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  country TEXT NOT NULL,
  address TEXT,
  website TEXT,
  logo_storage_key TEXT,
  bank_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  agreement JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.assign_partner_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  seq_num BIGINT;
BEGIN
  IF NEW.partner_code IS NULL OR NEW.partner_code = '' THEN
    seq_num := NEXTVAL('public.partner_code_seq');
    NEW.partner_code := 'GEA-' || public.to_country_iso(NEW.country) || '-26-P' || LPAD(seq_num::TEXT, 3, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_partners_code ON public.partners;
CREATE TRIGGER trg_partners_code
BEFORE INSERT ON public.partners
FOR EACH ROW EXECUTE FUNCTION public.assign_partner_code();

DROP TRIGGER IF EXISTS trg_partners_updated_at ON public.partners;
CREATE TRIGGER trg_partners_updated_at
BEFORE UPDATE ON public.partners
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.partner_payout_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES public.partners(id) ON DELETE CASCADE,
  level_or_program TEXT NOT NULL,
  commission_type TEXT NOT NULL CHECK (commission_type IN ('Fixed', 'Percentage')),
  amount_or_rate TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. Master Reference Catalog (Countries, Universities, Courses)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.master_countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  iso_code TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  levels TEXT[] NOT NULL DEFAULT '{}',
  intakes TEXT[] NOT NULL DEFAULT '{}',
  tuition_range TEXT NOT NULL DEFAULT '',
  admissions_email TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.master_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id TEXT NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
  university_name TEXT NOT NULL,
  country TEXT NOT NULL,
  study_level TEXT NOT NULL,
  course_name TEXT NOT NULL,
  annual_tuition NUMERIC(14, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  gross_commission_percent NUMERIC(5, 2) NOT NULL DEFAULT 15,
  partner_share_percent NUMERIC(5, 2) NOT NULL DEFAULT 75,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. Authenticated User Profiles (4 Strict Roles)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('master_admin', 'operation', 'vendor', 'university')),
  partner_id UUID REFERENCES public.partners(id) ON DELETE SET NULL,
  university_id TEXT REFERENCES public.universities(id) ON DELETE SET NULL,
  organization_name TEXT,
  avatar_initials TEXT NOT NULL DEFAULT 'GE',
  timezone TEXT NOT NULL DEFAULT 'IST (Asia/Kolkata)',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  invited_at TIMESTAMPTZ DEFAULT NOW(),
  last_sign_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Student Applications & Single-Entry Documents
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  app_ref TEXT UNIQUE NOT NULL,
  partner_id UUID NOT NULL REFERENCES public.partners(id) ON DELETE RESTRICT,
  partner_code TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  applying_agent_name TEXT,
  status TEXT NOT NULL CHECK (
    status IN (
      'Pending Verification',
      'Resubmit Requested',
      'Verified by GEA-SK',
      'Approved Offers',
      'Rejected',
      'Draft'
    )
  ) DEFAULT 'Draft',
  workflow_stage TEXT NOT NULL CHECK (
    workflow_stage IN (
      'Vendor',
      'Super Admin & Operation',
      'University',
      'Offer Received',
      'Commission Statement',
      'Review & Settlement'
    )
  ) DEFAULT 'Vendor',
  reference_link TEXT NOT NULL DEFAULT '',
  offer_status TEXT CHECK (
    offer_status IN (
      'Pending',
      'Conditional Offer',
      'Unconditional Offer',
      'More Docs Requested',
      'Rejected'
    )
  ),
  offer_letter_name TEXT,
  offer_letter_storage_key TEXT,
  offer_conditions TEXT,
  enrolled_at TIMESTAMPTZ,
  university_notes TEXT,

  -- Personal Details
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  passport_number TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  gender TEXT NOT NULL,
  nationality TEXT NOT NULL,
  student_email TEXT NOT NULL,
  primary_contact_no TEXT NOT NULL,
  secondary_contact_no TEXT,
  permanent_address TEXT NOT NULL,

  -- Academic & English Proficiency
  highest_qualification TEXT NOT NULL,
  institution_name TEXT NOT NULL,
  field_major TEXT NOT NULL,
  year_of_passing TEXT NOT NULL,
  marks_score TEXT NOT NULL,
  english_test_type TEXT,
  english_test_score TEXT,
  ielts_details JSONB,
  academic_notes TEXT,

  -- University & Program
  university_id TEXT NOT NULL REFERENCES public.universities(id) ON DELETE RESTRICT,
  university_name TEXT NOT NULL,
  destination_country TEXT NOT NULL,
  study_level TEXT NOT NULL,
  program_name TEXT NOT NULL,
  target_intake TEXT NOT NULL,
  special_requests TEXT,

  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.assign_app_ref()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  seq_num BIGINT;
  partner_token TEXT;
  dest_iso TEXT;
BEGIN
  IF NEW.app_ref IS NULL OR NEW.app_ref = '' THEN
    seq_num := NEXTVAL('public.application_ref_seq');
    partner_token := SPLIT_PART(COALESCE(NEW.partner_code, 'P001'), '-', 4);
    IF partner_token IS NULL OR partner_token = '' THEN
      partner_token := 'P001';
    END IF;
    dest_iso := public.to_country_iso(NEW.destination_country);
    NEW.app_ref := 'GEA-26-' || partner_token || '-' || dest_iso || '-' || LPAD(seq_num::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_applications_ref ON public.applications;
CREATE TRIGGER trg_applications_ref
BEFORE INSERT ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.assign_app_ref();

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at
BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.application_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  slot_key TEXT NOT NULL,
  label TEXT NOT NULL,
  file_name TEXT NOT NULL,
  size_label TEXT NOT NULL,
  mime_type TEXT,
  sha256_hash TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  drive_file_id TEXT,
  drive_web_url TEXT,
  uploaded_by_role TEXT NOT NULL CHECK (uploaded_by_role IN ('vendor', 'master', 'operation')),
  uploaded_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  verified_by_ops BOOLEAN NOT NULL DEFAULT FALSE,
  shared_with_university BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. Invoices, Commissions, Expenses & Income
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.student_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE NOT NULL,
  invoice_date DATE NOT NULL,
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  app_ref TEXT,
  student_name TEXT,
  partner_id UUID NOT NULL REFERENCES public.partners(id) ON DELETE RESTRICT,
  partner_code TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  sub_vendor_name TEXT,
  particular TEXT NOT NULL,
  amount_invoiced NUMERIC(14, 2) NOT NULL,
  amount_received_from_student NUMERIC(14, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_status TEXT NOT NULL CHECK (
    payment_status IN ('Pending Reconciliation', 'Partially Paid', 'Reconciled', 'Paid')
  ) DEFAULT 'Pending Reconciliation',
  invoice_pdf_name TEXT NOT NULL,
  invoice_pdf_storage_key TEXT,
  receipt_file_name TEXT,
  reconciliation_note TEXT,
  created_by_role TEXT NOT NULL CHECK (created_by_role IN ('vendor', 'master')) DEFAULT 'vendor',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.assign_invoice_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.invoice_number IS NULL OR NEW.invoice_number = '' THEN
    NEW.invoice_number := 'INV-26-' || LPAD(NEXTVAL('public.invoice_number_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invoices_number ON public.student_invoices;
CREATE TRIGGER trg_invoices_number
BEFORE INSERT ON public.student_invoices
FOR EACH ROW EXECUTE FUNCTION public.assign_invoice_number();

DROP TRIGGER IF EXISTS trg_invoices_updated_at ON public.student_invoices;
CREATE TRIGGER trg_invoices_updated_at
BEFORE UPDATE ON public.student_invoices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.commission_statements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  statement_number TEXT UNIQUE NOT NULL,
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  app_ref TEXT NOT NULL,
  student_name TEXT NOT NULL,
  university_name TEXT NOT NULL,
  partner_id UUID NOT NULL REFERENCES public.partners(id) ON DELETE RESTRICT,
  partner_code TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  tuition_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  gross_commission NUMERIC(14, 2) NOT NULL DEFAULT 0,
  partner_share_percent NUMERIC(5, 2) NOT NULL DEFAULT 75,
  commission_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  gea_net_margin NUMERIC(14, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  stage TEXT NOT NULL CHECK (
    stage IN ('Offer Received', 'Commission Statement', 'Under Review', 'Settled')
  ) DEFAULT 'Commission Statement',
  settlement_ref TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.assign_statement_number()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.statement_number IS NULL OR NEW.statement_number = '' THEN
    NEW.statement_number := 'COM-26-' || LPAD(NEXTVAL('public.commission_statement_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_commissions_number ON public.commission_statements;
CREATE TRIGGER trg_commissions_number
BEFORE INSERT ON public.commission_statements
FOR EACH ROW EXECUTE FUNCTION public.assign_statement_number();

DROP TRIGGER IF EXISTS trg_commissions_updated_at ON public.commission_statements;
CREATE TRIGGER trg_commissions_updated_at
BEFORE UPDATE ON public.commission_statements
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.master_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  particular TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('Institution Payout', 'Sub Vendor Payout', 'Operating Expense')
  ),
  amount NUMERIC(14, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Paid')) DEFAULT 'Pending',
  invoice_ref TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.master_incomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  particular TEXT NOT NULL,
  stream TEXT NOT NULL CHECK (stream IN ('Central', 'Local')),
  amount NUMERIC(14, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Received')) DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. Operations Notes, Mail Track, Chat, Notifications & Audit
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.operation_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  app_ref TEXT NOT NULL,
  student_name TEXT NOT NULL,
  target_role TEXT NOT NULL CHECK (target_role IN ('Vendor', 'University', 'Internal')),
  note TEXT NOT NULL,
  follow_up_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Open', 'Done')) DEFAULT 'Open',
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mail_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID REFERENCES public.applications(id) ON DELETE SET NULL,
  app_ref TEXT,
  from_role TEXT NOT NULL CHECK (from_role IN ('Vendor', 'Super Admin', 'Operation', 'University')),
  from_email TEXT NOT NULL,
  to_role TEXT NOT NULL CHECK (to_role IN ('Vendor', 'Central (Super Admin & Operation)', 'University')),
  to_email TEXT NOT NULL,
  cc_central BOOLEAN NOT NULL DEFAULT TRUE,
  cc_email TEXT,
  subject TEXT NOT NULL,
  body_preview TEXT NOT NULL,
  resend_message_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('Queued', 'Sent', 'Delivered', 'Opened')) DEFAULT 'Sent',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  opened_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.chat_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID REFERENCES public.partners(id) ON DELETE SET NULL,
  university_id TEXT REFERENCES public.universities(id) ON DELETE SET NULL,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('CRM + Google Chat', 'Internal CRM')) DEFAULT 'CRM + Google Chat',
  unread BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('vendor', 'admin', 'operation', 'university')),
  body TEXT NOT NULL,
  attachment_name TEXT,
  gchat_synced BOOLEAN NOT NULL DEFAULT FALSE,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  app_ref TEXT,
  partner_id UUID REFERENCES public.partners(id) ON DELETE SET NULL,
  university_id TEXT REFERENCES public.universities(id) ON DELETE SET NULL,
  target_roles TEXT[] NOT NULL DEFAULT '{}',
  read_by_roles TEXT[] NOT NULL DEFAULT '{}',
  href TEXT NOT NULL DEFAULT '/',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('Super Admin', 'Vendor', 'Operation', 'University')),
  action TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (
    target_type IN ('Application', 'Document', 'Invoice', 'Commission', 'Partner', 'MasterData')
  ),
  target_ref TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.login_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.partners(id) ON DELETE SET NULL,
  date_label TEXT NOT NULL,
  time_and_ip TEXT NOT NULL,
  device TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Success', 'Blocked')) DEFAULT 'Success',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
