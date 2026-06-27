import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getAdminOrders, updateAdminOrderFulfillmentStatus } from '../api/orders.js'
import { getMe } from '../api/users.js'
import Navbar from '../components/Navbar.jsx'
import {
  ADMIN_FILTER_TABS,
  FULFILLMENT_STATUSES,
  getAdminFilterGroup,
  getFulfillmentStatus,
} from '../utils/orderStatus.js'
import './AdminPage.css'
import './AdminOrdersPage.css'

function formatDate(value) {
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function formatPrice(value) {
  return `${Number(value).toLocaleString('ko-KR')}원`
}

function getOrderSummary(order) {
  if (!order.items?.length) {
    return '-'
  }

  const firstName = order.items[0].name

  if (order.items.length === 1) {
    return firstName
  }

  return `${firstName} 외 ${order.items.length - 1}건`
}

function parseShippingDisplay(shippingAddress = '') {
  const recipient =
    shippingAddress.match(/\[받는 분\]\s*([^/]+)/)?.[1]?.trim() ??
    shippingAddress.match(/\[받는분\]\s*([^/]+)/)?.[1]?.trim() ??
    '-'
  const address =
    shippingAddress.match(/\[주소\]\s*([^/]+)/)?.[1]?.trim() ??
    shippingAddress.match(/\[상세주소\]\s*([^/]+)/)?.[1]?.trim() ??
    shippingAddress

  return { recipient, address }
}

function AdminOrdersPage() {
  const navigate = useNavigate()
  const [adminUser, setAdminUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState('')
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [isOrdersLoading, setIsOrdersLoading] = useState(false)
  const [updatingOrderId, setUpdatingOrderId] = useState('')

  const fetchOrders = useCallback(async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setIsOrdersLoading(true)
    setError('')

    try {
      const data = await getAdminOrders(token)
      setOrders(data.orders ?? [])
    } catch (fetchError) {
      setError(fetchError.message)
      setOrders([])
    } finally {
      setIsOrdersLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    getMe(token)
      .then(async (user) => {
        if (user.user_type !== 'admin') {
          navigate('/', { replace: true })
          return
        }

        setAdminUser(user)
        await fetchOrders()
      })
      .catch(() => {
        navigate('/login', { replace: true })
      })
      .finally(() => {
        setIsAuthChecking(false)
      })
  }, [fetchOrders, navigate])

  const tabCounts = useMemo(() => {
    const counts = {
      all: orders.length,
      processing: 0,
      shipping: 0,
      completed: 0,
    }

    orders.forEach((order) => {
      const group = getAdminFilterGroup(getFulfillmentStatus(order))

      if (group === 'processing') {
        counts.processing += 1
      }

      if (group === 'shipping') {
        counts.shipping += 1
      }

      if (group === 'completed') {
        counts.completed += 1
      }
    })

    return counts
  }, [orders])

  const filteredOrders = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()

    return orders.filter((order) => {
      const fulfillmentStatus = getFulfillmentStatus(order)
      const filterGroup = getAdminFilterGroup(fulfillmentStatus)
      const matchesTab =
        activeTab === 'all' ||
        (activeTab !== 'all' && filterGroup === activeTab && fulfillmentStatus !== 'cancelled')

      if (!matchesTab) {
        return false
      }

      if (!normalizedQuery) {
        return true
      }

      const customerName = order.user?.name?.toLowerCase() ?? ''
      const customerEmail = order.user?.email?.toLowerCase() ?? ''
      const orderNumber = order.orderNumber?.toLowerCase() ?? ''

      return (
        orderNumber.includes(normalizedQuery) ||
        customerName.includes(normalizedQuery) ||
        customerEmail.includes(normalizedQuery)
      )
    })
  }, [activeTab, orders, searchQuery])

  async function handleStatusChange(orderId, fulfillmentStatus) {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setUpdatingOrderId(orderId)
    setError('')

    try {
      const data = await updateAdminOrderFulfillmentStatus(token, orderId, fulfillmentStatus)
      setOrders((prev) => prev.map((order) => (order._id === orderId ? data.order : order)))
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setUpdatingOrderId('')
    }
  }

  if (isAuthChecking) {
    return (
      <div className="admin-page">
        <Navbar />
        <div className="admin-page__loading">관리자 권한을 확인하는 중...</div>
      </div>
    )
  }

  if (!adminUser) {
    return null
  }

  return (
    <div className="admin-page admin-orders-page">
      <Navbar />

      <main className="admin-page__main">
        <header className="admin-page__header">
          <div>
            <Link to="/admin" className="admin-orders-page__back">
              ← 관리자 대시보드
            </Link>
            <span className="admin-page__badge">Admin</span>
            <h1>주문 관리</h1>
            <p>주문 상태를 변경하고 전체 주문 내역을 관리할 수 있습니다.</p>
          </div>
          <div className="admin-page__header-actions">
            <button
              type="button"
              className="admin-page__manage-btn"
              onClick={fetchOrders}
              disabled={isOrdersLoading}
            >
              {isOrdersLoading ? '불러오는 중...' : '새로고침'}
            </button>
          </div>
        </header>

        <section className="admin-orders-page__toolbar">
          <label className="admin-orders-page__search">
            <span aria-hidden="true">🔍</span>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="주문번호 또는 고객명으로 검색..."
            />
          </label>

          <div className="admin-orders-page__tabs" role="tablist" aria-label="주문 상태 필터">
            {ADMIN_FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className={activeTab === tab.id ? 'is-active' : ''}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                <span className="admin-orders-page__tab-count">{tabCounts[tab.id]}</span>
              </button>
            ))}
          </div>
        </section>

        {error && <p className="admin-orders-page__error">{error}</p>}

        {isOrdersLoading ? (
          <div className="admin-orders-page__empty">
            <p>주문 목록을 불러오는 중...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-orders-page__empty">
            <p>표시할 주문이 없습니다.</p>
          </div>
        ) : (
          <div className="admin-orders-page__list">
            {filteredOrders.map((order) => {
              const fulfillmentStatus = getFulfillmentStatus(order)
              const shipping = parseShippingDisplay(order.shippingAddress)
              const isUpdating = updatingOrderId === order._id

              return (
                <article key={order._id} className="admin-orders-page__card">
                  <div className="admin-orders-page__card-head">
                    <div>
                      <h2>{order.orderNumber}</h2>
                      <p>
                        {order.user?.name ?? '-'} · {order.user?.email ?? '-'}
                      </p>
                      <time>{formatDate(order.createdAt)}</time>
                    </div>
                    <strong className="admin-orders-page__amount">
                      {formatPrice(order.totalAmount)}
                    </strong>
                  </div>

                  <div className="admin-orders-page__card-body">
                    <div>
                      <h3>주문 상품</h3>
                      <p>{getOrderSummary(order)}</p>
                      <span>{order.totalQuantity}개 · {formatPrice(order.totalAmount)}</span>
                    </div>
                    <div>
                      <h3>배송 주소</h3>
                      <p>{shipping.recipient}</p>
                      <span>{shipping.address}</span>
                    </div>
                  </div>

                  <div className="admin-orders-page__card-foot">
                    <label className="admin-orders-page__status-select">
                      <span className="sr-only">주문 상태 변경</span>
                      <select
                        value={fulfillmentStatus}
                        disabled={isUpdating}
                        onChange={(event) =>
                          handleStatusChange(order._id, event.target.value)
                        }
                      >
                        {FULFILLMENT_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminOrdersPage
