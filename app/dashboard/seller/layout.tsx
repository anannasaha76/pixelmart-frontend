import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { getNormalizedRole } from "@/lib/auth-helpers"
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/dashboard-shell"

const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: "overview" },
  {
    label: "My Products",
    href: "/dashboard/seller/products",
    icon: "products",
  },
  {
    label: "Add Product",
    href: "/dashboard/seller/products/add",
    icon: "addProduct",
  },
  { label: "Sales", href: "/dashboard/seller/sales", icon: "sales" },
  { label: "Earnings", href: "/dashboard/seller/earnings", icon: "earnings" },
  { label: "Reviews", href: "/dashboard/seller/reviews", icon: "reviews" },
  { label: "Profile", href: "/dashboard/seller/profile", icon: "profile" },
]

export default async function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user) {
    redirect("/login?redirect=/dashboard/seller")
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
  if (role !== "Seller") {
    redirect("/unauthorized")
  }

  return (
    <DashboardShell
      title="Seller Dashboard"
      subtitle="Manage your digital products, sales performance, and earnings"
      user={{
        name: sessionUser.name || "Seller",
        email: sessionUser.email || "",
        image: sessionUser.image,
        role,
      }}
      navItems={SELLER_NAV_ITEMS}
    >
      {children}
    </DashboardShell>
  )
}
