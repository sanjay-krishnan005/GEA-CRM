-- ============================================================================
-- GEA-SK CRM — Strictly Isolate Draft Applications to Partner / Vendor Only
-- Master Admin, Operations, and University roles must NEVER read Vendor Drafts.
-- Vendors may edit or delete only their own Draft applications.
-- ============================================================================

DROP POLICY IF EXISTS applications_read ON public.applications;
CREATE POLICY applications_read ON public.applications
  FOR SELECT TO authenticated
  USING (
    (
      public.current_user_role() IN ('master_admin', 'operation')
      AND status <> 'Draft'
    )
    OR (
      public.current_user_role() = 'vendor'
      AND partner_id = public.current_partner_id()
    )
  );

DROP POLICY IF EXISTS applications_vendor_delete_draft ON public.applications;
CREATE POLICY applications_vendor_delete_draft ON public.applications
  FOR DELETE TO authenticated
  USING (
    public.current_user_role() = 'vendor'
    AND partner_id = public.current_partner_id()
    AND status = 'Draft'
  );
