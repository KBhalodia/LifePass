import type { Patient } from "@/types/supabase"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  AlertTriangle,
  User,
  Phone,
  MapPin,
  Pill,
  Heart,
  ShieldCheck,
  Clock,
  Stethoscope,
} from "lucide-react"

interface IntakeCardProps {
  patient: Patient
}

function InfoRow({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode
  label: string
  value: string | null | undefined
  highlight?: boolean
}) {
  if (!value) return null
  return (
    <div
      className={`flex gap-3 rounded-lg p-3 ${
        highlight
          ? "border border-er-red/20 bg-er-red-light"
          : "bg-gray-50"
      }`}
    >
      <div
        className={`mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center ${
          highlight ? "text-er-red" : "text-muted-foreground"
        }`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p
          className={`text-[10px] font-bold uppercase tracking-wider ${
            highlight ? "text-er-red" : "text-muted-foreground"
          }`}
        >
          {label}
        </p>
        <p
          className={`mt-0.5 whitespace-pre-line text-sm leading-relaxed ${
            highlight ? "font-semibold text-er-red" : "text-gray-900"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  )
}

export default function IntakeCard({ patient }: IntakeCardProps) {
  const dob = patient.dob
    ? new Date(patient.dob + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Unknown"

  const age = patient.dob
    ? new Date().getFullYear() - new Date(patient.dob + "T00:00:00").getFullYear()
    : null

  const admitTime = new Date(patient.created_at).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  const hasAllergies =
    patient.allergies &&
    patient.allergies.toLowerCase() !== "none" &&
    patient.allergies.trim() !== ""

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-md animate-scale-in">
      {/* Header */}
      <div className="bg-er-navy px-6 py-5 text-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-mono text-[10px] text-gray-500">
                PATIENT ID: {patient.id}
              </p>
              <Badge variant="success" className="text-[10px]">
                ✓ Verified
              </Badge>
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight">
              {patient.full_name}
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              DOB: {dob}
              {age !== null && ` · Age ${age}`}
            </p>
          </div>
          <Stethoscope className="h-6 w-6 flex-shrink-0 text-gray-600" />
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
          <Clock className="h-3 w-3" />
          Profile created: {admitTime}
        </div>
      </div>

      {/* Critical: Allergies always first */}
      {hasAllergies && (
        <div className="border-b border-er-red/20 bg-er-red-light px-6 py-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-er-red" />
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-er-red">
                ⚠ Known Allergies — Review Before Treatment
              </p>
              <p className="mt-1 whitespace-pre-line text-sm font-medium text-er-red-dark">
                {patient.allergies}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3 p-6">
        {/* Contact info */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Contact Information
          </p>
          <InfoRow icon={<Phone className="h-4 w-4" />} label="Phone" value={patient.phone} />
          <InfoRow icon={<MapPin className="h-4 w-4" />} label="Address" value={patient.address} />
        </div>

        <Separator />

        {/* Emergency contact */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Emergency Contact
          </p>
          <InfoRow
            icon={<User className="h-4 w-4" />}
            label="Name"
            value={patient.emergency_contact_name}
          />
          <InfoRow
            icon={<Phone className="h-4 w-4" />}
            label="Phone"
            value={patient.emergency_contact_phone}
          />
        </div>

        <Separator />

        {/* Insurance */}
        {(patient.insurance_provider || patient.insurance_member_id) && (
          <>
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Insurance
              </p>
              <InfoRow
                icon={<ShieldCheck className="h-4 w-4" />}
                label="Provider"
                value={patient.insurance_provider}
              />
              <InfoRow
                icon={<ShieldCheck className="h-4 w-4" />}
                label="Member ID"
                value={patient.insurance_member_id}
              />
            </div>
            <Separator />
          </>
        )}

        {/* Medical */}
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Medical History
          </p>
          {!hasAllergies && (
            <InfoRow
              icon={<AlertTriangle className="h-4 w-4" />}
              label="Allergies"
              value={patient.allergies || "None on record"}
            />
          )}
          <InfoRow
            icon={<Pill className="h-4 w-4" />}
            label="Current Medications"
            value={patient.medications}
          />
          <InfoRow
            icon={<Heart className="h-4 w-4" />}
            label="Medical Conditions"
            value={patient.conditions}
          />
        </div>
      </div>
    </div>
  )
}
