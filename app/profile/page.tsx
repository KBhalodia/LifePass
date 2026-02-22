"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import QRCodeDisplay from "@/components/qr/QRCodeDisplay"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle, ArrowLeft, Edit, LogOut, QrCode, Heart } from "lucide-react"
import type { Patient } from "@/types/supabase"

export default function ProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [patient, setPatient] = useState<Patient | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<{ id: string; email: string } | null>(null)

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser()

        if (!authUser) {
          router.push("/signup")
          return
        }

        setUser({ id: authUser.id, email: authUser.email! })

        // Check if user has a patient profile
        const { data: patientData, error: patientError } = await supabase
          .from("patients")
          .select("*")
          .eq("user_id", authUser.id)
          .maybeSingle()

        if (patientError) {
          if (patientError.code === "PGRST116") {
            // No profile found, redirect to create
            router.push("/create")
            return
          }
          throw patientError
        }

        setPatient(patientData)
        setLoading(false)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to load profile"
        setError(message)
        setLoading(false)
      }
    }

    loadProfile()
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/")
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4079]" />
      </div>
    )
  }

  if (error || !patient) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-2xl px-6 py-10">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error || "Profile not found"}</AlertDescription>
          </Alert>
          <div className="mt-4">
            <Link href="/create">
              <Button>Create Profile</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#1B4079]">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg text-white">
              <Heart className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              LifePass
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-white hover:bg-white/10">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-10">
        {/* Welcome section */}
        <div className="mb-8">
          <h1 className="text-2xl font-black tracking-tight text-gray-900">
            Your ER Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as {user?.email}
          </p>
        </div>

        {/* Patient info summary */}
        <div className="mb-8 rounded-xl border border-border bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Profile for
              </p>
              <h2 className="mt-1 text-xl font-black text-gray-900">{patient.full_name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                DOB: {new Date(patient.dob).toLocaleDateString()}
              </p>
              <p className="text-sm text-muted-foreground">
                Phone: {patient.phone}
              </p>
            </div>
            <Link href="/create">
              <Button variant="outline" size="sm" className="gap-2">
                <Edit className="h-4 w-4" />
                Edit Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* QR Code */}
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#1B4079]" />
            <h2 className="text-lg font-bold text-gray-900">Your QR Code</h2>
          </div>
          <QRCodeDisplay patientId={patient.id} patientName={patient.full_name} />
        </div>

        {/* Quick info */}
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-gray-900">Quick Information</h3>
          <div className="space-y-3 text-sm">
            <div>
              <span className="font-medium text-muted-foreground">Emergency Contact: </span>
              <span className="text-gray-900">
                {patient.emergency_contact_name} ({patient.emergency_contact_relation})
              </span>
            </div>
            <div>
              <span className="font-medium text-muted-foreground">Emergency Phone: </span>
              <span className="text-gray-900">{patient.emergency_contact_phone}</span>
            </div>
            {patient.blood_type && (
              <div>
                <span className="font-medium text-muted-foreground">Blood Type: </span>
                <span className="text-gray-900">{patient.blood_type}</span>
              </div>
            )}
            <div>
              <span className="font-medium text-muted-foreground">Insurance: </span>
              <span className="text-gray-900">
                {patient.insurance_provider} ({patient.insurance_member_id})
              </span>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-6">
          <h3 className="mb-3 text-sm font-bold text-blue-900">How to use your QR code</h3>
          <ul className="space-y-2 text-sm text-blue-700">
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              <span>Save the QR image to your phone photos or camera roll</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              <span>Optionally print it and keep it in your wallet</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              <span>When you arrive at an ER, show or present it at the reception desk</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5">•</span>
              <span>Staff will scan it and instantly see your full intake record</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
