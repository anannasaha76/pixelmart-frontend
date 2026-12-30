import { headers } from "next/headers"

import {
  BuyerPurchasesClient,
  type BuyerOrder,
} from "@/components/dashboard/buyer-purchases-client"

async function fetchBuyerPurchases(): Promise<{
  orders: BuyerOrder[]
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const response = await fetch(`${backendUrl}/api/buyer/purchases`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return { orders: [], backendUnavailable: true }
    }

    const payload = (await response.json()) as { orders?: BuyerOrder[] }
    return {
      orders: payload.orders ?? [],
      backendUnavailable: false,
    }
  } catch {
    return { orders: [], backendUnavailable: true }
  }
}

export default async function BuyerPurchasesPage() {
  const { orders, backendUnavailable } = await fetchBuyerPurchases()

  return (
    <BuyerPurchasesClient
      orders={orders}
      backendUnavailable={backendUnavailable}
    />
  )
}
