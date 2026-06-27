import { useEffect, useMemo, useState } from 'react'
import { getAllProducts } from '../api/products.js'
import Navbar from '../components/Navbar.jsx'
import HomeCategories from '../components/home/HomeCategories.jsx'
import HomeFooter from '../components/home/HomeFooter.jsx'
import HomeHero from '../components/home/HomeHero.jsx'
import HomeProductSection from '../components/home/HomeProductSection.jsx'
import './HomePage.css'

function HomePage() {
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    getAllProducts()
      .then((data) => {
        setProducts(data.products ?? [])
      })
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [])

  const popularDeals = useMemo(() => products.slice(0, 4), [products])

  return (
    <div className="home-page">
      <Navbar />

      <main>
        <HomeHero />
        <HomeCategories />

        {isLoading ? (
          <section className="home-section">
            <div className="home-section__inner home-section__loading">
              <p>상품을 불러오는 중...</p>
            </div>
          </section>
        ) : error ? (
          <section className="home-section">
            <div className="home-section__inner home-section__loading">
              <p>{error}</p>
            </div>
          </section>
        ) : (
          <>
            <HomeProductSection
              title="오늘의 인기 특가"
              subtitle="지금 가장 많이 팔리는 딜"
              icon="🔥"
              iconClassName="home-section__icon--fire"
              products={popularDeals}
              gridClassName="home-product-grid--4"
              emptyMessage="등록된 인기 상품이 없습니다."
            />
            <HomeProductSection
              title="전체 딜"
              subtitle="모든 카테고리의 특가 상품"
              icon="↗"
              products={products}
              emptyMessage="등록된 상품이 없습니다."
            />
          </>
        )}
      </main>

      <HomeFooter />
    </div>
  )
}

export default HomePage
