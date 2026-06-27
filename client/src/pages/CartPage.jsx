import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMyCart, removeCartItem, updateCartItem } from '../api/cart.js'
import Navbar from '../components/Navbar.jsx'
import { dispatchCartUpdated } from '../utils/cartEvents.js'
import './CartPage.css'

function formatPrice(value) {
  return `${Number(value).toLocaleString('ko-KR')}원`
}

function CartPage() {
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [removingItemId, setRemovingItemId] = useState('')
  const [updatingItemId, setUpdatingItemId] = useState('')

  const fetchCart = useCallback(async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      setIsLoggedIn(false)
      setCart(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const data = await getMyCart(token)
      setIsLoggedIn(true)
      setCart(data)
    } catch (fetchError) {
      setIsLoggedIn(false)
      setCart(null)
      setError(fetchError.message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCart()
  }, [fetchCart])

  async function handleRemoveItem(itemId) {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setRemovingItemId(itemId)
    setError('')

    try {
      const data = await removeCartItem(token, itemId)
      setCart(data.cart)
      dispatchCartUpdated()
    } catch (removeError) {
      setError(removeError.message)
    } finally {
      setRemovingItemId('')
    }
  }

  async function handleQuantityChange(itemId, currentQuantity, delta) {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    const nextQuantity = currentQuantity + delta

    if (nextQuantity < 1) {
      await handleRemoveItem(itemId)
      return
    }

    setUpdatingItemId(itemId)
    setError('')

    try {
      const data = await updateCartItem(token, itemId, nextQuantity)
      setCart(data.cart)
      dispatchCartUpdated()
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setUpdatingItemId('')
    }
  }

  function isItemBusy(itemId) {
    return removingItemId === itemId || updatingItemId === itemId
  }

  function handleCheckout(event) {
    event.preventDefault()
    navigate('/checkout')
  }

  const items = cart?.items ?? []
  const totalPrice = items.reduce((sum, item) => {
    const price = item.product?.price ?? 0
    return sum + price * item.quantity
  }, 0)

  return (
    <div className="cart-page">
      <Navbar />

      <main className="cart-page__main">
        <header className="cart-page__header">
          <h1>장바구니</h1>
          <p>담은 상품을 확인하고 주문을 진행할 수 있습니다.</p>
        </header>

        {error && <p className="cart-page__error">{error}</p>}

        {isLoading ? (
          <div className="cart-page__loading">장바구니를 불러오는 중...</div>
        ) : !isLoggedIn ? (
          <div className="cart-page__login-prompt">
            <p>장바구니를 보려면 로그인이 필요합니다.</p>
            <Link to="/login" className="cart-page__login-btn">
              로그인하기
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-page__empty">
            <p>장바구니에 담긴 상품이 없습니다.</p>
            <Link to="/" className="cart-page__shop-btn">
              쇼핑 계속하기
            </Link>
          </div>
        ) : (
          <div className="cart-page__content">
            <div className="cart-page__list">
              {items.map((item) => (
                <article key={item._id} className="cart-page__item">
                  <img
                    src={item.product?.image}
                    alt={item.product?.name}
                    className="cart-page__item-image"
                  />
                  <div className="cart-page__item-info">
                    <h2>{item.product?.name}</h2>
                    <p className="cart-page__item-sku">SKU: {item.product?.sku}</p>
                    <p className="cart-page__item-unit-price">{formatPrice(item.product?.price)}</p>
                    <div className="cart-page__quantity">
                      <button
                        type="button"
                        className="cart-page__quantity-btn"
                        aria-label="수량 줄이기"
                        disabled={isItemBusy(item._id)}
                        onClick={() => handleQuantityChange(item._id, item.quantity, -1)}
                      >
                        −
                      </button>
                      <span className="cart-page__quantity-value">
                        {updatingItemId === item._id ? '...' : item.quantity}
                      </span>
                      <button
                        type="button"
                        className="cart-page__quantity-btn"
                        aria-label="수량 늘리기"
                        disabled={isItemBusy(item._id)}
                        onClick={() => handleQuantityChange(item._id, item.quantity, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="cart-page__item-actions">
                    <span className="cart-page__item-price">
                      {formatPrice((item.product?.price ?? 0) * item.quantity)}
                    </span>
                    <button
                      type="button"
                      className="cart-page__remove-btn"
                      disabled={isItemBusy(item._id)}
                      onClick={() => handleRemoveItem(item._id)}
                    >
                      {removingItemId === item._id ? '삭제 중...' : '삭제'}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <form className="cart-page__checkout" onSubmit={handleCheckout}>
              <div className="cart-page__summary">
                <h2>주문 요약</h2>
                <div className="cart-page__summary-row">
                  <span>상품 수량 ({items.reduce((sum, item) => sum + item.quantity, 0)}개)</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>
                <div className="cart-page__summary-row">
                  <span>배송비</span>
                  <strong className="cart-page__summary-free">무료</strong>
                </div>
                <div className="cart-page__summary-total">
                  <span>총 결제금액</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>
              </div>

              <button
                type="submit"
                className="cart-page__checkout-btn"
                disabled={items.some((item) => isItemBusy(item._id))}
              >
                결제하기
              </button>
              <Link to="/" className="cart-page__continue-btn">
                쇼핑 계속하기
              </Link>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}

export default CartPage
