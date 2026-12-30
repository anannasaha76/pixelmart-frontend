"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Compass,
  Loader2,
  MessageSquare,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export interface BuyerReview {
  id: string
  productId: string
  productName: string
  productThumbnail?: string | null
  rating: number
  comment: string
  createdAt: string | null
  updatedAt: string | null
}

export interface EligibleReviewProduct {
  productId: string
  name: string
  thumbnail?: string | null
  purchasedAt: string | null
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

function StarSelector({
  value,
  onChange,
}: {
  value: number
  onChange: (next: number) => void
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`Rate ${star} out of 5`}
          className="rounded p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={cn(
              "size-5",
              star <= value
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/40"
            )}
          />
        </button>
      ))}
    </div>
  )
}

export function BuyerReviewsClient({
  initialReviews,
  initialEligibleProducts,
  backendUnavailable,
}: {
  initialReviews: BuyerReview[]
  initialEligibleProducts: EligibleReviewProduct[]
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [reviews, setReviews] = useState<BuyerReview[]>(initialReviews)
  const [eligibleProducts, setEligibleProducts] = useState<
    EligibleReviewProduct[]
  >(initialEligibleProducts)

  // Create form state
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [selectedProductId, setSelectedProductId] = useState(
    initialEligibleProducts[0]?.productId ?? ""
  )
  const [createRating, setCreateRating] = useState(5)
  const [createComment, setCreateComment] = useState("")
  const [isCreating, setIsCreating] = useState(false)

  // Edit modal state
  const [editingReview, setEditingReview] = useState<BuyerReview | null>(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState("")
  const [isUpdating, setIsUpdating] = useState(false)

  // Delete state
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedProductId) {
      toast.error("Please select a purchased product to review.")
      return
    }
    if (createComment.trim().length < 5) {
      toast.error("Review comment must be at least 5 characters.")
      return
    }

    try {
      setIsCreating(true)
      const res = await fetch(`${API_BASE}/api/buyer/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: selectedProductId,
          rating: createRating,
          comment: createComment.trim(),
        }),
      })

      const data = (await res.json()) as {
        review?: BuyerReview
        error?: string
      }

      if (!res.ok || !data.review) {
        toast.error(data.error || "Failed to submit review.")
        return
      }

      setReviews((prev) => [data.review!, ...prev])
      const remaining = eligibleProducts.filter(
        (p) => p.productId !== selectedProductId
      )
      setEligibleProducts(remaining)
      setSelectedProductId(remaining[0]?.productId ?? "")
      setCreateRating(5)
      setCreateComment("")
      setIsCreateOpen(false)
      toast.success("Review submitted!")
      router.refresh()
    } catch {
      toast.error("Network error while submitting review.")
    } finally {
      setIsCreating(false)
    }
  }

  const openEdit = (review: BuyerReview) => {
    setEditingReview(review)
    setEditRating(review.rating)
    setEditComment(review.comment)
  }

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!editingReview) return
    if (editComment.trim().length < 5) {
      toast.error("Review comment must be at least 5 characters.")
      return
    }

    try {
      setIsUpdating(true)
      const res = await fetch(
        `${API_BASE}/api/buyer/reviews/${editingReview.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            rating: editRating,
            comment: editComment.trim(),
          }),
        }
      )

      const data = (await res.json()) as {
        review?: BuyerReview
        error?: string
      }

      if (!res.ok || !data.review) {
        toast.error(data.error || "Failed to update review.")
        return
      }

      setReviews((prev) =>
        prev.map((r) => (r.id === data.review!.id ? data.review! : r))
      )
      setEditingReview(null)
      toast.success("Review updated!")
      router.refresh()
    } catch {
      toast.error("Network error while updating review.")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (review: BuyerReview) => {
    try {
      setDeletingId(review.id)
      const res = await fetch(`${API_BASE}/api/buyer/reviews/${review.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = (await res.json()) as { deletedId?: string; error?: string }

      if (!res.ok) {
        toast.error(data.error || "Failed to delete review.")
        return
      }

      setReviews((prev) => prev.filter((r) => r.id !== review.id))
      setEligibleProducts((prev) => [
        {
          productId: review.productId,
          name: review.productName,
          thumbnail: review.productThumbnail ?? null,
          purchasedAt: null,
        },
        ...prev,
      ])
      if (!selectedProductId) {
        setSelectedProductId(review.productId)
      }
      toast.success("Review deleted.")
      router.refresh()
    } catch {
      toast.error("Network error while deleting review.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            My Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage reviews for products you have successfully purchased.
          </p>
        </div>
        {eligibleProducts.length > 0 ? (
          <Button
            type="button"
            size="lg"
            onClick={() => setIsCreateOpen((prev) => !prev)}
            className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            <Plus className="size-4" />
            <span>Write a Review</span>
          </Button>
        ) : (
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "gap-2"
            )}
          >
            <Compass className="size-4" />
            <span>Explore Products</span>
          </Link>
        )}
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to manage your
          reviews.
        </div>
      )}

      {/* Create Review Form */}
      {isCreateOpen && eligibleProducts.length > 0 && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-indigo-500/30 bg-card p-6 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">
              Write a Verified Purchase Review
            </h3>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsCreateOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="review-product"
                className="block text-sm font-medium text-foreground"
              >
                Purchased Product
              </label>
              <select
                id="review-product"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                {eligibleProducts.map((product) => (
                  <option key={product.productId} value={product.productId}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-foreground">
                Rating
              </span>
              <div className="flex h-10 items-center">
                <StarSelector value={createRating} onChange={setCreateRating} />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-comment"
              className="block text-sm font-medium text-foreground"
            >
              Your Review
            </label>
            <textarea
              id="review-comment"
              rows={3}
              placeholder="Share what you liked about this digital asset..."
              value={createComment}
              onChange={(e) => setCreateComment(e.target.value)}
              className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isCreating}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isCreating ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Review</span>
              )}
            </Button>
          </div>
        </form>
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <MessageSquare className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No reviews submitted yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            {eligibleProducts.length > 0
              ? "You have purchased products ready to review. Click Write a Review above to share your feedback."
              : "Purchase a digital product first to unlock verified product reviews."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-xs sm:flex-row sm:items-start"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-base font-semibold text-foreground">
                    {review.productName}
                  </h3>
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "size-4",
                          star <= review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/30"
                        )}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {review.comment}
                </p>
                <p className="text-xs text-muted-foreground">
                  Posted on {formatDate(review.createdAt)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEdit(review)}
                  className="gap-1.5"
                >
                  <Pencil className="size-3.5" />
                  <span>Edit</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={deletingId === review.id}
                  onClick={() => handleDelete(review)}
                  className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  {deletingId === review.id ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  <span>Delete</span>
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit Review Modal */}
      {editingReview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-review-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleUpdate}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <h3
                  id="edit-review-title"
                  className="text-base font-bold text-foreground"
                >
                  Edit Review
                </h3>
                <p className="text-xs text-muted-foreground">
                  {editingReview.productName}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setEditingReview(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-foreground">
                Rating
              </span>
              <StarSelector value={editRating} onChange={setEditRating} />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="edit-review-comment"
                className="block text-sm font-medium text-foreground"
              >
                Review Comment
              </label>
              <textarea
                id="edit-review-comment"
                rows={4}
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingReview(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUpdating}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save Changes</span>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
