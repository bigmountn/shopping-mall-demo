import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getOrderById } from '../api/orders.js'
import Navbar from '../components/Navbar.jsx'
import './OrderResultPage.css'

function formatPrice(value) {
  return `${Number(value).toLocaleString('ko-KR')}원`
}

function formatDate(value) {
  return new Date(value).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getPaymentMethodLabel(method) {
  switch (method) {
    case 'bank':
      return '계좌이체'
    case 'kakaopay':
      return '카카오페이'
    case 'naverpay':
      return '네이버페이'
    default:
      return '신용카드'
  }
}

function OrderCompletePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    getOrderById(token, id)
      .then(setOrder)
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [id, navigate])

  return (
    <div className="order-result-page order-result-page--success">
      <Navbar />

      <main className="order-result-page__main">
        {isLoading ? (
          <div className="order-result-page__loading">주문 정보를 불러오는 중...</div>
        ) : error ? (
          <div className="order-result-page__error-box">{error}</div>
        ) : (
          <>
            <section className="order-result-page__hero">
              <div className="order-result-page__icon order-result-page__icon--success" aria-hidden="true">
                ✓
              </div>
              <span className="order-result-page__status-badge">결제 완료</span>
              <h1>주문이 완료되었습니다</h1>
              <p>결제가 정상적으로 처리되었습니다. 주문 내역은 아래에서 확인할 수 있습니다.</p>
            </section>

            <section className="order-result-page__card">
              <div className="order-result-page__meta">
                <div className="order-result-page__meta-row">
                  <span>주문 번호</span>
                  <strong>{order.orderNumber}</strong>
                </div>
                <div className="order-result-page__meta-row">
                  <span>주문 일시</span>
                  <strong>{formatDate(order.createdAt)}</strong>
                </div>
                <div className="order-result-page__meta-row">
                  <span>결제 수단</span>
                  <strong>{getPaymentMethodLabel(order.paymentMethod)}</strong>
                </div>
                <div className="order-result-page__meta-row">
                  <span>배송지</span>
                  <strong>{order.shippingAddress}</strong>
                </div>
              </div>

              <h2>주문 상품</h2>
              <div className="order-result-page__items">
                {order.items.map((item) => (
                  <article key={item._id} className="order-result-page__item">
                    <img src={item.image} alt={item.name} />
                    <div className="order-result-page__item-info">
                      <h3>{item.name}</h3>
                      <p>
                        {formatPrice(item.price)} · 수량 {item.quantity}
                      </p>
                    </div>
                    <span className="order-result-page__item-price">{formatPrice(item.lineTotal)}</span>
                  </article>
                ))}
              </div>

              <div className="order-result-page__total">
                <span>총 {order.totalQuantity}개</span>
                <strong>{formatPrice(order.totalAmount)}</strong>
              </div>

              <div className="order-result-page__actions">
                <Link to="/orders" className="order-result-page__btn order-result-page__btn--primary">
                  주문 목록 보기
                </Link>
                <Link to="/" className="order-result-page__btn order-result-page__btn--ghost">
                  쇼핑 계속하기
                </Link>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default OrderCompletePage
