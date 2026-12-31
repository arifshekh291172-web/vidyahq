-- =============================================================================
-- VidyaHQ Education Institute Management SaaS - PostgreSQL + Supabase Schema
-- Includes multi-tenant institute isolation & Row Level Security (RLS) policies
-- =============================================================================

create extension if not exists "pgcrypto";

-- Enumerations
do $$ begin
  create type public.user_role as enum ('owner', 'manager', 'teacher', 'student');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.attendance_status as enum ('present', 'absent', 'late', 'leave');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.fee_status as enum ('paid', 'partial', 'pending', 'overdue', 'refunded');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cash', 'upi', 'bank_transfer', 'online');
exception when duplicate_object then null; end $$;

-- Institutes (tenant root)
create table if not exists public.institutes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tagline text default 'Smarter Institute Management. Better Learning Outcomes.',
  email text,
  phone text,
  address text,
  city text,
  state text,
  pincode text,
  academic_year text not null default '2026-27',
  currency text not null default 'INR',
  gst_number text,
  website text,
  subscription_plan text not null default 'Professional',
  subscription_status text not null default 'active',
  renewal_date date,
  notification_prefs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Profiles linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  institute_id uuid not null references public.institutes(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role public.user_role not null default 'student',
  avatar_color text default '#635BFF',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Teachers
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  employee_code text not null,
  name text not null,
  email text not null,
  phone text,
  subjects text[] not null default '{}',
  qualification text,
  experience_years integer not null default 0,
  joining_date date not null default current_date,
  monthly_salary numeric(12,2) not null default 0,
  status text not null default 'active',
  attendance_rate numeric(5,2) not null default 100,
  performance_score numeric(4,2) not null default 4.5,
  bio text,
  created_at timestamptz not null default now(),
  unique(institute_id, employee_code)
);

-- Batches
create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  name text not null,
  code text not null,
  program text not null,
  subjects text[] not null default '{}',
  teacher_id uuid references public.teachers(id) on delete set null,
  schedule text,
  room text,
  capacity integer not null default 40,
  monthly_fee numeric(12,2) not null default 0,
  status text not null default 'active',
  start_date date not null default current_date,
  color text default '#635BFF',
  created_at timestamptz not null default now(),
  unique(institute_id, code)
);

-- Students
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  batch_id uuid references public.batches(id) on delete set null,
  student_code text not null,
  name text not null,
  email text not null,
  phone text,
  date_of_birth date,
  gender text,
  address text,
  parent_name text not null,
  parent_phone text not null,
  parent_email text,
  admission_date date not null default current_date,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  unique(institute_id, student_code)
);

-- Student Documents (Supabase Storage object references)
create table if not exists public.student_documents (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  name text not null,
  category text not null,
  storage_path text not null,
  size_label text,
  uploaded_at timestamptz not null default now()
);

-- Attendance (UNIQUE constraint prevents duplicate attendance for student/batch/date)
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  batch_id uuid not null references public.batches(id) on delete cascade,
  attendance_date date not null,
  status public.attendance_status not null,
  remarks text default '',
  marked_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (student_id, batch_id, attendance_date)
);

