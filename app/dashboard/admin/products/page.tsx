import { headers } from "next/headers"

import {
  AdminProductsClient,
  type AdminProductItem,
} from "@/components/dashboard/admin-products-client"

export default async function AdminProductsPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let products: AdminProductItem[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/admin/products`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { products?: AdminProductItem[] }
      products = payload.products ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminProductsClient
      initialProducts={products}
      backendUnavailable={backendUnavailable}
    />
  )
}
