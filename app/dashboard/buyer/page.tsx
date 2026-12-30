import Link from "next/link"
import { headers } from "next/headers"
import {
  ArrowUpRight,
  Compass,
  DollarSign,
  Download,
  FileArchive,
  MessageSquare,
  ShoppingBag,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

interface BuyerStats {
  totalPurchases: number
  totalAmountSpent: number
  downloadableProducts: number
  totalReviews: number
}

interface RecentPurchase {
  id: string
  orderNumber: string
  itemsCount: number
  productNames: string[]
  totalAmount: number
  paymentStatus: string
  orderStatus: string
  createdAt: string
}

interface RecentDownload {
  orderId: string
  productId: string
  name: string
  thumbnail?: string
  fileType: string
  fileSize: string
  accessedAt: string
}

interface BuyerOverviewResponse {
  stats: BuyerStats
  recentPurchases: RecentPurchase[]
  recentlyAccessedDownloads: RecentDownload[]
}

const EMPTY_OVERVIEW: BuyerOverviewResponse = {
  stats: {
    totalPurchases: 0,
    totalAmountSpent: 0,
    downloadableProducts: 0,
    totalReviews: 0,
  },
  recentPurchases: [],
  recentlyAccessedDownloads: [],
}

async function fetchBuyerOverview(): Promise<{
  data: BuyerOverviewResponse
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const response = await fetch(`${backendUrl}/api/buyer/overview`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return { data: EMPTY_OVERVIEW, backendUnavailable: true }
    }

    const payload = (await response.json()) as BuyerOverviewResponse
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

function formatDate(isoDate?: string): string {
  if (!isoDate) return "—"
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return "—"
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default async function BuyerDashboardOverviewPage() {
  const { data, backendUnavailable } = await fetchBuyerOverview()
  const { stats, recentPurchases, recentlyAccessedDownloads } = data

  const statCards = [
    {
      label: "Total Purchases",
      value: stats.totalPurchases.toString(),
      helper: "Completed orders",
      icon: ShoppingBag,
      accent:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "Total Amount Spent",
      value: formatCurrency(stats.totalAmountSpent),
      helper: "Across all paid orders",
      icon: DollarSign,
      accent:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: "Downloadable Products",
      value: stats.downloadableProducts.toString(),
      helper: "Unique digital assets owned",
      icon: Download,
      accent:
        "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400",
    },
    {
      label: "Total Reviews",
      value: stats.totalReviews.toString(),
      helper: "Verified product reviews",
      icon: MessageSquare,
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
            Overview
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your live marketplace activity, spending summary, and instant
            digital downloads.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "gap-2 bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            )}
          >
            <Compass className="size-4" />
            <span>Explore Products</span>
          </Link>
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            View All Purchases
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
          <code className="font-mono text-xs">5000</code> to load live database
          aggregations.
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-sm"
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

      {/* Recent Purchases & Recently Accessed Downloads */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Purchases */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Recent Purchases
              </h3>
              <p className="text-xs text-muted-foreground">
                Your latest orders and payment statuses
              </p>
            </div>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>View all</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {recentPurchases.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
              <ShoppingBag className="mb-2 size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No purchases yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Once you purchase a digital asset, your order history will
                appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="pb-2.5 font-medium">Order</th>
                    <th className="pb-2.5 font-medium">Date</th>
                    <th className="pb-2.5 font-medium">Amount</th>
                    <th className="pb-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recentPurchases.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-3">
                        <p className="font-mono text-xs font-medium text-foreground">
                          #{order.orderNumber.slice(-8)}
                        </p>
                        <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                          {order.productNames.join(", ") ||
                            `${order.itemsCount} item(s)`}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3 pr-3 font-medium text-foreground">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="py-3">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            order.paymentStatus === "Paid"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recently Accessed Downloads */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Recently Accessed Downloads
              </h3>
              <p className="text-xs text-muted-foreground">
                Quick access to your purchased digital files
              </p>
            </div>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>All files</span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {recentlyAccessedDownloads.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
              <FileArchive className="mb-2 size-8 text-muted-foreground/60" />
              <p className="text-sm font-medium text-foreground">
                No downloads available
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Purchased templates, UI kits, and source packages will be ready
                for instant download here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentlyAccessedDownloads.map((item) => (
                <li
                  key={`${item.orderId}-${item.productId}`}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.thumbnail ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="size-10 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                        <FileArchive className="size-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.fileType} &middot; {item.fileSize} &middot;{" "}
                        {formatDate(item.accessedAt)}
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/buyer/purchases`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "shrink-0 gap-1.5"
                    )}
                  >
                    <Download className="size-3.5" />
                    <span>Access</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
