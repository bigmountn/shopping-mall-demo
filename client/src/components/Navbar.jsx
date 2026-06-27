import { memo, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { navCategories } from '../data/homeCategories.js'
import { useAuthUser } from '../hooks/useAuthUser.js'
import { useCartCount } from '../hooks/useCartCount.js'
import './Navbar.css'

function Navbar() {
  const { user, isMenuOpen, setIsMenuOpen, handleLogout } = useAuthUser()
  const cartItemCount = useCartCount(user)
  const menuRef = useRef(null)
  const isAdmin = user?.user_type === 'admin'

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMenuOpen, setIsMenuOpen])

  return (
    <header className="navbar">
      <div className="navbar__banner">
        오늘의 특가 전 품목 최대 90% 할인 + 신규 가입 시 추가 10% 쿠폰
      </div>

      <div className="navbar__main">
        <div className="navbar__inner">
          <Link to="/" className="navbar__logo">
            <span className="navbar__logo-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
                <rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity="0.7" />
                <rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity="0.7" />
                <rect x="13" y="13" width="8" height="8" rx="2" fill="currentColor" opacity="0.4" />
              </svg>
            </span>
            딜허브
          </Link>

          <label className="navbar__search">
            <span className="navbar__search-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <input type="search" placeholder="소프트웨어, 강의, 가젯 검색..." />
          </label>

          <div className="navbar__actions">
            {user ? (
              <>
                {isAdmin && (
                  <Link to="/admin" className="navbar__admin-btn">
                    어드민
                  </Link>
                )}
                <div className="navbar__user-menu" ref={menuRef}>
                  <button
                    type="button"
                    className="navbar__welcome-btn"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    aria-expanded={isMenuOpen}
                    aria-haspopup="menu"
                  >
                    {user.name}님, 환영합니다
                  </button>
                  {isMenuOpen && (
                    <div className="navbar__dropdown" role="menu">
                      <button
                        type="button"
                        className="navbar__dropdown-item"
                        role="menuitem"
                        onClick={handleLogout}
                      >
                        로그아웃
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link to="/login" className="navbar__login-btn">
                로그인
              </Link>
            )}

            <Link to="/cart" className="navbar__cart-link" aria-label={`장바구니 ${cartItemCount}개`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6 6H21L19 14H8L6 6ZM6 6L5 3H2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="9" cy="19" r="1.5" fill="currentColor" />
                <circle cx="17" cy="19" r="1.5" fill="currentColor" />
              </svg>
              <span className="navbar__cart-badge">{cartItemCount}</span>
            </Link>
          </div>
        </div>
      </div>

      <nav className="navbar__categories" aria-label="카테고리">
        <div className="navbar__inner">
          {navCategories.map((category) => (
            <button key={category} type="button" className="navbar__category">
              {category}
            </button>
          ))}
        </div>
      </nav>
    </header>
  )
}

export default memo(Navbar)
