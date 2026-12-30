"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export function HeroSearch({
  className,
  placeholder = "Search UI kits, templates, code, creators, or file types...",
}: {
  className?: string
  placeholder?: string
}) {
  const router = useRouter()
  const [keyword, setKeyword] = useState("")

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmed = keyword.trim()
    if (trimmed) {
      router.push(`/explore?q=${encodeURIComponent(trimmed)}`)
    } else {
      router.push("/explore")
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex w-full items-center gap-2 rounded-2xl border border-border bg-background/95 p-1.5 shadow-lg shadow-indigo-500/5 backdrop-blur-sm focus-within:border-indigo-500/60 focus-within:ring-2 focus-within:ring-indigo-500/15",
        className
      )}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label="Search digital products"
          placeholder={placeholder}
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="h-11 w-full bg-transparent pr-3 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-11 shrink-0 rounded-xl bg-indigo-600 px-5 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
      >
        Search
      </Button>
    </form>
  )
}
