import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, QrCode, Scan, Shield, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border/60 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-er-red text-white text-sm font-black">
              +
            </div>
            <span className="text-lg font-black tracking-tight text-gray-900">
              Swift<span className="text-er-red">ER</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Staff Login
              </Button>
            </Link>
            <Link href="/create">
              <Button size="sm">Create Profile</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 py-24 text-center">
        <Badge variant="danger" className="mb-6 text-xs">
          🏥 Built for Emergency Rooms
        </Badge>
        <h1 className="mx-auto max-w-3xl text-5xl font-black tracking-tight text-gray-900 leading-[1.1]">
          ER check-in in{" "}
          <span className="text-er-red">under 10 seconds.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground leading-relaxed">
          Create your medical profile once. Get a QR code. When you arrive at
          any ER, staff scan it and instantly see your full intake record — no
          paperwork, no delays.
        </p>
        <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link href="/create">
            <Button size="lg" className="gap-2 px-8">
              Create My Profile
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="gap-2 px-8">
              Hospital Staff Login
            </Button>
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border/60 bg-gray-50 py-20">
        <div className="mx-auto max-w-5xl px-6">
          <p className="mb-12 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
            How It Works
          </p>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              {
                icon: <QrCode className="h-5 w-5" />,
                step: "01",
                title: "Create your profile",
                desc: "Fill in your medical history, insurance, and emergency contacts once. Takes 2 minutes.",
              },
              {
                icon: <Shield className="h-5 w-5" />,
                step: "02",
                title: "Get your QR code",
                desc: "A unique QR code is generated. It contains only your ID — never your sensitive data.",
              },
              {
                icon: <Scan className="h-5 w-5" />,
                step: "03",
                title: "Instant ER access",
                desc: "Staff scan your code. Your full record appears in seconds. Intake is done.",
              },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-border bg-white p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-er-red-light text-er-red">
                    {item.icon}
                  </div>
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    {item.step}
                  </span>
                </div>
                <h3 className="mb-2 font-bold text-gray-900">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { value: "~8 min", label: "Avg. manual intake time" },
              { value: "<10 sec", label: "SwiftER intake time" },
              { value: "Zero", label: "Re-entry of patient data" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-black text-er-red">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="rounded-2xl bg-er-navy p-12 text-center text-white">
          <Zap className="mx-auto mb-4 h-8 w-8 text-er-red" />
          <h2 className="mb-3 text-3xl font-black tracking-tight">
            Ready in 2 minutes.
          </h2>
          <p className="mb-8 text-gray-400">
            Build your profile now. It could save your life.
          </p>
          <Link href="/create">
            <Button size="lg" className="gap-2 px-10">
              Create Free Profile
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        <p>SwiftER — Hackathon Prototype. Not for clinical use.</p>
      </footer>
    </div>
  )
}
