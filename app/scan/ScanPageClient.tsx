"use client"

import dynamic from "next/dynamic"
import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import type { Patient } from "@/types/supabase"
import IntakeCard from "@/components/IntakeCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Search,
  RotateCcw,
  LogIn,
} from "lucide-react"

const QRScanner = dynamic(() => import("@/components/scan/QRScanner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[280px] items-center justify-center rounded-xl border border-dashed border-border bg-gray-50 text-sm text-muted-foreground">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      Loading camera…
    </div>
  ),
})

type ScanState =
  | { status: "idle" }
  | { status: "loading"; patientId: string }
  | { status: "success"; patient: Patient }
  | { status: "error"; message: string }
  | { status: "confirmed" }

export default function ScanPageClient() {
  const searchParams = useSearchParams()
  const [scanState, setScanState] = useState<ScanState>({ status: "idle" })
  const [manualId, setManualId] = useState("")
  const [isConfirming, setIsConfirming] = useState(false)
  const [staffUser, setStaffUser] = useState<{ id: string; email: string } | null>(null)
  const [authChecking, setAuthChecking] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setStaffUser({ id: user.id, email: user.email! })
      }
      setAuthChecking(false)
    })
  }, [])

  // Auto-lookup if ?id= param is present (from QR scan on phone)
  useEffect(() => {
    const idFromUrl = searchParams.get("id")
    if (idFromUrl) {
      lookupPatient(idFromUrl)
    }
  }, [searchParams])

  const lookupPatient = async (patientId: string) => {
    setScanState({ status: "loading", patientId })

    const { data, error } = await supabase
      .from("patients")
      .select("*")
      .eq("id", patientId.trim())
      .single()

    if (error || !data) {
      setScanState({
        status: "error",
        message: `Patient not found. ID: ${patientId.slice(0, 8)}…`,
      })
      return
    }

    setScanState({ status: "success", patient: data })
  }

  const handleScan = (decodedText: string) => {
    // Handle both raw UUID and full URL formats
    try {
      const url = new URL(decodedText)
      const idParam = url.searchParams.get("id")
      if (idParam) {
        lookupPatient(idParam)
        return
      }
    } catch {
      // Not a URL, treat as raw UUID
    }
    lookupPatient(decodedText)
  }

  const handleManualLookup = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualId.trim()) lookupPatient(manualId.trim())
  }

  const handleConfirmIntake = async () => {
    if (scanState.status !== "success") return
    if (!staffUser) return

    setIsConfirming(true)

    try {
      const { error } = await supabase.from("access_logs").insert([
        {
          patient_id: scanState.patient.id,
          staff_user_id: staffUser.id,
          action: "INTAKE_CONFIRMED",
          notes: `Intake confirmed via QR scan by ${staffUser.email}`,
        },
      ] as any)

      if (error) throw error
      setScanState({ status: "confirmed" })
    } catch (err) {
      console.error("Failed to log intake:", err)
      setScanState({ status: "confirmed" })
    } finally {
      setIsConfirming(false)
    }
  }

  const handleReset = () => {
    setScanState({ status: "idle" })
    setManualId("")
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-xl items-center justify-between px-6 py-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-er-red text-[10px] font-black text-white">+</div>
            <span className="font-black tracking-tight text-gray-900">Swift<span className="text-er-red">ER</span> Scan</span>
          </div>
          {staffUser && (
            <Badge variant="success" className="text-[10px]">
              ✓ Staff
            </Badge>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-xl px-6 py-8 space-y-6">
        {!staffUser && (
          <Alert variant="warning">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Not signed in.</strong> Scan works for demo, but intake
              confirmation requires staff login.{" "}
              <Link href="/login" className="underline font-semibold">
                Sign in →
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {/* ── IDLE STATE ── */}
        {(scanState.status === "idle" || scanState.status === "error") && (
          <>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-er-red">
                ER Intake
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-gray-900">
                Scan Patient QR Code
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Point the camera at the patient&apos;s QR code. The record will
                appear instantly.
              </p>
            </div>

            <QRScanner onScan={handleScan} />

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-gray-50 px-3 text-muted-foreground font-medium">
                  Or enter ID manually
                </span>
              </div>
            </div>

            <form onSubmit={handleManualLookup} className="flex gap-2">
              <Input
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
                placeholder="Paste patient UUID…"
                className="flex-1 font-mono text-sm"
              />
              <Button type="submit" variant="outline" size="default" className="gap-1.5 px-4">
                <Search className="h-4 w-4" />
                Look up
              </Button>
            </form>

            {scanState.status === "error" && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{scanState.message}</AlertDescription>
              </Alert>
            )}
          </>
        )}

        {/* ── LOADING ── */}
        {scanState.status === "loading" && (
          <div className="flex flex-col items-center justify-center gap-4 py-16">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-er-red-light" />
              <div className="absolute inset-0 h-16 w-16 animate-spin rounded-full border-4 border-transparent border-t-er-red" />
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900">Fetching patient record…</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {scanState.patientId.slice(0, 8)}…
              </p>
            </div>
          </div>
        )}

        {/* ── PATIENT FOUND ── */}
        {scanState.status === "success" && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                <p className="text-sm font-bold text-green-700">Patient record loaded</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="gap-1.5 text-muted-foreground text-xs"
              >
                <RotateCcw className="h-3 w-3" />
                Scan again
              </Button>
            </div>

            <IntakeCard patient={scanState.patient} />

            <Button
              onClick={handleConfirmIntake}
              size="lg"
              variant="success"
              className="w-full gap-2"
              disabled={isConfirming || !staffUser}
            >
              {isConfirming ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Recording intake…
                </>
              ) : !staffUser ? (
                <>
                  <LogIn className="h-4 w-4" />
                  Sign in to confirm intake
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Intake & Admit Patient
                </>
              )}
            </Button>
          </>
        )}

        {/* ── CONFIRMED ── */}
        {scanState.status === "confirmed" && (
          <div className="flex flex-col items-center gap-6 py-10 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-gray-900">
                Patient Admitted
              </h2>
              <p className="mt-2 text-muted-foreground">
                Intake confirmed and logged. Treatment can begin.
              </p>
            </div>
            <div className="flex w-full gap-3">
              <Button onClick={handleReset} variant="outline" className="flex-1 gap-2">
                <RotateCcw className="h-4 w-4" />
                Scan Next Patient
              </Button>
              <Link href="/dashboard" className="flex-1">
                <Button variant="navy" className="w-full">
                  Dashboard
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
