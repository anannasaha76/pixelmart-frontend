import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  SellerProfileClient,
  type SellerApprovedProduct,
  type SellerProfileData,
} from "@/components/dashboard/seller-profile-client"

export default async function SellerProfilePage() {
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

  const fallbackProfile: SellerProfileData = {
    id: sessionUser?.id || "",
    name: sessionUser?.name || "",
    email: sessionUser?.email || "",
    image: sessionUser?.image || "",
    phone: "",
    bio: "",
    storeName: "",
    storeDescription: "",
    website: "",
    role: sessionUser?.role || "Seller",
    status: sessionUser?.status || "Active",
  }

  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let profile = fallbackProfile
  let approvedProducts: SellerApprovedProduct[] = []
  let backendUnavailable = false

  try {
    const cookieHeader = requestHeaders.get("cookie") ?? ""
    const res = await fetch(`${backendUrl}/api/seller/profile`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as {
        profile?: SellerProfileData
        approvedProducts?: SellerApprovedProduct[]
      }
      profile = payload.profile ?? fallbackProfile
      approvedProducts = payload.approvedProducts ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <SellerProfileClient
      initialProfile={profile}
      approvedProducts={approvedProducts}
      backendUnavailable={backendUnavailable}
    />
  )
}
