import { notFound } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import QRCodeDisplay from "@/components/qr/QRCodeDisplay"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, CheckCircle2, Edit, Home } from "lucide-react"

export const dynamic = "force-dynamic"

interface Props {
  params: { id: string }
}

export default async function PatientQRPage({ params }: Props) {
  const { id } = params

  // Validate UUID format
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!uuidRegex.test(id)) notFound()

  // Fetch patient — public read allowed via RLS for demo
  const { data: patient, error } = await supabase
    .from("patients")
    .select("id, full_name, created_at")
    .eq("id", id)
    .single()

  if (error || !patient) notFound()

  const createdAt = new Date(patient.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-lg items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-er-red text-[10px] font-black text-white">+</div>
            <span className="font-black tracking-tight text-gray-900">Swift<span className="text-er-red">ER</span></span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-6 py-10">
        {/* Success banner */}
        <div className="mb-8 animate-fade-in rounded-xl border border-green-200 bg-green-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
            <div>
              <p className="font-bold text-green-900">Profile created!</p>
              <p className="mt-0.5 text-sm text-green-700">
                Your ER profile is saved and ready. Scan this code at check-in to
                skip all paperwork.
              </p>
            </div>
          </div>
        </div>

        {/* Patient info */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Profile for
            </p>
            <h1 className="text-2xl font-black tracking-tight text-gray-900">
              {patient.full_name}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">Created {createdAt}</p>
          </div>
          <Badge variant="success" className="text-xs">✓ Active</Badge>
        </div>

        {/* QR Code */}
        <div className="animate-scale-in">
          <QRCodeDisplay
            patientId={patient.id}
            patientName={patient.full_name}
          />
        </div>

        {/* Instructions */}
        <div className="mt-8 space-y-3">
          <h2 className="text-sm font-bold text-gray-900">How to use your QR code</h2>
          {[
            "Save the QR image to your phone photos or camera roll",
            "Optionally print it and keep it in your wallet",
            "When you arrive at an ER, show or present it at the reception desk",
            "Staff will scan it and instantly see your full intake record",
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-er-red-light text-[10px] font-bold text-er-red">
                {i + 1}
              </span>
              {step}
            </div>
          ))}
        </div>

        {/* Nav actions */}
        <div className="mt-8 flex gap-3">
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full gap-2">
              <Home className="h-4 w-4" />
              Home
            </Button>
          </Link>
          <Link href="/create" className="flex-1">
            <Button variant="ghost" className="w-full gap-2 text-muted-foreground">
              <Edit className="h-4 w-4" />
              New Profile
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
