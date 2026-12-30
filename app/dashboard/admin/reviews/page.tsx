import { headers } from "next/headers"

import {
  AdminReviewsClient,
  type AdminReviewItem,
} from "@/components/dashboard/admin-reviews-client"

export default async function AdminReviewsPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let reviews: AdminReviewItem[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/admin/reviews`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { reviews?: AdminReviewItem[] }
      reviews = payload.reviews ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminReviewsClient
      initialReviews={reviews}
      backendUnavailable={backendUnavailable}
    />
  )
}
