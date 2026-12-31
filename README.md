# VidyaHQ — Education Institute Management SaaS

**Tagline:** *Smarter Institute Management. Better Learning Outcomes.*

A full-stack Education Institute Management SaaS platform built with Next.js App Router, TypeScript, Tailwind CSS, Radix UI, Framer Motion, Recharts, TanStack Table, Zod, and Supabase PostgreSQL (with Row Level Security).

Supports **four role-based portals**:
1. **Institute Owner / Admin** (`owner`) — Full institute governance, billing, user roles, payroll disbursement, and analytics.
2. **Manager** (`manager`) — Operations across students, teachers, batches, attendance, fees, exams, and reports (restricted from owner-only settings).
3. **Teacher** (`teacher`) — Faculty cockpit for assigned batches, today's classes, attendance marking, exam marks entry, materials, and notices.
4. **Student** (`student`) — Personal portal strictly isolated to the student's own profile, attendance, fees/receipts, exam results, timetable, study materials, and notices.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Radix UI, Lucide Icons, Framer Motion, Recharts, TanStack Table, Sonner
- **Validation & Forms:** Zod, React Hook Form
- **Backend & Security:** Next.js Route Handlers, HMAC-signed HTTP-only cookies, scrypt password hashing, RBAC permission matrix
- **Database & Auth (Production):** Supabase Auth, PostgreSQL, Supabase Storage, Row Level Security (`supabase/schema.sql`)

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note on Windows PowerShell:** If script execution policy blocks `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.

---

## Dual-Mode Runtime (Demo vs. Production Supabase)

VidyaHQ supports explicit runtime modes via `NEXT_PUBLIC_APP_MODE`:

- **`auto` (default):** Activates Supabase PostgreSQL/Auth when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are configured; otherwise launches **Preview Demo Mode** backed by a persistent local JSON store (`.data/vidyahq-db.json`) so every CRUD action persists across refreshes.
- **`supabase` (recommended for production):** Strictly disables demo fallback and fails closed if Supabase credentials are missing.
- **`demo`:** Explicitly runs the illustrative demo workspace.

### Illustrative Demo Credentials (Demo Mode Only)
All demo accounts share password **`VidyaHQ@2026`** (also accessible via quick-launch buttons on `/login`):

| Role | Email |
| :--- | :--- |
| Institute Owner | `arifshekh291172@gmail.com` |
| Manager | `manager@vidyahq.demo` |
| Teacher | `teacher@vidyahq.demo` |
| Student | `student@vidyahq.demo` |

---

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_MODE=auto
SESSION_SECRET=<generate-with-openssl-rand-hex-32>

# Supabase (required for production mode)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Optional Payment Gateways (online checkout stays disabled until set)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Optional Notification Providers
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=arifshekh291172@gmail.com
SMTP_PASS=<your-16-digit-gmail-app-password>
EMAIL_FROM=arifshekh291172@gmail.com
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=
WHATSAPP_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
```

---

## Database Setup (Supabase PostgreSQL)

1. Create a new Supabase project.
2. Open the **SQL Editor** and execute [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates all multi-tenant tables, enums, indexes, unique constraint preventing duplicate `(student_id, batch_id, attendance_date)` records, helper functions, and **Row Level Security policies**.
3. Optionally execute [`supabase/seed.sql`](./supabase/seed.sql) for illustrative starter records.
4. Create a private Storage bucket named `student-documents` for document uploads.
5. In **Authentication → URL Configuration**, add your production domain and `/verify-email`, `/reset-password` redirect URLs.

---

## Quality Checks & Build Commands

```bash
# TypeScript strict type checking
npm run typecheck

# ESLint check
npm run lint

# Production build
npm run build

# Run production server
npm run start
```

---

## Deployment (Vercel)

1. Push the repository to GitHub/GitLab.
2. Import the project into Vercel.
3. Add all environment variables from `.env.example` and set `NEXT_PUBLIC_APP_MODE=supabase`.
4. Deploy. All API routes and server layouts handle SSR cleanly without exposing private server keys.

---

## Project Structure

```text
src/
├── app/
│   ├── api/                 # Protected REST API handlers (auth, overview, students, teachers, batches, attendance, fees, exams, reports, workspace, contact)
│   ├── dashboard/           # Role-adaptive authenticated SaaS portal (16 modules)
│   ├── login/ register/ forgot-password/ reset-password/ verify-email/ verify-otp/
│   ├── globals.css          # Tailwind v4 design tokens, light/dark themes, print CSS
│   ├── layout.tsx           # Inter & Geist Mono fonts, meta color-scheme, skip link
│   └── page.tsx             # Public marketing website
├── components/
│   ├── auth/                # Split-screen AuthShell
│   ├── brand/               # Original geometric VidyaHQ SVG logo
│   ├── dashboard/           # AppShell, SessionProvider, OverviewClient
│   ├── marketing/           # LandingPage & interactive HeroDashboardPreview
│   └── ui/                  # Reusable Button, Badge, Card, Input, Modal, Avatar, ThemeToggle, EmptyState
└── lib/
    ├── auth.ts              # HMAC cookie signing, scrypt hashing, requireApiAuth()
    ├── config.ts            # Mode & integration credential checks
    ├── db.ts                # Persistent local JSON repository (Demo Mode)
    ├── rbac.ts              # Permission matrix & role-specific navigation
    ├── seed-data.ts         # Rich illustrative institute seed data
    ├── supabase/            # SSR & browser Supabase clients
    ├── types.ts             # Domain TypeScript interfaces
    ├── utils.ts             # Formatting, CSV export (injection-safe), grade calc
    └── validators.ts        # Zod validation schemas
supabase/
├── schema.sql               # Full PostgreSQL schema + RLS policies
└── seed.sql                 # Optional starter data
```
