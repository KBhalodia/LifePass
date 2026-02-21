"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { supabase } from "@/lib/supabaseClient"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, Loader2, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
    } else {
      router.push("/dashboard")
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left panel — branding */}
      <div className="hidden w-1/2 flex-col justify-between bg-er-navy p-12 lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-er-red text-lg font-black text-white">
            +
          </div>
          <span className="text-xl font-black tracking-tight text-white">
            Swift<span className="text-er-red">ER</span>
          </span>
        </div>

        <div>
          <h2 className="text-4xl font-black leading-tight tracking-tight text-white">
            Hospital Staff
            <br />
            Dashboard
          </h2>
          <p className="mt-4 text-gray-400 leading-relaxed">
            Access the QR scanner and intake dashboard. Patients&apos; full medical
            profiles appear instantly after a scan.
          </p>

          <div className="mt-10 space-y-4">
            {[
              "Scan QR → instant patient record",
              "Full allergy & medication view",
              "Confirm intake with one click",
              "Audit-logged access",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-gray-300">
                <ShieldCheck className="h-4 w-4 flex-shrink-0 text-er-red" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-600">Hackathon prototype · Not for clinical use</p>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-gray-50 px-8 py-12">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="mb-8 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-er-red">
              Hospital Access
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-gray-900">
              Staff Sign In
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Use your hospital staff credentials to access the scan dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="doctor@hospital.org"
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full gap-2" size="lg" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4 text-xs text-blue-700">
            <p className="font-semibold">Demo credentials</p>
            <p className="mt-1">
              Create a staff account at{" "}
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                supabase.com
              </a>{" "}
              → Authentication → Users, then use those credentials here.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
