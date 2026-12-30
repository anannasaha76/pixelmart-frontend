import { headers } from "next/headers"

import {
  SellerReviewsClient,
  type SellerReviewItem,
  type SellerReviewProductOption,
} from "@/components/dashboard/seller-reviews-client"

export default async function SellerReviewsPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let reviews: SellerReviewItem[] = []
  let products: SellerReviewProductOption[] = []
  let backendUnavailable = false

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/seller/reviews`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as {
        reviews?: SellerReviewItem[]
        products?: SellerReviewProductOption[]
      }
      reviews = payload.reviews ?? []
      products = payload.products ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <SellerReviewsClient
      reviews={reviews}
      products={products}
      backendUnavailable={backendUnavailable}
    />
  )
}
