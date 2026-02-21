"use client"

import { useEffect, useRef, useState } from "react"
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode"
import { Button } from "@/components/ui/button"
import { ScanLine, StopCircle } from "lucide-react"

interface QRScannerProps {
  onScan: (decodedText: string) => void
  onError?: (error: string) => void
}

const SCANNER_ID = "qr-reader"
// UUID pattern — QR codes from this app always encode UUIDs
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function QRScanner({ onScan, onError }: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [camError, setCamError] = useState<string | null>(null)

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (
        scannerRef.current &&
        scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
      ) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  const startScanner = async () => {
    setCamError(null)

    try {
      const scanner = new Html5Qrcode(SCANNER_ID)
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: "environment" }, // use back camera on mobile
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          // Only process valid UUIDs (prevents random QR codes from triggering lookups)
          if (UUID_PATTERN.test(decodedText.trim())) {
            stopScanner()
            onScan(decodedText.trim())
          }
        },
        (_errorMessage) => {
          // Per-frame decode errors are normal — ignore them
        }
      )

      setIsScanning(true)
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Camera access denied or not available"
      setCamError(msg)
      onError?.(msg)
    }
  }

  const stopScanner = () => {
    if (
      scannerRef.current &&
      scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
    ) {
      scannerRef.current.stop().then(() => {
        setIsScanning(false)
      })
    } else {
      setIsScanning(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Scanner viewport */}
      <div
        className={`relative overflow-hidden rounded-xl border-2 bg-black transition-all ${
          isScanning
            ? "border-er-red shadow-lg shadow-er-red/10"
            : "border-dashed border-border"
        }`}
        style={{ minHeight: "280px" }}
      >
        <div id={SCANNER_ID} className="w-full" />

        {/* Overlay when not scanning */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gray-900 text-gray-400">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-gray-700">
              <ScanLine className="h-8 w-8" />
            </div>
            <p className="text-sm">Camera preview will appear here</p>
          </div>
        )}

        {/* Animated scan line */}
        {isScanning && (
          <div
            className="pointer-events-none absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-er-red to-transparent opacity-75"
            style={{
              animation: "scanLine 2s ease-in-out infinite",
              top: "50%",
            }}
          />
        )}
      </div>

      <style jsx>{`
        @keyframes scanLine {
          0% { transform: translateY(-120px); opacity: 1; }
          50% { transform: translateY(120px); opacity: 0.5; }
          100% { transform: translateY(-120px); opacity: 1; }
        }
      `}</style>

      {/* Camera error */}
      {camError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-semibold">Camera error</p>
          <p className="mt-0.5">{camError}</p>
          <p className="mt-1 text-xs">
            Make sure you granted camera permissions, or use the manual ID entry
            below.
          </p>
        </div>
      )}

      {/* Controls */}
      {!isScanning ? (
        <Button onClick={startScanner} className="w-full gap-2" size="lg">
          <ScanLine className="h-4 w-4" />
          Start Camera Scanner
        </Button>
      ) : (
        <Button
          onClick={stopScanner}
          variant="outline"
          className="w-full gap-2 border-red-200 text-red-600 hover:bg-red-50"
          size="lg"
        >
          <StopCircle className="h-4 w-4" />
          Stop Scanner
        </Button>
      )}
    </div>
  )
}
