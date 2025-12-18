import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react'
import { getShippingSettings, type ShippingSettings } from '../api/shippingSettingsApi'
import { useCart } from './CartContext'

type ShippingContextValue = {
  shipping: ShippingSettings | null
  shippingCents: number
}

const ShippingContext = createContext<ShippingContextValue | null>(null)

export function ShippingProvider({ children }: { children: ReactNode }) {
  const [shipping, setShipping] = useState<ShippingSettings | null>(null)
  const { subtotalCents } = useCart()

  const apiBaseUrl =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080'

  useEffect(() => {
    void (async () => {
      try {
        const data = await getShippingSettings({ apiBaseUrl })
        setShipping(data)
      } catch {
        // ignore
      }
    })()
  }, [apiBaseUrl])

  const shippingCents = useMemo(() => {
    if (!shipping) return 0
    if (shipping.policy === 'fixed') return shipping.fixedFeeCents
    return subtotalCents >= shipping.freeShippingAboveCents ? 0 : shipping.fixedFeeCents
  }, [shipping, subtotalCents])

  return (
    <ShippingContext.Provider value={{ shipping, shippingCents }}>
      {children}
    </ShippingContext.Provider>
  )
}

export function useShipping() {
  const context = useContext(ShippingContext)
  if (!context) {
    throw new Error('useShipping must be used within ShippingProvider')
  }
  return context
}
