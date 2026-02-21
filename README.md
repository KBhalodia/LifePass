# SwiftER — QR-Based ER Intake System

A full-stack hackathon prototype built with **Next.js 14**, **Supabase**, **Tailwind CSS**, and **shadcn/ui**.

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- A free [Supabase](https://supabase.com) account

---

## 1 — Terminal Setup

Run these commands **in order** from your project root:

```bash
# 1. Install all dependencies
npm install

# 2. (Optional) Add @supabase/ssr for server-side auth
npm install @supabase/ssr
```

---

## 2 — Supabase Setup

### 2a. Create a project
1. Go to [supabase.com](https://supabase.com) → New Project
2. Choose a region close to you
3. Copy your **Project URL** and **anon public key** from:
   `Settings → API → Project URL & Project API keys`

### 2b. Run the schema
1. In Supabase Dashboard → **SQL Editor** → New Query
2. Paste the entire contents of `supabase/schema.sql`
3. Click **Run**

### 2c. Create a staff user (for hospital login)
1. Supabase Dashboard → **Authentication → Users**
2. Click **Add User** → enter an email + password
3. Use these credentials at `/login`

---

## 3 — Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 4 — Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 5 — Pages & Routes

| Route | Who | Purpose |
|---|---|---|
| `/` | Anyone | Landing page |
| `/create` | Patient | Fill in profile, generate QR |
| `/id/[id]` | Patient | View + download/print QR code |
| `/login` | Staff | Hospital staff authentication |
| `/dashboard` | Staff (auth) | Overview + recent scans |
| `/scan` | Staff (auth) | QR scanner + intake card |

---

## 6 — Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Or connect your GitHub repo to Vercel and add env vars in:
`Project → Settings → Environment Variables`

---

## 7 — Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Database + Auth | Supabase (PostgreSQL) |
| QR Generation | `qrcode` npm package |
| QR Scanning | `html5-qrcode` npm package |
| Forms | `react-hook-form` + `zod` |
| Deployment | Vercel + Supabase hosted |

---

## 8 — Security Design

- **QR codes contain only a UUID** — no medical data is ever embedded
- **RLS enforced**: unauthenticated users can create profiles but cannot read them
- **Staff-only reads**: only authenticated Supabase users can fetch patient records
- **Audit log**: every intake confirmation is written to `access_logs` with staff ID + timestamp

---

## Hackathon Prototype
Not for clinical use. No HIPAA compliance. Build on this foundation to add encryption at rest, proper consent flows, and EHR integration.
