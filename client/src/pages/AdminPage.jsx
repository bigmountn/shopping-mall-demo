import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteUser, getMe, getUsers } from '../api/users.js'
import Navbar from '../components/Navbar.jsx'
import './AdminPage.css'

function formatDate(value) {
  return new Date(value).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
}

function AdminPage() {
  const navigate = useNavigate()
  const [adminUser, setAdminUser] = useState(null)
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [deletingUserId, setDeletingUserId] = useState('')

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
          return null
        }

        setAdminUser(user)
        return getUsers(token)
      })
      .then((data) => {
        if (data) {
          setUsers(data)
        }
      })
      .catch((fetchError) => {
        setError(fetchError.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [navigate])

  const stats = useMemo(() => {
    const adminCount = users.filter((user) => user.user_type === 'admin').length

    return {
      total: users.length,
      adminCount,
      customerCount: users.length - adminCount,
    }
  }, [users])

  async function handleDeleteUser(userId, userName) {
    const confirmed = window.confirm(`${userName} 회원을 삭제하시겠습니까?`)

    if (!confirmed) {
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login', { replace: true })
      return
    }

    setDeletingUserId(userId)
    setError('')

    try {
      await deleteUser(token, userId)
      setUsers((prev) => prev.filter((user) => user._id !== userId))
    } catch (deleteError) {
      setError(deleteError.message)
    } finally {
      setDeletingUserId('')
    }
  }

  if (isLoading) {
    return (
      <div className="admin-page">
        <Navbar />
        <div className="admin-page__loading">관리자 페이지를 불러오는 중...</div>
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
            <span className="admin-page__badge">Admin</span>
            <h1>관리자 대시보드</h1>
            <p>{adminUser.name}님, 회원과 서비스를 관리할 수 있습니다.</p>
          </div>
          <div className="admin-page__header-actions">
            <Link to="/admin/products" className="admin-page__manage-btn">
              상품관리
            </Link>
            <Link to="/admin/orders" className="admin-page__manage-btn">
              주문 관리
            </Link>
            <Link to="/admin/products/new" className="admin-page__create-btn">
              새 상품 등록하기
            </Link>
          </div>
        </header>

        <section className="admin-stats">
          <article className="admin-stats__card">
            <span>전체 회원</span>
            <strong>{stats.total.toLocaleString('ko-KR')}</strong>
          </article>
          <article className="admin-stats__card">
            <span>관리자</span>
            <strong>{stats.adminCount.toLocaleString('ko-KR')}</strong>
          </article>
          <article className="admin-stats__card">
            <span>일반 회원</span>
            <strong>{stats.customerCount.toLocaleString('ko-KR')}</strong>
          </article>
        </section>

        <section className="admin-panel">
          <div className="admin-panel__header">
            <h2>회원 관리</h2>
            <p>등록된 회원 목록을 확인하고 관리합니다.</p>
          </div>

          {error && <p className="admin-panel__error">{error}</p>}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>이름</th>
                  <th>이메일</th>
                  <th>권한</th>
                  <th>가입일</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const isCurrentUser = user._id === adminUser._id

                  return (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span
                          className={`admin-table__badge ${
                            user.user_type === 'admin'
                              ? 'admin-table__badge--admin'
                              : 'admin-table__badge--customer'
                          }`}
                        >
                          {user.user_type === 'admin' ? '관리자' : '일반'}
                        </span>
                      </td>
                      <td>{formatDate(user.createdAt)}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-table__delete-btn"
                          disabled={isCurrentUser || deletingUserId === user._id}
                          onClick={() => handleDeleteUser(user._id, user.name)}
                        >
                          {deletingUserId === user._id ? '삭제 중...' : '삭제'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}

export default AdminPage
