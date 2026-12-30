"use client"

import { useMemo, useState } from "react"
import { MessageSquare, Star } from "lucide-react"

import { cn } from "@/lib/utils"

export interface SellerReviewItem {
  id: string
  productId: string
  productName: string
  buyerName: string
  buyerImage?: string | null
  rating: number
  comment: string
  createdAt: string | null
}

export interface SellerReviewProductOption {
  id: string
  name: string
}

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

export function SellerReviewsClient({
  reviews,
  products,
  backendUnavailable,
}: {
  reviews: SellerReviewItem[]
  products: SellerReviewProductOption[]
  backendUnavailable: boolean
}) {
  const [selectedProductId, setSelectedProductId] = useState<string>("")
  const [selectedRating, setSelectedRating] = useState<string>("")

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      if (selectedProductId && review.productId !== selectedProductId) {
        return false
      }
      if (selectedRating && review.rating !== Number(selectedRating)) {
        return false
      }
      return true
    })
  }, [reviews, selectedProductId, selectedRating])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Customer Reviews
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified customer feedback on your products (read-only).
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            aria-label="Filter by product"
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Products</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by rating"
            value={selectedRating}
            onChange={(e) => setSelectedRating(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Ratings</option>
            {[5, 4, 3, 2, 1].map((star) => (
              <option key={star} value={star.toString()}>
                {star} {star === 1 ? "Star" : "Stars"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load customer
          reviews.
        </div>
      )}

      {filteredReviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <MessageSquare className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No matching reviews
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            {reviews.length === 0
              ? "Customer reviews will appear here after Buyers purchase and review your products."
              : "Try clearing or changing your product or rating filters."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    {review.productName}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    By {review.buyerName} &middot; {formatDate(review.createdAt)}
                  </p>
                </div>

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

              <p className="mt-3 text-sm leading-relaxed text-foreground">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
