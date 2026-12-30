"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  PackageSearch,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  ProductCard,
  type PublicProductCardItem,
} from "@/components/products/product-card"

export interface ExploreCategoryOption {
  id: string
  name: string
  slug: string
}

export interface ExplorePagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ExploreInitialFilters {
  q: string
  category: string
  minPrice: string
  maxPrice: string
  minRating: string
  fileType: string
  sort: string
}

const SORT_OPTIONS = [
  { value: "newest", label: "Recently Added" },
  { value: "popular", label: "Best Selling / Most Popular" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const

const RATING_OPTIONS = [
  { value: "", label: "Any Rating" },
  { value: "4", label: "4 Stars & Up" },
  { value: "3", label: "3 Stars & Up" },
  { value: "2", label: "2 Stars & Up" },
  { value: "1", label: "1 Star & Up" },
] as const

export function ExploreProductsClient({
  products,
  pagination,
  categories,
  fileTypes,
  initialFilters,
  backendUnavailable,
}: {
  products: PublicProductCardItem[]
  pagination: ExplorePagination
  categories: ExploreCategoryOption[]
  fileTypes: string[]
  initialFilters: ExploreInitialFilters
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [q, setQ] = useState(initialFilters.q)
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice)
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const updateQuery = (
    updates: Record<string, string | null | undefined>,
    resetPage = true
  ) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "")

    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value.trim() === "") {
        params.delete(key)
      } else {
        params.set(key, value.trim())
      }
    }

    if (resetPage) {
      params.delete("page")
    }

    const queryString = params.toString()
    router.push(queryString ? `/explore?${queryString}` : "/explore")
  }

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    updateQuery({ q })
  }

  const handlePriceApply = (event: React.FormEvent) => {
    event.preventDefault()
    updateQuery({ minPrice, maxPrice })
  }

  const handleResetFilters = () => {
    setQ("")
    setMinPrice("")
    setMaxPrice("")
    router.push("/explore")
  }

  const hasActiveFilters = Boolean(
    initialFilters.q ||
      initialFilters.category ||
      initialFilters.minPrice ||
      initialFilters.maxPrice ||
      initialFilters.minRating ||
      initialFilters.fileType ||
      (initialFilters.sort && initialFilters.sort !== "newest")
  )

  const filterPanel = (
    <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal className="size-4 text-indigo-600 dark:text-indigo-400" />
          <span>Filters</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Category */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-category"
          className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
        >
          Category
        </label>
        <select
          id="filter-category"
          value={initialFilters.category}
          onChange={(e) => updateQuery({ category: e.target.value })}
          className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <form onSubmit={handlePriceApply} className="space-y-2">
        <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Price Range (USD)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Minimum price"
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-indigo-500"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Maximum price"
            className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-indigo-500"
          />
        </div>
        <Button type="submit" variant="outline" size="sm" className="w-full">
          Apply Price
        </Button>
      </form>

      {/* Rating */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-rating"
          className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
        >
          Minimum Rating
        </label>
        <select
          id="filter-rating"
          value={initialFilters.minRating}
          onChange={(e) => updateQuery({ minRating: e.target.value })}
          className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        >
          {RATING_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* File Type */}
      <div className="space-y-1.5">
        <label
          htmlFor="filter-file-type"
          className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
        >
          File Type
        </label>
        <select
          id="filter-file-type"
          value={initialFilters.fileType}
          onChange={(e) => updateQuery({ fileType: e.target.value })}
          className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="">All File Types</option>
          {fileTypes.map((ft) => (
            <option key={ft} value={ft}>
              {ft}
            </option>
          ))}
        </select>
      </div>
    </div>
  )

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header & Search */}
      <div className="mb-8 flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Explore Digital Products
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Discover {pagination.total} approved template
            {pagination.total === 1 ? "" : "s"}, UI kits, source code packages,
            and creative assets.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-md items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search products, tags, or creators..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="h-10 bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Search
          </Button>
        </form>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to browse approved
          products.
        </div>
      )}

      {/* Sort Bar & Mobile Filter Toggle */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="gap-1.5 lg:hidden"
          >
            <SlidersHorizontal className="size-4" />
            <span>{mobileFiltersOpen ? "Hide Filters" : "Filters"}</span>
          </Button>
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-semibold text-foreground">
              {products.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.total}
            </span>{" "}
            result{pagination.total === 1 ? "" : "s"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="sort-products"
            className="text-xs font-medium text-muted-foreground"
          >
            Sort by:
          </label>
          <select
            id="sort-products"
            value={initialFilters.sort || "newest"}
            onChange={(e) => updateQuery({ sort: e.target.value })}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus:border-indigo-500"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Layout: Sidebar Filters + Product Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <aside
          className={cn(
            "lg:col-span-1",
            mobileFiltersOpen ? "block" : "hidden lg:block"
          )}
        >
          {filterPanel}
        </aside>

        <div className="space-y-8 lg:col-span-3">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-20 text-center">
              <PackageSearch className="mb-3 size-11 text-muted-foreground/60" />
              <h2 className="text-lg font-semibold text-foreground">
                No matching products found
              </h2>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "Try clearing some filters or modifying your search keyword."
                  : "Approved digital products will appear here as soon as Sellers publish them."}
              </p>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleResetFilters}
                  className="mt-5 gap-2"
                >
                  <RotateCcw className="size-4" />
                  <span>Clear All Filters</span>
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {pagination.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex flex-wrap items-center justify-center gap-2 pt-2"
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      updateQuery(
                        { page: String(pagination.page - 1) },
                        false
                      )
                    }
                    className="gap-1"
                  >
                    <ChevronLeft className="size-4" />
                    <span>Previous</span>
                  </Button>

                  {Array.from(
                    { length: pagination.totalPages },
                    (_, i) => i + 1
                  ).map((pageNumber) => (
                    <Button
                      key={pageNumber}
                      type="button"
                      variant={
                        pageNumber === pagination.page ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        updateQuery({ page: String(pageNumber) }, false)
                      }
                      className={cn(
                        pageNumber === pagination.page &&
                          "bg-indigo-600 text-white hover:bg-indigo-700"
                      )}
                    >
                      {pageNumber}
                    </Button>
                  ))}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      updateQuery(
                        { page: String(pagination.page + 1) },
                        false
                      )
                    }
                    className="gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="size-4" />
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
