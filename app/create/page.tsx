"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import PatientForm from "@/components/forms/PatientForm"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import { ArrowLeft, ClipboardList, Loader2, AlertCircle, Heart } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function CreatePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuthAndVerification = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push("/signup")
          return
        }

        // Check if user has completed verification
        const verificationStatus = user.user_metadata?.verification_status
        if (verificationStatus !== "verified") {
          router.push("/verify")
          return
        }

        // Check if user already has a profile
        const { data: patientData } = await supabase
          .from("patients")
          .select("id")
          .eq("user_id", user.id)
          .single()

        if (patientData) {
          // User already has a profile, redirect to profile page
          router.push("/profile")
          return
        }

        setLoading(false)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to check authentication"
        setError(message)
        setLoading(false)
      }
    }

    checkAuthAndVerification()
  }, [router])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4079]" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-2xl px-6 py-10">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#D7DEDC]">
      {/* Page header */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-6 py-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Sign Out
          </Link>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded text-[10px] font-black text-white bg-[#1B4079]">
              <Heart className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight text-[#1B4079]">
              LifePass
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-10">
        {/* Title */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#85c2df] text-[#1B4079]">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900">
                Create your ER Profile
              </h1>
            </div>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Fill out your medical information once. We&apos;ll generate a secure QR
            code you can present at any ER — no forms, no delays. Fields marked{" "}
            <span className="font-bold text-[#1B4079]">*</span> are required.
          </p>
        </div>

        {/* The form */}
        <PatientForm />

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Hackathon prototype — not for clinical use
        </p>
      </div>
    </div>
  )
}
