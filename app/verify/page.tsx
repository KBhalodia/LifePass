"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"
import { Loader2, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle, Camera, CheckCircle2, ArrowRight, ArrowLeft, User, CreditCard } from "lucide-react"
import Link from "next/link"

type VerificationStep = "selfie" | "id" | "verifying" | "complete"

export default function VerifyPage() {
  const router = useRouter()
  const [step, setStep] = useState<VerificationStep>("selfie")
  const [selfieUrl, setSelfieUrl] = useState<string | null>(null)
  const [idPhotoUrl, setIdPhotoUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [authChecking, setAuthChecking] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/signup")
        return
      }
      setAuthChecking(false)
    }
    checkAuth()
  }, [router])

  useEffect(() => {
    return () => {
      // Cleanup: stop camera stream when component unmounts
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4079]" />
      </div>
    )
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" }, // Front camera for selfie
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
      }
    } catch (err) {
      setError("Camera access denied. Please allow camera permissions.")
      console.error(err)
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  const capturePhoto = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!videoRef.current) {
        reject(new Error("Video element not found"))
        return
      }

      const canvas = document.createElement("canvas")
      const video = videoRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        reject(new Error("Could not get canvas context"))
        return
      }

      ctx.drawImage(video, 0, 0)
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("Failed to capture photo"))
          return
        }
        const url = URL.createObjectURL(blob)
        resolve(url)
      }, "image/jpeg", 0.9)
    })
  }

  const handleCaptureSelfie = async () => {
    try {
      const photoUrl = await capturePhoto()
      setSelfieUrl(photoUrl)
      stopCamera()
    } catch (err) {
      setError("Failed to capture photo. Please try again.")
      console.error(err)
    }
  }

  const handleCaptureId = async () => {
    try {
      const photoUrl = await capturePhoto()
      setIdPhotoUrl(photoUrl)
      stopCamera()
    } catch (err) {
      setError("Failed to capture photo. Please try again.")
      console.error(err)
    }
  }

  const handleRetake = () => {
    if (step === "selfie") {
      setSelfieUrl(null)
      startCamera()
    } else if (step === "id") {
      setIdPhotoUrl(null)
      startCamera()
    }
  }

  const handleContinue = () => {
    if (step === "selfie" && selfieUrl) {
      setStep("id")
      setError(null)
      // Start camera for ID photo (back camera preferred)
      setTimeout(() => {
        navigator.mediaDevices
          .getUserMedia({
            video: { facingMode: "environment" }, // Back camera for ID
          })
          .then((stream) => {
            if (videoRef.current) {
              videoRef.current.srcObject = stream
              streamRef.current = stream
            }
          })
          .catch((err) => {
            setError("Camera access denied. Please allow camera permissions.")
            console.error(err)
          })
      }, 100)
    } else if (step === "id" && idPhotoUrl) {
      handleVerify()
    }
  }

  const handleVerify = async () => {
    setStep("verifying")
    setLoading(true)
    setError(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("Not authenticated")
      }

      // Upload photos to Supabase Storage
      // Note: You need to create a 'verification' storage bucket in Supabase Dashboard
      // Storage → Create Bucket → Name: 'verification' → Public: true
      const selfieBlob = await fetch(selfieUrl!).then((r) => r.blob())
      const idBlob = await fetch(idPhotoUrl!).then((r) => r.blob())

      const selfieFile = new File([selfieBlob], `selfie-${user.id}.jpg`, { type: "image/jpeg" })
      const idFile = new File([idBlob], `id-${user.id}.jpg`, { type: "image/jpeg" })

      const selfiePath = `verification/${user.id}/selfie.jpg`
      const idPath = `verification/${user.id}/id.jpg`

      let selfiePublicUrl = selfieUrl
      let idPublicUrl = idPhotoUrl

      // Try to upload to storage, but fall back to data URLs if bucket doesn't exist
      try {
        const { error: selfieError } = await supabase.storage
          .from("verification")
          .upload(selfiePath, selfieFile, { upsert: true })

        if (!selfieError) {
          const {
            data: { publicUrl },
          } = supabase.storage.from("verification").getPublicUrl(selfiePath)
          selfiePublicUrl = publicUrl
        }

        const { error: idError } = await supabase.storage
          .from("verification")
          .upload(idPath, idFile, { upsert: true })

        if (!idError) {
          const {
            data: { publicUrl },
          } = supabase.storage.from("verification").getPublicUrl(idPath)
          idPublicUrl = publicUrl
        }
      } catch (storageError) {
        // Storage bucket may not exist - use data URLs as fallback
        console.warn("Storage upload failed, using data URLs:", storageError)
      }

      // For demo purposes, we'll mark as verified automatically
      // In production, you'd use ML/AI to verify the photos match
      // Update user metadata or create a verification record
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          verification_status: "verified",
          selfie_url: selfiePublicUrl,
          id_photo_url: idPublicUrl,
        },
      })

      if (updateError) throw updateError

      setStep("complete")
      setLoading(false)

      // Redirect to form after a short delay
      setTimeout(() => {
        router.push("/create")
      }, 2000)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Verification failed"
      setError(message)
      setLoading(false)
      setStep("id")
    }
  }

  useEffect(() => {
    if (step === "selfie" && !selfieUrl) {
      startCamera()
    }
  }, [step])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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
        {/* Progress indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                step === "selfie" || step === "id" || step === "verifying" || step === "complete"
                  ? "text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {step !== "selfie" && selfieUrl ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>
            <div className={`h-1 w-16 ${step === "id" || step === "verifying" || step === "complete" ? "" : "bg-gray-200"}`} style={step === "id" || step === "verifying" || step === "complete" ? { backgroundColor: "#1B4079" } : {}} />
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                step === "id" || step === "verifying" || step === "complete"
                  ? "text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {step === "complete" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
            </div>
          </div>
          <div className="mt-4 flex justify-center gap-16 text-xs text-muted-foreground">
            <span>Take Selfie</span>
            <span>Take ID Photo</span>
          </div>
        </div>

        {/* Selfie Step */}
        {step === "selfie" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900">
                Take a Photo of Yourself
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Position your face in the frame and make sure you&apos;re well-lit.
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!selfieUrl ? (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-border bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover"
                  />
                </div>
                <Button onClick={handleCaptureSelfie} className="w-full gap-2" size="lg">
                  <Camera className="h-4 w-4" />
                  Capture Photo
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-border">
                  <img src={selfieUrl} alt="Selfie" className="h-full w-full object-cover" />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleRetake} variant="outline" className="flex-1">
                    Retake
                  </Button>
                  <Button onClick={handleContinue} className="flex-1 gap-2">
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ID Photo Step */}
        {step === "id" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900">
                Take a Photo of Your ID
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Take a clear photo of your driver&apos;s license or passport. Make sure all text is
                readable.
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!idPhotoUrl ? (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-border bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover"
                  />
                </div>
                <Button onClick={handleCaptureId} className="w-full gap-2" size="lg">
                  <Camera className="h-4 w-4" />
                  Capture ID Photo
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl border-2 border-border">
                  <img src={idPhotoUrl} alt="ID" className="h-full w-full object-cover" />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleRetake} variant="outline" className="flex-1">
                    Retake
                  </Button>
                  <Button onClick={handleContinue} className="flex-1 gap-2" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying…
                      </>
                    ) : (
                      <>
                        Verify & Continue
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Verifying Step */}
        {step === "verifying" && (
          <div className="space-y-6 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-[#1B4079]" />
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900">
                Verifying Your Identity
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Please wait while we verify your photos...
              </p>
            </div>
          </div>
        )}

        {/* Complete Step */}
        {step === "complete" && (
          <div className="space-y-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-gray-900">
                Verification Complete!
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Your identity has been verified. Redirecting to profile creation...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
