import { headers } from "next/headers"

import {
  AdminPaymentsClient,
  type AdminPaymentItem,
} from "@/components/dashboard/admin-payments-client"

export default async function AdminPaymentsPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let payments: AdminPaymentItem[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/admin/payments`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { payments?: AdminPaymentItem[] }
      payments = payload.payments ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminPaymentsClient
      payments={payments}
      backendUnavailable={backendUnavailable}
    />
  )
}
