import { useState } from 'react'
import { EyeIcon, LockIcon, MailIcon, UserIcon } from './FormIcons.jsx'

const PASSWORD_RULE =
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/

function SignupForm({ onSubmit, error, isSubmitting }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [agreements, setAgreements] = useState({
    all: false,
    terms: false,
    privacy: false,
    marketing: false,
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [validationError, setValidationError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAgreementChange = (key) => {
    if (key === 'all') {
      const nextValue = !agreements.all
      setAgreements({
        all: nextValue,
        terms: nextValue,
        privacy: nextValue,
        marketing: nextValue,
      })
      return
    }

    setAgreements((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      next.all = next.terms && next.privacy && next.marketing
      return next
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setValidationError('')

    if (!form.name || !form.email || !form.password) {
      setValidationError('필수 항목을 모두 입력해 주세요.')
      return
    }

    if (!PASSWORD_RULE.test(form.password)) {
      setValidationError('비밀번호는 8자 이상, 영문, 숫자, 특수문자를 포함해야 합니다.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setValidationError('비밀번호가 일치하지 않습니다.')
      return
    }

    if (!agreements.terms || !agreements.privacy) {
      setValidationError('필수 약관에 동의해 주세요.')
      return
    }

    await onSubmit({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    })
  }

  const displayError = validationError || error

  return (
    <form className="signup-form" onSubmit={handleSubmit}>
      <div className="signup-form__field">
        <label htmlFor="name">이름</label>
        <div className="signup-form__input-wrap">
          <span className="signup-form__icon" aria-hidden="true">
            <UserIcon />
          </span>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="이름을 입력하세요"
            value={form.name}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="signup-form__field">
        <label htmlFor="email">이메일</label>
        <div className="signup-form__input-wrap">
          <span className="signup-form__icon" aria-hidden="true">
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

      <div className="signup-form__field">
        <label htmlFor="password">비밀번호</label>
        <div className="signup-form__input-wrap">
          <span className="signup-form__icon" aria-hidden="true">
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
            className="signup-form__toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label="비밀번호 표시 전환"
          >
            <EyeIcon />
          </button>
        </div>
        <p className="signup-form__hint">8자 이상, 영문, 숫자, 특수문자 포함</p>
      </div>

      <div className="signup-form__field">
        <label htmlFor="confirmPassword">비밀번호 확인</label>
        <div className="signup-form__input-wrap">
          <span className="signup-form__icon" aria-hidden="true">
            <LockIcon />
          </span>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            placeholder="비밀번호를 다시 입력하세요"
            value={form.confirmPassword}
            onChange={handleChange}
          />
          <button
            type="button"
            className="signup-form__toggle"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            aria-label="비밀번호 확인 표시 전환"
          >
            <EyeIcon />
          </button>
        </div>
      </div>

      <div className="signup-form__agreements">
        <div className="signup-form__field">
          <span className="signup-form__label">약관 동의</span>
          <label className="signup-form__checkbox signup-form__checkbox--all">
            <input
              type="checkbox"
              checked={agreements.all}
              onChange={() => handleAgreementChange('all')}
            />
            <span>전체 동의</span>
          </label>
        </div>

        <div className="signup-form__agreement-list">
          <label className="signup-form__checkbox">
            <input
              type="checkbox"
              checked={agreements.terms}
              onChange={() => handleAgreementChange('terms')}
            />
            <span>이용약관 동의 (필수)</span>
          </label>
          <button type="button" className="signup-form__view-link">
            보기
          </button>
        </div>

        <div className="signup-form__agreement-list">
          <label className="signup-form__checkbox">
            <input
              type="checkbox"
              checked={agreements.privacy}
              onChange={() => handleAgreementChange('privacy')}
            />
            <span>개인정보처리방침 동의 (필수)</span>
          </label>
          <button type="button" className="signup-form__view-link">
            보기
          </button>
        </div>

        <label className="signup-form__checkbox">
          <input
            type="checkbox"
            checked={agreements.marketing}
            onChange={() => handleAgreementChange('marketing')}
          />
          <span>마케팅 정보 수신 동의 (선택)</span>
        </label>
      </div>

      {displayError && <p className="signup-form__error">{displayError}</p>}

      <button
        type="submit"
        className="signup-form__submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? '처리 중...' : '회원가입'}
      </button>
    </form>
  )
}

export default SignupForm
