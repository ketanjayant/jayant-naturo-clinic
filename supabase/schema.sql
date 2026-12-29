-- =============================================================================
-- Jayant Naturo Clinic — Supabase Database Schema & Row Level Security (RLS)
-- =============================================================================
-- Run this script in your Supabase Project -> SQL Editor.
-- It creates all required tables, constraints, indexes, RLS policies, and
-- initial clinic/service seed data (with zero fake reviews or fake ratings).
-- =============================================================================

-- Enable pgcrypto for gen_random_uuid()
create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Helper: Admin check
--    By default, any authenticated user listed in `admin_users` is treated
--    as an authorised clinic administrator. After creating your admin account
--    in Supabase Authentication -> Users, insert its email/UUID into
--    `public.admin_users` (see bottom of this file).
-- -----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admins can view admin_users" on public.admin_users;
create policy "Admins can view admin_users"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- -----------------------------------------------------------------------------
-- 2. Table: appointments
-- -----------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  appointment_reference text unique not null,
  patient_name text not null check (char_length(trim(patient_name)) >= 2),
  mobile_number text not null check (char_length(trim(mobile_number)) >= 10),
  age integer not null check (age >= 1 and age <= 120),
  gender text check (gender in ('Male', 'Female', 'Other', 'Prefer not to say') or gender is null or gender = ''),
  service text not null,
  preferred_date date not null,
  preferred_time text not null,
  message text,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_appointments_created_at on public.appointments(created_at desc);
create index if not exists idx_appointments_status on public.appointments(status);
create index if not exists idx_appointments_preferred_date on public.appointments(preferred_date);

alter table public.appointments enable row level security;

-- Public visitors may ONLY insert appointment requests securely (status forced Pending)
drop policy if exists "Public can submit pending appointments" on public.appointments;
create policy "Public can submit pending appointments"
  on public.appointments
  for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and char_length(trim(patient_name)) >= 2
    and char_length(trim(mobile_number)) >= 10
    and age >= 1 and age <= 120
  );

-- Only authorised admins can read, update, or delete appointments
drop policy if exists "Admins can view all appointments" on public.appointments;
create policy "Admins can view all appointments"
  on public.appointments
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update appointments" on public.appointments;
create policy "Admins can update appointments"
  on public.appointments
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete appointments" on public.appointments;
create policy "Admins can delete appointments"
  on public.appointments
  for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 3. Table: reviews
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (char_length(trim(display_name)) >= 2 and char_length(trim(display_name)) <= 80),
  rating integer not null check (rating >= 1 and rating <= 5),
  review_text text not null check (char_length(trim(review_text)) >= 5 and char_length(trim(review_text)) <= 1000),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_status on public.reviews(approval_status);
create index if not exists idx_reviews_created_at on public.reviews(created_at desc);

alter table public.reviews enable row level security;

-- Public visitors can ONLY view approved reviews
drop policy if exists "Public can view approved reviews" on public.reviews;
create policy "Public can view approved reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (approval_status = 'approved' or public.is_admin());

-- Public visitors can submit new reviews (forced to 'pending' for admin moderation)
drop policy if exists "Public can submit pending reviews" on public.reviews;
create policy "Public can submit pending reviews"
  on public.reviews
  for insert
  to anon, authenticated
  with check (
    approval_status = 'pending'
    and rating >= 1 and rating <= 5
    and char_length(trim(display_name)) >= 2
    and char_length(trim(review_text)) >= 5
  );

-- Only authorised admins can update or delete reviews
drop policy if exists "Admins can update reviews" on public.reviews;
create policy "Admins can update reviews"
  on public.reviews
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete reviews" on public.reviews;
create policy "Admins can delete reviews"
  on public.reviews
  for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. Table: services
-- -----------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  service_name text not null unique,
  description text not null,
  details text,
  image_url text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_active_order on public.services(is_active, sort_order);

alter table public.services enable row level security;

