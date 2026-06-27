import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getProductById, updateProduct } from '../api/products.js'
import { getMe } from '../api/users.js'
import CloudinaryImageUpload from '../components/CloudinaryImageUpload.jsx'
import Navbar from '../components/Navbar.jsx'
import { categories } from '../data/homeCategories.js'
import './ProductCreatePage.css'

function ProductEditPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    sku: '',
    name: '',
    price: '',
    category: '',
    image: '',
    description: '',
  })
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
      .then(async (user) => {
        if (user.user_type !== 'admin') {
          navigate('/', { replace: true })
          return
        }

        const product = await getProductById(id)

        setForm({
          sku: product.sku ?? '',
          name: product.name ?? '',
          price: String(product.price ?? ''),
          category: product.category ?? '',
          image: product.image ?? '',
          description: product.description ?? '',
        })
      })
      .catch((loadError) => {
        setError(loadError.message || '상품 정보를 불러올 수 없습니다.')
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [id, navigate])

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
      await updateProduct(token, id, {
        sku: form.sku.trim(),
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
        description: form.description.trim() || undefined,
      })

      alert('상품이 수정되었습니다.')
      navigate('/admin/products')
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
        <div className="product-create-page__loading">상품 정보를 불러오는 중...</div>
      </div>
    )
  }

  return (
    <div className="product-create-page">
      <Navbar />

      <main className="product-create-page__main">
        <header className="product-create-page__header">
          <div>
            <Link to="/admin/products" className="product-create-page__back">
              ← 상품 관리
            </Link>
            <h1>상품 수정</h1>
            <p>SKU, 상품 정보, 카테고리, 이미지를 수정할 수 있습니다.</p>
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
              <Link to="/admin/products" className="product-create-form__cancel">
                취소
              </Link>
              <button type="submit" className="product-create-form__submit" disabled={isSubmitting}>
                {isSubmitting ? '수정 중...' : '상품 수정'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  )
}

export default ProductEditPage
