import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createProduct } from '../api/products.js'
import { getMe } from '../api/users.js'
import CloudinaryImageUpload from '../components/CloudinaryImageUpload.jsx'
import Navbar from '../components/Navbar.jsx'
import { categories } from '../data/homeCategories.js'
import './ProductCreatePage.css'

const initialForm = {
  sku: '',
  name: '',
  price: '',
  category: '',
  image: '',
  description: '',
}

function ProductCreatePage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [imageError, setImageError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    getMe(token)
      .then((user) => {
        if (user.user_type !== 'admin') {
          navigate('/', { replace: true })
        }
      })
      .catch(() => {
        navigate('/login', { replace: true })
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [navigate])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleImageChange(imageUrl) {
    setForm((prev) => ({ ...prev, image: imageUrl }))
    setImageError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.image.trim()) {
      setImageError('상품 이미지를 업로드해 주세요.')
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setIsSubmitting(true)

    try {
      const data = await createProduct(token, {
        sku: form.sku.trim(),
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        description: form.description.trim() || undefined,
      })

      alert(data.message || '상품이 등록되었습니다.')
      navigate('/admin')
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="product-create-page">
        <Navbar />
        <div className="product-create-page__loading">페이지를 불러오는 중...</div>
      </div>
    )
  }

  return (
    <div className="product-create-page">
      <Navbar />

      <main className="product-create-page__main">
        <header className="product-create-page__header">
          <div>
            <Link to="/admin" className="product-create-page__back">
              ← 관리자 대시보드
            </Link>
            <h1>새 상품 등록</h1>
            <p>SKU, 상품 정보, 카테고리, 이미지를 입력해 주세요.</p>
          </div>
        </header>

        <section className="product-create-panel">
          <form className="product-create-form" onSubmit={handleSubmit}>
            <div className="product-create-form__field">
              <label htmlFor="sku">SKU</label>
              <input
                id="sku"
                name="sku"
                type="text"
                value={form.sku}
                onChange={handleChange}
                placeholder="예: VPN-001"
                required
              />
            </div>

            <div className="product-create-form__field">
              <label htmlFor="name">상품 이름</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="상품 이름을 입력하세요"
                required
              />
            </div>

            <div className="product-create-form__field">
              <label htmlFor="price">상품 가격</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={handleChange}
                placeholder="0"
                required
              />
            </div>

            <div className="product-create-form__field">
              <label htmlFor="category">카테고리</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">카테고리 선택</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.title}>
                    {category.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="product-create-form__field">
              <label htmlFor="product-image">상품 이미지</label>
              <CloudinaryImageUpload
                imageUrl={form.image}
                onChange={handleImageChange}
                error={imageError}
              />
            </div>

            <div className="product-create-form__field">
              <label htmlFor="description">설명 (선택)</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="상품 설명을 입력하세요"
              />
            </div>

            {error && <p className="product-create-form__error">{error}</p>}

            <div className="product-create-form__actions">
              <Link to="/admin" className="product-create-form__cancel">
                취소
              </Link>
              <button type="submit" className="product-create-form__submit" disabled={isSubmitting}>
                {isSubmitting ? '등록 중...' : '상품 등록'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default ProductCreatePage
