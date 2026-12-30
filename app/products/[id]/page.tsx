import { notFound } from "next/navigation"

import {
  ProductDetailsClient,
  type ProductDetailsData,
  type ProductReviewData,
} from "@/components/products/product-details-client"

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let product: ProductDetailsData | null = null
  let reviews: ProductReviewData[] = []

  try {
    const res = await fetch(`${backendUrl}/api/products/${id}`, {
      method: "GET",
      cache: "no-store",
    })

    if (res.status === 404) {
      notFound()
    }

    if (res.ok) {
      const payload = (await res.json()) as {
        product?: ProductDetailsData
        reviews?: ProductReviewData[]
      }
      product = payload.product ?? null
      reviews = payload.reviews ?? []
    }
  } catch {
    product = null
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Unable to load product
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Make sure <code className="font-mono text-xs">pixelmart-backend</code>{" "}
          is running on port <code className="font-mono text-xs">5000</code>.
        </p>
      </section>
    )
  }

  return <ProductDetailsClient product={product} initialReviews={reviews} />
}
