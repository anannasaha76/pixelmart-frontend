import { Loader2 } from "lucide-react"

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-7xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-50 text-indigo-600 shadow-xs dark:bg-indigo-950/50 dark:text-indigo-400">
        <Loader2 className="size-7 animate-spin" />
      </div>
      <h2 className="mt-4 text-base font-semibold tracking-tight text-foreground">
        Loading PixelMart...
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Preparing digital assets and marketplace data.
      </p>
    </div>
  )
}
