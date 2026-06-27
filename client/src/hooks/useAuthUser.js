import { useCallback, useEffect, useState } from 'react'
import { getMe } from '../api/users.js'

export function useAuthUser() {
  const [user, setUser] = useState(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')

    if (!token) {
      return
    }

    getMe(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      })
  }, [])

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setIsMenuOpen(false)
  }, [])

  return {
    user,
    isMenuOpen,
    setIsMenuOpen,
    handleLogout,
  }
}
