import { createContext, useContext, useState, useMemo, type ReactNode } from 'react'
import type { Perfume } from '../api/perfumesApi'
import type { PerfumeVariant } from '../api/variantsApi'

type CartItem = {
  perfume: Perfume
  variant?: PerfumeVariant
  quantity: number
}

type CartContextValue = {
  cartItems: CartItem[]
  cartCount: number
  subtotalCents: number
  addToCart: (perfume: Perfume, quantity?: number, variant?: PerfumeVariant) => void
  updateQuantity: (itemKey: string, quantity: number) => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Record<string, CartItem>>({})

  const addToCart = (perfume: Perfume, quantity = 1, variant?: PerfumeVariant) => {
    const itemKey = variant ? `${perfume.id}-${variant.id}` : perfume.id
    const maxStock = variant?.stockQuantity ?? perfume.stockQuantity

    setCart((prev) => {
      const existing = prev[itemKey]
      const nextQty = Math.min((existing?.quantity ?? 0) + quantity, Math.max(0, maxStock))
      if (nextQty <= 0) return prev
      return {
        ...prev,
        [itemKey]: {
          perfume,
          variant,
          quantity: nextQty,
        },
      }
    })
  }

  const updateQuantity = (itemKey: string, quantity: number) => {
    setCart((prev) => {
      const existing = prev[itemKey]
      if (!existing) return prev
      const maxStock = existing.variant?.stockQuantity ?? existing.perfume.stockQuantity
      const qty = Math.max(0, Math.min(quantity, Math.max(0, maxStock)))
      if (qty === 0) {
        const { [itemKey]: _, ...rest } = prev
        return rest
      }
      return {
        ...prev,
        [itemKey]: { ...existing, quantity: qty },
      }
    })
  }

  const cartItems = useMemo(() => Object.values(cart), [cart])

  const cartCount = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.quantity, 0),
    [cartItems],
  )

  const subtotalCents = useMemo(
    () =>
      cartItems.reduce(
        (sum, i) => sum + (i.variant?.priceCents ?? i.perfume.priceCents) * i.quantity,
        0
      ),
    [cartItems]
  )

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        subtotalCents,
        addToCart,
        updateQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
