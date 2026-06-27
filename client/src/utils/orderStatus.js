export const FULFILLMENT_STATUSES = [
  { value: 'confirmed', label: '주문확인' },
  { value: 'preparing', label: '상품준비중' },
  { value: 'shipping_started', label: '배송시작' },
  { value: 'shipping', label: '배송중' },
  { value: 'delivered', label: '배송완료' },
  { value: 'cancelled', label: '주문취소' },
]

export const ADMIN_FILTER_TABS = [
  { id: 'all', label: '전체' },
  { id: 'processing', label: '처리중' },
  { id: 'shipping', label: '배송중' },
  { id: 'completed', label: '완료' },
]

export function getFulfillmentStatus(order) {
  if (order.fulfillmentStatus) {
    return order.fulfillmentStatus
  }

  if (order.status === 'cancelled') {
    return 'cancelled'
  }

  return 'confirmed'
}

export function getFulfillmentLabel(status) {
  return FULFILLMENT_STATUSES.find((item) => item.value === status)?.label ?? status
}

export function getAdminFilterGroup(status) {
  if (status === 'cancelled') {
    return 'cancelled'
  }

  if (status === 'shipping') {
    return 'shipping'
  }

  if (status === 'delivered') {
    return 'completed'
  }

  return 'processing'
}

export function getCustomerTabStatus(order) {
  const status = getFulfillmentStatus(order)

  if (status === 'cancelled') {
    return 'cancelled'
  }

  if (status === 'shipping' || status === 'shipping_started') {
    return 'shipping'
  }

  if (status === 'delivered') {
    return 'completed'
  }

  return 'processing'
}

export function getCustomerStatusLabel(tabStatus) {
  switch (tabStatus) {
    case 'processing':
      return '주문완료'
    case 'shipping':
      return '배송중'
    case 'completed':
      return '배송완료'
    case 'cancelled':
      return '주문취소'
    default:
      return tabStatus
  }
}
