"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  Code2,
  Download,
  FileText,
  Flame,
  Layers,
  Layout,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  TrendingUp,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { HeroSearch } from "@/components/home/hero-search"
import {
  ProductCard,
  type PublicProductCardItem,
} from "@/components/products/product-card"

export interface FeaturedCreatorItem {
  id: string
  displayName: string
  name: string
  image: string | null
  category: string
  publishedCount: number
}

export interface HomeReviewItem {
  id: string
  productId: string
  productName: string
  reviewerName: string
  reviewerImage: string | null
  rating: number
  comment: string
}

export interface HomePageData {
  featuredProducts: PublicProductCardItem[]
  trendingProducts: PublicProductCardItem[]
  recentlyAddedProducts: PublicProductCardItem[]
  featuredCreators: FeaturedCreatorItem[]
  customerReviews: HomeReviewItem[]
}

const ASSET_SHOWCASE = [
  {
    title: "UI Kits & Systems",
    meta: "Figma · 240+ components",
    icon: Layers,
    gradient: "from-indigo-500/15 to-violet-500/15",
    iconColor: "text-indigo-600 dark:text-indigo-400",
    href: "/explore?category=UI+Kits",
  },
  {
    title: "Website Templates",
    meta: "Next.js · Tailwind CSS",
    icon: Layout,
    gradient: "from-cyan-500/15 to-sky-500/15",
    iconColor: "text-cyan-600 dark:text-cyan-400",
    href: "/explore?category=Website+Templates",
  },
  {
    title: "Source Code Packages",
    meta: "Full-stack · Production ready",
    icon: Code2,
    gradient: "from-emerald-500/15 to-teal-500/15",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    href: "/explore?category=Source+Code+Packages",
  },
  {
    title: "Graphics & E-Books",
    meta: "SVG · PSD · PDF guides",
    icon: Palette,
    gradient: "from-amber-500/15 to-rose-500/15",
    iconColor: "text-amber-600 dark:text-amber-400",
    href: "/explore?category=Graphics+%26+Illustrations",
  },
] as const

const WHY_CHOOSE_ITEMS = [
  {
    title: "Secure Purchases",
    description:
      "Every transaction is verified on the backend through Stripe so your payments and orders stay protected.",
    icon: ShieldCheck,
    accent:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    title: "Instant Private Downloads",
    description:
      "Access your purchased templates, kits, and source packages immediately from your Buyer Dashboard.",
    icon: Download,
    accent:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
  },
  {
    title: "Creator-Friendly 90% Share",
    description:
      "Sellers keep 90% of every verified sale with transparent 10% platform commission and live earnings analytics.",
    icon: TrendingUp,
    accent:
      "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400",
  },
  {
    title: "Transparent Product Details",
    description:
      "Every approved listing includes file format, file size, live preview gallery, tags, and verified buyer reviews.",
    icon: FileText,
    accent:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
] as const

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Discover & Filter",
    description:
      "Search by keyword, category, price range, rating, or file type to find the exact asset your project needs.",
  },
  {
    step: "02",
    title: "Checkout Securely",
    description:
      "Sign in as a Buyer, review your order summary with discounts applied, and complete verified checkout.",
  },
  {
    step: "03",
    title: "Download & Review",
    description:
      "Instantly unlock your digital files in your Buyer Dashboard and share a verified review with the community.",
  },
] as const

const QUICK_TAGS = ["Next.js", "Figma", "UI Kit", "SaaS", "Tailwind"] as const

const sectionReveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: "easeOut" as const },
}

