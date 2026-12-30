import { Suspense } from "react"
import { Loader2 } from "lucide-react"

import type { PublicProductCardItem } from "@/components/products/product-card"
import {
  ExploreProductsClient,
  type ExploreCategoryOption,
  type ExplorePagination,
} from "@/components/products/explore-products-client"

interface ExplorePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function getSingleParam(
  value: string | string[] | undefined,
  fallback = ""
): string {
  if (Array.isArray(value)) return value[0] ?? fallback
  return value ?? fallback
}

export default async function ExploreProductsPage({
  searchParams,
}: ExplorePageProps) {
  const rawParams = await searchParams

  const q = getSingleParam(rawParams.q)
  const category = getSingleParam(rawParams.category)
  const minPrice = getSingleParam(rawParams.minPrice)
  const maxPrice = getSingleParam(rawParams.maxPrice)
  const minRating = getSingleParam(rawParams.minRating)
  const fileType = getSingleParam(rawParams.fileType)
  const sort = getSingleParam(rawParams.sort, "newest")
  const page = getSingleParam(rawParams.page, "1")

  const query = new URLSearchParams()
  if (q) query.set("q", q)
  if (category) query.set("category", category)
  if (minPrice) query.set("minPrice", minPrice)
  if (maxPrice) query.set("maxPrice", maxPrice)
  if (minRating) query.set("minRating", minRating)
  if (fileType) query.set("fileType", fileType)
  if (sort) query.set("sort", sort)
  if (page) query.set("page", page)
  query.set("limit", "9")

  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let products: PublicProductCardItem[] = []
  let pagination: ExplorePagination = {
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1,
  }
  let fileTypes: string[] = []
  let categories: ExploreCategoryOption[] = []
  let backendUnavailable = false

  try {
    const [productsRes, categoriesRes] = await Promise.all([
      fetch(`${backendUrl}/api/products?${query.toString()}`, {
        method: "GET",
        cache: "no-store",
      }),
      fetch(`${backendUrl}/api/categories/active`, {
        method: "GET",
        cache: "no-store",
      }),
    ])

    if (productsRes.ok) {
      const payload = (await productsRes.json()) as {
        products?: PublicProductCardItem[]
        pagination?: ExplorePagination
        fileTypes?: string[]
      }
      products = payload.products ?? []
      pagination = payload.pagination ?? pagination
      fileTypes = payload.fileTypes ?? []
    } else {
      backendUnavailable = true
    }

    if (categoriesRes.ok) {
      const catPayload = (await categoriesRes.json()) as {
        categories?: ExploreCategoryOption[]
      }
      categories = catPayload.categories ?? []
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-indigo-600" />
        </div>
      }
    >
      <ExploreProductsClient
        products={products}
        pagination={pagination}
        categories={categories}
        fileTypes={fileTypes}
        initialFilters={{
          q,
          category,
          minPrice,
          maxPrice,
          minRating,
          fileType,
          sort,
        }}
        backendUnavailable={backendUnavailable}
      />
    </Suspense>
  )
}
