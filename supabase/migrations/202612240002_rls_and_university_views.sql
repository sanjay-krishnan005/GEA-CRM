-- ============================================================================
-- GEA-SK CRM — Row-Level Security & Server-Enforced Confidentiality Views
-- ============================================================================

-- Helper functions reading authenticated user's profile attributes
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.current_partner_id()
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT partner_id FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION public.current_university_id()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT university_id FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

-- Enable RLS across every table
ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_payout_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_incomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.operation_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mail_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.login_history ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Profiles
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS profiles_self_or_admin ON public.profiles;
CREATE POLICY profiles_self_or_admin ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.current_user_role() IN ('master_admin', 'operation'));

DROP POLICY IF EXISTS profiles_admin_write ON public.profiles;
CREATE POLICY profiles_admin_write ON public.profiles
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

-- ----------------------------------------------------------------------------
-- Partners & Payout Rules (Strictly hidden from University accounts)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS partners_read ON public.partners;
CREATE POLICY partners_read ON public.partners
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (public.current_user_role() = 'vendor' AND id = public.current_partner_id())
  );

DROP POLICY IF EXISTS partners_admin_all ON public.partners;
CREATE POLICY partners_admin_all ON public.partners
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

DROP POLICY IF EXISTS partners_vendor_update_own ON public.partners;
CREATE POLICY partners_vendor_update_own ON public.partners
  FOR UPDATE TO authenticated
  USING (public.current_user_role() = 'vendor' AND id = public.current_partner_id())
  WITH CHECK (public.current_user_role() = 'vendor' AND id = public.current_partner_id());

DROP POLICY IF EXISTS payout_rules_read ON public.partner_payout_rules;
CREATE POLICY payout_rules_read ON public.partner_payout_rules
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (public.current_user_role() = 'vendor' AND partner_id = public.current_partner_id())
  );

DROP POLICY IF EXISTS payout_rules_admin_write ON public.partner_payout_rules;
CREATE POLICY payout_rules_admin_write ON public.partner_payout_rules
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

-- ----------------------------------------------------------------------------
-- Master Catalog
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS countries_read ON public.master_countries;
CREATE POLICY countries_read ON public.master_countries
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS countries_admin_write ON public.master_countries;
CREATE POLICY countries_admin_write ON public.master_countries
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

DROP POLICY IF EXISTS universities_read ON public.universities;
CREATE POLICY universities_read ON public.universities
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS universities_admin_write ON public.universities;
CREATE POLICY universities_admin_write ON public.universities
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

DROP POLICY IF EXISTS master_courses_read ON public.master_courses;
CREATE POLICY master_courses_read ON public.master_courses
  FOR SELECT TO authenticated
  USING (public.current_user_role() IN ('master_admin', 'operation', 'vendor'));

DROP POLICY IF EXISTS master_courses_admin_write ON public.master_courses;
CREATE POLICY master_courses_admin_write ON public.master_courses
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

-- ----------------------------------------------------------------------------
-- Applications: Direct table hidden from University users!
-- University users MUST read from university_applications_v (zero vendor PII).
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS applications_read ON public.applications;
CREATE POLICY applications_read ON public.applications
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (public.current_user_role() = 'vendor' AND partner_id = public.current_partner_id())
  );

DROP POLICY IF EXISTS applications_vendor_insert ON public.applications;
CREATE POLICY applications_vendor_insert ON public.applications
  FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_role() = 'master_admin'
    OR (
      public.current_user_role() = 'vendor'
      AND partner_id = public.current_partner_id()
      AND status IN ('Draft', 'Pending Verification')
    )
  );

DROP POLICY IF EXISTS applications_vendor_update_draft ON public.applications;
CREATE POLICY applications_vendor_update_draft ON public.applications
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (
      public.current_user_role() = 'vendor'
      AND partner_id = public.current_partner_id()
      AND status IN ('Draft', 'Resubmit Requested')
    )
  )
  WITH CHECK (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (
      public.current_user_role() = 'vendor'
      AND partner_id = public.current_partner_id()
      AND status IN ('Draft', 'Pending Verification')
    )
  );

