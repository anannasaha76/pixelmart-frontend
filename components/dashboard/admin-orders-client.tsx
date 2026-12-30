"use client"

import { useMemo, useState } from "react"
import {
  CreditCard,
  Eye,
  Receipt,
  Search,
  ShoppingBag,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface AdminOrderItem {
  id: string
  orderNumber: string
  buyerId: string
  buyerName: string
  buyerEmail: string
  items: {
    productId: string
    name: string
    price: number
    quantity: number
  }[]
  subtotal: number
  discount: number
  totalAmount: number
  paymentStatus: string
  orderStatus: string
  paymentGateway: string
  transactionId: string
  createdAt: string | null
  paidAt: string | null
}

const ORDER_STATUSES = [
  "All",
  "Processing",
  "Completed",
  "Cancelled",
] as const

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

function getPaymentBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    case "failed":
    case "cancelled":
      return "bg-destructive/10 text-destructive"
    default:
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400"
  }
}

function getOrderBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "completed":
    case "delivered":
      return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
    case "cancelled":
      return "bg-destructive/10 text-destructive"
    default:
      return "bg-muted text-muted-foreground"
  }
}

export function AdminOrdersClient({
  orders,
  backendUnavailable,
}: {
  orders: AdminOrderItem[]
  backendUnavailable: boolean
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("All")
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderItem | null>(
    null
  )

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      if (
        statusFilter !== "All" &&
        order.orderStatus.toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false
      }
      if (q) {
        const matchesId =
          order.id.toLowerCase().includes(q) ||
          order.orderNumber.toLowerCase().includes(q)
        const matchesEmail = order.buyerEmail.toLowerCase().includes(q)
        return matchesId || matchesEmail
      }
      return true
    })
  }, [orders, searchQuery, statusFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Order Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor marketplace orders and buyer activity. Payment status is
            gateway-verified and read-only.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search Order ID or Buyer Email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:w-64"
            />
          </div>

          <select
            aria-label="Filter orders by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load orders.
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <ShoppingBag className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No matching orders
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {orders.length === 0
              ? "Customer orders will appear here once buyers start checking out."
              : "Try adjusting your search query or status filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order ID</th>
                  <th className="px-5 py-3.5 font-semibold">Buyer</th>
                  <th className="px-5 py-3.5 font-semibold">
                    Purchased Products
                  </th>
                  <th className="px-5 py-3.5 font-semibold">Total Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Order Status</th>
                  <th className="px-5 py-3.5 font-semibold">Order Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-foreground">
                      #{order.orderNumber.slice(-8)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">
                        {order.buyerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.buyerEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="max-w-xs truncate text-foreground">
                        {order.items.map((i) => i.name).join(", ") ||
                          "Digital Product"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </p>
                    </td>
                    <td className="px-5 py-4 font-semibold whitespace-nowrap text-foreground">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          getOrderBadgeClass(order.orderStatus)
                        )}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                        className="gap-1.5"
                      >
                        <Eye className="size-3.5" />
                        <span>View Details</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Details Modal (Read-only payment status) */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  Order #{selectedOrder.orderNumber.slice(-8)}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Buyer: {selectedOrder.buyerName} ({selectedOrder.buyerEmail})
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSelectedOrder(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="mt-5 space-y-5">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <CreditCard className="size-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Gateway &amp; Status (Read-Only)</span>
                </div>
                <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Transaction ID</dt>
                    <dd className="mt-0.5 font-mono font-medium text-foreground">
                      {selectedOrder.transactionId}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Payment Gateway</dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {selectedOrder.paymentGateway}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Payment Status</dt>
                    <dd className="mt-1">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          getPaymentBadgeClass(selectedOrder.paymentStatus)
                        )}
                      >
                        {selectedOrder.paymentStatus}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Order Status</dt>
                    <dd className="mt-1">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                          getOrderBadgeClass(selectedOrder.orderStatus)
                        )}
                      >
                        {selectedOrder.orderStatus}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Receipt className="size-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Purchased Products</span>
                </div>
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {selectedOrder.items.map((item, idx) => (
                    <li
                      key={`${item.productId}-${idx}`}
                      className="flex items-center justify-between p-3.5 text-sm"
                    >
                      <span className="font-medium text-foreground">
                        {item.name} &times; {item.quantity}
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Discount</span>
                  <span>-{formatCurrency(selectedOrder.discount)}</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-bold text-foreground">
                  <span>Total Amount</span>
                  <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
