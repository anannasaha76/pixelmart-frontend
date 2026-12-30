"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react"

import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

type UserRole = "Admin" | "Seller" | "Buyer"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Become a Seller", href: "/become-a-seller" },
] as const

function getDashboardHref(role?: string): string {
  switch (role?.toLowerCase()) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    default:
      return "/dashboard/buyer"
  }
}

function getNormalizedRole(role?: string): UserRole {
  switch (role?.toLowerCase()) {
    case "admin":
      return "Admin"
    case "seller":
      return "Seller"
    default:
      return "Buyer"
  }
}

export function PixelMartLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg",
        className
      )}
    >
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-sm shadow-indigo-500/25 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="size-5"
        >
          <rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" />
          <rect
            x="12"
            y="3"
            width="9"
            height="7"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.65"
          />
          <rect
            x="3"
            y="12"
            width="9"
            height="9"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.8"
          />
          <rect
            x="14"
            y="12"
            width="7"
            height="9"
            rx="1.5"
            fill="currentColor"
          />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight text-foreground">
        Pixel<span className="text-indigo-600 dark:text-indigo-400">Mart</span>
      </span>
    </Link>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  // Dashboard pages use their own dedicated dashboard shell
  if (pathname?.startsWith("/dashboard")) {
    return null
  }

  const user = session?.user as
    | {
        name?: string | null
        email?: string | null
        image?: string | null
        role?: string
      }
    | undefined

  const dashboardHref = getDashboardHref(user?.role)
  const userRole = getNormalizedRole(user?.role)

  const handleLogout = async () => {
    try {
      setIsSigningOut(true)
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            setMobileOpen(false)
            router.push("/")
            router.refresh()
          },
        },
      })
    } finally {
      setIsSigningOut(false)
    }
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname?.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo & Name */}
        <PixelMartLogo />

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Desktop Auth / Role Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <div className="flex items-center gap-2" aria-hidden="true">
              <div className="h-8 w-20 animate-pulse rounded-lg bg-muted" />
              <div className="h-8 w-24 animate-pulse rounded-lg bg-muted" />
            </div>
          ) : user ? (
            <>
              <Link
                href={dashboardHref}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "gap-2 border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 dark:border-indigo-800/70 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/70"
                )}
              >
                <LayoutDashboard className="size-4" />
                <span>Dashboard</span>
                <span className="rounded-md bg-indigo-600/10 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                  {userRole}
                </span>
              </Link>

              <Button
                type="button"
                variant="ghost"
                size="lg"
                onClick={handleLogout}
                disabled={isSigningOut}
                className="gap-1.5 text-muted-foreground hover:text-destructive"
              >
                <LogOut className="size-4" />
                <span>{isSigningOut ? "Logging out..." : "Logout"}</span>
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className={buttonVariants({ variant: "ghost", size: "lg" })}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                )}
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1.5"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            {isPending ? (
              <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
            ) : user ? (
              <div className="flex flex-col gap-2">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "w-full justify-between border-indigo-200 bg-indigo-50/70 text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/40 dark:text-indigo-300"
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard className="size-4" />
                    Dashboard
                  </span>
                  <span className="rounded-md bg-indigo-600/10 px-1.5 py-0.5 text-[11px] font-semibold">
                    {userRole}
                  </span>
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={handleLogout}
                  disabled={isSigningOut}
                  className="w-full justify-start gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="size-4" />
                  <span>{isSigningOut ? "Logging out..." : "Logout"}</span>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "w-full"
                  )}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "w-full bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  )}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
