import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { addCartItem } from '../api/cart.js'
import { dispatchCartUpdated } from '../utils/cartEvents.js'

export function useAddToCart() {
  const navigate = useNavigate()
  const [addingProductId, setAddingProductId] = useState('')

  const addToCart = useCallback(
    async (productId, { quantity = 1 } = {}) => {
      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return false
      }

      setAddingProductId(productId)

      try {
        await addCartItem(token, { productId, quantity })
        dispatchCartUpdated()
        return true
      } catch (error) {
        alert(error.message)
        return false
      } finally {
        setAddingProductId('')
      }
    },
    [navigate],
  )

  const isAdding = useCallback(
    (productId) => addingProductId === productId,
    [addingProductId],
  )

  return { addToCart, isAdding }
}
