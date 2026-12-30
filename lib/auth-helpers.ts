export type UserRole = "Admin" | "Seller" | "Buyer"

export function getNormalizedRole(role?: string | null): UserRole {
  switch (role?.toLowerCase()) {
    case "admin":
      return "Admin"
    case "seller":
      return "Seller"
    default:
      return "Buyer"
  }
}

export function getDashboardHref(role?: string | null): string {
  switch (role?.toLowerCase()) {
    case "admin":
      return "/dashboard/admin"
    case "seller":
      return "/dashboard/seller"
    default:
      return "/dashboard/buyer"
  }
}

/**
 * Only allow relative internal paths (e.g. "/products/123") to prevent open redirects.
 */
export function getSafeRedirectPath(target?: string | null): string | null {
  if (!target) return null
  if (!target.startsWith("/") || target.startsWith("//")) return null
  return target
}
