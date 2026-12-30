import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { getNormalizedRole } from "@/lib/auth-helpers"
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell"

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview" },
  { label: "Users", href: "/dashboard/admin/users", icon: "users" },
  {
    label: "Seller Applications",
    href: "/dashboard/admin/sellers",
    icon: "sellers",
  },
  { label: "Products", href: "/dashboard/admin/products", icon: "products" },
  { label: "Orders", href: "/dashboard/admin/orders", icon: "purchases" },
  { label: "Payments", href: "/dashboard/admin/payments", icon: "payments" },
  { label: "Reviews", href: "/dashboard/admin/reviews", icon: "reviews" },
  { label: "Profile", href: "/dashboard/admin/profile", icon: "profile" },
]

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/login?redirect=/dashboard/admin")
  }

  const sessionUser = session.user as {
    name?: string | null
    email?: string | null
    image?: string | null
    role?: string | null
    status?: string | null
  }

  if (sessionUser.status === "Blocked") {
    redirect("/unauthorized?reason=blocked")
  }

  const role = getNormalizedRole(sessionUser.role)
  if (role !== "Admin") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell
      title="Admin Dashboard"
      subtitle="Platform moderation, seller approvals, orders, and analytics"
      user={{
        name: sessionUser.name || "Admin",
        email: sessionUser.email || "",
        image: sessionUser.image,
        role,
      }}
      navItems={ADMIN_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  )
}
