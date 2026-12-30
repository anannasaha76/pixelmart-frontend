"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Calendar,
  FileArchive,
  HardDrive,
  Loader2,
  MessageSquare,
  Package,
  Pencil,
  ShieldCheck,
  ShoppingCart,
  Star,
  Store,
  Tag,
  Trash2,
  Zap,
} from "lucide-react"
import { toast } from "sonner"

import { useSession } from "@/lib/auth-client"
import { addItemToCart } from "@/lib/cart"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export interface ProductDetailsData {
  id: string
  name: string
  category: string
  shortDescription: string
  fullDescription: string
  thumbnail: string | null
  previewImages: string[]
  price: number
  discountPrice: number | null
  sellerId: string
  sellerName: string
  averageRating: number
  reviewCount: number
  totalSales: number
  fileType: string
  fileSize: string
  tags: string[]
  createdAt: string | null
  updatedAt: string | null
}

export interface ProductReviewData {
  id: string
  buyerId: string
  buyerName: string
  buyerImage?: string | null
  rating: number
  comment: string
  createdAt: string | null
  updatedAt: string | null
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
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

function StarPicker({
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

export function ProductDetailsClient({
  product,
  initialReviews,
}: {
  product: ProductDetailsData
  initialReviews: ProductReviewData[]
}) {
  const router = useRouter()
  const { data: session } = useSession()

  const galleryImages = Array.from(
    new Set(
      [product.thumbnail, ...product.previewImages].filter(
        (img): img is string => Boolean(img)
      )
    )
  )

  const [activeImage, setActiveImage] = useState<string | null>(
    galleryImages[0] ?? null
  )
  const [reviews, setReviews] = useState<ProductReviewData[]>(initialReviews)

  // Review eligibility state
  const [canReview, setCanReview] = useState(false)
  const [hasPurchased, setHasPurchased] = useState(false)
  const [newRating, setNewRating] = useState(5)
  const [newComment, setNewComment] = useState("")
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  // Edit own review state
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null)
  const [editRating, setEditRating] = useState(5)
  const [editComment, setEditComment] = useState("")
  const [isSavingEdit, setIsSavingEdit] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const currentUser = session?.user as
    | { id?: string; role?: string; name?: string; image?: string | null }
    | undefined
  const currentRole = currentUser?.role?.toLowerCase() ?? ""
  const isOwnerSeller =
    Boolean(currentUser?.id) && currentUser?.id === product.sellerId

  useEffect(() => {
    if (!currentUser?.id || currentRole !== "buyer") {
      return
    }

    let cancelled = false
    fetch(`${API_BASE}/api/products/${product.id}/review-status`, {
      method: "GET",
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            canReview?: boolean
            hasPurchased?: boolean
          } | null
        ) => {
          if (!cancelled && data) {
            setCanReview(Boolean(data.canReview))
            setHasPurchased(Boolean(data.hasPurchased))
          }
        }
      )
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [currentUser?.id, currentRole, product.id])

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price

  const cartPayload = {
    productId: product.id,
    name: product.name,
    thumbnail: product.thumbnail,
    category: product.category,
    sellerName: product.sellerName,
    price: product.price,
    discountPrice: product.discountPrice,
    fileType: product.fileType,
    fileSize: product.fileSize,
  }

  const handleAddToCart = () => {
    if (!currentUser) {
      toast.info("Please login to add products to your cart.")
      router.push(`/login?redirect=/products/${product.id}`)
      return
    }

    if (currentRole !== "buyer") {
      toast.error("Only Buyer accounts can purchase products.")
      return
    }

    const { added } = addItemToCart(cartPayload)
    if (added) {
      toast.success("Added to cart!", {
        action: {
          label: "Checkout",
          onClick: () => router.push("/checkout"),
        },
      })
    } else {
      toast.info("This product is already in your cart.")
    }
  }

  const handleBuyNow = () => {
    if (!currentUser) {
      toast.info("Please login to continue to checkout.")
      router.push(`/login?redirect=/checkout?buyNow=${product.id}`)
      return
    }

    if (currentRole !== "buyer") {
      toast.error("Only Buyer accounts can purchase products.")
      return
    }

    addItemToCart(cartPayload)
    router.push("/checkout")
  }

  const handleSubmitReview = async (event: React.FormEvent) => {
    event.preventDefault()
    if (newComment.trim().length < 5) {
      toast.error("Review comment must be at least 5 characters.")
      return
    }

    try {
      setIsSubmittingReview(true)
      const res = await fetch(`${API_BASE}/api/buyer/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: product.id,
          rating: newRating,
          comment: newComment.trim(),
        }),
      })

      const data = (await res.json()) as {
        review?: {
          id: string
          rating: number
          comment: string
          createdAt: string
        }
        error?: string
      }

      if (!res.ok || !data.review) {
        toast.error(data.error || "Failed to submit review.")
        return
      }

      setReviews((prev) => [
        {
          id: data.review!.id,
          buyerId: currentUser?.id || "",
          buyerName: currentUser?.name || "Verified Buyer",
          buyerImage: currentUser?.image ?? null,
          rating: data.review!.rating,
          comment: data.review!.comment,
          createdAt: data.review!.createdAt,
          updatedAt: data.review!.createdAt,
        },
        ...prev,
      ])
      setCanReview(false)
      setNewComment("")
      setNewRating(5)
      toast.success("Thank you! Your review has been posted.")
      router.refresh()
    } catch {
      toast.error("Network error while submitting review.")
    } finally {
      setIsSubmittingReview(false)
    }
  }

  const handleSaveEdit = async (reviewId: string) => {
    if (editComment.trim().length < 5) {
      toast.error("Review comment must be at least 5 characters.")
      return
    }

    try {
      setIsSavingEdit(true)
      const res = await fetch(`${API_BASE}/api/buyer/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rating: editRating,
          comment: editComment.trim(),
        }),
      })

      const data = (await res.json()) as {
        review?: { rating: number; comment: string; updatedAt: string }
        error?: string
      }

      if (!res.ok || !data.review) {
        toast.error(data.error || "Failed to update review.")
        return
      }

      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? {
                ...r,
                rating: data.review!.rating,
                comment: data.review!.comment,
                updatedAt: data.review!.updatedAt,
              }
            : r
        )
      )
      setEditingReviewId(null)
      toast.success("Review updated!")
      router.refresh()
    } catch {
      toast.error("Network error while updating review.")
    } finally {
      setIsSavingEdit(false)
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    try {
      setDeletingId(reviewId)
      const res = await fetch(`${API_BASE}/api/buyer/reviews/${reviewId}`, {
        method: "DELETE",
        credentials: "include",
      })

      if (!res.ok) {
        const data = (await res.json()) as { error?: string }
        toast.error(data.error || "Failed to delete review.")
        return
      }

      setReviews((prev) => prev.filter((r) => r.id !== reviewId))
      if (hasPurchased) setCanReview(true)
      toast.success("Review deleted.")
      router.refresh()
    } catch {
      toast.error("Network error while deleting review.")
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/explore" className="hover:text-foreground">
          Explore Products
        </Link>{" "}
        / <span className="text-foreground">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Left: Gallery & Descriptions */}
        <div className="space-y-6 lg:col-span-3">
          {/* Active Image */}
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            <div className="aspect-[16/10] w-full">
              {activeImage ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground/60">
                  <Package className="size-12" />
                </div>
              )}
            </div>
          </div>

          {/* Preview Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={cn(
                    "relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                    activeImage === imgUrl
                      ? "border-indigo-600 ring-2 ring-indigo-500/20"
                      : "border-border opacity-75 hover:opacity-100"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={`Preview ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description Card */}
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">
              About This Digital Product
            </h2>
            <p className="text-sm leading-relaxed font-medium text-foreground">
              {product.shortDescription}
            </p>
            <div className="border-t border-border pt-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {product.fullDescription}
              </p>
            </div>

            {product.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Tag className="size-3.5 text-muted-foreground" />
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-400"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Purchase Panel */}
        <aside className="lg:col-span-2">
          <div className="sticky top-24 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs">
            <div>
              <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {product.category}
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
                {product.name}
              </h1>

              <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <Star className="size-4 fill-amber-400 text-amber-400" />
                  {product.averageRating > 0
                    ? product.averageRating.toFixed(1)
                    : "0.0"}{" "}
                  <span className="text-muted-foreground">
                    ({reviews.length} review{reviews.length === 1 ? "" : "s"})
                  </span>
                </span>
                <span>&middot;</span>
                <span>{product.totalSales} sales</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-2.5 border-y border-border py-4">
              {hasDiscount ? (
                <>
                  <span className="text-3xl font-bold tracking-tight text-foreground">
                    {formatCurrency(product.discountPrice!)}
                  </span>
                  <span className="text-base text-muted-foreground line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <span className="ml-auto rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Save {formatCurrency(product.price - product.discountPrice!)}
                  </span>
                </>
              ) : (
                <span className="text-3xl font-bold tracking-tight text-foreground">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <Button
                type="button"
                size="lg"
                onClick={handleBuyNow}
                className="h-11 w-full gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
                <Zap className="size-4" />
                <span>Buy Now</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleAddToCart}
                className="h-11 w-full gap-2"
              >
                <ShoppingCart className="size-4" />
                <span>Add to Cart</span>
              </Button>
            </div>

            {/* File Metadata */}
            <dl className="space-y-2.5 border-t border-border pt-4 text-xs">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Store className="size-3.5" />
                  Seller
                </dt>
                <dd>
                  <Link
                    href={`/explore?q=${encodeURIComponent(product.sellerName)}`}
                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {product.sellerName}
                  </Link>
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <FileArchive className="size-3.5" />
                  File Type
                </dt>
                <dd className="font-mono font-semibold text-foreground">
                  {product.fileType}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <HardDrive className="size-3.5" />
                  File Size
                </dt>
                <dd className="font-medium text-foreground">
                  {product.fileSize}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="size-3.5" />
                  Last Updated
                </dt>
                <dd className="font-medium text-foreground">
                  {formatDate(product.updatedAt || product.createdAt)}
                </dd>
              </div>
            </dl>

            <div className="flex items-center gap-2 rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Secure checkout &amp; instant private file download</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Verified Customer Reviews */}
      <section className="space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="text-xl font-bold text-foreground">
              Verified Customer Reviews ({reviews.length})
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Only Buyers who have purchased this product can submit a review.
            </p>
          </div>
          {!currentUser && (
            <Link
              href={`/login?redirect=/products/${product.id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Login to Review
            </Link>
          )}
        </div>

        {isOwnerSeller && (
          <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-xs text-muted-foreground">
            Sellers cannot review their own products.
          </div>
        )}

        {/* Submit Review Form (only eligible Buyers) */}
        {canReview && (
          <form
            onSubmit={handleSubmitReview}
            className="space-y-4 rounded-xl border border-indigo-500/30 bg-indigo-50/40 p-5 dark:bg-indigo-950/20"
          >
            <h3 className="text-sm font-semibold text-foreground">
              Write Your Verified Review
            </h3>
            <StarPicker value={newRating} onChange={setNewRating} />
            <textarea
              rows={3}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your experience with this product..."
              className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500"
            />
            <Button
              type="submit"
              disabled={isSubmittingReview}
              className="bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isSubmittingReview ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Review</span>
              )}
            </Button>
          </form>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <MessageSquare className="mb-2 size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              No reviews yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Be the first verified buyer to review this product.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {reviews.map((review) => {
              const isOwnReview =
                Boolean(currentUser?.id) && currentUser?.id === review.buyerId
              const isEditing = editingReviewId === review.id

              return (
                <article key={review.id} className="py-5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {review.buyerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {!isEditing && (
                        <div className="flex items-center gap-0.5">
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
                      )}

                      {isOwnReview && !isEditing && (
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingReviewId(review.id)
                              setEditRating(review.rating)
                              setEditComment(review.comment)
                            }}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={deletingId === review.id}
                            onClick={() => handleDeleteReview(review.id)}
                            className="text-destructive hover:bg-destructive/10"
                          >
                            {deletingId === review.id ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="size-3.5" />
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-3">
                      <StarPicker value={editRating} onChange={setEditRating} />
                      <textarea
                        rows={3}
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground"
                      />
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isSavingEdit}
                          onClick={() => handleSaveEdit(review.id)}
                          className="bg-indigo-600 text-white hover:bg-indigo-700"
                        >
                          {isSavingEdit ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingReviewId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
