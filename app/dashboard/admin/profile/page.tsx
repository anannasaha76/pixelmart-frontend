import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  AdminProfileClient,
  type AdminProfileData,
} from "@/components/dashboard/admin-profile-client"

export default async function AdminProfilePage() {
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

  const fallbackProfile: AdminProfileData = {
    id: sessionUser?.id || "",
    name: sessionUser?.name || "",
    email: sessionUser?.email || "",
    image: sessionUser?.image || "",
    phone: "",
    bio: "",
    role: sessionUser?.role || "Admin",
    status: sessionUser?.status || "Active",
  }

  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let profile = fallbackProfile
  let backendUnavailable = false

  try {
    const cookieHeader = requestHeaders.get("cookie") ?? ""
    const res = await fetch(`${backendUrl}/api/admin/profile`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { profile?: AdminProfileData }
      profile = payload.profile ?? fallbackProfile
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminProfileClient
      initialProfile={profile}
      backendUnavailable={backendUnavailable}
    />
  )
}