DROP POLICY IF EXISTS applications_uni_decision_update ON public.applications;
CREATE POLICY applications_uni_decision_update ON public.applications
  FOR UPDATE TO authenticated
  USING (
    public.current_user_role() = 'university'
    AND university_id = public.current_university_id()
    AND status IN ('Verified by GEA-SK', 'Approved Offers', 'Rejected')
  )
  WITH CHECK (
    public.current_user_role() = 'university'
    AND university_id = public.current_university_id()
  );

-- Server-Enforced University Anonymized View (excludes partner_id, partner_code, vendor_name, applying_agent_name)
CREATE OR REPLACE VIEW public.university_applications_v AS
SELECT
  a.id,
  a.app_ref,
  a.created_at,
  a.updated_at,
  a.status,
  a.workflow_stage,
  a.offer_status,
  a.offer_letter_name,
  a.offer_letter_storage_key,
  a.offer_conditions,
  a.enrolled_at,
  a.university_notes,
  a.first_name,
  a.last_name,
  a.passport_number,
  a.date_of_birth,
  a.gender,
  a.nationality,
  a.student_email,
  a.primary_contact_no,
  a.secondary_contact_no,
  a.permanent_address,
  a.highest_qualification,
  a.institution_name,
  a.field_major,
  a.year_of_passing,
  a.marks_score,
  a.english_test_type,
  a.english_test_score,
  a.ielts_details,
  a.academic_notes,
  a.university_id,
  a.university_name,
  a.destination_country,
  a.study_level,
  a.program_name,
  a.target_intake,
  a.special_requests
FROM public.applications a
WHERE
  public.current_user_role() IN ('master_admin', 'operation')
  OR (
    public.current_user_role() = 'university'
    AND a.university_id = public.current_university_id()
    AND a.status NOT IN ('Draft', 'Pending Verification', 'Resubmit Requested')
    AND (
      a.workflow_stage IN ('University', 'Offer Received', 'Commission Statement', 'Review & Settlement')
      OR a.status IN ('Verified by GEA-SK', 'Approved Offers')
      OR (a.offer_status IS NOT NULL AND a.offer_status <> 'Pending')
    )
  );

GRANT SELECT ON public.university_applications_v TO authenticated;

-- ----------------------------------------------------------------------------
-- Single-Entry Application Documents
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS docs_read ON public.application_documents;
CREATE POLICY docs_read ON public.application_documents
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (
      public.current_user_role() = 'vendor'
      AND EXISTS (
        SELECT 1 FROM public.applications a
        WHERE a.id = application_id AND a.partner_id = public.current_partner_id()
      )
    )
    OR (
      public.current_user_role() = 'university'
      AND shared_with_university = TRUE
      AND EXISTS (
        SELECT 1 FROM public.university_applications_v ua
        WHERE ua.id = application_id
      )
    )
  );

DROP POLICY IF EXISTS docs_insert ON public.application_documents;
CREATE POLICY docs_insert ON public.application_documents
  FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (
      public.current_user_role() = 'vendor'
      AND EXISTS (
        SELECT 1 FROM public.applications a
        WHERE a.id = application_id AND a.partner_id = public.current_partner_id()
      )
    )
  );

DROP POLICY IF EXISTS docs_ops_update ON public.application_documents;
CREATE POLICY docs_ops_update ON public.application_documents
  FOR UPDATE TO authenticated
  USING (public.current_user_role() IN ('master_admin', 'operation'))
  WITH CHECK (public.current_user_role() IN ('master_admin', 'operation'));

-- ----------------------------------------------------------------------------
-- Invoices, Commissions, Expenses, Income (Never visible to University)
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS invoices_read ON public.student_invoices;
CREATE POLICY invoices_read ON public.student_invoices
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (public.current_user_role() = 'vendor' AND partner_id = public.current_partner_id())
  );

DROP POLICY IF EXISTS invoices_insert ON public.student_invoices;
CREATE POLICY invoices_insert ON public.student_invoices
  FOR INSERT TO authenticated
  WITH CHECK (
    public.current_user_role() = 'master_admin'
    OR (public.current_user_role() = 'vendor' AND partner_id = public.current_partner_id())
  );

DROP POLICY IF EXISTS invoices_admin_update ON public.student_invoices;
CREATE POLICY invoices_admin_update ON public.student_invoices
  FOR UPDATE TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

