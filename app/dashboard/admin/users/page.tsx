import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import {
  AdminUsersClient,
  type AdminUserItem,
} from "@/components/dashboard/admin-users-client"

export default async function AdminUsersPage() {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })
  const currentAdminId = (session?.user as { id?: string } | undefined)?.id || ""

  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let users: AdminUserItem[] = []
  let backendUnavailable = false

  try {
    const cookieHeader = requestHeaders.get("cookie") ?? ""
    const res = await fetch(`${backendUrl}/api/admin/users`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { users?: AdminUserItem[] }
      users = payload.users ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <AdminUsersClient
      initialUsers={users}
      currentAdminId={currentAdminId}
      backendUnavailable={backendUnavailable}
    />
  )
}
