import { Link, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import './OrderResultPage.css'
import './OrderFailedPage.css'

function OrderFailedPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const message = location.state?.message || '주문 처리 중 문제가 발생했습니다.'
  const isPaid = Boolean(location.state?.paid)

  return (
    <div className="order-result-page order-result-page--failed">
      <Navbar />

      <main className="order-result-page__main">
        <section className="order-result-page__hero">
          <div className="order-result-page__icon order-result-page__icon--failed" aria-hidden="true">
            ✕
          </div>
          <span className="order-result-page__status-badge">주문 실패</span>
          <h1>주문에 실패했습니다</h1>
          <p>{message}</p>
          {isPaid && (
            <p className="order-result-page__notice">
              결제는 완료되었으나 주문 생성에 실패했습니다. 고객센터로 문의해 주세요.
            </p>
          )}
        </section>

        <section className="order-result-page__card">
          <h2>다음 단계</h2>
          <ul>
            <li>결제 수단과 배송 정보를 다시 확인해 주세요.</li>
            <li>일시적인 오류일 수 있으니 잠시 후 다시 시도해 주세요.</li>
            <li>문제가 계속되면 고객센터로 연락해 주세요.</li>
          </ul>

          <div className="order-result-page__actions">
            <button
              type="button"
              className="order-result-page__btn order-result-page__btn--primary"
              onClick={() => navigate('/checkout')}
            >
              주문 다시 시도
            </button>
            <Link to="/cart" className="order-result-page__btn order-result-page__btn--ghost">
              장바구니로 돌아가기
            </Link>
            <Link to="/" className="order-result-page__btn order-result-page__btn--ghost">
              쇼핑 계속하기
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}

export default OrderFailedPage
