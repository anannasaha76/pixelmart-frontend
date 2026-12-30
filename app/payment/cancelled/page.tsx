import Link from "next/link"
import { Ban } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export default function PaymentCancelledPage() {
  return (
    <section className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="rounded-2xl border border-amber-500/30 bg-card p-8 shadow-xs">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <Ban className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You cancelled the checkout session before completing payment. Your
          items are still saved in your cart whenever you&apos;re ready.
        </p>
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
            href="/explore"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Explore Products
          </Link>
        </div>
      </div>
    </section>
  )
}