export function HomePageClient({ data }: { data: HomePageData }) {
  const {
    featuredProducts,
    trendingProducts,
    recentlyAddedProducts,
    featuredCreators,
    customerReviews,
  } = data

  return (
    <div className="overflow-x-clip">
      {/* HERO / BANNER SECTION */}
      <section className="relative border-b border-border bg-gradient-to-b from-indigo-50/60 via-background to-background py-16 sm:py-24 dark:from-indigo-950/25">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy + Search */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="space-y-6 lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800/70 dark:bg-indigo-950/50 dark:text-indigo-300">
                <Sparkles className="size-3.5" />
                <span>Curated Multi-Vendor Digital Marketplace</span>
              </div>

              <h1 className="text-4xl leading-[1.12] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Build faster with{" "}
                <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
                  creator-crafted
                </span>{" "}
                digital assets.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Discover production-ready website templates, UI kits, source
                code packages, graphics, and e-books from independent creators —
                with verified reviews and instant private downloads.
              </p>

              {/* Reusable Search Component */}
              <HeroSearch className="max-w-2xl" />

              {/* Popular Tags + Primary CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/explore"
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "h-11 gap-2 rounded-xl bg-indigo-600 px-6 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
                  )}
                >
                  <span>Explore Products</span>
                  <ArrowRight className="size-4" />
                </Link>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-muted-foreground">Popular:</span>
                  {QUICK_TAGS.map((tag) => (
                    <Link
                      key={tag}
                      href={`/explore?q=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-border bg-card px-2.5 py-1 font-medium text-muted-foreground transition-colors hover:border-indigo-500/50 hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Visual Preview of Digital Asset Types */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5"
            >
              {ASSET_SHOWCASE.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "group flex h-full flex-col justify-between rounded-2xl border border-border bg-gradient-to-br p-5 transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-md",
                      item.gradient
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-11 items-center justify-center rounded-xl bg-background shadow-xs",
                        item.iconColor
                      )}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="mt-6">
                      <h2 className="text-sm font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.meta}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS SECTION (6 Approved Products) */}
      <motion.section
        {...sectionReveal}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Curated Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <span>Browse all approved assets</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <p className="text-sm font-medium text-foreground">
              No approved products published yet
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Once Sellers submit products and an Admin approves them, up to 6
              featured assets appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </motion.section>

      {/* TRENDING PRODUCTS SECTION (Sorted by totalSales) */}
      {trendingProducts.length > 0 && (
        <motion.section
          {...sectionReveal}
          className="border-y border-border bg-muted/25 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Flame className="size-3.5" />
                  Most Popular
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Trending Products
                </h2>
              </div>
              <Link
                href="/explore?sort=popular"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <span>View best sellers</span>
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </motion.section>
      )}

      {/* EXTRA SECTION 1: RECENTLY ADDED PRODUCTS */}
      {recentlyAddedProducts.length > 0 && (
        <motion.section
          {...sectionReveal}
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Fresh Releases
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Recently Added Products
              </h2>
            </div>
            <Link
              href="/explore?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>See newest releases</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyAddedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </motion.section>
      )}

      {/* FEATURED CREATORS SECTION */}
      <motion.section
        {...sectionReveal}
        className="border-y border-border bg-muted/20 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Top Independent Studios
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Featured Creators
            </h2>
          </div>

          {featuredCreators.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
              Approved creators and their published product counts will appear
              here.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredCreators.map((creator) => (
                <div
                  key={creator.id}
                  className="flex h-full flex-col items-center rounded-2xl border border-border bg-card p-6 text-center transition-all hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-sm"
                >
                  {creator.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={creator.image}
                      alt={creator.displayName}
                      className="size-16 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <div className="flex size-16 items-center justify-center rounded-full bg-indigo-600 text-lg font-bold text-white">
                      {creator.displayName.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <h3 className="mt-3 text-base font-bold text-foreground">
                    {creator.displayName}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {creator.category}
                  </p>
                  <div className="mt-auto pt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                      <Store className="size-3.5" />
                      {creator.publishedCount} Published Product
                      {creator.publishedCount === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.section>

      {/* WHY CHOOSE PIXELMART SECTION */}
      <motion.section
        {...sectionReveal}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Built for Quality &amp; Trust
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Why Choose PixelMart
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:border-indigo-500/40 hover:shadow-sm"
              >
                <div
                  className={cn(
                    "flex size-11 items-center justify-center rounded-xl",
                    item.accent
                  )}
                >
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </motion.section>

      {/* EXTRA SECTION 2: HOW IT WORKS */}
      <motion.section
        {...sectionReveal}
        className="border-y border-border bg-muted/25 py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Simple Workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <span className="font-mono text-2xl font-bold text-indigo-600/40 dark:text-indigo-400/50">
                  {item.step}
                </span>
                <h3 className="mt-2 text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* CUSTOMER REVIEWS SECTION (At least 4 genuine reviews dynamically) */}
      <motion.section
        {...sectionReveal}
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Verified Buyers
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Customer Reviews
          </h2>
        </div>

        {customerReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            Verified buyer reviews will appear here as customers review
            purchased products.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {customerReviews.map((review) => (
              <article
                key={review.id}
                className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-xs"
              >
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "size-4",
                        star <= review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{review.comment}&rdquo;
                </p>
                <div className="mt-5 border-t border-border pt-3.5 text-xs">
                  <p className="font-semibold text-foreground">
                    {review.reviewerName}
                  </p>
                  <Link
                    href={
                      review.productId
                        ? `/products/${review.productId}`
                        : "/explore"
                    }
                    className="mt-0.5 inline-block text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {review.productName}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </motion.section>

      {/* EXTRA SECTION 3: BECOME A SELLER CTA */}
      <motion.section
        {...sectionReveal}
        className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-600 p-8 text-white shadow-lg sm:p-12">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Rocket className="size-3.5" />
                Start Selling Today
              </span>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Turn your creative assets into recurring income.
              </h2>
              <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                Join independent designers and developers earning 90% on every
                verified sale with instant private file delivery and analytics.
              </p>
            </div>
            <Link
              href="/become-a-seller"
              className={cn(
                buttonVariants({ variant: "secondary", size: "lg" }),
                "h-11 shrink-0 gap-2 rounded-xl bg-white px-6 text-indigo-700 hover:bg-white/90"
              )}
            >
              <span>Become a Seller</span>
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  )
}
