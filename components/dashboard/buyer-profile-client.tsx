"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Save,
  ShieldCheck,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface BuyerProfileData {
  id: string
  name: string
  email: string
  image: string
  phone: string
  bio: string
  role: string
  status: string
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

export function BuyerProfileClient({
  initialProfile,
  backendUnavailable,
}: {
  initialProfile: BuyerProfileData
  backendUnavailable: boolean
}) {
  const router = useRouter()

  const [name, setName] = useState(initialProfile.name)
  const [image, setImage] = useState(initialProfile.image)
  const [phone, setPhone] = useState(initialProfile.phone)
  const [bio, setBio] = useState(initialProfile.bio)
  const [photoMode, setPhotoMode] = useState<"url" | "upload">("url")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const initials = (name || initialProfile.email || "B")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const handleImgbbUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.")
      return
    }

    try {
      setIsUploading(true)
      const body = new FormData()
      body.append("image", file)

      const res = await fetch("/api/upload/imgbb", {
        method: "POST",
        body,
      })

      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) {
        toast.error(data.error || "Failed to upload image.")
        return
      }

      setImage(data.url)
      toast.success("Profile image uploaded.")
    } catch {
      toast.error("Network error while uploading image.")
    } finally {
      setIsUploading(false)
      event.target.value = ""
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    const trimmedName = name.trim()
    const trimmedImage = image.trim()

    if (trimmedName.length < 2) {
      toast.error("Name must be at least 2 characters.")
      return
    }

    if (trimmedImage && !isValidHttpUrl(trimmedImage)) {
      toast.error("Enter a valid image URL starting with http:// or https://.")
      return
    }

    try {
      setIsSaving(true)
      const res = await fetch(`${API_BASE}/api/buyer/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: trimmedName,
          image: trimmedImage,
          phone: phone.trim(),
          bio: bio.trim(),
        }),
      })

      const data = (await res.json()) as {
        profile?: BuyerProfileData
        error?: string
      }

      if (!res.ok || !data.profile) {
        toast.error(data.error || "Failed to update profile.")
        return
      }

      setName(data.profile.name)
      setImage(data.profile.image)
      setPhone(data.profile.phone)
      setBio(data.profile.bio)
      toast.success("Profile updated successfully!")
      router.refresh()
    } catch {
      toast.error("Network error while updating profile.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {image && isValidHttpUrl(image) ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={image}
                alt={name || "Profile photo"}
                className="size-16 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {name || "Buyer Profile"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {initialProfile.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <ShieldCheck className="size-3.5" />
              Role: {initialProfile.role}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                initialProfile.status === "Active"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              Status: {initialProfile.status}
            </span>
          </div>
        </div>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to save profile
          updates.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-border bg-card p-6"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-foreground"
            >
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Email (Read-only) */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-email"
              className="flex items-center gap-1.5 text-sm font-medium text-foreground"
            >
              <span>Email Address</span>
              <Lock className="size-3.5 text-muted-foreground" />
            </label>
            <input
              id="profile-email"
              type="email"
              value={initialProfile.email}
              disabled
              readOnly
              className="h-10 w-full cursor-not-allowed rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground"
            />
          </div>
        </div>

        {/* Phone */}
        <div className="space-y-1.5">
          <label
            htmlFor="profile-phone"
            className="block text-sm font-medium text-foreground"
          >
            Phone Number
          </label>
          <input
            id="profile-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 (555) 123-4567"
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Profile Image */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="profile-image"
              className="block text-sm font-medium text-foreground"
            >
              Profile Image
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
              id="profile-image"
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://i.ibb.co/.../avatar.png"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          ) : (
            <label
              htmlFor="profile-image-file"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-indigo-500/60 hover:bg-muted/60"
            >
              {isUploading ? (
                <>
                  <Loader2 className="size-4 animate-spin text-indigo-600" />
                  <span>Uploading to ImgBB...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="size-4 text-indigo-600" />
                  <span>Choose an image to upload</span>
                </>
              )}
              <input
                id="profile-image-file"
                type="file"
                accept="image/*"
                disabled={isUploading}
                onChange={handleImgbbUpload}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {/* Bio */}
        <div className="space-y-1.5">
          <label
            htmlFor="profile-bio"
            className="block text-sm font-medium text-foreground"
          >
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell creators a little about yourself and the digital assets you use..."
            className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Non-editable Role & Status */}
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Lock className="size-3" />
              Account Role (Not Editable)
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {initialProfile.role}
            </p>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Lock className="size-3" />
              Account Status (Not Editable)
            </p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {initialProfile.status}
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            size="lg"
            disabled={isSaving || isUploading}
            className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="size-4" />
                <span>Save Changes</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
