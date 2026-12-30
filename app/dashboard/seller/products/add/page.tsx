import {
  SellerAddProductClient,
  type ActiveCategory,
} from "@/components/dashboard/seller-add-product-client"

export default async function SellerAddProductPage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let categories: ActiveCategory[] = []
  let backendUnavailable = false

  try {
    const res = await fetch(`${backendUrl}/api/categories/active`, {
      method: "GET",
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as { categories?: ActiveCategory[] }
      categories = payload.categories ?? []
    } else {
      backendUnavailable = true
    }
  } catch {
    backendUnavailable = true
  }

  return (
    <SellerAddProductClient
      categories={categories}
      backendUnavailable={backendUnavailable}
    />
  )
}
