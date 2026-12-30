"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Loader2,
  Upload,
  UserPlus,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { signUp, useSession } from "@/lib/auth-client"
import { getDashboardHref } from "@/lib/auth-helpers"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type PhotoMode = "url" | "upload"

interface FieldErrors {
  name?: string
  email?: string
  photo?: string
  password?: string
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export default function RegisterPage() {
  const router = useRouter()
  const { data: session, isPending: isSessionPending } = useSession()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [photoMode, setPhotoMode] = useState<PhotoMode>("url")
  const [photoUrl, setPhotoUrl] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isSessionPending && session?.user) {
      const role = (session.user as { role?: string }).role
      router.replace(getDashboardHref(role))
    }
  }, [isSessionPending, session, router])

  const hasMinLength = password.length >= 6
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const isPasswordStrong = hasMinLength && hasUppercase && hasLowercase

  const validateForm = (): boolean => {
    const nextErrors: FieldErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedPhoto = photoUrl.trim()

    if (!trimmedName) {
      nextErrors.name = "Full name is required."
    } else if (trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters."
    }

    if (!trimmedEmail) {
      nextErrors.email = "Email address is required."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address."
    }

    if (!trimmedPhoto) {
      nextErrors.photo =
        "Profile photo is required (paste an image URL or upload via ImgBB)."
    } else if (!isValidHttpUrl(trimmedPhoto)) {
      nextErrors.photo =
        "Enter a valid image URL starting with http:// or https://."
    }

    if (!password) {
      nextErrors.password = "Password is required."
    } else if (!isPasswordStrong) {
      nextErrors.password =
        "Password must be at least 6 characters and include both uppercase and lowercase letters."
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      const firstMessage = Object.values(nextErrors)[0]
      toast.error(firstMessage)
      return false
    }

    return true
  }

  const handleImgbbUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      const msg = "Please select a valid image file (PNG, JPG, WebP, etc.)."
      setErrors((prev) => ({ ...prev, photo: msg }))
      toast.error(msg)
      return
    }

    try {
      setIsUploading(true)
      setErrors((prev) => ({ ...prev, photo: undefined }))

      const body = new FormData()
      body.append("image", file)

      const res = await fetch("/api/upload/imgbb", {
        method: "POST",
        body,
      })

      const data = (await res.json()) as { url?: string; error?: string }

      if (!res.ok || !data.url) {
        const msg = data.error || "Failed to upload image."
        setErrors((prev) => ({ ...prev, photo: msg }))
        toast.error(msg)
        return
      }

      setPhotoUrl(data.url)
      toast.success("Profile photo uploaded successfully.")
    } catch {
      const msg = "Network error while uploading image."
      setErrors((prev) => ({ ...prev, photo: msg }))
      toast.error(msg)
    } finally {
      setIsUploading(false)
      event.target.value = ""
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    if (!validateForm()) return

    try {
      setIsSubmitting(true)

      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: photoUrl.trim(),
      })

      if (error) {
        const message =
          error.message || "Could not create your account. Please try again."
        setFormError(message)
        toast.error(message)
        return
      }

      toast.success("Registration successful! Welcome to PixelMart.")
      router.push("/dashboard/buyer")
      router.refresh()
    } catch {
      const message = "Unexpected error during registration. Please try again."
      setFormError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <UserPlus className="size-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Join PixelMart as a Buyer to discover, purchase, and download
            digital assets.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-foreground"
            >
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Alex Rivera"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }))
              }}
              aria-invalid={Boolean(errors.name)}
              className={cn(
                "h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
                errors.name ? "border-destructive" : "border-input"
              )}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-foreground"
            >
              Email Address <span className="text-destructive">*</span>
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
              }}
              aria-invalid={Boolean(errors.email)}
              className={cn(
                "h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
                errors.email ? "border-destructive" : "border-input"
              )}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email}</p>
            )}
          </div>

          {/* Profile Photo */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="register-photo"
                className="block text-sm font-medium text-foreground"
              >
                Profile Photo <span className="text-destructive">*</span>
              </label>
              <div className="inline-flex rounded-lg border border-border bg-muted/50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPhotoMode("url")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                    photoMode === "url"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Link2 className="size-3" />
                  Direct Link
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoMode("upload")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                    photoMode === "upload"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Upload className="size-3" />
                  ImgBB Upload
                </button>
              </div>
            </div>

            {photoMode === "url" ? (
              <input
                id="register-photo"
                name="image"
                type="url"
                placeholder="https://i.ibb.co/.../avatar.png"
                value={photoUrl}
                onChange={(e) => {
                  setPhotoUrl(e.target.value)
                  if (errors.photo) {
                    setErrors((p) => ({ ...p, photo: undefined }))
                  }
                }}
                aria-invalid={Boolean(errors.photo)}
                className={cn(
                  "h-10 w-full rounded-lg border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
                  errors.photo ? "border-destructive" : "border-input"
                )}
              />
            ) : (
              <label
                htmlFor="register-photo-file"
                className={cn(
                  "flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-indigo-500/60 hover:bg-muted/60",
                  errors.photo ? "border-destructive" : "border-border"
                )}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="size-4 animate-spin text-indigo-600" />
                    <span>Uploading to ImgBB...</span>
                  </>
                ) : (
                  <>
                    <ImagePlus className="size-4 text-indigo-600" />
                    <span>
                      {photoUrl
                        ? "Replace uploaded photo"
                        : "Choose an image to upload"}
                    </span>
                  </>
                )}
                <input
                  id="register-photo-file"
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={handleImgbbUpload}
                  className="sr-only"
                />
              </label>
            )}

            {photoUrl && isValidHttpUrl(photoUrl) && (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt="Profile preview"
                  className="size-10 rounded-full border border-border object-cover"
                />
                <p className="truncate text-xs text-muted-foreground">
                  {photoUrl}
                </p>
              </div>
            )}

            {errors.photo && (
              <p className="text-xs text-destructive">{errors.photo}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-foreground"
            >
              Password <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 6 chars, upper & lowercase"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) {
                    setErrors((p) => ({ ...p, password: undefined }))
                  }
                }}
                aria-invalid={Boolean(errors.password)}
                className={cn(
                  "h-10 w-full rounded-lg border bg-background pr-10 pl-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20",
                  errors.password ? "border-destructive" : "border-input"
                )}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            {/* Password Strength Rules */}
            <ul className="space-y-1 pt-1 text-xs">
              <li
                className={cn(
                  "flex items-center gap-1.5",
                  hasMinLength
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                )}
              >
                {hasMinLength ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <XCircle className="size-3.5" />
                )}
                <span>At least 6 characters</span>
              </li>
              <li
                className={cn(
                  "flex items-center gap-1.5",
                  hasUppercase
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                )}
              >
                {hasUppercase ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <XCircle className="size-3.5" />
                )}
                <span>At least one uppercase letter (A-Z)</span>
              </li>
              <li
                className={cn(
                  "flex items-center gap-1.5",
                  hasLowercase
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground"
                )}
              >
                {hasLowercase ? (
                  <CheckCircle2 className="size-3.5" />
                ) : (
                  <XCircle className="size-3.5" />
                )}
                <span>At least one lowercase letter (a-z)</span>
              </li>
            </ul>

            {errors.password && (
              <p className="text-xs text-destructive">{errors.password}</p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || isUploading}
            className="mt-2 h-10 w-full bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-indigo-600 underline-offset-4 hover:underline dark:text-indigo-400"
          >
            Login here
          </Link>
        </p>
      </div>
    </section>
  )
}
