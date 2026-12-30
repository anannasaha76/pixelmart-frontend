import { headers } from "next/headers"

import {
  AdminProductsClient,
  type AdminProductItem,
  type AdminProductsPagination,
} from "@/components/dashboard/admin-products-client"

interface AdminProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function getSingleParam(
  value: string | string[] | undefined,
  fallback = ""
): string {
  if (Array.isArray(value)) return value[0] ?? fallback
  return value ?? fallback
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const rawParams = await searchParams
  const status = getSingleParam(rawParams.status, "All")
  const page = getSingleParam(rawParams.page, "1")

  const query = new URLSearchParams()
  if (status && status !== "All") query.set("status", status)
  query.set("page", page)
  query.set("limit", "10")

  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let products: AdminProductItem[] = []
  let pagination: AdminProductsPagination = {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  }
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(
      `${backendUrl}/api/admin/products?${query.toString()}`,
      {
        method: "GET",
        headers: { cookie: cookieHeader },
        cache: "no-store",
      }
    )

    if (res.ok) {
      const payload = (await res.json()) as {
        products?: AdminProductItem[]
        pagination?: AdminProductsPagination
      }
      products = payload.products ?? []
      pagination = payload.pagination ?? pagination
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminProductsClient
      key={`${status}-${pagination.page}`}
      initialProducts={products}
      pagination={pagination}
      initialStatus={status}
      backendUnavailable={backendUnavailable}
    />
  )
}
