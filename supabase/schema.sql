-- Nutrition clinic appointment system for Supabase PostgreSQL.
-- Run this full file in Supabase SQL Editor, then create Auth users and map them in profiles.
-- Setup reset: this is intended for first installation or failed partial installation.
-- It drops the clinic tables/functions/types below, then recreates them in the correct order.

drop table if exists public.whatsapp_logs cascade;
drop table if exists public.whatsapp_templates cascade;
drop table if exists public.monthly_reports cascade;
drop table if exists public.weekly_reports cascade;
drop table if exists public.daily_reports cascade;
drop table if exists public.reports cascade;
drop table if exists public.appointments cascade;
drop table if exists public.patients cascade;
drop table if exists public.profiles cascade;
drop table if exists public.services cascade;
drop table if exists public.doctors cascade;

drop function if exists public.set_updated_at() cascade;
drop function if exists public.current_profile_role() cascade;
drop function if exists public.current_profile_doctor_id() cascade;
drop function if exists public.is_admin() cascade;
drop function if exists public.can_manage_appointments() cascade;

drop type if exists public.report_type cascade;
drop type if exists public.appointment_status cascade;
drop type if exists public.user_role cascade;

create extension if not exists "uuid-ossp";

create type public.user_role as enum ('admin', 'staff', 'doctor', 'manager');
create type public.appointment_status as enum ('confirmed', 'pending', 'cancelled', 'attended', 'no_show');
create type public.report_type as enum ('daily', 'weekly', 'monthly');

