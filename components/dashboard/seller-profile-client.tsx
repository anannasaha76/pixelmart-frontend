"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Globe,
  ImagePlus,
  Link2,
  Loader2,
  Lock,
  Mail,
  Package,
  Phone,
  Save,
  ShieldCheck,
  Star,
  Store,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export interface SellerProfileData {
  id: string
  name: string
  email: string
  image: string
  phone: string
  bio: string
  storeName: string
  storeDescription: string
  website: string
  role: string
  status: string
}

export interface SellerApprovedProduct {
  id: string
  name: string
  category: string
  thumbnail?: string | null
  price: number
  discountPrice: number | null
  totalSales: number
  averageRating: number
  fileType: string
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

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export function SellerProfileClient({
  initialProfile,
  approvedProducts,
  backendUnavailable,
}: {
  initialProfile: SellerProfileData
  approvedProducts: SellerApprovedProduct[]
  backendUnavailable: boolean
}) {
  const router = useRouter()

  const [name, setName] = useState(initialProfile.name)
  const [image, setImage] = useState(initialProfile.image)
  const [phone, setPhone] = useState(initialProfile.phone)
  const [bio, setBio] = useState(initialProfile.bio)
  const [storeName, setStoreName] = useState(initialProfile.storeName)
  const [storeDescription, setStoreDescription] = useState(
    initialProfile.storeDescription
  )
  const [website, setWebsite] = useState(initialProfile.website)

  const [photoMode, setPhotoMode] = useState<"url" | "upload">("url")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const initials = (name || initialProfile.email || "S")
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

    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.")
      return
    }

    if (image.trim() && !isValidHttpUrl(image.trim())) {
      toast.error("Enter a valid image URL starting with http:// or https://.")
      return
    }

    if (website.trim() && !isValidHttpUrl(website.trim())) {
      toast.error(
        "Enter a valid website URL starting with http:// or https://."
      )
      return
    }

