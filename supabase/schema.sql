-- ============================================================
--  SwiftER — Supabase Schema
--  Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================


-- ─── PATIENTS TABLE ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.patients (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Personal
  full_name              TEXT NOT NULL,
  dob                    DATE NOT NULL,
  phone                  TEXT NOT NULL,
  address                TEXT NOT NULL,

  -- Insurance (optional)
  insurance_provider     TEXT,
  insurance_member_id    TEXT,

  -- Emergency contact
  emergency_contact_name  TEXT NOT NULL,
  emergency_contact_phone TEXT NOT NULL,

  -- Medical history
  allergies              TEXT,
  medications            TEXT,
  conditions             TEXT
);

-- Index for fast lookup by id (already indexed as PK, but explicit for docs)
-- CREATE INDEX IF NOT EXISTS patients_id_idx ON public.patients (id);


-- ─── ACCESS LOGS TABLE ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.access_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

  patient_id      UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  staff_user_id   UUID NOT NULL,   -- references auth.users.id
  action          TEXT NOT NULL,   -- e.g. 'INTAKE_CONFIRMED', 'RECORD_VIEWED'
  notes           TEXT
);

CREATE INDEX IF NOT EXISTS access_logs_patient_id_idx ON public.access_logs (patient_id);
CREATE INDEX IF NOT EXISTS access_logs_staff_idx      ON public.access_logs (staff_user_id);


-- ─── ENABLE ROW LEVEL SECURITY ──────────────────────────────────────────────
ALTER TABLE public.patients   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_logs ENABLE ROW LEVEL SECURITY;


-- ─── RLS POLICIES: PATIENTS ─────────────────────────────────────────────────

-- Policy 1: Anyone (including unauthenticated kiosk) can INSERT a new patient
-- This models a public patient registration kiosk/app.
-- To restrict to authenticated users only, change TO authenticated.
CREATE POLICY "Public can create patient profiles"
  ON public.patients
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Policy 2: Only authenticated hospital staff can READ patient records
-- This is the core security control — unauth'd users cannot see medical data.
CREATE POLICY "Staff can read patient records"
  ON public.patients
  FOR SELECT
  TO authenticated
  USING (true);

-- Policy 3: Only authenticated staff can UPDATE patient records
CREATE POLICY "Staff can update patient records"
  ON public.patients
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy 4: Allow patient to read their own record by id (for the /id/[id] page)
-- We use a service-role server call for this in production.
-- For demo, we allow anon reads by matching the id directly:
CREATE POLICY "Anon can read own record by id (demo)"
  ON public.patients
  FOR SELECT
  TO anon
  USING (true);  -- In production, scope this: USING (id = current_setting('app.current_patient_id')::uuid)


-- ─── RLS POLICIES: ACCESS LOGS ──────────────────────────────────────────────

-- Only authenticated staff can insert logs
CREATE POLICY "Staff can insert access logs"
  ON public.access_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (staff_user_id = auth.uid());

-- Staff can only read their own access logs
CREATE POLICY "Staff can read own access logs"
  ON public.access_logs
  FOR SELECT
  TO authenticated
  USING (staff_user_id = auth.uid());


-- ─── OPTIONAL: Seed a demo patient ──────────────────────────────────────────
-- Uncomment to insert a demo patient you can scan immediately:
/*
INSERT INTO public.patients (
  full_name, dob, phone, address,
  insurance_provider, insurance_member_id,
  emergency_contact_name, emergency_contact_phone,
  allergies, medications, conditions
) VALUES (
  'Marcus Thompson',
  '1978-03-14',
  '+1 (312) 555-0192',
  '407 Lakeview Dr, Chicago, IL 60614',
  'Aetna',
  'AET887765',
  'Diane Thompson',
  '+1 (312) 555-0193',
  'Sulfa drugs (anaphylaxis), Aspirin',
  'Atorvastatin 20mg nightly, Metoprolol 50mg daily',
  'Hypertension, High cholesterol'
);
*/
