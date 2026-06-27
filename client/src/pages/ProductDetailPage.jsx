import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../api/products.js'
import Navbar from '../components/Navbar.jsx'
import ProductDescriptionContent from '../components/ProductDescriptionContent.jsx'
import { formatPrice } from '../data/homeProducts.js'
import { useAddToCart } from '../hooks/useAddToCart.js'
import './ProductDetailPage.css'

const TABS = [
  { id: 'description', label: '제품설명' },
  { id: 'reviews', label: '리뷰' },
  { id: 'shipping', label: '배송 및 반품 안내' },
]

const SAMPLE_REVIEWS = [
  {
    id: 1,
    author: '김*현',
    rating: 5,
    date: '2026.06.15',
    content: '가격 대비 만족스럽습니다. 배송도 빨랐어요.',
  },
  {
    id: 2,
    author: '이*수',
    rating: 4,
    date: '2026.06.10',
    content: '상품 품질은 좋은데 설명이 조금 더 자세했으면 좋겠습니다.',
  },
]

function formatDate(value) {
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function getWishListIds() {
  try {
    const stored = localStorage.getItem('wishlist')
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function ProductDetailPage() {
  const { id } = useParams()
  const { addToCart, isAdding } = useAddToCart()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('description')
  const [isInWishList, setIsInWishList] = useState(false)

  useEffect(() => {
    setIsLoading(true)
    setError('')

    getProductById(id)
      .then((data) => {
        setProduct(data)
        setIsInWishList(getWishListIds().includes(data._id))
      })
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [id])

  function handleWishListToggle() {
    if (!product) {
      return
    }

    const wishListIds = getWishListIds()
    const isAlreadyAdded = wishListIds.includes(product._id)

    const nextWishList = isAlreadyAdded
      ? wishListIds.filter((itemId) => itemId !== product._id)
      : [...wishListIds, product._id]

    localStorage.setItem('wishlist', JSON.stringify(nextWishList))
    setIsInWishList(!isAlreadyAdded)
  }

  async function handleAddToCart() {
    if (!product) {
      return
    }

    const added = await addToCart(product._id)

    if (added) {
      alert('장바구니에 담았습니다.')
    }
  }

  return (
    <div className="product-detail-page">
      <Navbar />

      <main className="product-detail-page__main">
        <Link to="/" className="product-detail-page__back">
          ← 쇼핑몰로 돌아가기
        </Link>

        {isLoading ? (
          <p className="product-detail-page__status">상품 정보를 불러오는 중...</p>
        ) : error ? (
          <p className="product-detail-page__status product-detail-page__status--error">{error}</p>
        ) : (
          <>
            <article className="product-detail">
              <div className="product-detail__image-wrap">
                <img src={product.image} alt={product.name} />
              </div>

              <div className="product-detail__info">
                <span className="product-detail__category">{product.category}</span>
                <h1>{product.name}</h1>
                <p className="product-detail__sku">SKU: {product.sku}</p>
                <p className="product-detail__price">{formatPrice(product.price)}</p>
                <p className="product-detail__date">등록일: {formatDate(product.createdAt)}</p>

                <div className="product-detail__actions">
                  <button
                    type="button"
                    className="product-detail__cart-btn"
                    onClick={handleAddToCart}
                    disabled={isAdding(product._id)}
                  >
                    {isAdding(product._id) ? '담는 중...' : '장바구니 담기'}
                  </button>
                  <button
                    type="button"
                    className={`product-detail__wish-btn ${isInWishList ? 'product-detail__wish-btn--active' : ''}`}
                    onClick={handleWishListToggle}
                  >
                    {isInWishList ? 'Wish List에 담김' : 'Wish List에 담기'}
                  </button>
                </div>
              </div>
            </article>

            <section className="product-detail-tabs">
              <div className="product-detail-tabs__nav" role="tablist" aria-label="상품 상세 정보">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={`product-detail-tabs__btn ${activeTab === tab.id ? 'product-detail-tabs__btn--active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="product-detail-tabs__panel" role="tabpanel">
                {activeTab === 'description' && (
                  <div className="product-detail-tabs__content">
                    <h2>제품설명</h2>
                    {product.description ? (
                      <ProductDescriptionContent description={product.description} />
                    ) : (
                      <p className="product-detail-tabs__empty">
                        등록된 제품 설명이 없습니다.
                      </p>
                    )}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="product-detail-tabs__content">
                    <h2>리뷰</h2>
                    <ul className="product-detail-reviews">
                      {SAMPLE_REVIEWS.map((review) => (
                        <li key={review.id} className="product-detail-reviews__item">
                          <div className="product-detail-reviews__header">
                            <strong>{review.author}</strong>
                            <span aria-label={`${review.rating}점`}>
                              {'★'.repeat(review.rating)}
                              {'☆'.repeat(5 - review.rating)}
                            </span>
                            <time>{review.date}</time>
                          </div>
                          <p>{review.content}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'shipping' && (
                  <div className="product-detail-tabs__content">
                    <h2>배송 및 반품 안내</h2>
                    <div className="product-detail-shipping">
                      <div>
                        <h3>배송 안내</h3>
                        <ul>
                          <li>국내 배송만 가능합니다.</li>
                          <li>결제 완료 후 1~3영업일 이내 출고됩니다.</li>
                          <li>디지털 상품은 결제 확인 후 이메일로 즉시 발송됩니다.</li>
                          <li>배송비: 3,000원 (50,000원 이상 구매 시 무료)</li>
                        </ul>
                      </div>
                      <div>
                        <h3>반품 및 교환 안내</h3>
                        <ul>
                          <li>상품 수령 후 7일 이내 반품 신청이 가능합니다.</li>
                          <li>단순 변심 반품 시 왕복 배송비는 고객 부담입니다.</li>
                          <li>디지털 상품(라이선스, 강의 등)은 사용 후 반품이 불가합니다.</li>
                          <li>상품 하자 시 무료 교환 또는 전액 환불해 드립니다.</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default ProductDetailPage
