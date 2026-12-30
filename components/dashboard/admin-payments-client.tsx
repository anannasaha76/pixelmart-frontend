"use client"

import { useMemo, useState } from "react"
import { CreditCard, Eye, Search, ShieldCheck, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface AdminPaymentItem {
  id: string
  transactionId: string
  orderId: string
  orderNumber: string
  buyerName: string
  buyerEmail: string
  paymentGateway: string
  amount: number
  currency: string
  paymentStatus: string
  validationDate: string | null
  createdAt: string | null
  gatewayReference: string | null
  validationSummary: string
}

const PAYMENT_STATUSES = [
  "All",
  "Paid",
  "Pending",
  "Failed",
  "Cancelled",
] as const

function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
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

export function AdminPaymentsClient({
  payments,
  backendUnavailable,
}: {
  payments: AdminPaymentItem[]
  backendUnavailable: boolean
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("All")
  const [selectedPayment, setSelectedPayment] =
    useState<AdminPaymentItem | null>(null)

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return payments.filter((payment) => {
      if (
        statusFilter !== "All" &&
        payment.paymentStatus.toLowerCase() !== statusFilter.toLowerCase()
      ) {
        return false
      }
      if (q && !payment.transactionId.toLowerCase().includes(q)) {
        return false
      }
      return true
    })
  }, [payments, searchQuery, statusFilter])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Payment Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Audit payment gateway confirmations without exposing sensitive card
            or secret data.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search Transaction ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-background pr-3 pl-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 sm:w-64"
            />
          </div>

          <select
            aria-label="Filter payments by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            {PAYMENT_STATUSES.map((status) => (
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
          <code className="font-mono text-xs">5000</code> to load payment logs.
        </div>
      )}

      {filteredPayments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <CreditCard className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No matching payments
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {payments.length === 0
              ? "Payment records will appear here once buyers initiate checkout."
              : "Try adjusting your Transaction ID search or status filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3.5 font-semibold">Order ID</th>
                  <th className="px-5 py-3.5 font-semibold">Buyer</th>
                  <th className="px-5 py-3.5 font-semibold">Gateway</th>
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Payment Status</th>
                  <th className="px-5 py-3.5 font-semibold">Validation Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Audit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-5 py-4 font-mono text-xs font-medium text-foreground">
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-muted-foreground">
                      #{payment.orderNumber.slice(-8)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">
                        {payment.buyerName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.buyerEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs font-medium text-foreground">
                      {payment.paymentGateway}
                    </td>
                    <td className="px-5 py-4 font-semibold whitespace-nowrap text-foreground">
                      {formatCurrency(payment.amount, payment.currency)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          getPaymentBadgeClass(payment.paymentStatus)
                        )}
                      >
                        {payment.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatDate(payment.validationDate)}
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPayment(payment)}
                        className="gap-1.5"
                      >
                        <Eye className="size-3.5" />
                        <span>Details</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Gateway Validation Details Modal */}
      {selectedPayment && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  Payment Validation Details
                </h3>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {selectedPayment.transactionId}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSelectedPayment(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <ShieldCheck className="size-4 text-indigo-600 dark:text-indigo-400" />
                <span>Audit Summary</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {selectedPayment.validationSummary}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-muted-foreground">Order ID</dt>
                <dd className="mt-0.5 font-mono font-medium text-foreground">
                  #{selectedPayment.orderNumber.slice(-8)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Gateway</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {selectedPayment.paymentGateway}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {formatCurrency(
                    selectedPayment.amount,
                    selectedPayment.currency
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-1">
                  <span
                    className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      getPaymentBadgeClass(selectedPayment.paymentStatus)
                    )}
                  >
                    {selectedPayment.paymentStatus}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Validation Date</dt>
                <dd className="mt-0.5 text-foreground">
                  {formatDate(selectedPayment.validationDate)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Buyer</dt>
                <dd className="mt-0.5 truncate text-foreground">
                  {selectedPayment.buyerEmail}
                </dd>
              </div>
              {selectedPayment.gatewayReference && (
                <div className="col-span-2">
                  <dt className="text-muted-foreground">Gateway Reference</dt>
                  <dd className="mt-0.5 truncate font-mono text-foreground">
                    {selectedPayment.gatewayReference}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
