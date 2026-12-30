import Link from "next/link"
import { ShieldAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export default function UnauthorizedPage() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-7" />
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Access Restricted
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        You do not have permission to view this page, or your account access has
        been restricted.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "default", size: "lg" }),
            "bg-indigo-600 text-white hover:bg-indigo-700"
          )}
        >
          Go to Home
        </Link>
        <Link
          href="/explore"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          Explore Products
        </Link>
      </div>
    </section>
  )
}
