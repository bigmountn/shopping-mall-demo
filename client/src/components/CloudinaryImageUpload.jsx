import { useCallback } from 'react'
import { useCloudinaryWidget } from '../hooks/useCloudinaryWidget.js'
import './CloudinaryImageUpload.css'

function CloudinaryImageUpload({ imageUrl, onChange, error }) {
  const handleUploadSuccess = useCallback(
    (secureUrl) => {
      onChange(secureUrl)
    },
    [onChange],
  )

  const { openWidget, isReady, widgetError, isConfigured, configErrorMessage } = useCloudinaryWidget({
    onUploadSuccess: handleUploadSuccess,
  })

  function handleRemoveImage() {
    onChange('')
  }

  return (
    <div className="cloudinary-upload">
      <div className="cloudinary-upload__actions">
        <button
          type="button"
          className="cloudinary-upload__btn"
          onClick={openWidget}
          disabled={!isReady || !isConfigured}
        >
          {isReady ? 'Cloudinary에서 이미지 업로드' : '위젯 로딩 중...'}
        </button>
        {imageUrl && (
          <button type="button" className="cloudinary-upload__remove-btn" onClick={handleRemoveImage}>
            이미지 제거
          </button>
        )}
      </div>

      {!isConfigured && configErrorMessage && (
        <p className="cloudinary-upload__hint">{configErrorMessage}</p>
      )}

      {(widgetError || error) && (
        <p className="cloudinary-upload__error">{widgetError || error}</p>
      )}

      {imageUrl ? (
        <div className="cloudinary-upload__preview">
          <img src={imageUrl} alt="업로드된 상품 이미지 미리보기" />
          <p className="cloudinary-upload__url">{imageUrl}</p>
        </div>
      ) : (
        <div className="cloudinary-upload__placeholder">업로드된 이미지가 여기에 미리보기로 표시됩니다.</div>
      )}
    </div>
  )
}

export default CloudinaryImageUpload
