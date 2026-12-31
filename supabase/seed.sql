-- =============================================================================
-- VidyaHQ Sample Seed Data for Supabase PostgreSQL
-- Run AFTER supabase/schema.sql in the Supabase SQL Editor.
-- Populates a complete demo institute: teachers, batches, students,
-- fee plans, notices, and examinations.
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
  ('00000000-0000-0000-0000-000000000001', 'FAC-102', 'Prof. Meera Nair', 'meera.nair@vidyahq.demo', '+91 98201 44121', array['Mathematics', 'Calculus'], 'M.Sc. Mathematics, IISc Bengaluru', 9, 82000),
  ('00000000-0000-0000-0000-000000000001', 'FAC-103', 'Dr. Kavita Deshmukh', 'kavita.d@vidyahq.demo', '+91 98201 44122', array['Chemistry', 'Organic Chemistry'], 'Ph.D. Organic Chemistry', 10, 86000),
  ('00000000-0000-0000-0000-000000000001', 'FAC-104', 'Dr. Rohan Chatterjee', 'rohan.c@vidyahq.demo', '+91 98201 44123', array['Biology', 'Human Physiology'], 'MD, AIIMS Delhi', 7, 78000)
on conflict (institute_id, employee_code) do nothing;

insert into public.batches (institute_id, name, code, program, subjects, schedule, room, capacity, monthly_fee, color)
values
  ('00000000-0000-0000-0000-000000000001', 'JEE Pinnacle 2027', 'JEE-P27', 'Engineering Entrance', array['Physics','Mathematics','Chemistry'], 'Mon-Fri 07:30-10:30', 'Room 301', 40, 8500, '#635BFF'),
  ('00000000-0000-0000-0000-000000000001', 'NEET Achievers A', 'NEET-A27', 'Medical Entrance', array['Biology','Physics','Chemistry'], 'Mon-Fri 11:00-14:00', 'Room 204', 35, 8000, '#22C7A9'),
  ('00000000-0000-0000-0000-000000000001', 'CBSE XII Science', 'CBSE-12S', 'Senior Secondary Board', array['Mathematics','Physics','Computer Science','English'], 'Mon/Wed/Fri 16:00-18:30', 'Lab 102', 30, 5500, '#8B5CF6'),
  ('00000000-0000-0000-0000-000000000001', 'Foundation X Scholars', 'FND-10', 'Olympiad & Boards', array['Mathematics','Physics','Chemistry','English'], 'Tue/Thu/Sat 16:30-18:30', 'Room 105', 32, 4500, '#3B82F6')
on conflict (institute_id, code) do nothing;

insert into public.students (institute_id, student_code, name, email, phone, gender, parent_name, parent_phone, status)
values
  ('00000000-0000-0000-0000-000000000001', 'VHQ-26-101', 'Aarav Sharma', 'student@vidyahq.demo', '+91 98765 41000', 'Male', 'Rajesh Sharma', '+91 98111 10001', 'active'),
  ('00000000-0000-0000-0000-000000000001', 'VHQ-26-102', 'Ananya Iyer', 'ananya.iyer@example.edu', '+91 98765 41001', 'Female', 'Suresh Iyer', '+91 98111 10002', 'active'),
  ('00000000-0000-0000-0000-000000000001', 'VHQ-26-103', 'Vihaan Mehta', 'vihaan.m@example.edu', '+91 98765 41002', 'Male', 'Deepak Mehta', '+91 98111 10003', 'active'),
  ('00000000-0000-0000-0000-000000000001', 'VHQ-26-104', 'Diya Kapoor', 'diya.k@example.edu', '+91 98765 41003', 'Female', 'Ritu Kapoor', '+91 98111 10004', 'active'),
  ('00000000-0000-0000-0000-000000000001', 'VHQ-26-105', 'Kabir Malhotra', 'kabir.m@example.edu', '+91 98765 41004', 'Male', 'Sanjay Malhotra', '+91 98111 10005', 'active'),
  ('00000000-0000-0000-0000-000000000001', 'VHQ-26-106', 'Myra Sengupta', 'myra.s@example.edu', '+91 98765 41007', 'Female', 'Arun Sengupta', '+91 98111 10008', 'active')
on conflict (institute_id, student_code) do nothing;

insert into public.notices (institute_id, title, content, audience, priority, pinned, author_name)
values
  ('00000000-0000-0000-0000-000000000001', 'Term 2 Fee Reminder', 'Kindly clear pending Term 2 installments before the due date to receive automated receipts.', 'parents', 'important', true, 'Priya Deshpande'),
  ('00000000-0000-0000-0000-000000000001', 'JEE Grand Mock Series #5', 'Report to Room 301 by 08:40 AM with your student ID card and black ballpoint pen.', 'students', 'urgent', true, 'Dr. Siddharth Rao');
