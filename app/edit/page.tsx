"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle2, AlertCircle, User, Phone, Heart, ShieldCheck, ArrowLeft } from "lucide-react"
import Link from "next/link"

const patientSchema = z.object({
  full_name: z.string().min(2, "Full name is required"),
  dob: z.string().min(1, "Date of birth is required"),
  phone: z.string().min(7, "Phone number is required"),
  address: z.string().min(5, "Address is required"),
  blood_type: z.string().optional(),
  insurance_provider: z.string().min(1, "Insurance provider is required"),
  insurance_member_id: z.string().min(1, "Insurance member ID is required"),
  emergency_contact_name: z.string().min(2, "Emergency contact name is required"),
  emergency_contact_phone: z.string().min(7, "Emergency contact phone is required"),
  emergency_contact_relationship: z.string().min(2, "Emergency contact relationship is required"),
  allergies: z.string().min(1, "Please enter allergies or write 'None'"),
  medications: z.string().min(1, "Please enter medications or write 'None'"),
  conditions: z.string().min(1, "Please enter conditions or write 'None'"),
})

type PatientFormData = z.infer<typeof patientSchema>

function Field({
  label,
  required,
  error,
  optional,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  optional?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label>
          {label}
          {required && <span className="ml-1" style={{ color: "#1B4079" }}>*</span>}
        </Label>
        {optional && (
          <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
            Optional
          </span>
        )}
      </div>
      {children}
      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#1B4079" }}>
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  )
}

function SectionHeader({ icon, title, step }: { icon: React.ReactNode; title: string; step: string }) {
  return (
    <div className="flex items-center gap-3 pb-4 pt-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: "#85c2df", color: "#1B4079" }}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{step}</p>
        <p className="font-bold text-gray-900">{title}</p>
      </div>
    </div>
  )
}

