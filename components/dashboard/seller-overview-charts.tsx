"use client"

import { BarChart3 } from "lucide-react"

export interface MonthlySellerStat {
  month: string
  sales: number
  grossSales: number
  earnings: number
}

function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-")
  const date = new Date(Number(year), Number(month) - 1, 1)
  if (Number.isNaN(date.getTime())) return monthKey
  return date.toLocaleDateString("en-US", { month: "short", year: "2-digit" })
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function SellerOverviewCharts({
  monthlyStats,
}: {
  monthlyStats: MonthlySellerStat[]
}) {
  if (monthlyStats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-14 text-center">
        <BarChart3 className="mb-2.5 size-9 text-muted-foreground/60" />
        <p className="text-sm font-medium text-foreground">
          No monthly sales data yet
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Monthly sales volume and 90% net earnings charts will populate
          automatically as soon as your products receive paid orders.
        </p>
      </div>
    )
  }

  const maxEarnings = Math.max(...monthlyStats.map((m) => m.earnings), 1)
  const maxSales = Math.max(...monthlyStats.map((m) => m.sales), 1)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-400" />
            Net Earnings (90%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-emerald-500" />
            Units Sold
          </span>
        </div>
        <span>Showing last {monthlyStats.length} active month(s)</span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="flex h-56 items-end gap-3 overflow-x-auto rounded-xl border border-border/70 bg-muted/20 p-4">
          {monthlyStats.map((item) => {
            const earningsHeightPct = Math.max(
              Math.round((item.earnings / maxEarnings) * 100),
              6
            )
            const salesHeightPct = Math.max(
              Math.round((item.sales / maxSales) * 100),
              6
            )

            return (
              <div
                key={item.month}
                className="group flex min-w-[56px] flex-1 flex-col items-center gap-2"
              >
                <div className="flex h-36 w-full items-end justify-center gap-1.5">
                  <div
                    title={`Earnings: ${formatCurrency(item.earnings)}`}
                    style={{ height: `${earningsHeightPct}%` }}
                    className="w-4 rounded-t-md bg-indigo-600 transition-opacity group-hover:opacity-85 dark:bg-indigo-400"
                  />
                  <div
                    title={`Sales: ${item.sales}`}
                    style={{ height: `${salesHeightPct}%` }}
                    className="w-4 rounded-t-md bg-emerald-500 transition-opacity group-hover:opacity-85"
                  />
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-semibold text-foreground">
                    {formatMonthLabel(item.month)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {formatCurrency(item.earnings)} &middot; {item.sales}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
