import { useState } from 'react'
import { EyeIcon, LockIcon, MailIcon } from './FormIcons.jsx'

function LoginForm({ onSubmit, error, isSubmitting }) {
  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setValidationError('')

    if (!form.email || !form.password) {
      setValidationError('이메일과 비밀번호를 입력해 주세요.')
      return
    }

    await onSubmit({
      email: form.email.trim(),
      password: form.password,
    })
  }

  const displayError = validationError || error

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <div className="login-form__field">
        <label htmlFor="email">이메일</label>
        <div className="login-form__input-wrap">
          <span className="login-form__icon" aria-hidden="true">
            <MailIcon />
          </span>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="your@email.com"
            value={form.email}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="login-form__field">
        <label htmlFor="password">비밀번호</label>
        <div className="login-form__input-wrap">
          <span className="login-form__icon" aria-hidden="true">
            <LockIcon />
          </span>
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="비밀번호를 입력하세요"
            value={form.password}
            onChange={handleChange}
          />
          <button
            type="button"
            className="login-form__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label="비밀번호 표시 전환"
          >
            <EyeIcon />
          </button>
        </div>
      </div>

      {displayError && <p className="login-form__error">{displayError}</p>}

      <button
        type="submit"
        className="login-form__submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? '로그인 중...' : '로그인'}
      </button>
    </form>
  )
}

export default LoginForm