export default function EditProfilePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [patientId, setPatientId] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
  })

  useEffect(() => {
    const loadPatient = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/login")
        return
      }

      const { data: patientData, error } = await supabase
        .from("patients")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()

      if (error || !patientData) {
        router.push("/create")
        return
      }

      setPatientId(patientData.id)

      // Pre-fill form with existing data
      reset({
        full_name: patientData.full_name,
        dob: patientData.dob,
        phone: patientData.phone,
        address: patientData.address,
        blood_type: patientData.blood_type || "",
        insurance_provider: patientData.insurance_provider || "",
        insurance_member_id: patientData.insurance_member_id || "",
        emergency_contact_name: patientData.emergency_contact_name,
        emergency_contact_phone: patientData.emergency_contact_phone,
        emergency_contact_relationship: patientData.emergency_contact_relation || "",
        allergies: patientData.allergies,
        medications: patientData.medications,
        conditions: patientData.conditions,
      })

      setLoading(false)
    }

    loadPatient()
  }, [router, reset])

  const onSubmit = async (data: PatientFormData) => {
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      if (!patientId) throw new Error("Patient ID not found")

      const { error } = await supabase
        .from("patients")
        .update({
          full_name: data.full_name,
          dob: data.dob,
          phone: data.phone,
          address: data.address,
          blood_type: data.blood_type || null,
          insurance_provider: data.insurance_provider,
          insurance_member_id: data.insurance_member_id,
          emergency_contact_name: data.emergency_contact_name,
          emergency_contact_phone: data.emergency_contact_phone,
          emergency_contact_relation: data.emergency_contact_relationship,
          allergies: data.allergies,
          medications: data.medications,
          conditions: data.conditions,
        } as any)
        .eq("id", patientId)

      if (error) throw error

      router.push("/profile")
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to update profile"
      setSubmitError(message)
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "#1B4079" }} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#D7DEDC]">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-6 py-4">
          <Link
            href="/profile"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Link>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded text-[10px] font-black text-white bg-[#1B4079]">
              <Heart className="h-4 w-4" />
            </div>
            <span className="font-bold tracking-tight text-[#1B4079]">LifePass</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-black tracking-tight text-gray-900">Edit Your ER Profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">Update your medical information below.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Personal Info */}
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm space-y-5">
            <SectionHeader icon={<User className="h-4 w-4" />} title="Personal Information" step="Section 01" />
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label="Full Name" required error={errors.full_name?.message}>
                  <Input {...register("full_name")} placeholder="Jane Doe" />
                </Field>
              </div>
              <Field label="Date of Birth" required error={errors.dob?.message}>
                <Input type="date" {...register("dob")} />
              </Field>
              <Field label="Phone Number" required error={errors.phone?.message}>
                <Input type="tel" {...register("phone")} placeholder="+1 (555) 000-0000" />
              </Field>
              <Field label="Blood Type" optional error={errors.blood_type?.message}>
                <select
                  {...register("blood_type")}
                  className="h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select blood type</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address" required error={errors.address?.message}>
                  <Input {...register("address")} placeholder="123 Main St, Chicago, IL 60601" />
                </Field>
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm space-y-5">
            <SectionHeader icon={<Phone className="h-4 w-4" />} title="Emergency Contact" step="Section 02" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Contact Full Name" required error={errors.emergency_contact_name?.message}>
                <Input {...register("emergency_contact_name")} placeholder="John Doe" />
              </Field>
              <Field label="Contact Phone Number" required error={errors.emergency_contact_phone?.message}>
                <Input type="tel" {...register("emergency_contact_phone")} placeholder="+1 (555) 000-0001" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Relationship" required error={errors.emergency_contact_relationship?.message}>
                  <Input {...register("emergency_contact_relationship")} placeholder="Spouse, Parent, Sibling, Friend, etc." />
                </Field>
              </div>
            </div>
          </div>

          {/* Insurance */}
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm space-y-5">
            <SectionHeader icon={<ShieldCheck className="h-4 w-4" />} title="Insurance" step="Section 03" />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Insurance Provider" optional error={errors.insurance_provider?.message}>
                <Input {...register("insurance_provider")} placeholder="Blue Cross Blue Shield" />
              </Field>
              <Field label="Member ID" optional error={errors.insurance_member_id?.message}>
                <Input {...register("insurance_member_id")} placeholder="BCB123456789" />
              </Field>
            </div>
          </div>

          {/* Medical History */}
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm space-y-5">
            <SectionHeader icon={<Heart className="h-4 w-4" />} title="Medical History" step="Section 04" />
            <Field label="Known Allergies" required error={errors.allergies?.message}>
              <Textarea
                {...register("allergies")}
                placeholder={`Examples:\n• Penicillin — anaphylaxis\n• Latex\n\nWrite "None" if no known allergies`}
                rows={4}
              />
            </Field>
            <Field label="Current Medications" required error={errors.medications?.message}>
              <Textarea
                {...register("medications")}
                placeholder={`Examples:\n• Metformin 500mg — twice daily\n\nWrite "None" if not taking any`}
                rows={4}
              />
            </Field>
            <Field label="Medical Conditions" required error={errors.conditions?.message}>
              <Textarea
                {...register("conditions")}
                placeholder={`Examples:\n• Type 2 Diabetes\n• Hypertension\n\nWrite "None" if none`}
                rows={4}
              />
            </Field>
          </div>

          {/* Privacy note */}
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-4">
            <div className="flex gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
              <div>
                <p className="text-sm font-semibold text-blue-900">Your data is protected</p>
                <p className="mt-0.5 text-xs text-blue-700">
                  Your QR code only stores a unique ID — never your medical data. Only authenticated hospital staff can look up your record.
                </p>
              </div>
            </div>
          </div>

          {submitError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Link href="/profile" className="flex-1">
              <Button variant="outline" className="w-full" type="button">
                Cancel
              </Button>
            </Link>
            <Button type="submit" size="lg" className="flex-1 gap-2" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving changes…
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
