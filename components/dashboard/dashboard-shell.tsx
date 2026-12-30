"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Compass,
  CreditCard,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PackageCheck,
  PlusSquare,
  ShoppingBag,
  Store,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react"

import { signOut } from "@/lib/auth-client"
import type { UserRole } from "@/lib/auth-helpers"
import { cn } from "@/lib/utils"
import { PixelMartLogo } from "@/components/layout/navbar"
import { Button } from "@/components/ui/button"

export type DashboardIconName =
  | "overview"
  | "purchases"
  | "reviews"
  | "profile"
  | "products"
  | "addProduct"
  | "sales"
  | "earnings"
  | "users"
  | "sellers"
  | "payments"

export interface DashboardNavItem {
  label: string
  href: string
  icon: DashboardIconName
}

interface DashboardUser {
  name: string
  email: string
  image?: string | null
  role: UserRole
}

interface DashboardShellProps {
  title: string
  subtitle?: string
  user: DashboardUser
  navItems: DashboardNavItem[]
  children: React.ReactNode
}

function NavIcon({
  name,
  className,
}: {
  name: DashboardIconName
  className?: string
}) {
  switch (name) {
    case "purchases":
      return <ShoppingBag className={className} />
    case "reviews":
      return <MessageSquare className={className} />
    case "profile":
      return <User className={className} />
    case "products":
      return <PackageCheck className={className} />
    case "addProduct":
      return <PlusSquare className={className} />
    case "sales":
      return <TrendingUp className={className} />
    case "earnings":
      return <DollarSign className={className} />
    case "users":
      return <Users className={className} />
    case "sellers":
      return <Store className={className} />
    case "payments":
      return <CreditCard className={className} />
    default:
      return <LayoutDashboard className={className} />
  }
}

export function DashboardShell({
  title,
  subtitle,
  user,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const isActive = (href: string) => {
    if (
      href === "/dashboard/buyer" ||
      href === "/dashboard/seller" ||
      href === "/dashboard/admin"
    ) {
      return pathname === href
    }
    return pathname === href || pathname?.startsWith(`${href}/`)
  }

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true)
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/login")
            router.refresh()
          },
        },
      })
    } finally {
      setIsLoggingOut(false)
    }
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-card px-4 py-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <PixelMartLogo />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="size-5" />
          </Button>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <NavIcon name={item.icon} className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <Link
          href="/explore"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Compass className="size-4 shrink-0" />
          <span>Explore Products</span>
        </Link>
        <Button
          type="button"
          variant="ghost"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="size-4 shrink-0" />
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </Button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen w-full bg-muted/25">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-border bg-card shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="size-5" />
            </Button>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* User Profile Section */}
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 sm:inline-flex dark:bg-indigo-950/60 dark:text-indigo-300">
              {user.role}
            </span>
            <div className="flex items-center gap-2.5">
              {user.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={user.image}
                  alt={user.name}
                  className="size-9 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex size-9 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                  {initials || "U"}
                </div>
              )}
              <div className="hidden text-left md:block">
                <p className="text-sm leading-none font-medium text-foreground">
                  {user.name}
                </p>
                <p className="mt-1 text-xs leading-none text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
