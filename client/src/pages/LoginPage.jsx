import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMe, loginUser } from '../api/users.js'
import LoginForm from '../components/LoginForm.jsx'
import Navbar from '../components/Navbar.jsx'
import './LoginPage.css'

function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCheckingAuth, setIsCheckingAuth] = useState(() =>
    Boolean(localStorage.getItem('token')),
  )

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      return
    }

    getMe(token)
      .then(() => {
        navigate('/', { replace: true })
      })
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setIsCheckingAuth(false)
      })
  }, [navigate])

  const handleLogin = async (formData) => {
    setError('')
    setIsSubmitting(true)

    try {
      const data = await loginUser({
        email: formData.email,
        password: formData.password,
      })

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      alert(`${data.user.name}님, 로그인되었습니다.`)
      navigate('/')
    } catch (loginError) {
      setError(loginError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isCheckingAuth) {
    return (
      <div className="login-page">
        <Navbar />
      </div>
    )
  }

  return (
    <div className="login-page">
      <Navbar />

      <div className="login-page__content">
        <div className="login-card">
        <header className="login-card__header">
          <h1>로그인</h1>
          <p>계정으로 로그인하고 쇼핑을 시작하세요</p>
        </header>

        <LoginForm
          onSubmit={handleLogin}
          error={error}
          isSubmitting={isSubmitting}
        />

        <p className="login-card__footer">
          계정이 없으신가요? <Link to="/signup">회원가입</Link>
        </p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
