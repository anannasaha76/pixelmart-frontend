import Link from "next/link"
import { Package, Star } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export interface PublicProductCardItem {
  id: string
  name: string
  category: string
  shortDescription?: string
  thumbnail?: string | null
  price: number
  discountPrice?: number | null
  sellerId?: string
  sellerName: string
  averageRating: number
  reviewCount?: number
  totalSales?: number
  fileType?: string
  fileSize?: string
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export function ProductCard({ product }: { product: PublicProductCardItem }) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md">
      {/* Uniform aspect ratio thumbnail */}
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-muted"
      >
        {product.thumbnail ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={product.thumbnail}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/60">
            <Package className="size-9" />
          </div>
        )}

        {product.fileType && (
          <span className="absolute top-3 right-3 rounded-md bg-background/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground shadow-xs backdrop-blur-xs">
            {product.fileType}
          </span>
        )}
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-indigo-600 dark:text-indigo-400">
            {product.category}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {product.averageRating > 0
              ? product.averageRating.toFixed(1)
              : "0.0"}
          </span>
        </div>

        <Link href={`/products/${product.id}`} className="mt-2 block">
          <h3 className="line-clamp-2 min-h-[2.75rem] text-base leading-snug font-semibold text-foreground transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 truncate text-xs text-muted-foreground">
          by <span className="font-medium text-foreground">{product.sellerName}</span>
        </p>

        {/* Footer pinned to bottom for equal card alignment */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3.5 mt-4">
          <div className="flex items-baseline gap-1.5">
            {hasDiscount ? (
              <>
                <span className="text-lg font-bold tracking-tight text-foreground">
                  {formatCurrency(product.discountPrice!)}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(product.price)}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold tracking-tight text-foreground">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.id}`}
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            )}
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  )
}
