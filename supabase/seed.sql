-- ============================================================================
-- GEA-SK CRM — Optional Staging Seed Data (matches src/features/crm-store/crm-seed.ts)
-- Run manually in Supabase SQL Editor after migrations 0001..0003.
-- ============================================================================

INSERT INTO public.universities (id, name, city, country, levels, intakes, tuition_range, admissions_email, active)
VALUES
  ('uni-tue', 'Technical University of Munich (TUM)', 'Munich', 'Germany', ARRAY['Bachelor''s Degree', 'Master''s Degree'], ARRAY['Winter 2026', 'Summer 2027'], '€1,500 – €4,000 / sem', 'admissions@tum.de', TRUE),
  ('uni-kth', 'KTH Royal Institute of Technology', 'Stockholm', 'Sweden', ARRAY['Master''s Degree'], ARRAY['Autumn 2026', 'Spring 2027'], 'SEK 155,000 / yr', 'admissions@kth.se', TRUE),
  ('uni-imperial', 'Imperial College London', 'London', 'United Kingdom', ARRAY['Bachelor''s Degree', 'Master''s Degree', 'Foundation'], ARRAY['September 2026', 'January 2027'], '£32,000 – £41,000 / yr', 'admissions@imperial.ac.uk', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.master_countries (name, iso_code, currency, active)
VALUES
  ('Germany', 'DE', 'EUR', TRUE),
  ('Sweden', 'SE', 'SEK', TRUE),
  ('United Kingdom', 'UK', 'GBP', TRUE),
  ('India', 'IN', 'INR', TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public.master_courses (university_id, university_name, country, study_level, course_name, annual_tuition, currency, gross_commission_percent, partner_share_percent, active)
VALUES
  ('uni-kth', 'KTH Royal Institute of Technology', 'Sweden', 'Master''s Degree', 'MSc Data Systems', 1450000, 'INR', 20, 75, TRUE),
  ('uni-tum', 'Technical University of Munich (TUM)', 'Germany', 'Bachelor''s Degree', 'B.Sc. Computer Science', 920000, 'INR', 16, 70, TRUE),
  ('uni-imp', 'Imperial College London', 'United Kingdom', 'Master''s Degree', 'MSc Artificial Intelligence', 3200000, 'INR', 18, 75, TRUE)
ON CONFLICT DO NOTHING;

INSERT INTO public.partners (partner_code, name, contact_person, email, contact_number_1, district, city, state, country, address, bank_details, agreement)
VALUES
  (
    'GEA-IN-26-P001',
    'Gea-sk',
    'Bhavesh Rihan',
    'infofewwel@gmail.com',
    '9445693613',
    'Chennai',
    'Chennai',
    'Tamil Nadu',
    'India',
    'Anna Salai, Nungambakkam',
    '{"bankName":"HDFC Bank Ltd.","accountHolder":"Gea-sk Education Consultancy","accountNumber":"50200048192044","ifscSwift":"HDFC0000412 / HDFCINBB","branch":"Nungambakkam High Road, Chennai"}'::jsonb,
    '{"title":"GEA-SK Partner Recruitment & Commission Agreement 2026","signedDate":"2026-11-10","fileName":"GEA_Partner_Agreement_P001_2026.pdf","referenceLink":"https://drive.google.com/drive/folders/gea-partner-p001-agreement","status":"Signed"}'::jsonb
  ),
  (
    'GEA-SE-26-P002',
    'Nordic EduConnect',
    'Astrid Lindqvist',
    'astrid@nordicedu.se',
    '+46 70 412 8890',
    'Stockholm',
    'Stockholm',
    'Stockholm County',
    'Sweden',
    'Kungsgatan 44',
    '{"bankName":"SEB Bank","accountHolder":"Nordic EduConnect AB","accountNumber":"SE4550000000058398257466","ifscSwift":"ESSESESS","branch":"Stockholm Central"}'::jsonb,
    '{"title":"GEA-SK Nordic Partner Agreement 2026","signedDate":"2026-11-18","fileName":"Nordic_Agreement_P002_2026.pdf","referenceLink":"https://drive.google.com/drive/folders/gea-partner-p002-agreement","status":"Signed"}'::jsonb
  )
ON CONFLICT (partner_code) DO NOTHING;
