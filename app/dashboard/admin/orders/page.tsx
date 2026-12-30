import { headers } from "next/headers"

import {
  AdminOrdersClient,
  type AdminOrderItem,
} from "@/components/dashboard/admin-orders-client"

export default async function AdminOrdersPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let orders: AdminOrderItem[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/admin/orders`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { orders?: AdminOrderItem[] }
      orders = payload.orders ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminOrdersClient
      orders={orders}
      backendUnavailable={backendUnavailable}
    />
  )
}
