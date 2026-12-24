-- ============================================================================
-- GEA-SK CRM — Reference Catalog Defaults & Supabase Realtime Publication
-- Run in Supabase SQL Editor (safe and idempotent to re-run).
-- ============================================================================

INSERT INTO public.universities (
  id,
  name,
  city,
  country,
  levels,
  intakes,
  tuition_range,
  admissions_email,
  active
)
VALUES
  (
    'uni-tue',
    'Technical University of Munich (TUM)',
    'Munich',
    'Germany',
    ARRAY['Bachelor''s Degree', 'Master''s Degree'],
    ARRAY['Winter 2026 (Oct)', 'Summer 2027 (Apr)'],
    '€0 – €3,000 / sem',
    'admissions@tum.de',
    TRUE
  ),
  (
    'uni-tum',
    'Technical University of Munich (TUM)',
    'Munich',
    'Germany',
    ARRAY['Bachelor''s Degree', 'Master''s Degree'],
    ARRAY['Winter 2026 (Oct)', 'Summer 2027 (Apr)'],
    '€0 – €3,000 / sem',
    'admissions@tum.de',
    TRUE
  ),
  (
    'uni-kth',
    'KTH Royal Institute of Technology',
    'Stockholm',
    'Sweden',
    ARRAY['Bachelor''s Degree', 'Master''s Degree'],
    ARRAY['Autumn 2026 (Aug)', 'Spring 2027 (Jan)'],
    'SEK 155,000 / yr',
    'admissions@kth.se',
    TRUE
  ),
  (
    'uni-imperial',
    'Imperial College London',
    'London',
    'United Kingdom',
    ARRAY['Bachelor''s Degree', 'Master''s Degree', 'Foundation Year'],
    ARRAY['September 2026', 'January 2027'],
    '£36,500 / yr',
    'admissions@imperial.ac.uk',
    TRUE
  ),
  (
    'uni-imp',
    'Imperial College London',
    'London',
    'United Kingdom',
    ARRAY['Bachelor''s Degree', 'Master''s Degree', 'Foundation Year'],
    ARRAY['September 2026', 'January 2027'],
    '£36,500 / yr',
    'admissions@imperial.ac.uk',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.master_countries (name, iso_code, currency, active)
SELECT v.name, v.iso_code, v.currency, TRUE
FROM (
  VALUES
    ('Germany', 'DE', 'EUR'),
    ('Sweden', 'SE', 'SEK'),
    ('United Kingdom', 'UK', 'GBP'),
    ('India', 'IN', 'INR')
) AS v(name, iso_code, currency)
WHERE NOT EXISTS (
  SELECT 1 FROM public.master_countries mc WHERE mc.iso_code = v.iso_code
);

-- Enable live Postgres changes for Applications, Notifications, and Chat
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.application_documents;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_threads;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
