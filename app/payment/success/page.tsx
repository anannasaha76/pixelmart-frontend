"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CheckCircle2, Loader2, ShoppingBag, XCircle } from "lucide-react"

import { clearCart } from "@/lib/cart"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

interface VerifiedOrder {
  id: string
  orderNumber: string
  transactionId: string
  totalAmount: number
  paymentStatus: string
  paidAt: string
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")

  const [status, setStatus] = useState<"loading" | "verified" | "error">(
    sessionId ? "loading" : "error"
  )
  const [order, setOrder] = useState<VerifiedOrder | null>(null)
  const [errorMsg, setErrorMsg] = useState<string>(
    sessionId ? "" : "Missing Stripe session ID."
  )

  useEffect(() => {
    if (!sessionId) return

    let cancelled = false

    fetch(`${API_BASE}/api/payments/stripe/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          verified?: boolean
          order?: VerifiedOrder
          error?: string
        }
        if (cancelled) return

        if (res.ok && data.verified && data.order) {
          clearCart()
          setOrder(data.order)
          setStatus("verified")
        } else {
          setErrorMsg(data.error || "Could not verify your payment.")
          setStatus("error")
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrorMsg("Network error while verifying payment.")
          setStatus("error")
        }
      })

    return () => {
      cancelled = true
    }
  }, [sessionId])

  if (status === "loading") {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <Loader2 className="mb-4 size-10 animate-spin text-indigo-600" />
        <h1 className="text-xl font-bold text-foreground">
          Verifying your payment...
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please wait while we confirm your Stripe transaction securely.
        </p>
      </section>
    )
  }

  if (status === "error") {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <XCircle className="size-7" />
        </div>
        <h1 className="text-2xl font-bold text-foreground">
          Payment Verification Failed
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorMsg}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/checkout"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "bg-indigo-600 text-white hover:bg-indigo-700"
            )}
          >
            Return to Checkout
          </Link>
          <Link
            href="/dashboard/buyer/purchases"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            My Purchases
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-emerald-500/30 bg-card p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Payment Successful!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you for your purchase. Your digital assets are now unlocked in
          your Buyer Dashboard.
        </p>

        {order && (
          <dl className="mt-6 space-y-2.5 rounded-xl border border-border bg-muted/30 p-4 text-left text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Order Number</dt>
              <dd className="font-mono font-semibold text-foreground">
                {order.orderNumber}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Transaction ID</dt>
              <dd className="max-w-[200px] truncate font-mono text-foreground">
                {order.transactionId}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Amount Paid</dt>
              <dd className="font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(order.totalAmount)}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/buyer/purchases"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            )}
          >
            <ShoppingBag className="size-4" />
            <span>View My Purchases</span>
          </Link>
          <Link
            href="/explore"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Continue Exploring
          </Link>
        </div>
      </div>
    </section>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-indigo-600" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  )
}
