"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, MessageSquare, Star, Trash2, X } from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface AdminReviewItem {
  id: string
  productId: string
  productName: string
  buyerId: string
  buyerName: string
  rating: number
  comment: string
  createdAt: string | null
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

export function AdminReviewsClient({
  initialReviews,
  backendUnavailable,
}: {
  initialReviews: AdminReviewItem[]
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [reviews, setReviews] = useState<AdminReviewItem[]>(initialReviews)
  const [removeTarget, setRemoveTarget] = useState<AdminReviewItem | null>(null)
  const [moderationReason, setModerationReason] = useState("")
  const [isRemoving, setIsRemoving] = useState(false)

  const handleConfirmRemove = async () => {
    if (!removeTarget) return

    if (moderationReason.trim().length < 5) {
      toast.error(
        "Please provide a moderation reason (at least 5 characters)."
      )
      return
    }

    try {
      setIsRemoving(true)
      const res = await fetch(`${API_BASE}/api/admin/reviews/${removeTarget.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          moderationReason: moderationReason.trim(),
        }),
      })

      const data = (await res.json()) as {
        removedId?: string
        error?: string
      }

      if (!res.ok) {
        toast.error(data.error || "Failed to remove review.")
        return
      }

      setReviews((prev) => prev.filter((r) => r.id !== removeTarget.id))
      setRemoveTarget(null)
      setModerationReason("")
      toast.success("Review removed and product rating updated.")
      router.refresh()
    } catch {
      toast.error("Network error while removing review.")
    } finally {
      setIsRemoving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Review Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Moderate customer reviews across all products. Removing a review
          requires a documented moderation reason.
        </p>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to moderate reviews.
        </div>
      )}

      {reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <MessageSquare className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No customer reviews found
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified product reviews submitted by Buyers will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Reviewer Name</th>
                  <th className="px-5 py-3.5 font-semibold">Product Name</th>
                  <th className="px-5 py-3.5 font-semibold">Rating</th>
                  <th className="px-5 py-3.5 font-semibold">Comment</th>
                  <th className="px-5 py-3.5 font-semibold">Review Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map((review) => (
                  <tr
                    key={review.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4 whitespace-nowrap font-medium text-foreground">
                      {review.buyerName}
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {review.productName}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "size-3.5",
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground/30"
                            )}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="max-w-sm px-5 py-4 text-xs leading-relaxed text-muted-foreground">
                      {review.comment}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(review.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRemoveTarget(review)
                          setModerationReason("")
                        }}
                        className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="size-3.5" />
                        <span>Remove</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Moderation Reason Modal */}
      {removeTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Remove Review
                </h3>
                <p className="text-xs text-muted-foreground">
                  {removeTarget.buyerName} on {removeTarget.productName}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setRemoveTarget(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="moderation-reason"
                className="block text-sm font-medium text-foreground"
              >
                Moderation Reason <span className="text-destructive">*</span>
              </label>
              <textarea
                id="moderation-reason"
                rows={3}
                value={moderationReason}
                onChange={(e) => setModerationReason(e.target.value)}
                placeholder="Explain which platform rule this review violates (min 5 characters)..."
                className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRemoveTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={isRemoving}
                onClick={handleConfirmRemove}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                {isRemoving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  "Confirm Removal"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