-- Public can only view active services; admins can view all services
drop policy if exists "Public can view active services" on public.services;
create policy "Public can view active services"
  on public.services
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert services" on public.services;
create policy "Admins can insert services"
  on public.services
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update services" on public.services;
create policy "Admins can update services"
  on public.services
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete services" on public.services;
create policy "Admins can delete services"
  on public.services
  for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. Table: clinic_settings (single public configuration row + editable content)
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_settings (
  id integer primary key default 1 check (id = 1),
  clinic_name text not null,
  tagline text not null default 'Natural Healing, Holistic Wellness',
  hero_subtitle text not null default 'Experience personalised healthcare through naturopathy, yoga therapy and natural wellness practices.',
  about_heading text not null default 'About Jayant Naturo Clinic',
  about_description text not null default 'Jayant Naturo Clinic is dedicated to promoting health and wellness through natural healing approaches, naturopathy, yoga therapy and holistic lifestyle management. Our aim is to provide personalised care with a focus on improving overall well-being and quality of life.',
  doctor_name text not null,
  doctor_role text not null default 'Naturopathy & Holistic Wellness Practitioner',
  qualifications text not null,
  phone_number text not null,
  whatsapp_number text not null,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  profile_photo_url text not null,
  clinic_hours text not null default 'Mon – Sat: 9:00 AM – 2:00 PM & 4:00 PM – 7:00 PM | Sun: By Appointment',
  updated_at timestamptz not null default now()
);

alter table public.clinic_settings enable row level security;

-- Public can read clinic settings
drop policy if exists "Public can read clinic settings" on public.clinic_settings;
create policy "Public can read clinic settings"
  on public.clinic_settings
  for select
  to anon, authenticated
  using (true);

-- Only admins can insert/update clinic settings
drop policy if exists "Admins can insert clinic settings" on public.clinic_settings;
create policy "Admins can insert clinic settings"
  on public.clinic_settings
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update clinic settings" on public.clinic_settings;
create policy "Admins can update clinic settings"
  on public.clinic_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. Seed Data: clinic_settings
