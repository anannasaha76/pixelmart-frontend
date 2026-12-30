import { headers } from "next/headers"

import {
  BuyerReviewsClient,
  type BuyerReview,
  type EligibleReviewProduct,
} from "@/components/dashboard/buyer-reviews-client"

async function fetchBuyerReviews(): Promise<{
  reviews: BuyerReview[]
  eligibleProducts: EligibleReviewProduct[]
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const response = await fetch(`${backendUrl}/api/buyer/reviews`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return {
        reviews: [],
        eligibleProducts: [],
        backendUnavailable: true,
      }
    }

    const payload = (await response.json()) as {
      reviews?: BuyerReview[]
      eligibleProducts?: EligibleReviewProduct[]
    }

    return {
      reviews: payload.reviews ?? [],
      eligibleProducts: payload.eligibleProducts ?? [],
      backendUnavailable: false,
    }
  } catch {
    return {
      reviews: [],
      eligibleProducts: [],
      backendUnavailable: true,
    }
  }
}

export default async function BuyerReviewsPage() {
  const { reviews, eligibleProducts, backendUnavailable } =
    await fetchBuyerReviews()

  return (
    <BuyerReviewsClient
      initialReviews={reviews}
      initialEligibleProducts={eligibleProducts}
      backendUnavailable={backendUnavailable}
    />
  )
}
