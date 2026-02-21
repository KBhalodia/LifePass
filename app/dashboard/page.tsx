import { redirect } from "next/navigation"
import Link from "next/link"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { Button } from "@/components/ui/button"
import { Scan, LogOut, Activity, Clock } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  // Server-side auth check
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  // Fetch recent access logs
  const { data: logs } = await supabase
    .from("access_logs")
    .select("id, created_at, action, patient_id")
    .eq("staff_user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <div className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-er-red text-sm font-black text-white">+</div>
            <div>
              <p className="text-sm font-black tracking-tight text-gray-900">Swift<span className="text-er-red">ER</span> Dashboard</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <form action="/api/auth/signout" method="post">
            <Button variant="ghost" size="sm" type="submit" className="gap-1.5 text-muted-foreground">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </Button>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-black tracking-tight text-gray-900">
            Welcome back
          </h1>
          <p className="mt-1 text-muted-foreground">
            Scan a patient QR code to pull their intake record instantly.
          </p>
        </div>

        {/* Primary action */}
        <div className="mb-8 rounded-2xl bg-er-navy p-8">
          <Activity className="mb-3 h-6 w-6 text-er-red" />
          <h2 className="text-2xl font-black text-white">Ready to scan</h2>
          <p className="mt-2 text-gray-400">
            Point your camera at a patient&apos;s QR code to retrieve their full
            medical intake profile in under 2 seconds.
          </p>
          <Link href="/scan" className="mt-6 inline-block">
            <Button size="lg" className="gap-2">
              <Scan className="h-4 w-4" />
              Open QR Scanner
            </Button>
          </Link>
        </div>

        {/* Recent activity */}
        <div className="rounded-xl border border-border bg-white">
          <div className="border-b border-border px-6 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-bold text-gray-900">Recent Scans</h2>
            </div>
          </div>
          {!logs || logs.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">
              No scans yet. Head to the scanner to get started.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{log.action}</p>
                    <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                      {log.patient_id}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
