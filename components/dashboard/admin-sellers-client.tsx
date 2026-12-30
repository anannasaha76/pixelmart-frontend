"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Store,
  X,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface AdminSellerApplication {
  userId: string
  name: string
  email: string
  image?: string | null
  currentRole: string
  storeName: string
  storeDescription: string
  category: string
  portfolioUrl?: string | null
  contactPhone?: string | null
  status: "Pending" | "Approved" | "Rejected"
  rejectionReason?: string | null
  submittedAt: string
}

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

export function AdminSellersClient({
  initialApplications,
  backendUnavailable,
}: {
  initialApplications: AdminSellerApplication[]
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [applications, setApplications] =
    useState<AdminSellerApplication[]>(initialApplications)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const [rejectTarget, setRejectTarget] =
    useState<AdminSellerApplication | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")

  const handleAction = async (
    userId: string,
    action: "approve" | "reject",
    reason?: string
  ) => {
    try {
      setProcessingId(userId)
      const res = await fetch(`${API_BASE}/api/admin/sellers/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          action,
          rejectionReason: reason,
        }),
      })

      const data = (await res.json()) as {
        application?: AdminSellerApplication
        error?: string
      }

      if (!res.ok || !data.application) {
        toast.error(data.error || "Failed to update application.")
        return
      }

      setApplications((prev) =>
        prev.map((app) =>
          app.userId === data.application!.userId ? data.application! : app
        )
      )

      toast.success(
        action === "approve"
          ? "Seller application approved! User role upgraded to Seller."
          : "Seller application rejected."
      )

      if (action === "reject") {
        setRejectTarget(null)
        setRejectionReason("")
      }

      router.refresh()
    } catch {
      toast.error("Network error while updating application.")
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Seller Applications
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review creator store applications. Approving automatically upgrades
          the user&apos;s role from Buyer to Seller.
        </p>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to review seller
          applications.
        </div>
      )}

      {applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Store className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No seller applications yet
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Submitted applications from Buyers will appear here for approval.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {applications.map((app) => (
            <article
              key={app.userId}
              className="rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-bold text-foreground">
                      {app.storeName}
                    </h3>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        app.status === "Approved"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : app.status === "Rejected"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {app.status === "Approved" ? (
                        <CheckCircle2 className="size-3.5" />
                      ) : app.status === "Rejected" ? (
                        <XCircle className="size-3.5" />
                      ) : (
                        <Clock className="size-3.5" />
                      )}
                      {app.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Applicant: <span className="font-medium">{app.name}</span> (
                    {app.email}) &middot; Current Role: {app.currentRole}{" "}
                    &middot; Submitted {formatDate(app.submittedAt)}
                  </p>
                </div>

                {app.status === "Pending" && (
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={processingId === app.userId}
                      onClick={() => handleAction(app.userId, "approve")}
                      className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      {processingId === app.userId ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="size-3.5" />
                      )}
                      <span>Approve</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={processingId === app.userId}
                      onClick={() => {
                        setRejectTarget(app)
                        setRejectionReason("")
                      }}
                      className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
                    >
                      <XCircle className="size-3.5" />
                      <span>Reject</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <p className="text-xs font-medium text-muted-foreground">
                  Category: {app.category}
                  {app.contactPhone ? ` · Phone: ${app.contactPhone}` : ""}
                </p>
                <p className="leading-relaxed text-foreground">
                  {app.storeDescription}
                </p>
                {app.portfolioUrl && (
                  <a
                    href={app.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    <span>View Portfolio</span>
                    <ExternalLink className="size-3" />
                  </a>
                )}
                {app.status === "Rejected" && app.rejectionReason && (
                  <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    Rejection reason: {app.rejectionReason}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {rejectTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Reject Seller Application
                </h3>
                <p className="text-xs text-muted-foreground">
                  {rejectTarget.storeName} ({rejectTarget.email})
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setRejectTarget(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reject-reason"
                className="block text-sm font-medium text-foreground"
              >
                Rejection Reason <span className="text-destructive">*</span>
              </label>
              <textarea
                id="reject-reason"
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain why this application cannot be approved yet..."
                className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={processingId === rejectTarget.userId}
                onClick={() => {
                  if (rejectionReason.trim().length < 5) {
                    toast.error(
                      "Please enter a rejection reason (at least 5 characters)."
                    )
                    return
                  }
                  handleAction(
                    rejectTarget.userId,
                    "reject",
                    rejectionReason.trim()
                  )
                }}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                {processingId === rejectTarget.userId ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "Confirm Rejection"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
