-- First, clean up all existing test data
DELETE FROM visits WHERE mood_note LIKE 'Test%' OR mood_note LIKE 'Puppeteer%';
DELETE FROM beneficiaries WHERE full_name LIKE 'Test%';
-- Visitors don't have an email field, they map via auth_user_id, but we can delete them based on full_name 'Test Visitor%'
DELETE FROM visitors WHERE full_name LIKE 'Test%';
DELETE FROM families WHERE contact_email LIKE '%@test.com';
DELETE FROM auth.users WHERE email LIKE '%@test.com';

-- Insert into auth.users using valid deterministic v4 UUIDs
INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'family-a@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'family-b@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'visitor-a@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''),
  ('00000000-0000-4000-8000-000000000004', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'visitor-b@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');

-- Insert into families
INSERT INTO families (id, auth_user_id, display_name, contact_email, contact_country, created_at)
VALUES 
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'Test Family A', 'family-a@test.com', 'NP', now()),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'Test Family B', 'family-b@test.com', 'US', now());

-- Insert into visitors
INSERT INTO visitors (id, auth_user_id, full_name, qualification_tier, nhpc_registration_number, phone, active, created_at)
VALUES 
  ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'Test Visitor A', 'CMA', 'NHPC-TEST-001', '555-0101', true, now()),
  ('20000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', 'Test Visitor B', 'ANM', 'NHPC-TEST-002', '555-0102', true, now());

-- Insert into beneficiaries (with assigned visitor_id)
INSERT INTO beneficiaries (id, family_id, assigned_visitor_id, full_name, date_of_birth, address_note, baseline_conditions, emergency_contact_local, created_at)
VALUES 
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Test Beneficiary A', '1945-03-15', '123 Fake St', 'None', '555-9999', now()),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'Test Beneficiary B', '1940-07-22', '456 Fake Ave', 'None', '555-9998', now());
