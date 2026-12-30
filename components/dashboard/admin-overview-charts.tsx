"use client"

import { BarChart3, PieChart, Users } from "lucide-react"

export interface MonthlySalesRevenuePoint {
  month: string
  orders: number
  revenue: number
}

export interface MonthlyRegistrationPoint {
  month: string
  users: number
}

export interface CategoryDistributionPoint {
  category: string
  count: number
}

const BAR_COLORS = [
  "bg-indigo-600 dark:bg-indigo-400",
  "bg-emerald-500",
  "bg-cyan-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-rose-500",
]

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

export function AdminMonthlyRevenueChart({
  data,
}: {
  data: MonthlySalesRevenuePoint[]
}) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-14 text-center">
        <BarChart3 className="mb-2.5 size-9 text-muted-foreground/60" />
        <p className="text-sm font-medium text-foreground">
          No paid order data yet
        </p>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Monthly sales and verified gross revenue bars will appear here once
          orders are paid.
        </p>
      </div>
    )
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1)
  const maxOrders = Math.max(...data.map((d) => d.orders), 1)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-indigo-600 dark:bg-indigo-400" />
            Gross Revenue
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-emerald-500" />
            Paid Orders
          </span>
        </div>
        <span>Last {data.length} active month(s)</span>
      </div>

      <div className="flex h-56 items-end gap-3 overflow-x-auto rounded-xl border border-border/70 bg-muted/20 p-4">
        {data.map((item) => {
          const revPct = Math.max(
            Math.round((item.revenue / maxRevenue) * 100),
            6
          )
          const ordPct = Math.max(
            Math.round((item.orders / maxOrders) * 100),
            6
          )

          return (
            <div
              key={item.month}
              className="group flex min-w-[60px] flex-1 flex-col items-center gap-2"
            >
              <div className="flex h-36 w-full items-end justify-center gap-1.5">
                <div
                  title={`Revenue: ${formatCurrency(item.revenue)}`}
                  style={{ height: `${revPct}%` }}
                  className="w-4 rounded-t-md bg-indigo-600 transition-opacity group-hover:opacity-85 dark:bg-indigo-400"
                />
                <div
                  title={`Orders: ${item.orders}`}
                  style={{ height: `${ordPct}%` }}
                  className="w-4 rounded-t-md bg-emerald-500 transition-opacity group-hover:opacity-85"
                />
              </div>
              <div className="text-center">
                <p className="text-[11px] font-semibold text-foreground">
                  {formatMonthLabel(item.month)}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {formatCurrency(item.revenue)} &middot; {item.orders}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AdminRegistrationsChart({
  data,
}: {
  data: MonthlyRegistrationPoint[]
}) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-12 text-center">
        <Users className="mb-2.5 size-8 text-muted-foreground/60" />
        <p className="text-sm font-medium text-foreground">
          No registration history yet
        </p>
      </div>
    )
  }

  const maxUsers = Math.max(...data.map((d) => d.users), 1)

  return (
    <div className="flex h-48 items-end gap-3 overflow-x-auto rounded-xl border border-border/70 bg-muted/20 p-4">
      {data.map((item) => {
        const heightPct = Math.max(Math.round((item.users / maxUsers) * 100), 8)
        return (
          <div
            key={item.month}
            className="flex min-w-[48px] flex-1 flex-col items-center gap-2"
          >
            <span className="text-[11px] font-semibold text-foreground">
              {item.users}
            </span>
            <div className="flex h-28 w-full items-end justify-center">
              <div
                title={`${item.users} registered`}
                style={{ height: `${heightPct}%` }}
                className="w-7 rounded-t-md bg-cyan-500 transition-opacity hover:opacity-85"
              />
            </div>
            <span className="text-[10px] text-muted-foreground">
              {formatMonthLabel(item.month)}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function AdminCategoryDistributionChart({
  data,
}: {
  data: CategoryDistributionPoint[]
}) {
  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-12 text-center">
        <PieChart className="mb-2.5 size-8 text-muted-foreground/60" />
        <p className="text-sm font-medium text-foreground">
          No products submitted yet
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Category distribution bars will populate as Sellers submit products.
        </p>
      </div>
    )
  }

  const totalProducts = data.reduce((sum, item) => sum + item.count, 0)

  return (
    <div className="space-y-3.5">
      {data.map((item, idx) => {
        const pct =
          totalProducts > 0
            ? Math.round((item.count / totalProducts) * 100)
            : 0
        const barColor = BAR_COLORS[idx % BAR_COLORS.length]

        return (
          <div key={item.category} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                {item.category}
              </span>
              <span className="text-muted-foreground">
                {item.count} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                style={{ width: `${Math.max(pct, 3)}%` }}
                className={`h-full rounded-full ${barColor}`}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
