import { memo } from 'react'
import ProductCard from './ProductCard.jsx'

function HomeProductSection({
  title,
  subtitle,
  icon,
  iconClassName,
  products,
  gridClassName = '',
  emptyMessage = '등록된 상품이 없습니다.',
}) {
  return (
    <section className="home-section">
      <div className="home-section__inner">
        <div className="home-section__header">
          <div>
            <h2>
              <span className={`home-section__icon ${iconClassName}`.trim()} aria-hidden="true">
                {icon}
              </span>
              {title}
            </h2>
            <p>{subtitle}</p>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="home-section__empty">{emptyMessage}</p>
        ) : (
          <div className={`home-product-grid ${gridClassName}`.trim()}>
            {products.map((product) => (
              <ProductCard key={product._id || product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default memo(HomeProductSection)
