import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  BuyerProfileClient,
  type BuyerProfileData,
} from "@/components/dashboard/buyer-profile-client"

async function fetchBuyerProfile(): Promise<{
  profile: BuyerProfileData
  backendUnavailable: boolean
}> {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  const sessionUser = session?.user as
    | {
        id?: string
        name?: string | null
        email?: string | null
        image?: string | null
        role?: string | null
        status?: string | null
      }
    | undefined

  const fallbackProfile: BuyerProfileData = {
    id: sessionUser?.id || "",
    name: sessionUser?.name || "",
    email: sessionUser?.email || "",
    image: sessionUser?.image || "",
    phone: "",
    bio: "",
    role: sessionUser?.role || "Buyer",
    status: sessionUser?.status || "Active",
  }

  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const cookieHeader = requestHeaders.get("cookie") ?? ""
    const response = await fetch(`${backendUrl}/api/buyer/profile`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return { profile: fallbackProfile, backendUnavailable: true }
    }

    const payload = (await response.json()) as { profile?: BuyerProfileData }
    return {
      profile: payload.profile ?? fallbackProfile,
      backendUnavailable: false,
    }
  } catch {
    return { profile: fallbackProfile, backendUnavailable: true }
  }
}

export default async function BuyerProfilePage() {
  const { profile, backendUnavailable } = await fetchBuyerProfile()

  return (
    <BuyerProfileClient
      initialProfile={profile}
      backendUnavailable={backendUnavailable}
    />
  )
}
