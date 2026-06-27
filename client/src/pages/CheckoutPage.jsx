import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyCart } from '../api/cart.js'
import { createOrder } from '../api/orders.js'
import { getMe } from '../api/users.js'
import Navbar from '../components/Navbar.jsx'
import { usePortOne } from '../hooks/usePortOne.js'
import { dispatchCartUpdated } from '../utils/cartEvents.js'
import {
  buildRequestPayParams,
  createMerchantUid,
  ensurePortOneReady,
  requestPay,
} from '../utils/portone.js'
import './CheckoutPage.css'

function formatPrice(value) {
  return `${Number(value).toLocaleString('ko-KR')}원`
}

function normalizePhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11)

  if (digits.length <= 3) return digits
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
}

function normalizePostalCode(value) {
  return value.replace(/\D/g, '').slice(0, 5)
}

function buildShippingAddress(shipping) {
  return [
    `[받는 분] ${shipping.recipientName}`,
    `[연락처] ${shipping.phone}`,
    shipping.postalCode ? `[우편번호] ${shipping.postalCode}` : null,
    `[주소] ${shipping.address}`,
    shipping.addressDetail ? `[상세주소] ${shipping.addressDetail}` : null,
    shipping.deliveryMemo ? `[요청사항] ${shipping.deliveryMemo}` : null,
  ]
    .filter(Boolean)
    .join(' / ')
}

