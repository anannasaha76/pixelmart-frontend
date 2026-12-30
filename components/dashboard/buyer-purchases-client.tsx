"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Compass,
  CreditCard,
  Eye,
  FileArchive,
  Receipt,
  ShoppingBag,
  X,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export interface PurchasedOrderItem {
  productId: string
  name: string
  thumbnail?: string | null
  price: number
  fileType: string
  fileSize: string
}

export interface BuyerOrder {
  id: string
  orderNumber: string
  createdAt: string | null
  items: PurchasedOrderItem[]
  subtotal: number
  discount: number
  totalAmount: number
  paymentStatus: string
  orderStatus: string
  paymentGateway: string
  transactionId: string
  paidAt: string | null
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

export function BuyerPurchasesClient({
  orders,
  backendUnavailable,
}: {
  orders: BuyerOrder[]
  backendUnavailable: boolean
}) {
  const [selectedOrder, setSelectedOrder] = useState<BuyerOrder | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            My Purchases
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View your order history, payment statuses, and transaction details.
          </p>
        </div>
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
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to load your orders.
        </div>
      )}

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <ShoppingBag className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            You haven&apos;t made any purchases yet
          </h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Browse UI kits, templates, and digital creative assets to get
            started.
          </p>
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "mt-5"
            )}
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Order ID</th>
                  <th className="px-5 py-3.5 font-semibold">Purchase Date</th>
                  <th className="px-5 py-3.5 font-semibold">
                    Purchased Products
                  </th>
                  <th className="px-5 py-3.5 font-semibold">Total Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Payment Status</th>
                  <th className="px-5 py-3.5 font-semibold">Order Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-foreground">
                      #{order.orderNumber.slice(-8)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="max-w-xs truncate font-medium text-foreground">
                        {order.items.map((item) => item.name).join(", ") ||
                          "Digital Asset"}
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
                          getPaymentBadgeClass(order.paymentStatus)
                        )}
                      >
                        {order.paymentStatus}
                      </span>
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

      {/* Order Details & Transaction Information Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-details-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3
                  id="order-details-title"
                  className="text-lg font-bold text-foreground"
                >
                  Order #{selectedOrder.orderNumber.slice(-8)}
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close order details"
                onClick={() => setSelectedOrder(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="mt-5 space-y-6">
              {/* Transaction Info */}
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <CreditCard className="size-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Transaction Information</span>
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

              {/* Purchased Items */}
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Receipt className="size-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Purchased Products</span>
                </div>
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {selectedOrder.items.map((item, index) => (
                    <li
                      key={`${item.productId}-${index}`}
                      className="flex items-center justify-between gap-3 p-3.5"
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
                            {item.fileType} &middot; {item.fileSize}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-semibold text-foreground">
                        {formatCurrency(item.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Amount Breakdown */}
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
                  <span>Total Paid</span>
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
