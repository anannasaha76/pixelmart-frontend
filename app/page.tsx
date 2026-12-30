import {
  HomePageClient,
  type HomePageData,
} from "@/components/home/home-page-client"

const EMPTY_HOME: HomePageData = {
  featuredProducts: [],
  trendingProducts: [],
  recentlyAddedProducts: [],
  featuredCreators: [],
  customerReviews: [],
}

export default async function HomePage() {
  const backendUrl =
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000"

  let data: HomePageData = EMPTY_HOME

  try {
    const res = await fetch(`${backendUrl}/api/home`, {
      method: "GET",
      cache: "no-store",
    })

    if (res.ok) {
      const payload = (await res.json()) as Partial<HomePageData>
      data = {
        featuredProducts: payload.featuredProducts ?? [],
        trendingProducts: payload.trendingProducts ?? [],
        recentlyAddedProducts: payload.recentlyAddedProducts ?? [],
        featuredCreators: payload.featuredCreators ?? [],
        customerReviews: payload.customerReviews ?? [],
      }
    }
  } catch {
    data = EMPTY_HOME
  }

  return <HomePageClient data={data} />
}
