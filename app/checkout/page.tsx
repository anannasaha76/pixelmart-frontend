"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  Package,
  ShoppingCart,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import { useSession } from "@/lib/auth-client"
import {
  addItemToCart,
  calculateCartTotals,
  getCartItems,
  removeItemFromCart,
  type CartItem,
} from "@/lib/cart"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, isPending } = useSession()
  const buyNowId = searchParams.get("buyNow")

  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [isInitiatingPayment, setIsInitiatingPayment] = useState(false)

  useEffect(() => {
    if (!isPending && !session?.user) {
      const target = buyNowId ? `/checkout?buyNow=${buyNowId}` : "/checkout"
      router.replace(`/login?redirect=${encodeURIComponent(target)}`)
    }
  }, [isPending, session, buyNowId, router])

  useEffect(() => {
    const existing = getCartItems()

    if (!buyNowId) {
      queueMicrotask(() => {
        setItems(existing)
        setHydrated(true)
      })
      return
    }

    fetch(`${API_BASE}/api/products/${buyNowId}`, { method: "GET" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            product?: {
              id: string
              name: string
              thumbnail: string | null
              category: string
              sellerName: string
              price: number
              discountPrice: number | null
              fileType: string
              fileSize: string
            }
          } | null
        ) => {
          if (data?.product) {
            const p = data.product
            const updated = addItemToCart({
              productId: p.id,
              name: p.name,
              thumbnail: p.thumbnail,
              category: p.category,
              sellerName: p.sellerName,
              price: p.price,
              discountPrice: p.discountPrice,
              fileType: p.fileType,
              fileSize: p.fileSize,
            })
            setItems(updated.items)
          } else {
            setItems(existing)
          }
        }
      )
      .catch(() => setItems(existing))
      .finally(() => setHydrated(true))
  }, [buyNowId])

  const handleRemove = (productId: string) => {
    setItems(removeItemFromCart(productId))
    toast.success("Removed from cart.")
  }

  const { subtotal, discount, finalAmount } = calculateCartTotals(items)

  if (isPending || !hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-indigo-600" />
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your order summary before proceeding to payment.
          </p>
        </div>
        <Link
          href="/explore"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "gap-1.5"
          )}
        >
          <ArrowLeft className="size-3.5" />
          <span>Continue Exploring</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-20 text-center">
          <ShoppingCart className="mb-3 size-10 text-muted-foreground/60" />
          <h2 className="text-lg font-semibold text-foreground">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Explore digital products and add items to your cart to checkout.
          </p>
          <Link
            href="/explore"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "mt-5 bg-indigo-600 text-white hover:bg-indigo-700"
            )}
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Cart Items */}
          <div className="space-y-3 lg:col-span-2">
            {items.map((item) => {
              const hasDiscount =
                item.discountPrice !== null &&
                item.discountPrice !== undefined &&
                item.discountPrice < item.price

              return (
                <article
                  key={item.productId}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    {item.thumbnail ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="h-16 w-24 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                        <Package className="size-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="truncate text-sm font-semibold text-foreground hover:text-indigo-600"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {item.category} &middot; {item.fileType} (
                        {item.fileSize})
                      </p>
                      <div className="mt-1 flex items-baseline gap-1.5 text-sm">
                        <span className="font-bold text-foreground">
                          {formatCurrency(
                            hasDiscount ? item.discountPrice! : item.price
                          )}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-muted-foreground line-through">
                            {formatCurrency(item.price)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => handleRemove(item.productId)}
                    className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </article>
              )
            })}
          </div>

          {/* Order Summary */}
          <aside className="rounded-2xl border border-border bg-card p-6 lg:col-span-1">
            <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
              Order Summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Subtotal ({items.length} item{items.length === 1 ? "" : "s"})</dt>
                <dd className="font-medium text-foreground">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Applicable Discount</dt>
                <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                  -{formatCurrency(discount)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                <dt>Final Amount</dt>
                <dd>{formatCurrency(finalAmount)}</dd>
              </div>
            </dl>

            <Button
              type="button"
              size="lg"
              disabled={isInitiatingPayment}
              onClick={async () => {
                try {
                  setIsInitiatingPayment(true)
                  const res = await fetch(
                    `${API_BASE}/api/payments/stripe/create-checkout-session`,
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      credentials: "include",
                      body: JSON.stringify({
                        productIds: items.map((item) => item.productId),
                      }),
                    }
                  )
                  const data = (await res.json()) as {
                    url?: string
                    error?: string
                  }
                  if (!res.ok || !data.url) {
                    toast.error(
                      data.error || "Unable to start Stripe checkout."
                    )
                    return
                  }
                  window.location.href = data.url
                } catch {
                  toast.error("Network error while connecting to Stripe.")
                } finally {
                  setIsInitiatingPayment(false)
                }
              }}
              className="mt-6 h-11 w-full gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
            >
              {isInitiatingPayment ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Redirecting to Stripe...</span>
                </>
              ) : (
                <>
                  <CreditCard className="size-4" />
                  <span>Proceed to Payment</span>
                </>
              )}
            </Button>
          </aside>
        </div>
      )}
    </section>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-indigo-600" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
