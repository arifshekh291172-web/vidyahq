-- =============================================================================
-- VidyaHQ Optional Sample Seed Data for Supabase PostgreSQL
-- Run AFTER supabase/schema.sql in the Supabase SQL Editor.
-- All records below are illustrative demo data.
-- =============================================================================

insert into public.institutes (id, name, tagline, email, phone, address, city, state, pincode, academic_year, currency)
values (
  '00000000-0000-0000-0000-000000000001',
  'Apex Scholars Academy',
  'Smarter Institute Management. Better Learning Outcomes.',
  'admin@apexscholars.demo',
  '+91 20 6640 8820',
  '42 Knowledge Park, Baner Road',
  'Pune',
  'Maharashtra',
  '411045',
  '2026-27',
  'INR'
) on conflict (id) do nothing;

insert into public.teachers (institute_id, employee_code, name, email, phone, subjects, qualification, experience_years, monthly_salary)
values
  ('00000000-0000-0000-0000-000000000001', 'FAC-101', 'Dr. Arvind Kulkarni', 'teacher@vidyahq.demo', '+91 98201 44120', array['Physics', 'Applied Mechanics'], 'Ph.D. Physics, IIT Bombay', 12, 95000),
  ('00000000-0000-0000-0000-000000000001', 'FAC-102', 'Prof. Meera Nair', 'meera.nair@vidyahq.demo', '+91 98201 44121', array['Mathematics', 'Calculus'], 'M.Sc. Mathematics, IISc Bengaluru', 9, 82000)
on conflict (institute_id, employee_code) do nothing;

insert into public.batches (institute_id, name, code, program, subjects, schedule, room, capacity, monthly_fee, color)
values
  ('00000000-0000-0000-0000-000000000001', 'JEE Pinnacle 2027', 'JEE-P27', 'Engineering Entrance', array['Physics','Mathematics','Chemistry'], 'Mon-Fri 07:30-10:30', 'Room 301', 40, 8500, '#635BFF'),
  ('00000000-0000-0000-0000-000000000001', 'NEET Achievers A', 'NEET-A27', 'Medical Entrance', array['Biology','Physics','Chemistry'], 'Mon-Fri 11:00-14:00', 'Room 204', 35, 8000, '#22C7A9')
on conflict (institute_id, code) do nothing;
