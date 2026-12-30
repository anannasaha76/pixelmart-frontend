import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { getNormalizedRole } from "@/lib/auth-helpers"
import {
  BecomeSellerClient,
  type SellerApplicationData,
} from "@/components/seller/become-seller-client"

export default async function BecomeASellerPage() {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session?.user) {
    redirect("/login?redirect=/become-a-seller")
  }

  const sessionUser = session.user as {
    role?: string | null
    status?: string | null
  }

  if (sessionUser.status === "Blocked") {
    redirect("/unauthorized?reason=blocked")
  }

  const role = getNormalizedRole(sessionUser.role)
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let application: SellerApplicationData | null = null
  let backendUnavailable = false

  try {
    const cookieHeader = requestHeaders.get("cookie") ?? ""
    const res = await fetch(`${backendUrl}/api/seller-applications/me`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as {
        application?: SellerApplicationData | null
      }
      application = payload.application ?? null
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <BecomeSellerClient
      role={role}
      initialApplication={application}
      backendUnavailable={backendUnavailable}
    />
  )
}