-- -----------------------------------------------------------------------------
insert into public.clinic_settings (
  id,
  clinic_name,
  tagline,
  hero_subtitle,
  about_heading,
  about_description,
  doctor_name,
  doctor_role,
  qualifications,
  phone_number,
  whatsapp_number,
  address,
  latitude,
  longitude,
  profile_photo_url,
  clinic_hours
) values (
  1,
  'Jayant Naturo Clinic',
  'Natural Healing, Holistic Wellness',
  'Experience personalised healthcare through naturopathy, yoga therapy and natural wellness practices.',
  'About Jayant Naturo Clinic',
  'Jayant Naturo Clinic is dedicated to promoting health and wellness through natural healing approaches, naturopathy, yoga therapy and holistic lifestyle management. Our aim is to provide personalised care with a focus on improving overall well-being and quality of life.',
  'DR. K.K. JAYANT',
  'Naturopathy & Holistic Wellness Practitioner',
  'BNYS, CMS AND ED, CCT',
  '9520099231',
  '+91 9520099231',
  'Mohalla Bhoor Vala, JIC Road, Bugrasi, Bulandshahr, Uttar Pradesh, India – 245403',
  28.6118259,
  78.1444880,
  '/images/doctor-jayant.png',
  'Mon – Sat: 9:00 AM – 2:00 PM & 4:00 PM – 7:00 PM | Sun: By Appointment'
)
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 7. Seed Data: 12 Editable Clinic Services
-- -----------------------------------------------------------------------------
insert into public.services (service_name, description, details, image_url, is_active, sort_order) values
  (
    'Naturopathy Treatment',
    'Individualised natural healthcare plans focused on supporting the body''s innate restorative capacity using gentle non-invasive modalities.',
    'Consultations assess daily habits, digestion, sleep, stress levels and physical comfort. Supportive natural modalities such as hydro-based care, mud packs, herbal compresses and lifestyle adjustments are recommended according to each patient''s needs.',
    '/images/svc-naturopathy.jpg',
    true, 1
  ),
  (
    'Cupping Therapy',
    'Traditional suction-based wellness therapy designed to promote local circulation, relieve muscular tightness and encourage relaxation.',
    'Conducted in a clean, hygienic clinical environment using sanitised therapy cups. Often incorporated as supportive care for shoulder tension, back stiffness and general muscular fatigue.',
    '/images/svc-cupping.jpg',
    true, 2
  ),
  (
    'Dry Needling',
    'Targeted musculoskeletal technique addressing myofascial trigger points to support muscular comfort and healthy range of motion.',
    'Performed carefully following an individual physical assessment using sterile single-use supplies. Commonly paired with corrective stretching and movement guidance.',
    '/images/svc-dry-needling.jpg',
    true, 3
  ),
  (
    'Yoga Therapy',
    'Structured therapeutic postures, breathwork (pranayama) and guided relaxation tailored to age, mobility and personal wellness goals.',
    'One-on-one and guided therapeutic yoga routines designed to improve flexibility, posture, respiratory comfort, joint mobility and everyday stress resilience.',
    '/images/svc-yoga-therapy.jpg',
    true, 4
  ),
  (
    'Acupuncture',
    'Holistic meridian-based practice aimed at supporting balance, relaxation and natural comfort alongside lifestyle guidance.',
    'Calm, sterile sessions thoughtfully planned after listening to your health history and symptoms. Offered as supportive complementary care without invasive procedures.',
    '/images/svc-acupuncture.jpg',
    true, 5
  ),
  (
    'Pain Management',
    'Conservative, non-surgical supportive care for back, neck, knee and joint discomfort combining natural therapies and mobility work.',
    'Each plan focuses on identifying contributing postural or lifestyle factors while using gentle manual care, targeted therapies and home exercise guidance to support daily comfort.',
    '/images/svc-pain-management.jpg',
    true, 6
  ),
  (
    'Physiotherapy & Rehabilitation Support',
    'Guided functional movement, strengthening and recovery support to help improve mobility, balance and confidence in daily activity.',
    'Suitable for individuals seeking structured rehabilitation exercises, post-discomfort conditioning, joint mobility drills and ergonomic posture support.',
    '/images/svc-physiotherapy.jpg',
    true, 7
  ),
  (
    'Fasting Therapy',
    'Supervised, safe and mindful dietary rest protocols rooted in naturopathic principles to support digestive balance and vitality.',
    'Recommendations are always personalised based on age, health status and routine. Never generic or extreme—patients receive clear preparation and gentle refeeding guidance.',
    '/images/svc-fasting-therapy.jpg',
    true, 8
  ),
  (
    'Diet & Nutrition Guidance',
    'Practical, whole-food Indian nutrition planning aligned with seasonal ingredients, digestion and sustainable daily habits.',
    'Rather than restrictive crash diets, patients receive realistic meal patterns emphasizing wholesome plant-rich foods, hydration and mindful eating habits.',
    '/images/svc-diet-nutrition.jpg',
    true, 9
  ),
  (
    'Lifestyle Management',
    'Holistic coaching across sleep hygiene, stress reduction, daily rhythm (dinacharya) and sustainable wellness habits.',
    'A calm, step-by-step approach to help working professionals, families and seniors establish balanced routines that support long-term well-being.',
    '/images/svc-lifestyle.jpg',
    true, 10
  ),
  (
    'Manual Therapy',
    'Hands-on gentle soft tissue and joint mobilisation techniques aimed at easing stiffness and improving functional comfort.',
    'Tailored to patient comfort level and combined with simple home care stretches so improvements carry over into everyday movement.',
    '/images/svc-manual-therapy.jpg',
    true, 11
  ),
  (
    'Natural Wellness Consultation',
    'A comprehensive, unhurried first visit to discuss your health concerns, daily routine and personalised natural care roadmap.',
    'Ideal for anyone new to naturopathy or seeking thoughtful, patient-centred guidance on preventive wellness and holistic self-care.',
    '/images/svc-consultation.jpg',
    true, 12
  )
on conflict (service_name) do nothing;

-- =============================================================================
-- 8. POST-SETUP: Grant Admin Access
--    1. Go to Supabase Dashboard -> Authentication -> Users -> Add user
--       (create your clinic admin email & strong password).
--    2. Copy that user's UUID and run:
--
--    insert into public.admin_users (user_id, email)
--    values ('YOUR-AUTH-USER-UUID-HERE', 'your-admin-email@example.com');
-- =============================================================================
