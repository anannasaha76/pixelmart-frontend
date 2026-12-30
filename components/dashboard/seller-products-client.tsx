"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  Archive,
  Eye,
  Loader2,
  Package,
  Pencil,
  PlusSquare,
  Star,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import type { ActiveCategory } from "@/components/dashboard/seller-add-product-client"

export interface SellerProduct {
  id: string
  name: string
  category: string
  shortDescription: string
  fullDescription: string
  thumbnail: string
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
  reviewCount: number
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

export function SellerProductsClient({
  initialProducts,
  categories,
  backendUnavailable,
}: {
  initialProducts: SellerProduct[]
  categories: ActiveCategory[]
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [products, setProducts] = useState<SellerProduct[]>(initialProducts)
  const [viewingProduct, setViewingProduct] = useState<SellerProduct | null>(
    null
  )
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(
    null
  )

  // Edit form state
  const [editName, setEditName] = useState("")
  const [editCategory, setEditCategory] = useState("")
  const [editShortDesc, setEditShortDesc] = useState("")
  const [editFullDesc, setEditFullDesc] = useState("")
  const [editThumbnail, setEditThumbnail] = useState("")
  const [editPrice, setEditPrice] = useState("")
  const [editDiscountPrice, setEditDiscountPrice] = useState("")
  const [editTags, setEditTags] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const openEdit = (product: SellerProduct) => {
    setEditingProduct(product)
    setEditName(product.name)
    setEditCategory(product.category || categories[0]?.name || "")
    setEditShortDesc(product.shortDescription)
    setEditFullDesc(product.fullDescription)
    setEditThumbnail(product.thumbnail)
    setEditPrice(product.price.toString())
    setEditDiscountPrice(
      product.discountPrice !== null ? product.discountPrice.toString() : ""
    )
    setEditTags(product.tags.join(", "))
  }

  const handleUpdate = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!editingProduct) return

    try {
      setIsSaving(true)
      const res = await fetch(
        `${API_BASE}/api/seller/products/${editingProduct.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name: editName.trim(),
            category: editCategory,
            shortDescription: editShortDesc.trim(),
            fullDescription: editFullDesc.trim(),
            thumbnail: editThumbnail.trim(),
            price: Number(editPrice),
            discountPrice:
              editDiscountPrice.trim() !== ""
                ? Number(editDiscountPrice)
                : null,
            tags: editTags,
          }),
        }
      )

      const data = (await res.json()) as {
        product?: SellerProduct
        error?: string
      }

      if (!res.ok || !data.product) {
        toast.error(data.error || "Failed to update product.")
        return
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === data.product!.id ? data.product! : p))
      )
      setEditingProduct(null)
      toast.success(
        data.product.status === "Pending"
          ? "Product updated and returned to Pending for Admin re-approval."
          : "Product updated!"
      )
      router.refresh()
    } catch {
      toast.error("Network error while updating product.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleArchive = async (product: SellerProduct) => {
    try {
      setBusyId(product.id)
      const res = await fetch(`${API_BASE}/api/seller/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ action: "archive" }),
      })

      const data = (await res.json()) as {
        product?: SellerProduct
        error?: string
      }

      if (!res.ok || !data.product) {
        toast.error(data.error || "Failed to archive product.")
        return
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === data.product!.id ? data.product! : p))
      )
      toast.success("Product archived.")
      router.refresh()
    } catch {
      toast.error("Network error while archiving product.")
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (product: SellerProduct) => {
    try {
      setBusyId(product.id)
      const res = await fetch(`${API_BASE}/api/seller/products/${product.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      const data = (await res.json()) as { deletedId?: string; error?: string }

      if (!res.ok) {
        toast.error(data.error || "Failed to delete product.")
        return
      }

      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      toast.success("Product deleted.")
      router.refresh()
    } catch {
      toast.error("Network error while deleting product.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            My Products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your digital products, monitor Admin approval status, and
            update listings.
          </p>
        </div>
        <Link
          href="/dashboard/seller/products/add"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          )}
        >
          <PlusSquare className="size-4" />
          <span>Add Product</span>
        </Link>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load your products.
        </div>
      )}

      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Package className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No products created yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Upload your first template, UI kit, source code package, or creative
            asset to start selling on PixelMart.
          </p>
          <Link
            href="/dashboard/seller/products/add"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-5"
            )}
          >
            Add Your First Product
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Product Name</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Price</th>
                  <th className="px-5 py-3.5 font-semibold">Sales</th>
                  <th className="px-5 py-3.5 font-semibold">Rating</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Created Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((product) => (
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
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {product.category}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      {product.discountPrice !== null ? (
                        <div>
                          <span className="font-semibold text-foreground">
                            {formatCurrency(product.discountPrice)}
                          </span>
                          <span className="ml-1.5 text-xs text-muted-foreground line-through">
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-semibold text-foreground">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap font-medium text-foreground">
                      {product.totalSales}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" />
                        {product.averageRating > 0
                          ? product.averageRating.toFixed(1)
                          : "0.0"}
                      </span>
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
                          <p className="mt-1 max-w-[200px] text-[11px] text-destructive">
                            Reason: {product.rejectionReason}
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
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(product)}
                          title="Update Product"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        {product.status !== "Archived" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busyId === product.id}
                            onClick={() => handleArchive(product)}
                            title="Archive Product"
                          >
                            <Archive className="size-3.5" />
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busyId === product.id}
                          onClick={() => handleDelete(product)}
                          title="Delete Product"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          {busyId === product.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Details Modal */}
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
              {viewingProduct.status === "Rejected" &&
                viewingProduct.rejectionReason && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <div>
                      <p className="font-semibold">Admin Rejection Reason:</p>
                      <p className="mt-0.5">{viewingProduct.rejectionReason}</p>
                    </div>
                  </div>
                )}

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

              {viewingProduct.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {viewingProduct.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Update Product Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleUpdate}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Update Product
                </h3>
                <p className="text-xs text-muted-foreground">
                  Updating core details returns the product to Pending for Admin
                  re-approval.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setEditingProduct(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  Product Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  Category
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-foreground">
                Short Description
              </label>
              <input
                type="text"
                value={editShortDesc}
                onChange={(e) => setEditShortDesc(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-foreground">
                Full Description
              </label>
              <textarea
                rows={4}
                value={editFullDesc}
                onChange={(e) => setEditFullDesc(e.target.value)}
                className="w-full rounded-lg border border-input bg-background p-3 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-foreground">
                Thumbnail Image URL
              </label>
              <input
                type="url"
                value={editThumbnail}
                onChange={(e) => setEditThumbnail(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  Regular Price
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  Discount Price
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={editDiscountPrice}
                  onChange={(e) => setEditDiscountPrice(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-foreground">
                  Tags
                </label>
                <input
                  type="text"
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingProduct(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-indigo-600 text-white hover:bg-indigo-700"
              >
                {isSaving ? (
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