    try {
      setIsSaving(true)
      const res = await fetch(`${API_BASE}/api/seller/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          website: website.trim(),
        }),
      })

      const data = (await res.json()) as {
        profile?: SellerProfileData
        error?: string
      }

      if (!res.ok || !data.profile) {
        toast.error(data.error || "Failed to update seller profile.")
        return
      }

      setName(data.profile.name)
      setImage(data.profile.image)
      setPhone(data.profile.phone)
      setBio(data.profile.bio)
      setStoreName(data.profile.storeName)
      setStoreDescription(data.profile.storeDescription)
      setWebsite(data.profile.website)
      toast.success("Seller profile updated successfully!")
      router.refresh()
    } catch {
      toast.error("Network error while updating seller profile.")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load and save your
          profile.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-border bg-card p-6 xl:col-span-3"
        >
          <div className="border-b border-border pb-4">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Seller Profile Settings
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Update your profile details, store bio, avatar, and contact
              information.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="seller-name"
                className="block text-sm font-medium text-foreground"
              >
                Full Name <span className="text-destructive">*</span>
              </label>
              <input
                id="seller-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="seller-email"
                className="flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                <span>Email Address</span>
                <Lock className="size-3.5 text-muted-foreground" />
              </label>
              <input
                id="seller-email"
                type="email"
                value={initialProfile.email}
                disabled
                readOnly
                className="h-10 w-full cursor-not-allowed rounded-lg border border-border bg-muted/50 px-3 text-sm text-muted-foreground"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="seller-store-name"
                className="block text-sm font-medium text-foreground"
              >
                Store Name
              </label>
              <input
                id="seller-store-name"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g. NovaUI Studio"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="seller-phone"
                className="block text-sm font-medium text-foreground"
              >
                Contact Phone
              </label>
              <input
                id="seller-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 123-4567"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="seller-website"
              className="block text-sm font-medium text-foreground"
            >
              Website / Portfolio URL
            </label>
            <input
              id="seller-website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://your-studio.com"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Profile Image */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="seller-image"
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
                id="seller-image"
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://i.ibb.co/.../avatar.png"
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
            ) : (
              <label
                htmlFor="seller-image-file"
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
                  id="seller-image-file"
                  type="file"
                  accept="image/*"
                  disabled={isUploading}
                  onChange={handleImgbbUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="seller-bio"
              className="block text-sm font-medium text-foreground"
            >
              Creator Bio
            </label>
            <textarea
              id="seller-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share a short bio displayed on your public creator profile..."
              className="w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="seller-store-desc"
              className="block text-sm font-medium text-foreground"
            >
              Store Description
            </label>
            <textarea
              id="seller-store-desc"
              rows={3}
              value={storeDescription}
              onChange={(e) => setStoreDescription(e.target.value)}
              placeholder="Describe the digital assets and quality standards of your store..."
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

        {/* Public Profile Preview */}
        <aside className="space-y-4 rounded-2xl border border-border bg-card p-6 xl:col-span-2">
          <div className="flex items-center gap-2 border-b border-border pb-4">
            <Store className="size-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-foreground">
              Public Profile Preview
            </h3>
          </div>

          <div className="flex flex-col items-center text-center">
            {image && isValidHttpUrl(image) ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={image}
                alt={name || "Seller avatar"}
                className="size-20 rounded-full border border-border object-cover"
              />
            ) : (
              <div className="flex size-20 items-center justify-center rounded-full bg-indigo-600 text-xl font-bold text-white">
                {initials}
              </div>
            )}

            <h4 className="mt-3 text-lg font-bold text-foreground">
              {storeName || name || "PixelMart Creator"}
            </h4>
            <p className="text-xs text-muted-foreground">by {name || "Seller"}</p>

            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              <ShieldCheck className="size-3.5" />
              {initialProfile.role}
            </span>
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-center leading-relaxed text-muted-foreground">
              {bio ||
                storeDescription ||
                "Add a creator bio or store description to introduce yourself to buyers."}
            </p>

            <div className="space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                <span className="truncate">{initialProfile.email}</span>
              </div>
              {phone && (
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span>{phone}</span>
                </div>
              )}
              {website && isValidHttpUrl(website) && (
                <div className="flex items-center gap-2">
                  <Globe className="size-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <a
                    href={website}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {website}
                  </a>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
              <p className="text-2xl font-bold text-foreground">
                {approvedProducts.length}
              </p>
              <p className="text-xs text-muted-foreground">
                Approved Product Listing
                {approvedProducts.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Approved Product Listings */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Approved Product Listings
            </h3>
            <p className="text-xs text-muted-foreground">
              Products currently live and visible on your public store
            </p>
          </div>
          <Link
            href="/dashboard/seller/products"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Manage All Products
          </Link>
        </div>

        {approvedProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-12 text-center">
            <Package className="mb-2 size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              No approved products yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Once an Admin approves your submitted products, they will be
              showcased here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {approvedProducts.map((product) => (
              <article
                key={product.id}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background transition-shadow hover:shadow-sm"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
                  {product.thumbnail ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={product.thumbnail}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Package className="size-6" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                    {product.category}
                  </p>
                  <h4 className="mt-1 line-clamp-1 text-sm font-semibold text-foreground">
                    {product.name}
                  </h4>
                  <div className="mt-auto flex items-center justify-between pt-3 text-xs">
                    <div>
                      {product.discountPrice !== null ? (
                        <>
                          <span className="font-bold text-foreground">
                            {formatCurrency(product.discountPrice)}
                          </span>
                          <span className="ml-1.5 text-muted-foreground line-through">
                            {formatCurrency(product.price)}
                          </span>
                        </>
                      ) : (
                        <span className="font-bold text-foreground">
                          {formatCurrency(product.price)}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {product.averageRating > 0
                        ? product.averageRating.toFixed(1)
                        : "0.0"}{" "}
                      &middot; {product.totalSales} sales
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
