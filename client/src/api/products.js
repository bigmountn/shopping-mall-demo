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
 * POST /api/products
 * 관리자 토큰 필요
 */
export async function createProduct(token, productData) {
  const response = await fetch(`${API_BASE}/products`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(productData),
  })

  return parseResponse(response, '상품 등록에 실패했습니다.')
}

/**
 * GET /api/products?page=1&limit=2
 */
export async function getProducts({ page = 1, limit = 2 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  const response = await fetch(`${API_BASE}/products?${params}`)

  return parseResponse(response, '상품 목록을 가져올 수 없습니다.')
}

/**
 * GET /api/products?all=true
 */
export async function getAllProducts() {
  const response = await fetch(`${API_BASE}/products?all=true`)

  return parseResponse(response, '상품 목록을 가져올 수 없습니다.')
}

/**
 * GET /api/products/:id
 */
export async function getProductById(productId) {
  const response = await fetch(`${API_BASE}/products/${productId}`)

  return parseResponse(response, '상품 정보를 가져올 수 없습니다.')
}

/**
 * PUT /api/products/:id
 * 관리자 토큰 필요
 */
export async function updateProduct(token, productId, productData) {
  const response = await fetch(`${API_BASE}/products/${productId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(productData),
  })

  return parseResponse(response, '상품 수정에 실패했습니다.')
}

/**
 * DELETE /api/products/:id
 * 관리자 토큰 필요
 */
export async function deleteProduct(token, productId) {
  const response = await fetch(`${API_BASE}/products/${productId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  return parseResponse(response, '상품 삭제에 실패했습니다.')
}
