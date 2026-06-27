import { useEffect, useState } from 'react'
import { PORTONE_STORE_ID } from '../config/portone.js'
import { ensurePortOneReady } from '../utils/portone.js'

export function usePortOne() {
  const [isLoading, setIsLoading] = useState(true)
  const [isReady, setIsReady] = useState(false)
  const [initError, setInitError] = useState('')

  useEffect(() => {
    let cancelled = false

    ensurePortOneReady(PORTONE_STORE_ID)
      .then(() => {
        if (cancelled) {
          return
        }

        setIsReady(true)
        setInitError('')
      })
      .catch((error) => {
        if (cancelled) {
          return
        }

        setIsReady(false)
        setInitError(error.message)
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { isLoading, isReady, initError }
}
