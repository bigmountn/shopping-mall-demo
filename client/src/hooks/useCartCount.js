import { useCallback, useEffect, useState } from 'react'
import { getCartItemCount, getMyCart } from '../api/cart.js'
import { CART_UPDATED_EVENT } from '../utils/cartEvents.js'

export function useCartCount(user) {
  const [itemCount, setItemCount] = useState(0)

  const refreshCartCount = useCallback(async () => {
    const token = localStorage.getItem('token')

    if (!token || !user) {
      setItemCount(0)
      return
    }

    try {
      const cart = await getMyCart(token)
      setItemCount(getCartItemCount(cart))
    } catch {
      setItemCount(0)
    }
  }, [user])

  useEffect(() => {
    refreshCartCount()
  }, [refreshCartCount])

  useEffect(() => {
    window.addEventListener(CART_UPDATED_EVENT, refreshCartCount)
    return () => window.removeEventListener(CART_UPDATED_EVENT, refreshCartCount)
  }, [refreshCartCount])

  return itemCount
}
