import Link from "next/link"
import { headers } from "next/headers"
import {
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import {
  AdminCategoryDistributionChart,
  AdminMonthlyRevenueChart,
  AdminRegistrationsChart,
  type CategoryDistributionPoint,
  type MonthlyRegistrationPoint,
  type MonthlySalesRevenuePoint,
} from "@/components/dashboard/admin-overview-charts"

interface AdminStats {
  totalUsers: number
  totalSellers: number
  totalBuyers: number
  totalProducts: number
  pendingProductApprovals: number
  pendingSellerApprovals: number
  pendingApprovals: number
  totalOrders: number
  verifiedGrossRevenue: number
}

interface AdminOverviewResponse {
  stats: AdminStats
  monthlySalesRevenue: MonthlySalesRevenuePoint[]
  monthlyRegistrations: MonthlyRegistrationPoint[]
  categoryDistribution: CategoryDistributionPoint[]
}

const EMPTY_OVERVIEW: AdminOverviewResponse = {
  stats: {
    totalUsers: 0,
    totalSellers: 0,
    totalBuyers: 0,
    totalProducts: 0,
    pendingProductApprovals: 0,
    pendingSellerApprovals: 0,
    pendingApprovals: 0,
    totalOrders: 0,
    verifiedGrossRevenue: 0,
  },
  monthlySalesRevenue: [],
  monthlyRegistrations: [],
  categoryDistribution: [],
}

async function fetchAdminOverview(): Promise<{
  data: AdminOverviewResponse
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const res = await fetch(`${backendUrl}/api/admin/overview`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (!res.ok) {
      return { data: EMPTY_OVERVIEW, backendUnavailable: true }
    }

    const payload = (await res.json()) as AdminOverviewResponse
    return { data: payload, backendUnavailable: false }
  } catch {
    return { data: EMPTY_OVERVIEW, backendUnavailable: true }
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export default async function AdminDashboardOverviewPage() {
  const { data, backendUnavailable } = await fetchAdminOverview()
  const {
    stats,
    monthlySalesRevenue,
    monthlyRegistrations,
    categoryDistribution,
  } = data

  const kpiCards = [
    {
      label: "Total Users",
      value: stats.totalUsers.toString(),
      helper: "Registered accounts",
      icon: Users,
      accent:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "Total Sellers",
      value: stats.totalSellers.toString(),
      helper: "Approved creators",
      icon: Store,
      accent:
        "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
    },
    {
      label: "Total Buyers",
      value: stats.totalBuyers.toString(),
      helper: "Customer accounts",
      icon: UserCheck,
      accent:
        "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400",
    },
    {
      label: "Total Products",
      value: stats.totalProducts.toString(),
      helper: "All submitted listings",
      icon: Package,
      accent:
        "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400",
    },
    {
      label: "Pending Approvals",
      value: stats.pendingApprovals.toString(),
      helper: `${stats.pendingProductApprovals} products · ${stats.pendingSellerApprovals} sellers`,
      icon: Clock,
      accent:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders.toString(),
      helper: "Marketplace orders",
      icon: ShoppingBag,
      accent:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "Verified Gross Revenue",
      value: formatCurrency(stats.verifiedGrossRevenue),
      helper: "From verified paid orders",
      icon: DollarSign,
      accent:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Platform Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live database aggregations across users, sellers, products, orders,
            and revenue.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/admin/sellers"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "bg-indigo-600 text-white hover:bg-indigo-700"
            )}
          >
            Review Seller Apps
          </Link>
          <Link
            href="/dashboard/admin/products"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Manage Products
          </Link>
        </div>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load live admin
          statistics.
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {card.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                    {card.value}
                  </p>
                </div>
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    card.accent
                  )}
                >
                  <Icon className="size-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{card.helper}</p>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="rounded-2xl border border-border bg-card p-6 xl:col-span-3">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-foreground">
              Monthly Sales &amp; Revenue
            </h3>
            <p className="text-xs text-muted-foreground">
              Verified paid orders and gross revenue grouped by month
            </p>
          </div>
          <AdminMonthlyRevenueChart data={monthlySalesRevenue} />
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 xl:col-span-2">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-foreground">
              Product Category Distribution
            </h3>
            <p className="text-xs text-muted-foreground">
              Share of submitted products across categories
            </p>
          </div>
          <AdminCategoryDistributionChart data={categoryDistribution} />
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-foreground">
            User Registration Statistics
          </h3>
          <p className="text-xs text-muted-foreground">
            New accounts registered per month
          </p>
        </div>
        <AdminRegistrationsChart data={monthlyRegistrations} />
      </section>
    </div>
  )
}
