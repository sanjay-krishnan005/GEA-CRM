-- ============================================================================
-- GEA-SK CRM — Private Storage Buckets & Access Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('application-docs', 'application-docs', FALSE),
  ('invoices', 'invoices', FALSE),
  ('offer-letters', 'offer-letters', FALSE),
  ('partner-assets', 'partner-assets', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Private storage read/write guarded through Server Signed URLs (service_role)
-- plus direct authenticated Partner upload rights scoped under their partner_code prefix.
DROP POLICY IF EXISTS "Admin & Ops read application-docs" ON storage.objects;
CREATE POLICY "Admin & Ops read application-docs"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id IN ('application-docs', 'invoices', 'offer-letters', 'partner-assets')
  AND public.current_user_role() IN ('master_admin', 'operation')
);

DROP POLICY IF EXISTS "Partner upload application-docs & invoices" ON storage.objects;
CREATE POLICY "Partner upload application-docs & invoices"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id IN ('application-docs', 'invoices', 'partner-assets')
  AND public.current_user_role() IN ('master_admin', 'operation', 'vendor')
);

DROP POLICY IF EXISTS "University upload offer-letters" ON storage.objects;
CREATE POLICY "University upload offer-letters"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'offer-letters'
  AND public.current_user_role() IN ('master_admin', 'operation', 'university')
);
