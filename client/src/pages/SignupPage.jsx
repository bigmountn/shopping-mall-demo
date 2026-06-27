import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createUser } from '../api/users.js'
import SignupForm from '../components/SignupForm.jsx'
import './SignupPage.css'

function SignupPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSignup = async (formData) => {
    setError('')
    setIsSubmitting(true)

    try {
      await createUser({
        email: formData.email,
        name: formData.name,
        password: formData.password,
        user_type: 'customer',
      })

      alert('회원가입이 완료되었습니다.')
      navigate('/')
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="signup-page">
      <div className="signup-card">
        <header className="signup-card__header">
          <h1>회원가입</h1>
          <p>새로운 계정을 만들어 쇼핑을 시작하세요</p>
        </header>

        <SignupForm
          onSubmit={handleSignup}
          error={error}
          isSubmitting={isSubmitting}
        />

        <p className="signup-card__footer">
          이미 계정이 있으신가요? <Link to="/login">로그인</Link>
        </p>
      </div>
    </div>
  )
}

export default SignupPage
