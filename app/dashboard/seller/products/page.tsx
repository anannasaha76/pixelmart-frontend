import { headers } from "next/headers"

import type { ActiveCategory } from "@/components/dashboard/seller-add-product-client"
import {
  SellerProductsClient,
  type SellerProduct,
} from "@/components/dashboard/seller-products-client"

export default async function SellerProductsPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let products: SellerProduct[] = []
  let categories: ActiveCategory[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const [productsRes, categoriesRes] = await Promise.all([
      fetch(`${backendUrl}/api/seller/products`, {
        method: "GET",
        headers: { cookie: cookieHeader },
        cache: "no-store",
      }),
      fetch(`${backendUrl}/api/categories/active`, {
        method: "GET",
        cache: "no-store",
      }),
    ])

    if (productsRes.ok) {
      const payload = (await productsRes.json()) as {
        products?: SellerProduct[]
      }
      products = payload.products ?? []
    } else {
      backendUnavailable = true
    }

    if (categoriesRes.ok) {
      const catPayload = (await categoriesRes.json()) as {
        categories?: ActiveCategory[]
      }
      categories = catPayload.categories ?? []
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <SellerProductsClient
      initialProducts={products}
      categories={categories}
      backendUnavailable={backendUnavailable}
    />
  )
}