-- Raw commissions locked to Admin only; Vendors query partner_commissions_v
DROP POLICY IF EXISTS commissions_admin_all ON public.commission_statements;
CREATE POLICY commissions_admin_all ON public.commission_statements
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

CREATE OR REPLACE VIEW public.partner_commissions_v AS
SELECT
  c.id,
  c.statement_number,
  c.application_id,
  c.app_ref,
  c.student_name,
  c.university_name,
  c.partner_id,
  c.partner_code,
  c.vendor_name,
  c.tuition_fee,
  c.partner_share_percent,
  c.commission_amount,
  c.currency,
  c.stage,
  c.settlement_ref,
  c.updated_at
FROM public.commission_statements c
WHERE
  public.current_user_role() = 'master_admin'
  OR (public.current_user_role() = 'vendor' AND c.partner_id = public.current_partner_id());

GRANT SELECT ON public.partner_commissions_v TO authenticated;

DROP POLICY IF EXISTS expenses_admin_all ON public.master_expenses;
CREATE POLICY expenses_admin_all ON public.master_expenses
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

DROP POLICY IF EXISTS incomes_admin_all ON public.master_incomes;
CREATE POLICY incomes_admin_all ON public.master_incomes
  FOR ALL TO authenticated
  USING (public.current_user_role() = 'master_admin')
  WITH CHECK (public.current_user_role() = 'master_admin');

-- ----------------------------------------------------------------------------
-- Operation Notes, Mail Logs, Chat, Notifications, Audit & Login History
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS op_notes_access ON public.operation_notes;
CREATE POLICY op_notes_access ON public.operation_notes
  FOR ALL TO authenticated
  USING (public.current_user_role() IN ('master_admin', 'operation'))
  WITH CHECK (public.current_user_role() IN ('master_admin', 'operation'));

DROP POLICY IF EXISTS mail_logs_read ON public.mail_logs;
CREATE POLICY mail_logs_read ON public.mail_logs
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (
      public.current_user_role() = 'vendor'
      AND (
        from_role = 'Vendor'
        OR to_role = 'Vendor'
        OR EXISTS (
          SELECT 1 FROM public.applications a
          WHERE a.id = application_id AND a.partner_id = public.current_partner_id()
        )
      )
    )
    OR (
      public.current_user_role() = 'university'
      AND EXISTS (
        SELECT 1 FROM public.university_applications_v ua
        WHERE ua.id = application_id
      )
    )
  );

DROP POLICY IF EXISTS mail_logs_insert ON public.mail_logs;
CREATE POLICY mail_logs_insert ON public.mail_logs
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS chat_threads_access ON public.chat_threads;
CREATE POLICY chat_threads_access ON public.chat_threads
  FOR ALL TO authenticated
  USING (
    public.current_user_role() IN ('master_admin', 'operation')
    OR (public.current_user_role() = 'vendor' AND partner_id = public.current_partner_id())
    OR (public.current_user_role() = 'university' AND university_id = public.current_university_id())
  )
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS chat_messages_access ON public.chat_messages;
CREATE POLICY chat_messages_access ON public.chat_messages
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.chat_threads t WHERE t.id = thread_id)
  )
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS notifications_access ON public.notifications;
CREATE POLICY notifications_access ON public.notifications
  FOR ALL TO authenticated
  USING (
    public.current_user_role() = ANY(target_roles)
    AND (
      public.current_user_role() IN ('master_admin', 'operation')
      OR (public.current_user_role() = 'vendor' AND (partner_id IS NULL OR partner_id = public.current_partner_id()))
      OR (public.current_user_role() = 'university' AND (university_id IS NULL OR university_id = public.current_university_id()))
    )
  )
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS audit_logs_admin ON public.audit_logs;
CREATE POLICY audit_logs_admin ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.current_user_role() = 'master_admin');

DROP POLICY IF EXISTS audit_logs_insert ON public.audit_logs;
CREATE POLICY audit_logs_insert ON public.audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS login_history_read ON public.login_history;
CREATE POLICY login_history_read ON public.login_history
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'master_admin'
    OR user_id = auth.uid()
    OR (public.current_user_role() = 'vendor' AND partner_id = public.current_partner_id())
  );
