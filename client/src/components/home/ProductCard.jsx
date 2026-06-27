import { memo } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../../data/homeProducts.js'
import { useAddToCart } from '../../hooks/useAddToCart.js'

function ProductCard({ product }) {
  const { addToCart, isAdding } = useAddToCart()
  const productId = product._id || product.id
  const title = product.name || product.title
  const hasDiscount = product.discount > 0 && product.originalPrice > product.price
  const hasRating = product.rating !== undefined && product.rating !== null

  async function handleCartClick(event) {
    event.preventDefault()
    event.stopPropagation()

    const added = await addToCart(productId)

    if (added) {
      alert('장바구니에 담았습니다.')
    }
  }

  return (
    <Link to={`/products/${productId}`} className="product-card product-card--link">
      <article className="product-card__inner">
        <div className="product-card__image-wrap">
          {hasDiscount && <span className="product-card__badge">{product.discount}% 할인</span>}
          <img src={product.image} alt={title} loading="lazy" />
        </div>
        <div className="product-card__body">
          <span className="product-card__category">{product.category}</span>
          <h3 className="product-card__title">{title}</h3>
          {hasRating && (
            <p className="product-card__rating">
              <span aria-hidden="true">★</span> {product.rating} (
              {(product.reviews ?? 0).toLocaleString('ko-KR')})
            </p>
          )}
          <div className="product-card__pricing">
            <strong>{formatPrice(product.price)}</strong>
            {hasDiscount && <span>{formatPrice(product.originalPrice)}</span>}
          </div>
          <button
            type="button"
            className="product-card__cart-btn"
            onClick={handleCartClick}
            disabled={isAdding(productId)}
          >
            {isAdding(productId) ? '담는 중...' : '장바구니 담기'}
          </button>
        </div>
      </article>
    </Link>
  )
}

export default memo(ProductCard)
