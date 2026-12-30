"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Clock,
  Loader2,
  Rocket,
  ShieldAlert,
  Store,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export interface SellerApplicationData {
  storeName: string
  storeDescription: string
  category: string
  portfolioUrl?: string | null
  contactPhone?: string | null
  status: "Pending" | "Approved" | "Rejected"
  rejectionReason?: string | null
  submittedAt: string
  reviewedAt?: string | null
}

const ASSET_CATEGORIES = [
  "Website Templates",
  "UI Kits",
  "Source Code Packages",
  "Graphics & Illustrations",
  "E-Books & Guides",
  "Presentation Templates",
] as const

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

function formatDate(isoDate?: string | null): string {
  if (!isoDate) return "—"
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return "—"
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function BecomeSellerClient({
  role,
  initialApplication,
  backendUnavailable,
}: {
  role: string
  initialApplication: SellerApplicationData | null
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [application, setApplication] =
    useState<SellerApplicationData | null>(initialApplication)
  const [showReapplyForm, setShowReapplyForm] = useState(false)

  const [storeName, setStoreName] = useState(
    initialApplication?.storeName ?? ""
  )
  const [storeDescription, setStoreDescription] = useState(
    initialApplication?.storeDescription ?? ""
  )
  const [category, setCategory] = useState(
    initialApplication?.category ?? ASSET_CATEGORIES[0]
  )
  const [portfolioUrl, setPortfolioUrl] = useState(
    initialApplication?.portfolioUrl ?? ""
  )
  const [contactPhone, setContactPhone] = useState(
    initialApplication?.contactPhone ?? ""
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (role === "Admin") {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <ShieldAlert className="size-6" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">
          Admin Account Detected
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Administrators review seller applications rather than applying as a
          seller.
        </p>
        <Link
          href="/dashboard/admin/sellers"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "mt-6 bg-indigo-600 text-white hover:bg-indigo-700"
          )}
        >
          Review Seller Applications
        </Link>
      </section>
    )
  }

  if (role === "Seller" || application?.status === "Approved") {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-emerald-500/30 bg-card p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-7" />
          </div>
          <span className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Status: Approved
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
            You&apos;re an Approved PixelMart Seller!
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {application?.storeName
              ? `Your store "${application.storeName}" is active. Start uploading digital products and tracking your sales.`
              : "Your Seller account is active. Visit your Seller Dashboard to publish products and track earnings."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/dashboard/seller"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
              )}
            >
              <Store className="size-4" />
              <span>Go to Seller Dashboard</span>
            </Link>
          </div>
        </div>
      </section>
    )
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (storeName.trim().length < 3) {
      toast.error("Store Name must be at least 3 characters.")
      return
    }
    if (storeDescription.trim().length < 20) {
      toast.error("Store Description must be at least 20 characters.")
      return
    }

    try {
      setIsSubmitting(true)
      const res = await fetch(`${API_BASE}/api/seller-applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          category,
          portfolioUrl: portfolioUrl.trim(),
          contactPhone: contactPhone.trim(),
        }),
      })

      const data = (await res.json()) as {
        application?: SellerApplicationData
        error?: string
      }

      if (!res.ok || !data.application) {
        toast.error(data.error || "Failed to submit seller application.")
        return
      }

      setApplication(data.application)
      setShowReapplyForm(false)
      toast.success(
        "Seller application submitted! An Admin will review it shortly."
      )
      router.refresh()
    } catch {
      toast.error("Network error while submitting application.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const showStatusCard =
    application &&
    (application.status === "Pending" ||
      (application.status === "Rejected" && !showReapplyForm))

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <Rocket className="size-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Become a PixelMart Seller
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Apply to publish UI kits, templates, source code, and creative assets
          and keep 90% of every sale.
        </p>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to submit or check
          your application.
        </div>
      )}

      {showStatusCard && application ? (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Application Status
              </p>
              <h2 className="mt-1 text-xl font-bold text-foreground">
                {application.storeName}
              </h2>
            </div>

            {application.status === "Pending" ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Clock className="size-3.5" />
                Pending Review
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive">
                <XCircle className="size-3.5" />
                Rejected
              </span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Primary Category</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {application.category}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Submitted On</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {formatDate(application.submittedAt)}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">
                Store Description
              </dt>
              <dd className="mt-1 leading-relaxed text-foreground">
                {application.storeDescription}
              </dd>
            </div>
          </dl>

          {application.status === "Pending" && (
            <div className="mt-6 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs text-muted-foreground">
              Your application is currently being reviewed by an Admin. Seller
              Dashboard features remain locked until your application is
              approved.
            </div>
          )}

          {application.status === "Rejected" && (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <p className="font-semibold">Admin Rejection Reason:</p>
                <p className="mt-1">
                  {application.rejectionReason ||
                    "Your application did not meet store guidelines."}
                </p>
              </div>
              <Button
                type="button"
                size="lg"
                onClick={() => setShowReapplyForm(true)}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Update &amp; Re-apply
              </Button>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="store-name"
              className="block text-sm font-medium text-foreground"
            >
              Store Name <span className="text-destructive">*</span>
            </label>
            <input
              id="store-name"
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g. NovaUI Studio"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="store-category"
                className="block text-sm font-medium text-foreground"
              >
                Primary Asset Category <span className="text-destructive">*</span>
              </label>
              <select
                id="store-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                {ASSET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="store-phone"
                className="block text-sm font-medium text-foreground"
              >
                Contact Phone
              </label>
              <input
                id="store-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="store-portfolio"
              className="block text-sm font-medium text-foreground"
            >
              Portfolio or Website URL
            </label>
            <input
              id="store-portfolio"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://dribbble.com/your-studio"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="store-description"
              className="block text-sm font-medium text-foreground"
            >
              Store Description <span className="text-destructive">*</span>
            </label>
            <textarea
              id="store-description"
              rows={4}
              value={storeDescription}
              onChange={(e) => setStoreDescription(e.target.value)}
              placeholder="Describe the digital products you plan to sell, your tools/stack, and your creative experience (min 20 characters)..."
              className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            {showReapplyForm && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setShowReapplyForm(false)}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Submitting Application...</span>
                </>
              ) : (
                <span>Submit Seller Application</span>
              )}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