create table public.doctors (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  specialty text not null default 'تغذية علاجية',
  phone text,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  duration_minutes integer not null default 30 check (duration_minutes > 0),
  price numeric(10,2) not null default 0 check (price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  role public.user_role not null default 'staff',
  doctor_id uuid references public.doctors(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.patients (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  phone text not null unique,
  birth_date date,
  gender text check (gender in ('male', 'female') or gender is null),
  notes text,
  needs_follow_up boolean not null default false,
  last_visit_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references public.patients(id) on delete restrict,
  doctor_id uuid not null references public.doctors(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  appointment_date date not null,
  appointment_time time not null,
  status public.appointment_status not null default 'pending',
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (doctor_id, appointment_date, appointment_time)
);

create table public.reports (
  id uuid primary key default uuid_generate_v4(),
  report_type public.report_type not null,
  period_start date not null,
  period_end date not null,
  doctor_id uuid references public.doctors(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  summary text not null,
  metrics jsonb not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.daily_reports (
  id uuid primary key default uuid_generate_v4(),
  report_date date not null,
  doctor_id uuid references public.doctors(id) on delete set null,
  service_id uuid references public.services(id) on delete set null,
  total_appointments integer not null default 0,
  attended_count integer not null default 0,
  no_show_count integer not null default 0,
  cancelled_count integer not null default 0,
  new_patients_count integer not null default 0,
  returning_patients_count integer not null default 0,
  staff_notes text,
  whatsapp_summary text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.weekly_reports (
  id uuid primary key default uuid_generate_v4(),
  week_start date not null,
  week_end date not null,
  total_appointments integer not null default 0,
  busiest_day date,
  attended_count integer not null default 0,
  no_show_count integer not null default 0,
  cancelled_count integer not null default 0,
  commitment_rate numeric(5,2) not null default 0,
  new_patients_count integer not null default 0,
  returning_patients_count integer not null default 0,
  top_service_id uuid references public.services(id) on delete set null,
  doctor_performance jsonb not null default '[]',
  previous_week_comparison numeric(8,2) not null default 0,
  executive_summary text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.monthly_reports (
  id uuid primary key default uuid_generate_v4(),
  month_start date not null,
  month_end date not null,
  total_appointments integer not null default 0,
  appointment_growth_rate numeric(8,2) not null default 0,
  new_patients_count integer not null default 0,
  returning_patients_count integer not null default 0,
  attendance_rate numeric(5,2) not null default 0,
  no_show_rate numeric(5,2) not null default 0,
  cancellation_rate numeric(5,2) not null default 0,
  top_services jsonb not null default '[]',
  top_doctors jsonb not null default '[]',
  peak_hours jsonb not null default '[]',
  best_day date,
  management_summary text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.whatsapp_logs (
  id uuid primary key default uuid_generate_v4(),
  recipient_name text not null,
  recipient_phone text not null,
  message text not null,
  context_type text not null check (context_type in ('appointment', 'daily_report', 'weekly_report', 'monthly_report', 'report', 'follow_up', 'management')),
  context_id uuid,
  sent_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.whatsapp_templates (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category text not null default 'appointment' check (category in ('appointment', 'reminder', 'follow_up', 'report', 'management')),
  body text not null,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_patients_phone on public.patients(phone);
create index idx_appointments_date on public.appointments(appointment_date);
create index idx_appointments_doctor_date on public.appointments(doctor_id, appointment_date);
create index idx_appointments_status on public.appointments(status);
create index idx_reports_period on public.reports(report_type, period_start, period_end);
create index idx_whatsapp_logs_created on public.whatsapp_logs(created_at desc);
create index idx_whatsapp_templates_category on public.whatsapp_templates(category, is_active);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger patients_updated_at before update on public.patients
for each row execute function public.set_updated_at();

create trigger appointments_updated_at before update on public.appointments
for each row execute function public.set_updated_at();

create trigger whatsapp_templates_updated_at before update on public.whatsapp_templates
for each row execute function public.set_updated_at();

create or replace function public.current_profile_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.current_profile_doctor_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select doctor_id from public.profiles where id = auth.uid() and is_active = true;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_profile_role() = 'admin';
$$;

create or replace function public.can_manage_appointments()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_profile_role() in ('admin', 'staff');
$$;

create or replace function public.reset_clinic_data(include_setup boolean default false)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.current_profile_role() <> 'admin' then
    raise exception 'Only admin can reset clinic data';
  end if;

  delete from public.whatsapp_logs;
  delete from public.monthly_reports;
  delete from public.weekly_reports;
  delete from public.daily_reports;
  delete from public.reports;
  delete from public.appointments;
  delete from public.patients;

  if include_setup then
    delete from public.whatsapp_templates;
    delete from public.services;
    delete from public.doctors;
  end if;
end;
$$;

alter table public.doctors enable row level security;
alter table public.services enable row level security;
alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.reports enable row level security;
alter table public.daily_reports enable row level security;
alter table public.weekly_reports enable row level security;
alter table public.monthly_reports enable row level security;
alter table public.whatsapp_logs enable row level security;
alter table public.whatsapp_templates enable row level security;

create policy "active users can read doctors" on public.doctors for select using (auth.uid() is not null);
create policy "admins manage doctors" on public.doctors for all using (public.is_admin()) with check (public.is_admin());

create policy "active users can read services" on public.services for select using (auth.uid() is not null);
create policy "admins manage services" on public.services for all using (public.is_admin()) with check (public.is_admin());

create policy "users read own profile or admins read all" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "admins manage profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

create policy "clinic users read patients" on public.patients for select using (public.current_profile_role() in ('admin', 'staff', 'doctor'));
create policy "staff manage patients" on public.patients for insert with check (public.can_manage_appointments());
create policy "staff update patients" on public.patients for update using (public.can_manage_appointments()) with check (public.can_manage_appointments());

create policy "appointments visible by role" on public.appointments for select using (
  public.current_profile_role() in ('admin', 'staff', 'manager')
  or (public.current_profile_role() = 'doctor' and doctor_id = public.current_profile_doctor_id())
);
create policy "staff insert appointments" on public.appointments for insert with check (public.can_manage_appointments());
create policy "staff update appointments" on public.appointments for update using (public.can_manage_appointments()) with check (public.can_manage_appointments());
create policy "admins delete appointments" on public.appointments for delete using (public.is_admin());

create policy "reports visible by role" on public.reports for select using (
  public.current_profile_role() in ('admin', 'manager', 'staff')
  or (public.current_profile_role() = 'doctor' and (doctor_id is null or doctor_id = public.current_profile_doctor_id()))
);
create policy "staff create daily reports and managers create reports" on public.reports for insert with check (
  public.current_profile_role() in ('admin', 'manager')
  or (public.current_profile_role() = 'staff' and report_type = 'daily')
);

create policy "daily reports visible" on public.daily_reports for select using (public.current_profile_role() in ('admin', 'staff', 'manager', 'doctor'));
create policy "staff create daily reports" on public.daily_reports for insert with check (public.current_profile_role() in ('admin', 'staff'));

create policy "weekly reports visible" on public.weekly_reports for select using (public.current_profile_role() in ('admin', 'manager', 'doctor'));
create policy "managers create weekly reports" on public.weekly_reports for insert with check (public.current_profile_role() in ('admin', 'manager'));

create policy "monthly reports visible" on public.monthly_reports for select using (public.current_profile_role() in ('admin', 'manager'));
create policy "managers create monthly reports" on public.monthly_reports for insert with check (public.current_profile_role() in ('admin', 'manager'));

create policy "whatsapp logs visible by admin staff manager" on public.whatsapp_logs for select using (public.current_profile_role() in ('admin', 'staff', 'manager'));
create policy "clinic users create whatsapp logs" on public.whatsapp_logs for insert with check (public.current_profile_role() in ('admin', 'staff', 'manager', 'doctor'));

create policy "whatsapp templates visible by clinic users" on public.whatsapp_templates for select using (public.current_profile_role() in ('admin', 'staff', 'manager', 'doctor'));
create policy "admin staff manage whatsapp templates" on public.whatsapp_templates for insert with check (public.current_profile_role() in ('admin', 'staff'));
create policy "admin staff update whatsapp templates" on public.whatsapp_templates for update using (public.current_profile_role() in ('admin', 'staff')) with check (public.current_profile_role() in ('admin', 'staff'));
create policy "admins delete whatsapp templates" on public.whatsapp_templates for delete using (public.is_admin());

insert into public.doctors (id, full_name, specialty, phone, email) values
('00000000-0000-0000-0000-000000000101', 'د. سارة العتيبي', 'تغذية علاجية', '966501111111', 'sara@clinic.test'),
('00000000-0000-0000-0000-000000000102', 'د. نورة القحطاني', 'تغذية رياضية', '966502222222', 'nora@clinic.test'),
('00000000-0000-0000-0000-000000000103', 'د. لينا الحربي', 'السمنة والنحافة', '966503333333', 'lina@clinic.test')
on conflict do nothing;

insert into public.services (id, name, duration_minutes, price) values
('00000000-0000-0000-0000-000000000201', 'استشارة تغذية أولى', 45, 250),
('00000000-0000-0000-0000-000000000202', 'متابعة شهرية', 30, 160),
('00000000-0000-0000-0000-000000000203', 'خطة تغذية رياضية', 50, 320),
('00000000-0000-0000-0000-000000000204', 'قياسات وتحليل جسم', 20, 90)
on conflict do nothing;

insert into public.patients (id, full_name, phone, gender, notes, needs_follow_up, last_visit_at) values
('00000000-0000-0000-0000-000000000301', 'ريم خالد', '966551234567', 'female', 'تحتاج متابعة بعد أسبوعين', true, null),
('00000000-0000-0000-0000-000000000302', 'محمد العلي', '966552345678', 'male', null, false, current_date - interval '10 days'),
('00000000-0000-0000-0000-000000000303', 'أمل منصور', '966553456789', 'female', null, false, current_date - interval '14 days'),
('00000000-0000-0000-0000-000000000304', 'عبدالله سالم', '966554567890', 'male', 'يرغب بخطة رياضية', true, null)
on conflict do nothing;

insert into public.appointments (patient_id, doctor_id, service_id, appointment_date, appointment_time, status, notes) values
('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201', current_date, '09:00', 'confirmed', 'الحضور قبل الموعد بعشر دقائق'),
('00000000-0000-0000-0000-000000000302', '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000202', current_date, '10:30', 'attended', 'متابعة وزن'),
('00000000-0000-0000-0000-000000000303', '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000204', current_date, '12:00', 'pending', null),
('00000000-0000-0000-0000-000000000304', '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000203', current_date, '14:00', 'cancelled', 'طلب إعادة جدولة')
on conflict do nothing;

insert into public.whatsapp_templates (id, name, category, body) values
('00000000-0000-0000-0000-000000000401', 'تأكيد موعد', 'appointment', 'مرحبًا {{patient_name}}
تم تأكيد موعدك في {{clinic_name}}
التاريخ: {{appointment_date}}
الوقت: {{appointment_time}}
الطبيب: {{doctor_name}}
الخدمة: {{service_name}}
يرجى الحضور قبل الموعد بـ 10 دقائق.'),
('00000000-0000-0000-0000-000000000402', 'تذكير قبل الموعد', 'reminder', 'تذكير لطيف {{patient_name}} بموعدك في {{clinic_name}} بتاريخ {{appointment_date}} الساعة {{appointment_time}} مع {{doctor_name}}.'),
('00000000-0000-0000-0000-000000000403', 'ملخص تقرير للإدارة', 'report', 'ملخص {{report_period}}
إجمالي المواعيد: {{total_appointments}}
الحضور: {{attended_count}}
الغياب: {{no_show_count}}
الإلغاءات: {{cancelled_count}}
نسبة الالتزام: {{commitment_rate}}%')
on conflict do nothing;
