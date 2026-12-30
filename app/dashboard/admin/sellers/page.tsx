import { headers } from "next/headers"

import {
  AdminSellersClient,
  type AdminSellerApplication,
} from "@/components/dashboard/admin-sellers-client"

export default async function AdminSellersPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let applications: AdminSellerApplication[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/admin/sellers`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as {
        applications?: AdminSellerApplication[]
      }
      applications = payload.applications ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminSellersClient
      initialApplications={applications}
      backendUnavailable={backendUnavailable}
    />
  )
}
