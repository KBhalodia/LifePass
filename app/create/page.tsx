import PatientForm from "@/components/forms/PatientForm"
import Link from "next/link"
import { ArrowLeft, ClipboardList } from "lucide-react"

export const metadata = {
  title: "Create Profile — SwiftER",
}

export default function CreatePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page header */}
      <div className="sticky top-0 z-10 border-b border-border/60 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-6 py-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
          <div className="h-4 w-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-er-red text-[10px] font-black text-white">
              +
            </div>
            <span className="font-black tracking-tight text-gray-900">
              Swift<span className="text-er-red">ER</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-6 py-10">
        {/* Title */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-er-red-light text-er-red">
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
            <span className="font-bold text-er-red">*</span> are required.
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
