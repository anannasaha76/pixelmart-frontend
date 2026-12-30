import Link from "next/link"
import { headers } from "next/headers"
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  PlusSquare,
  Star,
  TrendingUp,
  XCircle,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import {
  SellerOverviewCharts,
  type MonthlySellerStat,
} from "@/components/dashboard/seller-overview-charts"

interface SellerStats {
  totalProducts: number
  approvedProducts: number
  pendingProducts: number
  rejectedProducts: number
  totalSales: number
  grossSales: number
  estimatedEarnings: number
  averageRating: number
}

interface BestSellingProduct {
  id: string
  name: string
  category: string
  thumbnail?: string | null
  price: number
  totalSales: number
  averageRating: number
  status: string
}

interface SellerOverviewResponse {
  stats: SellerStats
  monthlyStats: MonthlySellerStat[]
  bestSellingProducts: BestSellingProduct[]
}

const EMPTY_SELLER_OVERVIEW: SellerOverviewResponse = {
  stats: {
    totalProducts: 0,
    approvedProducts: 0,
    pendingProducts: 0,
    rejectedProducts: 0,
    totalSales: 0,
    grossSales: 0,
    estimatedEarnings: 0,
    averageRating: 0,
  },
  monthlyStats: [],
  bestSellingProducts: [],
}

async function fetchSellerOverview(): Promise<{
  data: SellerOverviewResponse
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const response = await fetch(`${backendUrl}/api/seller/overview`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return { data: EMPTY_SELLER_OVERVIEW, backendUnavailable: true }
    }

    const payload = (await response.json()) as SellerOverviewResponse
    return { data: payload, backendUnavailable: false }
  } catch {
    return { data: EMPTY_SELLER_OVERVIEW, backendUnavailable: true }
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export default async function SellerDashboardOverviewPage() {
  const { data, backendUnavailable } = await fetchSellerOverview()
  const { stats, monthlyStats, bestSellingProducts } = data

  const productCards = [
    {
      label: "Total Products",
      value: stats.totalProducts.toString(),
      icon: Package,
      accent:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "Approved Products",
      value: stats.approvedProducts.toString(),
      icon: CheckCircle2,
      accent:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: "Pending Products",
      value: stats.pendingProducts.toString(),
      icon: Clock,
      accent:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      label: "Rejected Products",
      value: stats.rejectedProducts.toString(),
      icon: XCircle,
      accent: "bg-destructive/10 text-destructive",
    },
  ]

  const performanceCards = [
    {
      label: "Total Sales",
      value: stats.totalSales.toString(),
      helper: "Paid order items",
      icon: TrendingUp,
      accent:
        "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400",
    },
    {
      label: "Estimated Earnings",
      value: formatCurrency(stats.estimatedEarnings),
      helper: `90% of ${formatCurrency(stats.grossSales)} gross sales`,
      icon: DollarSign,
      accent:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: "Average Product Rating",
      value: stats.averageRating > 0 ? `${stats.averageRating} / 5` : "0.0 / 5",
      helper: "Across rated products",
      icon: Star,
      accent:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Seller Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time product approvals, sales volume, and net earnings from
            your store.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/seller/products/add"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            )}
          >
            <PlusSquare className="size-4" />
            <span>Add Product</span>
          </Link>
          <Link
            href="/dashboard/seller/products"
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
          <code className="font-mono text-xs">5000</code> to load live seller
          statistics.
        </div>
      )}

      {/* Product Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {productCards.map((card) => {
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
            </div>
          )
        })}
      </div>

      {/* Sales, Earnings & Rating Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {performanceCards.map((card) => {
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

      {/* Monthly Sales & Earnings Chart + Best-Selling Products */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="rounded-2xl border border-border bg-card p-6 xl:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Monthly Sales &amp; Earnings
              </h3>
              <p className="text-xs text-muted-foreground">
                Calculated dynamically from verified paid orders
              </p>
            </div>
            <Link
              href="/dashboard/seller/earnings"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>Earnings report</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <SellerOverviewCharts monthlyStats={monthlyStats} />
        </section>

        <section className="rounded-2xl border border-border bg-card p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Best-Selling Products
              </h3>
              <p className="text-xs text-muted-foreground">
                Top performers in your catalog
              </p>
            </div>
            <Link
              href="/dashboard/seller/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>View all</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {bestSellingProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-12 text-center">
              <Package className="mb-2 size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No products listed yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Submit your first digital product to start tracking sales.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {bestSellingProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {product.thumbnail ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="size-10 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                        <Package className="size-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.category} &middot; {product.totalSales} sales
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {formatCurrency(product.price)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {product.status}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
