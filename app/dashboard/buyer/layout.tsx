import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { getNormalizedRole } from "@/lib/auth-helpers"
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell"

const BUYER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/buyer", icon: "overview" },
  {
    label: "My Purchases",
    href: "/dashboard/buyer/purchases",
    icon: "purchases",
  },
  { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: "reviews" },
  { label: "Profile", href: "/dashboard/buyer/profile", icon: "profile" },
]

export default async function BuyerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/login?redirect=/dashboard/buyer")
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
  if (role !== "Buyer") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell
      title="Buyer Dashboard"
      subtitle="Track your purchases, downloads, and product reviews"
      user={{
        name: sessionUser.name || "Buyer",
        email: sessionUser.email || "",
        image: sessionUser.image,
        role,
      }}
      navItems={BUYER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  )
}
