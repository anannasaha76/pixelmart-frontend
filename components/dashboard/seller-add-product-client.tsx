"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  FileArchive,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

export interface ActiveCategory {
  id: string
  name: string
  slug: string
}

const PERMITTED_EXTENSIONS = [
  "ZIP",
  "RAR",
  "7Z",
  "PDF",
  "FIG",
  "PSD",
  "AI",
  "SKETCH",
  "PPTX",
  "DOCX",
  "XLSX",
  "MP4",
  "SVG",
  "PNG",
] as const

const MAX_FILE_BYTES = 100 * 1024 * 1024 // 100 MB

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

export function SellerAddProductClient({
  categories,
  backendUnavailable,
}: {
  categories: ActiveCategory[]
  backendUnavailable: boolean
}) {
  const router = useRouter()

  const [name, setName] = useState("")
  const [category, setCategory] = useState(categories[0]?.name ?? "")
  const [shortDescription, setShortDescription] = useState("")
  const [fullDescription, setFullDescription] = useState("")
  const [thumbnail, setThumbnail] = useState("")
  const [previewInput, setPreviewInput] = useState("")
  const [previewImages, setPreviewImages] = useState<string[]>([])

  const [storageKey, setStorageKey] = useState("")
  const [uploadedFileName, setUploadedFileName] = useState("")
  const [fileType, setFileType] = useState("")
  const [fileSize, setFileSize] = useState("")

  const [price, setPrice] = useState("")
  const [discountPrice, setDiscountPrice] = useState("")
  const [tags, setTags] = useState("")

  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isUploadingFile, setIsUploadingFile] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleImgbbUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    target: "thumbnail" | "preview"
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.")
      return
    }

    try {
      setIsUploadingImage(true)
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

      if (target === "thumbnail") {
        setThumbnail(data.url)
      } else {
        setPreviewImages((prev) => [...prev, data.url!])
      }
      toast.success("Image uploaded!")
    } catch {
      toast.error("Network error while uploading image.")
    } finally {
      setIsUploadingImage(false)
      event.target.value = ""
    }
  }

  const handleAddPreviewUrl = () => {
    const trimmed = previewInput.trim()
    if (!isValidHttpUrl(trimmed)) {
      toast.error("Enter a valid preview image URL starting with http(s)://")
      return
    }
    setPreviewImages((prev) => [...prev, trimmed])
    setPreviewInput("")
  }

  const handlePrivateFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]
    if (!file) return

    const ext = file.name.split(".").pop()?.toUpperCase() || ""
    if (
      !PERMITTED_EXTENSIONS.includes(
        ext as (typeof PERMITTED_EXTENSIONS)[number]
      )
    ) {
      toast.error(
        `Unsupported file type ".${ext}". Allowed: ${PERMITTED_EXTENSIONS.join(", ")}`
      )
      event.target.value = ""
      return
    }

    if (file.size > MAX_FILE_BYTES) {
      toast.error("Digital product file must be 100 MB or smaller.")
      event.target.value = ""
      return
    }

    try {
      setIsUploadingFile(true)
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch(`${API_BASE}/api/seller/products/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      })

      const data = (await res.json()) as {
        storageKey?: string
        originalFileName?: string
        fileType?: string
        fileSize?: string
        error?: string
      }

      if (!res.ok || !data.storageKey) {
        toast.error(data.error || "Failed to upload digital product file.")
        return
      }

      setStorageKey(data.storageKey)
      setUploadedFileName(data.originalFileName || file.name)
      setFileType(data.fileType || ext)
      setFileSize(data.fileSize || "")
      toast.success("Product file stored privately!")
    } catch {
      toast.error("Network error while uploading product file.")
    } finally {
      setIsUploadingFile(false)
      event.target.value = ""
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (name.trim().length < 3) {
      toast.error("Product Name must be at least 3 characters.")
      return
    }
    if (!category) {
      toast.error("Please select an active Category.")
      return
    }
    if (shortDescription.trim().length < 10) {
      toast.error("Short Description must be at least 10 characters.")
      return
    }
    if (fullDescription.trim().length < 30) {
      toast.error("Full Description must be at least 30 characters.")
      return
    }
    if (!isValidHttpUrl(thumbnail.trim())) {
      toast.error("Please provide a valid Thumbnail Image URL.")
      return
    }
    if (previewImages.length === 0) {
      toast.error("Please add at least one Preview Image.")
      return
    }
    if (!storageKey) {
      toast.error("Please upload the Digital Product File.")
      return
    }

    const numericPrice = Number(price)
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.error("Regular Price must be greater than 0.")
      return
    }

    if (discountPrice.trim() !== "") {
      const numericDiscount = Number(discountPrice)
      if (
        !Number.isFinite(numericDiscount) ||
        numericDiscount < 0 ||
        numericDiscount >= numericPrice
      ) {
        toast.error(
          "Discount Price must be 0 or higher and less than Regular Price."
        )
        return
      }
    }

    const tagList = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)

    if (tagList.length === 0) {
      toast.error("Please enter at least one tag (comma-separated).")
      return
    }

    if (!fileType || !fileSize) {
      toast.error("File Type and File Size are required.")
      return
    }

    try {
      setIsSubmitting(true)
      const res = await fetch(`${API_BASE}/api/seller/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          category,
          shortDescription: shortDescription.trim(),
          fullDescription: fullDescription.trim(),
          thumbnail: thumbnail.trim(),
          previewImages,
          storageKey,
          price: numericPrice,
          discountPrice:
            discountPrice.trim() !== "" ? Number(discountPrice) : null,
          tags: tagList,
          fileType,
          fileSize,
        }),
      })

      const data = (await res.json()) as {
        product?: { id: string }
        error?: string
      }

      if (!res.ok || !data.product) {
        toast.error(data.error || "Failed to submit product.")
        return
      }

      toast.success("Product submitted with Pending status for Admin approval!")
      router.push("/dashboard/seller/products")
      router.refresh()
    } catch {
      toast.error("Network error while submitting product.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Add New Digital Product
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Submit a digital product for Admin review. New products are saved
          with <span className="font-semibold text-foreground">Pending</span>{" "}
          status and your digital file is stored privately.
        </p>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load active
          categories and upload product files.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-border bg-card p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="product-name"
              className="block text-sm font-medium text-foreground"
            >
              Product Name <span className="text-destructive">*</span>
            </label>
            <input
              id="product-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. SaaS Dashboard UI Kit"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product-category"
              className="block text-sm font-medium text-foreground"
            >
              Category <span className="text-destructive">*</span>
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              {categories.length === 0 ? (
                <option value="">No active categories found</option>
              ) : (
                categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {/* Short Description */}
        <div className="space-y-1.5">
          <label
            htmlFor="product-short-desc"
            className="block text-sm font-medium text-foreground"
          >
            Short Description <span className="text-destructive">*</span>
          </label>
          <input
            id="product-short-desc"
            type="text"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Concise one-line summary shown on product cards"
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Full Description */}
        <div className="space-y-1.5">
          <label
            htmlFor="product-full-desc"
            className="block text-sm font-medium text-foreground"
          >
            Full Description <span className="text-destructive">*</span>
          </label>
          <textarea
            id="product-full-desc"
            rows={5}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed overview, included components/pages, compatibility, and license details..."
            className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Thumbnail Image */}
        <div className="space-y-2">
          <label
            htmlFor="product-thumbnail"
            className="block text-sm font-medium text-foreground"
          >
            Thumbnail Image <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="product-thumbnail"
              type="url"
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              placeholder="https://i.ibb.co/.../thumbnail.png"
              className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-4 text-xs font-medium text-foreground hover:bg-muted">
              <ImagePlus className="size-4 text-indigo-600" />
              <span>Upload ImgBB</span>
              <input
                type="file"
                accept="image/*"
                disabled={isUploadingImage}
                onChange={(e) => handleImgbbUpload(e, "thumbnail")}
                className="sr-only"
              />
            </label>
          </div>
          {thumbnail && isValidHttpUrl(thumbnail) && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={thumbnail}
              alt="Thumbnail preview"
              className="h-28 w-44 rounded-lg border border-border object-cover"
            />
          )}
        </div>

        {/* Preview Images */}
        <div className="space-y-2">
          <label
            htmlFor="product-preview-input"
            className="block text-sm font-medium text-foreground"
          >
            Preview Images <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="product-preview-input"
              type="url"
              value={previewInput}
              onChange={(e) => setPreviewInput(e.target.value)}
              placeholder="Paste a preview image URL and click Add"
              className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleAddPreviewUrl}
              className="h-10 gap-1.5"
            >
              <Plus className="size-4" />
              <span>Add URL</span>
            </Button>
            <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-4 text-xs font-medium text-foreground hover:bg-muted">
              <ImagePlus className="size-4 text-indigo-600" />
              <span>Upload ImgBB</span>
              <input
                type="file"
                accept="image/*"
                disabled={isUploadingImage}
                onChange={(e) => handleImgbbUpload(e, "preview")}
                className="sr-only"
              />
            </label>
          </div>

          {previewImages.length > 0 && (
            <div className="flex flex-wrap gap-3 pt-1">
              {previewImages.map((imgUrl, index) => (
                <div
                  key={`${imgUrl}-${index}`}
                  className="group relative overflow-hidden rounded-lg border border-border"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={`Preview ${index + 1}`}
                    className="h-20 w-28 object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove preview image"
                    onClick={() =>
                      setPreviewImages((prev) =>
                        prev.filter((_, i) => i !== index)
                      )
                    }
                    className="absolute top-1 right-1 rounded bg-black/70 p-1 text-white opacity-90 hover:bg-destructive"
                  >
                    <Trash2 className="size-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Private Digital Product File */}
        <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-foreground">
                Digital Product File (Private Storage){" "}
                <span className="text-destructive">*</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Permitted: {PERMITTED_EXTENSIONS.join(", ")} &middot; Max 100 MB
              </p>
            </div>

            <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700">
              {isUploadingFile ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="size-3.5" />
                  <span>
                    {storageKey ? "Replace File" : "Upload Product File"}
                  </span>
                </>
              )}
              <input
                type="file"
                disabled={isUploadingFile}
                onChange={handlePrivateFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          {storageKey && (
            <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-4 shrink-0" />
              <FileArchive className="size-4 shrink-0" />
              <span className="truncate font-medium">{uploadedFileName}</span>
              <span className="ml-auto shrink-0 font-mono">
                Key: {storageKey.slice(0, 12)}...
              </span>
            </div>
          )}
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="product-price"
              className="block text-sm font-medium text-foreground"
            >
              Regular Price (USD) <span className="text-destructive">*</span>
            </label>
            <input
              id="product-price"
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="29.00"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product-discount"
              className="block text-sm font-medium text-foreground"
            >
              Discount Price (Optional)
            </label>
            <input
              id="product-discount"
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="19.00"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        {/* Tags, File Type & File Size */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="product-tags"
              className="block text-sm font-medium text-foreground"
            >
              Tags (comma-separated){" "}
              <span className="text-destructive">*</span>
            </label>
            <input
              id="product-tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="nextjs, tailwind, dashboard"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product-file-type"
              className="block text-sm font-medium text-foreground"
            >
              File Type <span className="text-destructive">*</span>
            </label>
            <input
              id="product-file-type"
              type="text"
              value={fileType}
              onChange={(e) => setFileType(e.target.value.toUpperCase())}
              placeholder="ZIP"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="product-file-size"
              className="block text-sm font-medium text-foreground"
            >
              File Size <span className="text-destructive">*</span>
            </label>
            <input
              id="product-file-size"
              type="text"
              value={fileSize}
              onChange={(e) => setFileSize(e.target.value)}
              placeholder="12.4 MB"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || isUploadingFile || isUploadingImage}
            className="gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Submitting for Approval...</span>
              </>
            ) : (
              <span>Submit Product</span>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