function CheckoutPage() {
  const navigate = useNavigate()
  const {
    isLoading: isPortOneLoading,
    isReady: isPortOneReady,
    initError: portOneInitError,
  } = usePortOne()
  const [step, setStep] = useState(1)
  const [cart, setCart] = useState(null)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [shipping, setShipping] = useState({
    recipientName: '',
    phone: '',
    postalCode: '',
    address: '',
    addressDetail: '',
    deliveryMemo: '',
  })
  const [payment, setPayment] = useState({
    method: 'card',
    agreed: false,
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setIsLoading(true)
    Promise.all([getMe(token), getMyCart(token)])
      .then(([user, myCart]) => {
        if (!myCart?.items?.length) {
          navigate('/cart', { replace: true })
          return
        }
        setUser(user)
        setShipping((prev) => ({
          ...prev,
          recipientName: user.name ?? '',
          address: user.address ?? '',
        }))
        setCart(myCart)
      })
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [navigate])

  const items = cart?.items ?? []
  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  )
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + (item.product?.price ?? 0) * item.quantity, 0),
    [items],
  )
  const shippingFee = totalPrice >= 30000 ? 0 : 3000
  const finalTotal = totalPrice + shippingFee

  function handleShippingChange(event) {
    const { name, value } = event.target
    if (name === 'phone') {
      setShipping((prev) => ({ ...prev, phone: normalizePhone(value) }))
      return
    }

    if (name === 'postalCode') {
      setShipping((prev) => ({ ...prev, postalCode: normalizePostalCode(value) }))
      return
    }

    setShipping((prev) => ({ ...prev, [name]: value }))
  }

  function validateShipping() {
    if (!shipping.recipientName.trim()) return '받는 분을 입력해 주세요.'
    if (!shipping.phone.trim()) return '연락처를 입력해 주세요.'
    if (!shipping.address.trim()) return '주소를 입력해 주세요.'
    if (!/^01[0-9]-\d{3,4}-\d{4}$/.test(shipping.phone.trim())) {
      return '연락처 형식이 올바르지 않습니다. (예: 010-1234-5678)'
    }
    if (shipping.postalCode && !/^\d{5}$/.test(shipping.postalCode)) {
      return '우편번호는 5자리 숫자로 입력해 주세요.'
    }
    return ''
  }

  function handleNextStep() {
    setError('')

    if (step === 1) {
      const shippingError = validateShipping()
      if (shippingError) {
        setError(shippingError)
        return
      }
      setStep(2)
      return
    }

    if (step === 2) {
      if (isPortOneLoading) {
        setError('포트원 결제 모듈을 준비하는 중입니다.')
        return
      }
      if (!isPortOneReady) {
        setError(portOneInitError || '포트원 결제 모듈을 사용할 수 없습니다.')
        return
      }
      if (!payment.agreed) {
        setError('결제 진행 동의가 필요합니다.')
        return
      }
      handlePlaceOrder()
    }
  }

  async function handlePlaceOrder() {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      await ensurePortOneReady()

      const orderName =
        items.length === 1
          ? items[0].product?.name ?? '딜허브 주문'
          : `${items[0].product?.name ?? '상품'} 외 ${items.length - 1}건`

      const merchantUid = createMerchantUid()
      const payParams = buildRequestPayParams({
        method: payment.method,
        merchantUid,
        amount: finalTotal,
        orderName,
        buyerEmail: user?.email ?? '',
        buyerName: shipping.recipientName.trim(),
        buyerTel: shipping.phone.trim(),
        buyerAddr: shipping.address.trim(),
        buyerPostcode: shipping.postalCode.trim(),
      })

      const paymentResult = await requestPay(payParams)

      try {
        const data = await createOrder(token, {
          shippingAddress: buildShippingAddress(shipping),
          impUid: paymentResult.imp_uid,
          merchantUid: paymentResult.merchant_uid,
          paymentMethod: payment.method,
        })

        dispatchCartUpdated()
        navigate(`/orders/${data.order._id}/success`, { replace: true })
      } catch (orderError) {
        navigate('/checkout/failed', {
          replace: true,
          state: {
            message: orderError.message,
            paid: true,
            impUid: paymentResult.imp_uid,
          },
        })
      }
    } catch (submitError) {
      navigate('/checkout/failed', {
        replace: true,
        state: { message: submitError.message },
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  function getSummaryButtonLabel() {
    if (isSubmitting) {
      return '결제 처리 중...'
    }

    if (step === 1) {
      return '결제정보로 이동'
    }

    if (isPortOneLoading) {
      return '결제 모듈 준비 중...'
    }

    if (!isPortOneReady) {
      return '결제 모듈 사용 불가'
    }

    return '주문하기'
  }

  const isSummaryButtonDisabled =
    isSubmitting || (step === 2 && (isPortOneLoading || !isPortOneReady))

  if (isLoading) {
    return (
      <div className="checkout-page">
        <Navbar />
        <main className="checkout-page__main">
          <div className="checkout-page__status">주문 페이지를 불러오는 중...</div>
        </main>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <Navbar />
      <main className="checkout-page__main">
        <header className="checkout-page__header">
          <h1>주문하기</h1>
          <p>배송정보 입력 후 결제를 진행해 주세요.</p>
        </header>

        <ol className="checkout-page__steps">
          <li className={step >= 1 ? 'is-active' : ''}>배송정보</li>
          <li className={step >= 2 ? 'is-active' : ''}>결제정보</li>
        </ol>

        {(error || portOneInitError) && (
          <p className="checkout-page__error">{error || portOneInitError}</p>
        )}

        <div className="checkout-page__content">
          <section className="checkout-page__panel">
            {step === 1 && (
              <div className="checkout-page__form">
                <h2>📦 배송 정보</h2>
                <div className="checkout-page__grid checkout-page__grid--2">
                  <label>
                    받는 분 <em>*</em>
                    <input
                      name="recipientName"
                      value={shipping.recipientName}
                      onChange={handleShippingChange}
                      placeholder="받는 분 이름"
                      required
                    />
                  </label>
                  <label>
                    연락처 <em>*</em>
                    <input
                      name="phone"
                      value={shipping.phone}
                      onChange={handleShippingChange}
                      placeholder="010-1234-5678"
                      inputMode="numeric"
                      maxLength={13}
                      required
                    />
                  </label>
                </div>
                <div className="checkout-page__grid">
                  <label>
                    주소 <em>*</em>
                    <input
                      name="address"
                      value={shipping.address}
                      onChange={handleShippingChange}
                      placeholder="기본 주소"
                      required
                    />
                  </label>
                  <label>
                    상세 주소
                    <input
                      name="addressDetail"
                      value={shipping.addressDetail}
                      onChange={handleShippingChange}
                      placeholder="상세 주소 (선택)"
                    />
                  </label>
                </div>
                <div className="checkout-page__grid checkout-page__grid--2">
                  <label>
                    우편번호
                    <input
                      name="postalCode"
                      value={shipping.postalCode}
                      onChange={handleShippingChange}
                      placeholder="12345"
                      inputMode="numeric"
                      maxLength={5}
                    />
                  </label>
                  <label>
                    배송 요청사항
                    <input
                      name="deliveryMemo"
                      value={shipping.deliveryMemo}
                      onChange={handleShippingChange}
                      placeholder="배송 시 요청사항 (선택)"
                    />
                  </label>
                </div>
                <div className="checkout-page__delivery-box">
                  <h3>🚚 배송 방법</h3>
                  <div>
                    <span>일반 배송</span>
                    <strong>무료</strong>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="checkout-page__form">
                <div className="checkout-page__section-card">
                  <h2>🚚 배송 방법</h2>
                  <div className="checkout-page__shipping-method">
                    <div>
                      <strong>일반 배송</strong>
                      <p>3-5 영업일 · 3만원 이상 무료배송 (미만 3,000원)</p>
                    </div>
                    <span>{shippingFee === 0 ? '무료' : formatPrice(shippingFee)}</span>
                  </div>
                </div>

                <div className="checkout-page__section-card">
                  <h2>💳 결제 정보</h2>
                  <div className="checkout-page__payment-options">
                    <label className="checkout-page__payment-option">
                      <input
                        type="radio"
                        name="payment-method"
                        value="card"
                        checked={payment.method === 'card'}
                        onChange={(event) =>
                          setPayment((prev) => ({
                            ...prev,
                            method: event.target.value,
                          }))
                        }
                      />
                      <span className="checkout-page__payment-icon checkout-page__payment-icon--card">
                        카드
                      </span>
                      <span>신용카드</span>
                    </label>
                    <label className="checkout-page__payment-option">
                      <input
                        type="radio"
                        name="payment-method"
                        value="bank"
                        checked={payment.method === 'bank'}
                        onChange={(event) =>
                          setPayment((prev) => ({
                            ...prev,
                            method: event.target.value,
                          }))
                        }
                      />
                      <span className="checkout-page__payment-icon checkout-page__payment-icon--bank">
                        계좌
                      </span>
                      <span>계좌이체</span>
                    </label>
                    <label className="checkout-page__payment-option">
                      <input
                        type="radio"
                        name="payment-method"
                        value="kakaopay"
                        checked={payment.method === 'kakaopay'}
                        onChange={(event) =>
                          setPayment((prev) => ({
                            ...prev,
                            method: event.target.value,
                          }))
                        }
                      />
                      <span className="checkout-page__payment-icon checkout-page__payment-icon--kakao">
                        K
                      </span>
                      <span>카카오페이</span>
                    </label>
                    <label className="checkout-page__payment-option">
                      <input
                        type="radio"
                        name="payment-method"
                        value="naverpay"
                        checked={payment.method === 'naverpay'}
                        onChange={(event) =>
                          setPayment((prev) => ({
                            ...prev,
                            method: event.target.value,
                          }))
                        }
                      />
                      <span className="checkout-page__payment-icon checkout-page__payment-icon--naver">
                        N
                      </span>
                      <span>네이버페이</span>
                    </label>
                  </div>
                </div>

                <div className="checkout-page__shipping-preview">
                  <h3>배송정보 확인</h3>
                  <p>{buildShippingAddress(shipping)}</p>
                </div>

                <label className="checkout-page__agree">
                  <input
                    type="checkbox"
                    checked={payment.agreed}
                    onChange={(event) =>
                      setPayment((prev) => ({
                        ...prev,
                        agreed: event.target.checked,
                      }))
                    }
                  />
                  주문 내용 및 결제 진행에 동의합니다.
                </label>
              </div>
            )}
          </section>

          <aside className="checkout-page__summary">
            <h2>주문 요약</h2>
            <ul>
              {items.map((item) => (
                <li key={item._id}>
                  <span>{item.product?.name}</span>
                  <strong>
                    {item.quantity}개 · {formatPrice((item.product?.price ?? 0) * item.quantity)}
                  </strong>
                </li>
              ))}
            </ul>
            <div className="checkout-page__summary-breakdown">
              <div className="checkout-page__summary-row">
                <span>상품 수량 ({totalQuantity}개)</span>
                <strong>{formatPrice(totalPrice)}</strong>
              </div>
              <div className="checkout-page__summary-row">
                <span>배송비</span>
                <strong className={shippingFee === 0 ? 'checkout-page__summary-free' : ''}>
                  {shippingFee === 0 ? '무료' : formatPrice(shippingFee)}
                </strong>
              </div>
              <div className="checkout-page__summary-total">
                <span>총 결제금액</span>
                <strong>{formatPrice(finalTotal)}</strong>
              </div>
            </div>
            <button
              type="button"
              className="checkout-page__summary-submit"
              onClick={handleNextStep}
              disabled={isSummaryButtonDisabled}
            >
              {getSummaryButtonLabel()}
            </button>
          </aside>
        </div>

        <div className="checkout-page__actions">
          <button
            type="button"
            className="checkout-page__btn checkout-page__btn--ghost"
            onClick={() => (step === 1 ? navigate('/cart') : setStep(step - 1))}
            disabled={isSubmitting}
          >
            {step === 1 ? '장바구니로 돌아가기' : '이전'}
          </button>
        </div>
      </main>
    </div>
  )
}

export default CheckoutPage
