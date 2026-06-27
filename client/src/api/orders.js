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

/**
 * POST /api/orders
 */
export async function createOrder(token, orderData) {
  const response = await fetch(`${API_BASE}/orders`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(orderData),
  })

  return parseResponse(response, '주문에 실패했습니다.')
}

/**
 * GET /api/orders/me
 */
export async function getMyOrders(token) {
  const response = await fetch(`${API_BASE}/orders/me`, {
    headers: authHeaders(token),
  })

  return parseResponse(response, '주문 목록을 불러올 수 없습니다.')
}

/**
 * GET /api/orders/admin
 */
export async function getAdminOrders(token) {
  const response = await fetch(`${API_BASE}/orders/admin`, {
    headers: authHeaders(token),
  })

  return parseResponse(response, '주문 목록을 불러올 수 없습니다.')
}

/**
 * PATCH /api/orders/:id/fulfillment-status
 */
export async function updateAdminOrderFulfillmentStatus(token, orderId, fulfillmentStatus) {
  const response = await fetch(`${API_BASE}/orders/${orderId}/fulfillment-status`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ fulfillmentStatus }),
  })

  return parseResponse(response, '주문 상태 변경에 실패했습니다.')
}

/**
 * GET /api/orders/:id
 */
export async function getOrderById(token, orderId) {
  const response = await fetch(`${API_BASE}/orders/${orderId}`, {
    headers: authHeaders(token),
  })

  return parseResponse(response, '주문 정보를 불러올 수 없습니다.')
}
