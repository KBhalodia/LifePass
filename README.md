# LifePass 🏥

A hackathon project that gives patients a secure QR code containing their medical profile, so ER staff can instantly access critical information during intake — no paperwork, no delays.

---

## The Problem

When someone arrives at an emergency room unconscious, disoriented, or in critical condition, staff have no fast way to access their medical history, allergies, medications, or emergency contacts. Filling out intake forms wastes precious time.

## The Solution

LifePass lets patients create a secure medical profile once. We generate a personal QR code they can save to their phone or print for their wallet. When they arrive at an ER, staff scan the QR and instantly see everything they need.

---

## Features

- **Patient signup & authentication** via Supabase Auth
- **Identity verification** — selfie + ID photo before profile creation
- **Medical profile form** — allergies, medications, conditions, emergency contacts, insurance
- **QR code generation** — encodes a URL linking to the patient's record
- **Staff scan page** — ER staff scan the QR to pull up the full intake card
- **Access logging** — every scan is logged with staff ID and timestamp
- **Edit profile** — patients can update their info anytime

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Auth & Database:** Supabase (Postgres + Auth + Storage)
- **Styling:** Tailwind CSS + shadcn/ui
- **Forms:** React Hook Form + Zod
- **QR Code:** `qrcode` npm package
- **QR Scanning:** `html5-qrcode`

---

## Project Structure

```
app/
├── page.tsx              # Landing page
├── login/                # Sign in
├── signUp/               # Create account
├── verify/               # Identity verification (selfie + ID)
├── create/               # Create medical profile
├── edit/                 # Edit existing profile
├── profile/              # View profile + QR code
├── scan/                 # Staff QR scanner + intake confirmation
└── dashboard/            # Staff dashboard

components/
├── forms/PatientForm.tsx       # Medical profile form
├── qr/QRCodeDisplay.tsx        # QR code generator
├── scan/QRScanner.tsx          # Camera-based QR scanner
└── IntakeCard.tsx              # Patient info card for staff
```

---

## Notes

- This is a hackathon prototype — **not for clinical use**
- Email confirmation is disabled for demo purposes
- The identity verification step auto-approves for demo (no real ML verification)

---
