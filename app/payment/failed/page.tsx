import Link from "next/link"
import { XCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export default function PaymentFailedPage() {
  return (
    <section className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="rounded-2xl border border-destructive/30 bg-card p-8 shadow-xs">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <XCircle className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Payment Failed
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We could not complete your payment. No charges were finalized. Please
          try again or use a different payment method.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/checkout"
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              "bg-indigo-600 text-white hover:bg-indigo-700"
            )}
          >
            Try Again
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
