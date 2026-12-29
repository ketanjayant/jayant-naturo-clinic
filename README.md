# Jayant Naturo Clinic — Website & Admin Portal

A modern, responsive, Ayurveda-inspired naturopathy and holistic wellness healthcare website built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

## Clinic Details Configured
- **Clinic Name:** Jayant Naturo Clinic
- **Practitioner:** DR. K.K. JAYANT (`BNYS, CMS AND ED, CCT`)
- **Phone / WhatsApp:** `9520099231` / `+91 9520099231`
- **Address:** Mohalla Bhoor Vala, JIC Road, Bugrasi, Bulandshahr, Uttar Pradesh, India – 245403
- **Coordinates:** `28.6118259, 78.1444880`

## Tech Stack
- **Frontend:** React 19 + TypeScript + Vite
- **Styling:** Tailwind CSS v4 (Forest Green `#166534`, Herbal Green `#22C55E`, Pure White `#FFFFFF`, Mint Green `#F0FDF4`, Herbal Gold `#C5A059`, Dark Green `#14532D`)
- **Icons:** Lucide React
- **Backend / Database / Auth:** Supabase (PostgreSQL + Row Level Security + Auth)

## Key Features
1. **Public Healthcare Website (`/`)**
   - Sticky responsive header with custom botanical-medical logo and mobile hamburger menu
   - Full-width sunlit hero section with exact official portrait of DR. K.K. JAYANT
   - About Clinic section with 6 holistic care cards
   - Dedicated Doctor Profile card with exact qualifications and focus areas
   - Editable 12-service responsive grid with detail modal & pre-filled booking trigger
   - Online Appointment Booking system (validation, unique `JNC-YYMMDD-XXXX` reference ID, Pending status, dynamic `encodeURIComponent` WhatsApp handoff)
   - Floating WhatsApp button (`Chat on WhatsApp`) + mobile bottom navigation bar
   - Public Patient Reviews & Testimonials connected to Supabase (no fake reviews, honest empty state, spam honeypot, pending admin moderation)
   - Interactive Google Maps embed with Get Directions, Call Now & WhatsApp buttons
   - Dark green footer with Privacy Policy, Terms & Conditions, and Medical Disclaimer modals

2. **Secure Admin Dashboard (`/admin`)**
   - Supabase Email/Password Authentication + `public.admin_users` RLS role check
   - Overview KPIs (Total, Pending, Confirmed Appointments; Published & Pending Reviews; Average Rating)
   - Appointment Management (search, date/status filters, confirm/complete/cancel/delete, direct WhatsApp message)
   - Patient Review Management (approve, hide, reject, delete)
   - Service Management (add, edit, hide/enable, delete)
   - Doctor Profile, Clinic Info & Website Content Editors

---

## Supabase Setup Instructions

### 1. Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Wait for the database to finish provisioning.

### 2. Run the SQL Schema Script
1. Open your Supabase Dashboard → **SQL Editor**.
2. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql).
3. Click **Run**. This creates:
   - `admin_users`
   - `appointments`
   - `reviews`
   - `services` (seeded with the 12 editable services)
   - `clinic_settings` (seeded with Jayant Naturo Clinic details)
   - All **Row Level Security (RLS)** policies (zero fake reviews added!)

### 3. Create Your Administrator Login
1. In Supabase Dashboard → **Authentication → Users**, click **Add user → Create new user**.
2. Enter your clinic admin email and a strong password, and check **Auto Confirm User**.
3. Copy the new user's **UUID**.
4. In the SQL Editor, run:
   ```sql
   insert into public.admin_users (user_id, email)
   values ('YOUR-AUTH-USER-UUID-HERE', 'your-admin-email@example.com');
   ```
5. You can now log in securely at `/admin`.

### 4. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your **Project URL** and **Anon / Public Key** from **Supabase Dashboard → Project Settings → API**:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
```
> **Security Note:** NEVER place the `service_role` key in frontend code or `.env` files prefixed with `VITE_`.

---

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Deployment
```bash
npm run build
```
The compiled static site outputs to `dist/`. You can deploy it directly to **Vercel**, **Netlify**, or **Cloudflare Pages**:
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the platform's Environment Variables panel.
- Configure SPA rewrite rules so `/admin` resolves to `index.html` (included in `public/_redirects` for Netlify/Cloudflare and `vercel.json` for Vercel).
