"use client"

import { useEffect, useRef, useState } from "react"
import QRCode from "qrcode"
import { Button } from "@/components/ui/button"
import { Download, Printer, CheckCircle2 } from "lucide-react"

interface QRCodeDisplayProps {
  patientId: string
  patientName: string
}

export default function QRCodeDisplay({ patientId, patientName }: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isReady, setIsReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!canvasRef.current || !patientId) return

    // Use current host so it works on both localhost and phone over local network
    const base = typeof window !== "undefined" ? window.location.origin : ""
    const qrUrl = `${base}/scan?id=${patientId}`

    QRCode.toCanvas(
      canvasRef.current,
      qrUrl,
      {
        width: 240,
        margin: 2,
        color: {
          dark: "#111827",
          light: "#FFFFFF",
        },
        errorCorrectionLevel: "M",
      },
      (err) => {
        if (err) {
          setError("Failed to generate QR code")
          console.error(err)
        } else {
          setIsReady(true)
        }
      }
    )
  }, [patientId])

  const handleDownload = () => {
    if (!canvasRef.current) return
    const url = canvasRef.current.toDataURL("image/png")
    const a = document.createElement("a")
    a.download = `LifePass-${patientId.slice(0, 8)}.png`
    a.href = url
    a.click()
  }

  const handlePrint = () => {
    window.print()
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-600">
        {error}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center">
      <div className="w-full rounded-2xl p-8 text-center text-white print:bg-white print:text-black" style={{ backgroundColor: "#1B4079" }}>
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-gray-300 print:text-gray-600">
          LifePass QR Code
        </p>
        <p className="mb-6 text-xl font-black">{patientName}</p>

        <div className="flex justify-center">
          <div className="rounded-xl bg-white p-4 shadow-lg">
            <canvas
              ref={canvasRef}
              width={240}
              height={240}
              className={`transition-opacity duration-300 ${isReady ? "opacity-100" : "opacity-0"}`}
              style={{ display: isReady ? "block" : "none" }}
            />
            {!isReady && (
              <div className="flex h-[240px] w-[240px] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200" style={{ borderTopColor: "#1B4079" }} />
              </div>
            )}
          </div>
        </div>

        <p className="mt-5 font-mono text-xs text-gray-400 print:text-gray-600">
          ID: {patientId}
        </p>

        {isReady && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-green-700/40 bg-green-900/30 px-3 py-1.5 text-xs font-semibold text-green-400 print:hidden">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Profile saved securely
          </div>
        )}
      </div>

      <div className="mt-5 flex w-full gap-3 print:hidden">
        <Button variant="outline" className="flex-1 gap-2" onClick={handleDownload} disabled={!isReady}>
          <Download className="h-4 w-4" />
          Add To Wallet
        </Button>
        <Button
          style={{ backgroundColor: "#1B4079", color: "white" }}
          className="flex-1 gap-2"
          onClick={handlePrint}
          disabled={!isReady}
        >
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground print:hidden">
        Save this to your phone&apos;s photos or print it for your wallet. Present
        it when you arrive at any ER.
      </p>
    </div>
  )
}
