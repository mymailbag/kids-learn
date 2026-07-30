-- Kids Learn schema (apply when Supabase is configured)
create extension if not exists "pgcrypto";

create type public.user_role as enum ('student', 'teacher', 'parent', 'super_admin');
create type public.subject_code as enum (
  'english', 'mathematics', 'science', 'french', 'yoruba', 'hausa', 'igbo'
);
create type public.age_band as enum ('4-6', '7-10', '11-15');
create type public.lesson_plan_status as enum ('draft', 'pending_review', 'approved', 'rejected');
create type public.plan_kind as enum ('payg', 'weekly', 'monthly', 'yearly');
create type public.payment_method as enum ('card', 'paypal', 'bitcoin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role public.user_role not null,
  display_name text not null,
  age int,
  age_band public.age_band,
  avatar_url text,
  invite_code text unique,
  created_at timestamptz not null default now()
);

create table public.parent_links (
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  primary key (parent_id, student_id)
);

create table public.teacher_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  bio text not null default '',
  subjects public.subject_code[] not null default '{}',
  showcase jsonb not null default '[]'::jsonb,
  rating_avg numeric(3,1) not null default 0,
  rating_count int not null default 0
);

create table public.lesson_plans (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  subject public.subject_code not null,
  age_band public.age_band not null,
  objectives text not null default '',
  outline text not null default '',
  materials text not null default '',
  status public.lesson_plan_status not null default 'draft',
  admin_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  subject public.subject_code not null,
  booked boolean not null default false
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references public.availability_slots(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id),
  student_id uuid not null references public.profiles(id),
  subject public.subject_code not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled',
  class_code text,
  reminder_confirm_sent_at timestamptz,
  reminder_24h_sent_at timestamptz,
  reminder_1h_sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.session_attendance (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id),
  student_id uuid not null references public.profiles(id),
  booking_id uuid references public.bookings(id),
  live_class_id uuid,
  clock_in_at timestamptz not null,
  clock_out_at timestamptz,
  duration_seconds int
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_role text not null check (reviewer_role in ('student', 'parent')),
  rating int not null check (rating between 1 and 5),
  body text not null default '',
  created_at timestamptz not null default now(),
  unique (teacher_id, reviewer_id)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  plan public.plan_kind not null,
  method public.payment_method not null,
  status text not null default 'active',
  credits int not null default 0,
  starts_at timestamptz not null default now(),
  ends_at timestamptz
);

create table public.homework_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id),
  student_id uuid not null references public.profiles(id),
  subject public.subject_code not null,
  title text not null,
  instructions text not null default '',
  due_at timestamptz not null,
  status text not null default 'assigned',
  submission_text text,
  score numeric,
  feedback text,
  lesson_plan_id uuid references public.lesson_plans(id),
  created_at timestamptz not null default now()
);

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id),
  recipient text not null,
  template text not null,
  subject text not null,
  body text not null,
  status text not null default 'queued',
  sent_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.parent_links enable row level security;
alter table public.teacher_profiles enable row level security;
alter table public.lesson_plans enable row level security;
alter table public.availability_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.session_attendance enable row level security;
alter table public.reviews enable row level security;
alter table public.subscriptions enable row level security;
alter table public.homework_assignments enable row level security;

create policy "profiles_read_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "teacher_profiles_public_read" on public.teacher_profiles for select using (true);
create policy "reviews_public_read" on public.reviews for select using (true);
create policy "slots_public_read" on public.availability_slots for select using (true);
