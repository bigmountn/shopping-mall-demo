import { useCallback, useEffect, useRef, useState } from 'react'
import {
  cloudinaryConfig,
  getCloudinaryConfigErrorMessage,
  isCloudinaryConfigured,
} from '../config/cloudinary.js'

const CLOUDINARY_SCRIPT_URL = 'https://upload-widget.cloudinary.com/global/all.js'

function loadCloudinaryScript() {
  if (window.cloudinary) {
    return Promise.resolve()
  }

  const existingScript = document.querySelector(`script[src="${CLOUDINARY_SCRIPT_URL}"]`)

  if (existingScript) {
    return new Promise((resolve, reject) => {
      existingScript.addEventListener('load', () => resolve())
      existingScript.addEventListener('error', () => reject(new Error('Cloudinary script load failed')))
    })
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = CLOUDINARY_SCRIPT_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Cloudinary script load failed'))
    document.body.appendChild(script)
  })
}

export function useCloudinaryWidget({ onUploadSuccess }) {
  const widgetRef = useRef(null)
  const [isReady, setIsReady] = useState(Boolean(window.cloudinary))
  const [widgetError, setWidgetError] = useState('')

  const { cloudName, uploadPreset, folder } = cloudinaryConfig
  const isConfigured = isCloudinaryConfigured()
  const configErrorMessage = getCloudinaryConfigErrorMessage()

  useEffect(() => {
    let isMounted = true

    loadCloudinaryScript()
      .then(() => {
        if (isMounted) {
          setIsReady(true)
        }
      })
      .catch((error) => {
        if (isMounted) {
          setWidgetError(error.message)
        }
      })

    return () => {
      isMounted = false
      widgetRef.current?.destroy()
      widgetRef.current = null
    }
  }, [])

  const openWidget = useCallback(() => {
    if (!isConfigured) {
      setWidgetError(configErrorMessage)
      return
    }

    if (!window.cloudinary) {
      setWidgetError('Cloudinary 위젯을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.')
      return
    }

    setWidgetError('')

    if (!widgetRef.current) {
      widgetRef.current = window.cloudinary.createUploadWidget(
        {
          cloudName,
          uploadPreset,
          folder,
          sources: ['local', 'url', 'camera'],
          multiple: false,
          clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
          maxFileSize: 5000000,
        },
        (error, result) => {
          if (error) {
            setWidgetError('이미지 업로드에 실패했습니다.')
            return
          }

          if (result?.event === 'success') {
            onUploadSuccess(result.info.secure_url)
          }
        },
      )
    }

    widgetRef.current.open()
  }, [cloudName, configErrorMessage, folder, isConfigured, onUploadSuccess, uploadPreset])

  return {
    openWidget,
    isReady,
    widgetError,
    isConfigured,
    configErrorMessage,
  }
}
