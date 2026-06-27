/**
 * Cloudinary Upload Widget (클라이언트) 필수 환경 변수
 *
 * VITE_CLOUDINARY_CLOUD_NAME  - Cloudinary Cloud Name
 * VITE_CLOUDINARY_UPLOAD_PRESET - Unsigned Upload Preset 이름
 *
 * 선택:
 * VITE_CLOUDINARY_FOLDER - 업로드 폴더 (기본: shopping-mall/products)
 *
 * 주의: API Secret은 브라우저에 노출되면 안 되므로 클라이언트 env에 넣지 않습니다.
 */

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() || ''
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() || ''
const folder = import.meta.env.VITE_CLOUDINARY_FOLDER?.trim() || 'shopping-mall/products'

export const cloudinaryConfig = {
  cloudName,
  uploadPreset,
  folder,
}

export function getCloudinaryMissingEnvVars() {
  const missing = []

  if (!cloudName) {
    missing.push('VITE_CLOUDINARY_CLOUD_NAME')
  }

  if (!uploadPreset) {
    missing.push('VITE_CLOUDINARY_UPLOAD_PRESET')
  }

  return missing
}

export function isCloudinaryConfigured() {
  return getCloudinaryMissingEnvVars().length === 0
}

export function getCloudinaryConfigErrorMessage() {
  const missing = getCloudinaryMissingEnvVars()

  if (missing.length === 0) {
    return ''
  }

  return `client/.env에 다음 환경 변수를 설정해 주세요: ${missing.join(', ')}`
}
