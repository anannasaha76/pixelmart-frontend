"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Package,
  Trash2,
  X,
  XCircle,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface AdminProductItem {
  id: string
  name: string
  sellerId: string
  sellerName: string
  category: string
  shortDescription: string
  fullDescription: string
  thumbnail: string | null
  previewImages: string[]
  price: number
  discountPrice: number | null
  tags: string[]
  fileType: string
  fileSize: string
  status: string
  rejectionReason: string | null
  totalSales: number
  averageRating: number
  createdAt: string | null
}

export interface AdminProductsPagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

const STATUS_TABS = ["All", "Pending", "Approved", "Rejected", "Archived"] as const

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

function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "approved":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    case "rejected":
      return "bg-destructive/10 text-destructive"
    case "archived":
      return "bg-muted text-muted-foreground"
    default:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400"
  }
}

export function AdminProductsClient({
  initialProducts,
  pagination,
  initialStatus,
  backendUnavailable,
}: {
  initialProducts: AdminProductItem[]
  pagination: AdminProductsPagination
  initialStatus: string
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [products, setProducts] = useState<AdminProductItem[]>(initialProducts)
  const [viewingProduct, setViewingProduct] =
    useState<AdminProductItem | null>(null)
  const [rejectTarget, setRejectTarget] = useState<AdminProductItem | null>(
    null
  )
  const [rejectionReason, setRejectionReason] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)

  const activeStatus = STATUS_TABS.includes(
    initialStatus as (typeof STATUS_TABS)[number]
  )
    ? initialStatus
    : "All"

  const navigateWithParams = (nextStatus: string, nextPage: number) => {
    const params = new URLSearchParams()
    if (nextStatus && nextStatus !== "All") params.set("status", nextStatus)
    if (nextPage > 1) params.set("page", String(nextPage))
    const qs = params.toString()
    router.push(qs ? `/dashboard/admin/products?${qs}` : "/dashboard/admin/products")
  }

  const handleAction = async (
    productId: string,
    action: "approve" | "reject" | "archive",
    reason?: string
  ) => {
    try {
      setBusyId(productId)
      const res = await fetch(`${API_BASE}/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          action,
          rejectionReason: reason,
        }),
      })

      const data = (await res.json()) as {
        product?: AdminProductItem
        error?: string
      }

      if (!res.ok || !data.product) {
        toast.error(data.error || "Failed to update product.")
        return
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === data.product!.id ? data.product! : p))
      )
      if (viewingProduct?.id === data.product.id) {
        setViewingProduct(data.product)
      }

      const labelMap = {
        approve: "Product approved and now live!",
        reject: "Product rejected with reason sent to Seller.",
        archive: "Product archived.",
      }
      toast.success(labelMap[action])

      if (action === "reject") {
        setRejectTarget(null)
        setRejectionReason("")
      }
      router.refresh()
    } catch {
      toast.error("Network error while updating product.")
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (product: AdminProductItem) => {
    try {
      setBusyId(product.id)
      const res = await fetch(`${API_BASE}/api/admin/products/${product.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = (await res.json()) as { deletedId?: string; error?: string }
      if (!res.ok) {
        toast.error(data.error || "Failed to delete product.")
        return
      }

      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      if (viewingProduct?.id === product.id) setViewingProduct(null)
      toast.success("Product deleted permanently.")
      router.refresh()
    } catch {
      toast.error("Network error while deleting product.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Product Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review, approve, reject (with required reason), archive, or delete
            marketplace products.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => navigateWithParams(tab, 1)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                activeStatus === tab
                  ? "bg-indigo-600 text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to manage products.
        </div>
      )}

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Package className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No products found
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeStatus === "All"
              ? "Submitted products will appear here for moderation."
              : `There are currently no ${activeStatus.toLowerCase()} products.`}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Product Name</th>
                  <th className="px-5 py-3.5 font-semibold">Seller</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Price</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Submission Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((product) => {
                  const isBusy = busyId === product.id
                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-muted/25"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.thumbnail ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={product.thumbnail}
                              alt={product.name}
                              className="size-10 shrink-0 rounded-lg border border-border object-cover"
                            />
                          ) : (
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                              <Package className="size-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="max-w-[200px] truncate font-medium text-foreground">
                              {product.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {product.fileType} &middot; {product.fileSize}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs font-medium text-foreground">
                        {product.sellerName}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                        {product.category}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap font-semibold text-foreground">
                        {product.discountPrice !== null
                          ? formatCurrency(product.discountPrice)
                          : formatCurrency(product.price)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            getStatusBadgeClass(product.status)
                          )}
                        >
                          {product.status}
                        </span>
                        {product.status === "Rejected" &&
                          product.rejectionReason && (
                            <p className="mt-1 max-w-[180px] truncate text-[11px] text-destructive">
                              {product.rejectionReason}
                            </p>
                          )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                        {formatDate(product.createdAt)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setViewingProduct(product)}
                            title="View Details"
                          >
                            <Eye className="size-3.5" />
                          </Button>
                          {product.status !== "Approved" && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleAction(product.id, "approve")}
                              title="Approve"
                              className="bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="size-3.5" />
                              )}
                            </Button>
                          )}
                          {product.status !== "Rejected" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => {
                                setRejectTarget(product)
                                setRejectionReason("")
                              }}
                              title="Reject"
                              className="border-destructive/40 text-destructive hover:bg-destructive/10"
                            >
                              <XCircle className="size-3.5" />
                            </Button>
                          )}
                          {product.status !== "Archived" && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isBusy}
                              onClick={() => handleAction(product.id, "archive")}
                              title="Archive"
                            >
                              <Archive className="size-3.5" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => handleDelete(product)}
                            title="Delete"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav
          aria-label="Admin products pagination"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5 text-xs"
        >
          <p className="text-muted-foreground">
            Page{" "}
            <span className="font-semibold text-foreground">
              {pagination.page}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.totalPages}
            </span>{" "}
            ({pagination.total} total)
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() =>
                navigateWithParams(activeStatus, pagination.page - 1)
              }
              className="gap-1"
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </Button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
              (pageNumber) => (
                <Button
                  key={pageNumber}
                  type="button"
                  variant={
                    pageNumber === pagination.page ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => navigateWithParams(activeStatus, pageNumber)}
                  className={cn(
                    pageNumber === pagination.page &&
                      "bg-indigo-600 text-white hover:bg-indigo-700"
                  )}
                >
                  {pageNumber}
                </Button>
              )
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() =>
                navigateWithParams(activeStatus, pagination.page + 1)
              }
              className="gap-1"
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </nav>
      )}

      {/* View Product Details Modal */}
      {viewingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {viewingProduct.name}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Seller: {viewingProduct.sellerName} &middot;{" "}
                  {viewingProduct.category} &middot; {viewingProduct.fileType} (
                  {viewingProduct.fileSize})
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewingProduct(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              {viewingProduct.thumbnail && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={viewingProduct.thumbnail}
                  alt={viewingProduct.name}
                  className="h-48 w-full rounded-xl border border-border object-cover"
                />
              )}

              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Short Description
                </p>
                <p className="mt-1 text-foreground">
                  {viewingProduct.shortDescription}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Full Description
                </p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-foreground">
                  {viewingProduct.fullDescription}
                </p>
              </div>

              {viewingProduct.rejectionReason && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
                  <p className="font-semibold">Rejection Reason:</p>
                  <p className="mt-0.5">{viewingProduct.rejectionReason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal (reason required) */}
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
                  Reject Product
                </h3>
                <p className="text-xs text-muted-foreground">
                  {rejectTarget.name} by {rejectTarget.sellerName}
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
                htmlFor="admin-product-reject-reason"
                className="block text-sm font-medium text-foreground"
              >
                Rejection Reason <span className="text-destructive">*</span>
              </label>
              <textarea
                id="admin-product-reject-reason"
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Explain what the Seller needs to fix before re-submitting..."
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
                disabled={busyId === rejectTarget.id}
                onClick={() => {
                  if (rejectionReason.trim().length < 5) {
                    toast.error(
                      "Please enter a rejection reason (at least 5 characters)."
                    )
                    return
                  }
                  handleAction(
                    rejectTarget.id,
                    "reject",
                    rejectionReason.trim()
                  )
                }}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                {busyId === rejectTarget.id ? (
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
