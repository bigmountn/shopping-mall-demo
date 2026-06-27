const API_BASE = import.meta.env.VITE_API_URL || '/api'

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

async function parseResponse(response, fallbackMessage) {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(data?.message || fallbackMessage)
  }

  return data
}

export function getCartItemCount(cart) {
  if (!cart?.items?.length) {
    return 0
  }

  return cart.items.reduce((total, item) => total + (item.quantity ?? 0), 0)
}

/**
 * GET /api/carts/me
 */
export async function getMyCart(token) {
  const response = await fetch(`${API_BASE}/carts/me`, {
    headers: authHeaders(token),
  })

  return parseResponse(response, '장바구니를 불러올 수 없습니다.')
}

/**
 * POST /api/carts
 */
export async function addCartItem(token, { productId, quantity = 1 }) {
  const response = await fetch(`${API_BASE}/carts`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ productId, quantity }),
  })

  return parseResponse(response, '장바구니에 담지 못했습니다.')
}

/**
 * PUT /api/carts/items/:itemId
 */
export async function updateCartItem(token, itemId, quantity) {
  const response = await fetch(`${API_BASE}/carts/items/${itemId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ quantity }),
  })

  return parseResponse(response, '장바구니 수량을 변경하지 못했습니다.')
}

/**
 * DELETE /api/carts/items/:itemId
 */
export async function removeCartItem(token, itemId) {
  const response = await fetch(`${API_BASE}/carts/items/${itemId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  return parseResponse(response, '장바구니에서 삭제하지 못했습니다.')
}

/**
 * DELETE /api/carts
 */
export async function clearCart(token) {
  const response = await fetch(`${API_BASE}/carts`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  return parseResponse(response, '장바구니를 비우지 못했습니다.')
}
