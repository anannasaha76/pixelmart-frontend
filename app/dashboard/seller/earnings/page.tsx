import { headers } from "next/headers"
import { DollarSign, Percent, Receipt, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"

interface EarningsHistoryItem {
  orderId: string
  orderNumber: string
  productName: string
  date: string | null
  quantity: number
  grossSale: number
  commission: number
  netEarnings: number
}

interface SellerEarningsSummary {
  totalGrossSales: number
  platformCommission: number
  estimatedNetEarnings: number
  totalUnitsSold: number
}

interface SellerEarningsResponse {
  summary: SellerEarningsSummary
  earningsHistory: EarningsHistoryItem[]
}

const EMPTY_EARNINGS: SellerEarningsResponse = {
  summary: {
    totalGrossSales: 0,
    platformCommission: 0,
    estimatedNetEarnings: 0,
    totalUnitsSold: 0,
  },
  earningsHistory: [],
}

async function fetchSellerEarnings(): Promise<{
  data: SellerEarningsResponse
  backendUnavailable: boolean
}> {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  try {
    const requestHeaders = await headers()
    const cookieHeader = requestHeaders.get("cookie") ?? ""

    const response = await fetch(`${backendUrl}/api/seller/earnings`, {
      method: "GET",
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (!response.ok) {
      return { data: EMPTY_EARNINGS, backendUnavailable: true }
    }

    const payload = (await response.json()) as SellerEarningsResponse
    return { data: payload, backendUnavailable: false }
  } catch {
    return { data: EMPTY_EARNINGS, backendUnavailable: true }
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

export default async function SellerEarningsPage() {
  const { data, backendUnavailable } = await fetchSellerEarnings()
  const { summary, earningsHistory } = data

  const cards = [
    {
      label: "Total Gross Sales",
      value: formatCurrency(summary.totalGrossSales),
      helper: `${summary.totalUnitsSold} verified unit(s) sold`,
      icon: TrendingUp,
      accent:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: "Platform Commission (10%)",
      value: formatCurrency(summary.platformCommission),
      helper: "10% marketplace fee per sale",
      icon: Percent,
      accent:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      label: "Estimated Net Earnings (90%)",
      value: formatCurrency(summary.estimatedNetEarnings),
      helper: "90% creator share from paid orders",
      icon: DollarSign,
      accent:
        "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-xl font-bold tracking-tight text-foreground">
          Earnings &amp; Commission Report
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Calculated from verified paid orders: PixelMart deducts a 10%
          platform commission and credits 90% as your estimated net earnings.
        </p>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load your earnings
          report.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-border bg-card p-6 shadow-xs"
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

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="border-b border-border px-6 py-4">
          <h3 className="text-base font-semibold text-foreground">
            Earnings History
          </h3>
          <p className="text-xs text-muted-foreground">
            Itemized breakdown from verified paid orders
          </p>
        </div>

        {earningsHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Receipt className="mb-3 size-10 text-muted-foreground/60" />
            <p className="text-base font-semibold text-foreground">
              No earnings recorded yet
            </p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Verified paid orders for your products will appear here with gross
              sales, 10% commission, and 90% net earnings.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order ID</th>
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold">Qty</th>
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
                {earningsHistory.map((item, idx) => (
                  <tr
                    key={`${item.orderId}-${idx}`}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-foreground">
                      #{item.orderNumber.slice(-8)}
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {item.productName}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-5 py-4 text-foreground">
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
        )}
      </section>
    </div>
  )
}
