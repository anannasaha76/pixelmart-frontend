import Link from "next/link"
import { headers } from "next/headers"
import { DollarSign, Package, Percent, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

interface SellerSaleItem {
  orderId: string
  orderNumber: string
  productId: string
  productName: string
  productThumbnail?: string | null
  purchaseDate: string | null
  quantity: number
  grossSale: number
  commission: number
  netEarnings: number
}

interface SellerSalesSummary {
  totalQuantity: number
  totalGrossSales: number
  totalCommission: number
  totalNetEarnings: number
}

interface SellerSalesResponse {
  sales: SellerSaleItem[]
  summary: SellerSalesSummary
}

const EMPTY_SALES: SellerSalesResponse = {
  sales: [],
  summary: {
    totalQuantity: 0,
    totalGrossSales: 0,
    totalCommission: 0,
    totalNetEarnings: 0,
  },
}

async function fetchSellerSales(): Promise<{
  data: SellerSalesResponse
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const response = await fetch(`${backendUrl}/api/seller/sales`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (!response.ok) {
      return { data: EMPTY_SALES, backendUnavailable: true }
    }

    const payload = (await response.json()) as SellerSalesResponse
    return { data: payload, backendUnavailable: false }
  } catch {
    return { data: EMPTY_SALES, backendUnavailable: true }
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function formatDate(isoDate?: string | null): string {
  if (!isoDate) return "—"
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return "—"
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export default async function SellerSalesPage() {
  const { data, backendUnavailable } = await fetchSellerSales()
  const { sales, summary } = data

  const summaryCards = [
    {
      label: "Units Sold",
      value: summary.totalQuantity.toString(),
      icon: Package,
      accent:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "Gross Sales",
      value: formatCurrency(summary.totalGrossSales),
      icon: TrendingUp,
      accent:
        "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400",
    },
    {
      label: "Platform Commission (10%)",
      value: formatCurrency(summary.totalCommission),
      icon: Percent,
      accent:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      label: "Net Earnings (90%)",
      value: formatCurrency(summary.totalNetEarnings),
      icon: DollarSign,
      accent:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Sales History
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified paid order items for your products, including 10% platform
            commission and 90% net earnings.
          </p>
        </div>
        <Link
          href="/dashboard/seller/earnings"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          View Earnings Summary
        </Link>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load your sales.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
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

      {sales.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <TrendingUp className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No paid sales yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Once customers complete payment for your approved products, each
            order item will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order ID</th>
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-5 py-3.5 font-semibold">Purchase Date</th>
                  <th className="px-5 py-3.5 font-semibold">Quantity</th>
                  <th className="px-5 py-3.5 font-semibold">Gross Sale</th>
                  <th className="px-5 py-3.5 font-semibold">
                    Commission (10%)
                  </th>
                  <th className="px-5 py-3.5 font-semibold">
                    Net Earnings (90%)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sales.map((item, idx) => (
                  <tr
                    key={`${item.orderId}-${item.productId}-${idx}`}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-foreground">
                      #{item.orderNumber.slice(-8)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.productThumbnail ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={item.productThumbnail}
                            alt={item.productName}
                            className="size-9 shrink-0 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                            <Package className="size-4" />
                          </div>
                        )}
                        <span className="max-w-[200px] truncate font-medium text-foreground">
                          {item.productName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(item.purchaseDate)}
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {item.quantity}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-foreground">
                      {formatCurrency(item.grossSale)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-amber-600 dark:text-amber-400">
                      -{formatCurrency(item.commission)}
                    </td>
                    <td className="px-5 py-4 font-semibold whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(item.netEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
