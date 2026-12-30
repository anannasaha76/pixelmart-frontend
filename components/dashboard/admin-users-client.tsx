"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  Shield,
  Users,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export interface AdminUserItem {
  id: string
  name: string
  email: string
  image: string | null
  phone: string
  bio: string
  role: "Admin" | "Seller" | "Buyer" | string
  status: "Active" | "Blocked" | string
  createdAt: string | null
}

const ALLOWED_ROLES = ["Buyer", "Seller", "Admin"] as const

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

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

export function AdminUsersClient({
  initialUsers,
  currentAdminId,
  backendUnavailable,
}: {
  initialUsers: AdminUserItem[]
  currentAdminId: string
  backendUnavailable: boolean
}) {
  const router = useRouter()
  const [users, setUsers] = useState<AdminUserItem[]>(initialUsers)
  const [viewingUser, setViewingUser] = useState<AdminUserItem | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const activeAdminCount = users.filter(
    (u) =>
      u.role.toLowerCase() === "admin" &&
      (u.status || "Active") === "Active"
  ).length

  const updateUser = async (
    userId: string,
    payload: { role?: string; status?: string },
    successMessage: string
  ) => {
    try {
      setBusyId(userId)
      const res = await fetch(`${API_BASE}/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      })

      const data = (await res.json()) as {
        user?: AdminUserItem
        error?: string
      }

      if (!res.ok || !data.user) {
        toast.error(data.error || "Failed to update user.")
        return
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === data.user!.id ? data.user! : u))
      )
      if (viewingUser?.id === data.user.id) {
        setViewingUser(data.user)
      }
      toast.success(successMessage)
      router.refresh()
    } catch {
      toast.error("Network error while updating user.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            User Management
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage roles, inspect user profiles, and block or unblock accounts.
            Blocking immediately revokes platform access.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-3.5 py-1.5 text-xs font-medium text-foreground">
          <Shield className="size-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>
            {users.length} users &middot; {activeAdminCount} active admin
            {activeAdminCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {backendUnavailable && (
        <div
          role="status"
          className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300"
        >
          Express API server is currently unreachable. Start{" "}
          <code className="font-mono text-xs">pixelmart-backend</code> on port{" "}
          <code className="font-mono text-xs">5000</code> to manage users.
        </div>
      )}

      {users.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
          <Users className="mb-3 size-10 text-muted-foreground/60" />
          <h3 className="text-base font-semibold text-foreground">
            No registered users found
          </h3>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Name</th>
                  <th className="px-5 py-3.5 font-semibold">Email</th>
                  <th className="px-5 py-3.5 font-semibold">Role</th>
                  <th className="px-5 py-3.5 font-semibold">Account Status</th>
                  <th className="px-5 py-3.5 font-semibold">
                    Registration Date
                  </th>
                  <th className="px-5 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => {
                  const isOnlyActiveAdmin =
                    user.role.toLowerCase() === "admin" &&
                    user.status === "Active" &&
                    activeAdminCount <= 1

                  const isBusy = busyId === user.id
                  const isBlocked = user.status === "Blocked"

                  return (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-muted/25"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={user.image}
                              alt={user.name}
                              className="size-9 shrink-0 rounded-full border border-border object-cover"
                            />
                          ) : (
                            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
                              {user.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-foreground">
                              {user.name}
                              {user.id === currentAdminId && (
                                <span className="ml-1.5 rounded bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                                  You
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {user.email}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          aria-label={`Change role for ${user.name}`}
                          value={user.role}
                          disabled={isBusy || isOnlyActiveAdmin}
                          title={
                            isOnlyActiveAdmin
                              ? "Cannot demote the only active Admin account"
                              : "Change user role"
                          }
                          onChange={(e) =>
                            updateUser(
                              user.id,
                              { role: e.target.value },
                              `Updated ${user.name}'s role to ${e.target.value}.`
                            )
                          }
                          className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-medium text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {ALLOWED_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            isBlocked
                              ? "bg-destructive/10 text-destructive"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          )}
                        >
                          {user.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 whitespace-nowrap text-xs text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setViewingUser(user)}
                            className="gap-1"
                          >
                            <Eye className="size-3.5" />
                            <span>View</span>
                          </Button>

                          {isBlocked ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                updateUser(
                                  user.id,
                                  { status: "Active" },
                                  `${user.name} has been unblocked.`
                                )
                              }
                              className="gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="size-3.5" />
                              )}
                              <span>Unblock</span>
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isBusy || isOnlyActiveAdmin}
                              title={
                                isOnlyActiveAdmin
                                  ? "Cannot block the only active Admin account"
                                  : "Block user"
                              }
                              onClick={() =>
                                updateUser(
                                  user.id,
                                  { status: "Blocked" },
                                  `${user.name} has been blocked and all active sessions revoked.`
                                )
                              }
                              className="gap-1 border-destructive/40 text-destructive hover:bg-destructive/10 disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Ban className="size-3.5" />
                              )}
                              <span>Block</span>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {viewingUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="flex items-center gap-3">
                {viewingUser.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={viewingUser.image}
                    alt={viewingUser.name}
                    className="size-12 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-12 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                    {viewingUser.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    {viewingUser.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {viewingUser.email}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setViewingUser(null)}
              >
                <X className="size-4" />
              </Button>
            </div>

            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Role</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {viewingUser.role}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {viewingUser.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Phone</dt>
                <dd className="mt-0.5 text-foreground">
                  {viewingUser.phone || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Registered</dt>
                <dd className="mt-0.5 text-foreground">
                  {formatDate(viewingUser.createdAt)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">Bio</dt>
                <dd className="mt-0.5 text-foreground">
                  {viewingUser.bio || "No bio provided."}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
