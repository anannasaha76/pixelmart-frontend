export interface CartItem {
  productId: string
  name: string
  thumbnail: string | null
  category: string
  sellerName: string
  price: number
  discountPrice: number | null
  fileType: string
  fileSize: string
}

const CART_STORAGE_KEY = "pixelmart_cart_v1"

export function getCartItems(): CartItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

export function saveCartItems(items: CartItem[]): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore storage errors
  }
}

export function addItemToCart(item: CartItem): {
  items: CartItem[]
  added: boolean
} {
  const current = getCartItems()
  if (current.some((existing) => existing.productId === item.productId)) {
    return { items: current, added: false }
  }
  const next = [...current, item]
  saveCartItems(next)
  return { items: next, added: true }
}

export function removeItemFromCart(productId: string): CartItem[] {
  const next = getCartItems().filter((item) => item.productId !== productId)
  saveCartItems(next)
  return next
}

export function clearCart(): void {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(CART_STORAGE_KEY)
}

export function calculateCartTotals(items: CartItem[]): {
  subtotal: number
  discount: number
  finalAmount: number
} {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0)
  const discount = items.reduce((sum, item) => {
    if (
      item.discountPrice !== null &&
      item.discountPrice !== undefined &&
      item.discountPrice < item.price
    ) {
      return sum + (item.price - item.discountPrice)
    }
    return sum
  }, 0)
  const finalAmount = Math.max(0, subtotal - discount)

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    finalAmount: Number(finalAmount.toFixed(2)),
  }
}
