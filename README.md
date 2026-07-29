# ResuAI — Full-Stack AI Resume Platform

![License](https://img.shields.io/badge/license-MIT-blue.svg) ![Language](https://img.shields.io/badge/language-TypeScript-informational.svg) ![Last Commit](https://img.shields.io/github/last-commit/Alaashamel/resudy-ai)


AI-powered resume analysis, cover letters, interview prep, job tracking & resume builder.  
Built with **Next.js 14 · Supabase · Anthropic Claude · TypeScript · Recharts**.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS + CSS Variables |
| Database | Supabase (PostgreSQL + Auth + RLS) |
| AI | Anthropic Claude API (server-side, secure) |
| Charts | Recharts |
| Auth | Supabase Auth (Email + Google + GitHub OAuth) |

---

## Features

- 🧠 **AI Resume Analyzer** — 6-score analysis (Overall, ATS, Job Match, Role Fit, Readability, Impact), keyword gap, section grading, saved to DB
- 📊 **Analytics Dashboard** — Score trends, skills vs market, job pipeline charts, history table
- ✉️ **Cover Letter Generator** — AI-written, tone-controlled, saved to DB with version history
- 🎤 **Interview Prep Studio** — AI questions + real-time answer scoring with session tracking
- 📋 **Job Application Tracker** — Full CRUD Kanban with AI next-step suggestions, persisted to DB
- 🔨 **Resume Builder** — Live-preview editor with AI summary improvement
- 💡 **Recommendations** — Certifications, skills, roles, rewrites with confidence scores
- 💳 **Pricing** — Free / Pro / Premium tiers

---

## Quick Start

### 1. Get API Keys

**Anthropic:**
- Go to https://console.anthropic.com/
- Create an API key

**Supabase:**
- Go to https://supabase.com/ → New Project
- Settings → API → copy `URL`, `anon key`, `service_role key`

### 2. Set Up Database

In Supabase Dashboard → **SQL Editor** → paste and run the entire contents of `supabase/schema.sql`

Enable these Auth providers if needed:
- Dashboard → Authentication → Providers → Enable Google / GitHub

### 3. Configure Environment

```bash
cp .env.local .env.local.bak   # back up
```

Edit `.env.local`:
```env
ANTHROPIC_API_KEY=sk-ant-api03-...
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Install & Run

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll be redirected to /login.

---

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add all 5 environment variables in:  
Vercel Dashboard → Project → Settings → Environment Variables

Update Supabase:  
Dashboard → Authentication → URL Configuration → add your Vercel URL to "Redirect URLs"

---

## Project Structure

```
resuai/
├── app/
│   ├── (auth)/              # Login + Signup pages
│   ├── (dashboard)/         # All protected app pages
│   │   ├── dashboard/
│   │   ├── analyzer/
│   │   ├── cover-letter/
│   │   ├── interview/
│   │   ├── job-tracker/
│   │   ├── resume-builder/
│   │   ├── recommendations/
│   │   └── pricing/
│   ├── api/
│   │   ├── analyze/         # AI proxy route (keeps key server-side)
│   │   ├── analyses/        # CRUD for resume analyses
│   │   ├── jobs/            # CRUD for job applications
│   │   ├── cover-letters/   # CRUD for cover letters
│   │   └── profile/         # User profile
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                  # Card, Btn, Ring, Tag, PBar, Modal, etc.
│   └── layout/              # DashboardShell (sidebar + topbar)
├── features/                # Feature modules (one per page)
├── lib/
│   ├── ai.ts                # All Claude API calls
│   └── supabase/            # Browser + Server + Middleware clients
├── supabase/
│   └── schema.sql           # Full DB schema with RLS policies
├── types/index.ts
└── utils/constants.ts
```

---

## Resume Bullet for Your CV

```
ResuAI — Full-Stack AI SaaS Platform              github.com/you/resuai
• Built production-grade SaaS with Next.js 14, TypeScript, Supabase, and Anthropic Claude API
• Implemented secure server-side AI with 6 REST API routes, Row-Level Security, and OAuth auth
• Designed 8 feature modules: resume analysis, cover letters, interview prep, job tracking, analytics
• Engineered real-time data visualizations with Recharts (score trends, radar, pie, bar charts)
• Deployed on Vercel with env-secured keys; Supabase PostgreSQL with RLS for data isolation
Tech: Next.js 14, TypeScript, Supabase, PostgreSQL, Anthropic Claude, Recharts, Tailwind CSS
```
