import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMyOrders } from '../api/orders.js'
import Navbar from '../components/Navbar.jsx'
import {
  getCustomerStatusLabel,
  getCustomerTabStatus,
  getFulfillmentStatus,
} from '../utils/orderStatus.js'
import './MyOrdersPage.css'

const TABS = [
  { id: 'all', label: '전체' },
  { id: 'processing', label: '주문완료' },
  { id: 'shipping', label: '배송중' },
  { id: 'completed', label: '배송완료' },
  { id: 'cancelled', label: '주문취소' },
]

function formatPrice(value) {
  return `${Number(value).toLocaleString('ko-KR')}원`
}

function formatOrderDate(value) {
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function formatDeliveryRange(createdAt) {
  const start = new Date(createdAt)
  start.setDate(start.getDate() + 5)
  const end = new Date(createdAt)
  end.setDate(end.getDate() + 7)

  const options = { month: 'long', day: 'numeric' }
  const startLabel = start.toLocaleDateString('ko-KR', options)
  const endLabel = end.toLocaleDateString('ko-KR', options)

  return `${startLabel} - ${endLabel}`
}

function getDisplayStatus(order) {
  return getCustomerTabStatus(order)
}

function getStatusLabel(status) {
  return getCustomerStatusLabel(status)
}

function MyOrdersPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [activeTab, setActiveTab] = useState('all')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    getMyOrders(token)
      .then((data) => {
        setOrders(data.orders ?? [])
      })
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [navigate])

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') {
      return orders.filter((order) => getDisplayStatus(order) !== 'cancelled')
    }

    return orders.filter((order) => getDisplayStatus(order) === activeTab)
  }, [activeTab, orders])

  return (
    <div className="my-orders-page">
      <Navbar />

      <main className="my-orders-page__main">
        <header className="my-orders-page__header">
          <h1>주문 내역</h1>
        </header>

        <div className="my-orders-page__tabs" role="tablist" aria-label="주문 상태 필터">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={activeTab === tab.id ? 'is-active' : ''}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="my-orders-page__status">주문 내역을 불러오는 중...</div>
        ) : error ? (
          <div className="my-orders-page__status my-orders-page__status--error">{error}</div>
        ) : filteredOrders.length === 0 ? (
          <div className="my-orders-page__status">
            <p>표시할 주문이 없습니다.</p>
            <Link to="/" className="my-orders-page__shop-link">
              쇼핑하러 가기
            </Link>
          </div>
        ) : (
          <div className="my-orders-page__list">
            {filteredOrders.map((order) => {
              const displayStatus = getDisplayStatus(order)

              return (
                <article key={order._id} className="my-orders-page__card">
                  <div className="my-orders-page__card-head">
                    <div>
                      <Link to={`/orders/${order._id}`} className="my-orders-page__order-number">
                        주문 #{order.orderNumber}
                      </Link>
                      <p className="my-orders-page__order-date">
                        주문일: {formatOrderDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="my-orders-page__card-summary">
                      <span className={`my-orders-page__status-badge my-orders-page__status-badge--${displayStatus}`}>
                        {getStatusLabel(displayStatus)}
                      </span>
                      <strong>{formatPrice(order.totalAmount)}</strong>
                    </div>
                  </div>

                  <div className="my-orders-page__items">
                    {order.items.map((item) => (
                      <div key={item._id} className="my-orders-page__item">
                        <img src={item.image} alt={item.name} />
                        <div className="my-orders-page__item-info">
                          <h2>{item.name}</h2>
                          <p>SKU: {item.sku}</p>
                          <p>수량: {item.quantity}</p>
                        </div>
                        <span className="my-orders-page__item-price">{formatPrice(item.price)}</span>
                      </div>
                    ))}
                  </div>

                  {displayStatus !== 'completed' &&
                    displayStatus !== 'cancelled' &&
                    getFulfillmentStatus(order) !== 'delivered' && (
                    <p className="my-orders-page__delivery">
                      <span aria-hidden="true">🕐</span>
                      배송 예정일: {formatDeliveryRange(order.createdAt)}
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default MyOrdersPage