-- Fee Plans
create table if not exists public.fee_plans (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete set null,
  name text not null,
  amount numeric(12,2) not null check (amount > 0),
  frequency text not null,
  description text,
  due_day_of_month integer not null default 10 check (due_day_of_month between 1 and 28),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Fee Invoices
create table if not exists public.fee_invoices (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  invoice_number text not null,
  student_id uuid not null references public.students(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete set null,
  fee_plan_id uuid references public.fee_plans(id) on delete set null,
  title text not null,
  amount numeric(12,2) not null check (amount > 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  paid_amount numeric(12,2) not null default 0 check (paid_amount >= 0),
  due_date date not null,
  status public.fee_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (institute_id, invoice_number)
);

-- Payments & Refunds
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  receipt_number text not null,
  invoice_id uuid not null references public.fee_invoices(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  method public.payment_method not null,
  reference text,
  type text not null default 'payment' check (type in ('payment', 'refund')),
  notes text,
  collected_by uuid references public.profiles(id) on delete set null,
  paid_at timestamptz not null default now(),
  unique (institute_id, receipt_number)
);

-- Examinations
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  batch_id uuid not null references public.batches(id) on delete cascade,
  name text not null,
  code text not null,
  exam_date date not null,
  start_time text not null,
  duration_minutes integer not null default 90,
  subjects jsonb not null default '[]'::jsonb,
  status text not null default 'upcoming' check (status in ('upcoming', 'ongoing', 'published')),
  instructions text,
  created_at timestamptz not null default now(),
  unique (institute_id, code)
);

-- Exam Marks
create table if not exists public.exam_marks (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  scores jsonb not null default '{}'::jsonb,
  remarks text default '',
  updated_at timestamptz not null default now(),
  unique (exam_id, student_id)
);

-- Study Materials
create table if not exists public.study_materials (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  batch_id uuid references public.batches(id) on delete set null,
  title text not null,
  description text,
  subject text not null,
  type text not null check (type in ('pdf', 'video', 'notes', 'assignment')),
  file_url text not null,
  file_size text,
  uploaded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Timetable
create table if not exists public.timetable_slots (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  batch_id uuid not null references public.batches(id) on delete cascade,
  teacher_id uuid not null references public.teachers(id) on delete cascade,
  subject text not null,
  day_of_week text not null check (day_of_week in ('Mon','Tue','Wed','Thu','Fri','Sat')),
  start_time text not null,
  end_time text not null,
  room text not null,
  color text default '#635BFF'
);

-- Notices
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  title text not null,
  content text not null,
  audience text not null check (audience in ('all', 'students', 'teachers', 'parents')),
  priority text not null default 'normal' check (priority in ('normal', 'important', 'urgent')),
  pinned boolean not null default false,
  author_name text not null,
  created_at timestamptz not null default now()
);

-- Communication Log
create table if not exists public.communication_messages (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  subject text not null,
  body text not null,
  audience text not null,
  recipient_label text not null,
  channels text[] not null default '{in_app}',
  delivery_status text not null default 'queued',
  sent_by uuid references public.profiles(id) on delete set null,
  sent_at timestamptz not null default now()
);

-- Staff & Payroll
create table if not exists public.staff_members (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  employee_code text not null,
  name text not null,
  email text not null,
  phone text,
  role_title text not null,
  department text not null,
  monthly_salary numeric(12,2) not null default 0,
  joining_date date not null default current_date,
  status text not null default 'active',
  last_paid_month text,
  last_paid_status text default 'pending',
  last_paid_at timestamptz,
  unique (institute_id, employee_code)
);

-- Activity Audit Log
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  institute_id uuid not null references public.institutes(id) on delete cascade,
  actor_name text not null,
  actor_role public.user_role not null,
  category text not null,
  title text not null,
  description text,
  created_at timestamptz not null default now()
);

-- Public Marketing Inquiries
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  institute_name text not null,
  student_count text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Helper functions for RLS
create or replace function public.current_institute_id()
returns uuid language sql stable security definer as $$
  select institute_id from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_role()
returns public.user_role language sql stable security definer as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Enable Row Level Security across all tenant tables
alter table public.institutes enable row level security;
alter table public.profiles enable row level security;
alter table public.teachers enable row level security;
alter table public.batches enable row level security;
alter table public.students enable row level security;
alter table public.student_documents enable row level security;
alter table public.attendance enable row level security;
alter table public.fee_plans enable row level security;
alter table public.fee_invoices enable row level security;
alter table public.payments enable row level security;
alter table public.exams enable row level security;
alter table public.exam_marks enable row level security;
alter table public.study_materials enable row level security;
alter table public.timetable_slots enable row level security;
alter table public.notices enable row level security;
alter table public.communication_messages enable row level security;
alter table public.staff_members enable row level security;
alter table public.activity_logs enable row level security;
alter table public.contact_inquiries enable row level security;

-- Core RLS Policies
create policy "institutes_read_own" on public.institutes
  for select using (id = public.current_institute_id());
create policy "institutes_update_owner" on public.institutes
  for update using (id = public.current_institute_id() and public.current_user_role() = 'owner');

create policy "profiles_read_tenant" on public.profiles
  for select using (institute_id = public.current_institute_id());
create policy "profiles_update_self" on public.profiles
  for update using (id = auth.uid());

-- Students: Admin/Manager/Teacher read institute students; Student reads ONLY own record
create policy "students_select_rbac" on public.students
  for select using (
    institute_id = public.current_institute_id()
    and (
      public.current_user_role() in ('owner', 'manager', 'teacher')
      or profile_id = auth.uid()
    )
  );
create policy "students_write_admin" on public.students
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

-- Teachers & Batches
create policy "teachers_select_tenant" on public.teachers
  for select using (institute_id = public.current_institute_id());
create policy "teachers_write_admin" on public.teachers
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

create policy "batches_select_tenant" on public.batches
  for select using (institute_id = public.current_institute_id());
create policy "batches_write_admin" on public.batches
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

-- Attendance
create policy "attendance_select_rbac" on public.attendance
  for select using (
    institute_id = public.current_institute_id()
    and (
      public.current_user_role() in ('owner', 'manager', 'teacher')
      or exists (
        select 1 from public.students s
        where s.id = attendance.student_id and s.profile_id = auth.uid()
      )
    )
  );
create policy "attendance_write_staff" on public.attendance
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager', 'teacher')
  );

-- Fee Invoices & Payments: Students can ONLY see their own invoices & receipts
create policy "fee_invoices_select_rbac" on public.fee_invoices
  for select using (
    institute_id = public.current_institute_id()
    and (
      public.current_user_role() in ('owner', 'manager')
      or exists (
        select 1 from public.students s
        where s.id = fee_invoices.student_id and s.profile_id = auth.uid()
      )
    )
  );
create policy "fee_invoices_write_admin" on public.fee_invoices
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

create policy "payments_select_rbac" on public.payments
  for select using (
    institute_id = public.current_institute_id()
    and (
      public.current_user_role() in ('owner', 'manager')
      or exists (
        select 1 from public.students s
        where s.id = payments.student_id and s.profile_id = auth.uid()
      )
    )
  );
create policy "payments_write_admin" on public.payments
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

-- Exams & Marks
create policy "exams_select_tenant" on public.exams
  for select using (institute_id = public.current_institute_id());
create policy "exams_write_admin" on public.exams
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

create policy "exam_marks_select_rbac" on public.exam_marks
  for select using (
    institute_id = public.current_institute_id()
    and (
      public.current_user_role() in ('owner', 'manager', 'teacher')
      or exists (
        select 1 from public.students s
        where s.id = exam_marks.student_id and s.profile_id = auth.uid()
      )
    )
  );
create policy "exam_marks_write_staff" on public.exam_marks
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager', 'teacher')
  );

-- Materials, Timetable, Notices, Messages, Staff, Audit Logs
create policy "materials_select_tenant" on public.study_materials
  for select using (institute_id = public.current_institute_id());
create policy "materials_write_staff" on public.study_materials
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager', 'teacher')
  );

create policy "timetable_select_tenant" on public.timetable_slots
  for select using (institute_id = public.current_institute_id());
create policy "timetable_write_admin" on public.timetable_slots
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

create policy "notices_select_tenant" on public.notices
  for select using (institute_id = public.current_institute_id());
create policy "notices_write_staff" on public.notices
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager', 'teacher')
  );

create policy "messages_staff_only" on public.communication_messages
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager', 'teacher')
  );

create policy "staff_select_admin" on public.staff_members
  for select using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );
create policy "staff_write_owner" on public.staff_members
  for all using (
    institute_id = public.current_institute_id()
    and public.current_user_role() = 'owner'
  );

create policy "activity_select_admin" on public.activity_logs
  for select using (
    institute_id = public.current_institute_id()
    and public.current_user_role() in ('owner', 'manager')
  );

create policy "inquiries_insert_public" on public.contact_inquiries
  for insert with check (true);
create policy "inquiries_read_owner" on public.contact_inquiries
  for select using (public.current_user_role() = 'owner');

-- Helpful performance indexes
create index if not exists idx_students_batch on public.students(batch_id);
create index if not exists idx_attendance_date on public.attendance(institute_id, attendance_date);
create index if not exists idx_invoices_student on public.fee_invoices(student_id);
create index if not exists idx_invoices_status on public.fee_invoices(institute_id, status);
create index if not exists idx_marks_exam on public.exam_marks(exam_id);
