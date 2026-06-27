import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteProduct, getProducts } from '../api/products.js'
import { getMe } from '../api/users.js'
import Navbar from '../components/Navbar.jsx'
import './AdminPage.css'
import './AdminProductsPage.css'

const PAGE_SIZE = 2

function formatDate(value) {
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function formatPrice(value) {
  return `${Number(value).toLocaleString('ko-KR')}원`
}

function AdminProductsPage() {
  const navigate = useNavigate()
  const [adminUser, setAdminUser] = useState(null)
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [error, setError] = useState('')
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [isProductsLoading, setIsProductsLoading] = useState(false)
  const [deletingProductId, setDeletingProductId] = useState('')

  const fetchProducts = useCallback(async (page = 1) => {
    setIsProductsLoading(true)
    setError('')

    try {
      const data = await getProducts({ page, limit: PAGE_SIZE })
      setProducts(data.products ?? [])
      setPagination(data.pagination)
    } catch (fetchError) {
      setError(fetchError.message)
      setProducts([])
    } finally {
      setIsProductsLoading(false)
    }
  }, [])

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
        await fetchProducts(1)
      })
      .catch(() => {
        navigate('/login', { replace: true })
      })
      .finally(() => {
        setIsAuthChecking(false)
      })
  }, [fetchProducts, navigate])

  async function handleDeleteProduct(productId, productName) {
    const confirmed = window.confirm(`"${productName}" 상품을 삭제하시겠습니까?`)

    if (!confirmed) {
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setDeletingProductId(productId)
    setError('')

    try {
      await deleteProduct(token, productId)

      const isLastItemOnPage = products.length === 1 && pagination.page > 1
      const nextPage = isLastItemOnPage ? pagination.page - 1 : pagination.page

      await fetchProducts(nextPage)
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setDeletingProductId('')
    }
  }

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > pagination.totalPages || nextPage === pagination.page) {
      return
    }

    fetchProducts(nextPage)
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
    <div className="admin-page">
      <Navbar />

      <main className="admin-page__main">
        <header className="admin-page__header">
          <div>
            <Link to="/admin" className="admin-products-page__back">
              ← 관리자 대시보드
            </Link>
            <span className="admin-page__badge">Admin</span>
            <h1>상품 관리</h1>
            <p>페이지당 {PAGE_SIZE}개씩 상품을 조회합니다.</p>
          </div>
          <div className="admin-page__header-actions">
            <button
              type="button"
              className="admin-page__manage-btn"
              onClick={() => fetchProducts(pagination.page)}
              disabled={isProductsLoading}
            >
              {isProductsLoading ? '불러오는 중...' : '새로고침'}
            </button>
            <Link to="/admin/products/new" className="admin-page__create-btn">
              새 상품 등록하기
            </Link>
          </div>
        </header>

        <section className="admin-stats">
          <article className="admin-stats__card">
            <span>전체 상품</span>
            <strong>{pagination.total.toLocaleString('ko-KR')}</strong>
          </article>
          <article className="admin-stats__card">
            <span>현재 페이지</span>
            <strong>
              {pagination.page} / {pagination.totalPages}
            </strong>
          </article>
          <article className="admin-stats__card">
            <span>페이지당 표시</span>
            <strong>{pagination.limit.toLocaleString('ko-KR')}개</strong>
          </article>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__header">
            <h2>상품 목록</h2>
            <p>SKU, 가격, 카테고리, 이미지, 설명 정보를 확인할 수 있습니다.</p>
          </div>

          {error && <p className="admin-panel__error">{error}</p>}

          {isProductsLoading ? (
            <div className="admin-products-page__empty">
              <p>상품 목록을 불러오는 중...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="admin-products-page__empty">
              <p>등록된 상품이 없습니다.</p>
              <Link to="/admin/products/new" className="admin-page__create-btn">
                첫 상품 등록하기
              </Link>
            </div>
          ) : (
            <>
              <div className="admin-table-wrap">
                <table className="admin-table admin-products-table">
                  <thead>
                    <tr>
                      <th>이미지</th>
                      <th>SKU</th>
                      <th>상품명</th>
                      <th>가격</th>
                      <th>카테고리</th>
                      <th>설명</th>
                      <th>등록일</th>
                      <th>관리</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product._id}>
                        <td>
                          <img
                            src={product.image}
                            alt={product.name}
                            className="admin-products-table__thumb"
                          />
                        </td>
                        <td>{product.sku}</td>
                        <td className="admin-products-table__name">{product.name}</td>
                        <td>{formatPrice(product.price)}</td>
                        <td>
                          <span className="admin-table__badge admin-table__badge--customer">
                            {product.category}
                          </span>
                        </td>
                        <td className="admin-products-table__description">
                          {product.description || '-'}
                        </td>
                        <td>{formatDate(product.createdAt)}</td>
                        <td>
                          <div className="admin-table__actions">
                            <Link
                              to={`/admin/products/${product._id}/edit`}
                              className="admin-table__edit-btn"
                            >
                              수정
                            </Link>
                            <button
                              type="button"
                              className="admin-table__delete-btn"
                              disabled={deletingProductId === product._id}
                              onClick={() => handleDeleteProduct(product._id, product.name)}
                            >
                              {deletingProductId === product._id ? '삭제 중...' : '삭제'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="admin-products-pagination">
                <button
                  type="button"
                  className="admin-products-pagination__btn"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={!pagination.hasPrevPage || isProductsLoading}
                >
                  이전
                </button>
                <span className="admin-products-pagination__info">
                  {pagination.page} / {pagination.totalPages} 페이지 (총 {pagination.total}개)
                </span>
                <button
                  type="button"
                  className="admin-products-pagination__btn"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={!pagination.hasNextPage || isProductsLoading}
                >
                  다음
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminProductsPage
