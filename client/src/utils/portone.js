import { PORTONE_PG, PORTONE_STORE_ID } from '../config/portone.js'

const PORTONE_SCRIPT_URL = 'https://cdn.iamport.kr/v1/iamport.js'

let isPortOneInitialized = false
let scriptLoadPromise = null

export function getImp() {
  if (typeof window === 'undefined') {
    return null
  }

  return window.IMP ?? null
}

export function loadPortOneScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('브라우저 환경에서만 결제 모듈을 사용할 수 있습니다.'))
  }

  if (window.IMP) {
    return Promise.resolve(window.IMP)
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector('script[data-portone-sdk="true"]')

    if (existingScript) {
      if (window.IMP) {
        resolve(window.IMP)
        return
      }

      existingScript.addEventListener('load', () => {
        if (window.IMP) {
          resolve(window.IMP)
          return
        }

        scriptLoadPromise = null
        reject(new Error('포트원 SDK는 로드되었지만 IMP 객체를 찾을 수 없습니다.'))
      })
      existingScript.addEventListener('error', () => {
        scriptLoadPromise = null
        reject(
          new Error(
            '포트원 결제 SDK를 불러오지 못했습니다. 네트워크 연결 또는 광고 차단 확장 프로그램을 확인해 주세요.',
          ),
        )
      })
      return
    }

    const script = document.createElement('script')
    script.src = PORTONE_SCRIPT_URL
    script.async = true
    script.dataset.portoneSdk = 'true'

    script.onload = () => {
      if (window.IMP) {
        resolve(window.IMP)
        return
      }

      scriptLoadPromise = null
      reject(new Error('포트원 SDK는 로드되었지만 IMP 객체를 찾을 수 없습니다.'))
    }

    script.onerror = () => {
      scriptLoadPromise = null
      reject(
        new Error(
          '포트원 결제 SDK를 불러오지 못했습니다. 네트워크 연결 또는 광고 차단 확장 프로그램을 확인해 주세요.',
        ),
      )
    }

    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export function initPortOne(storeId = PORTONE_STORE_ID) {
  const IMP = getImp()

  if (!IMP) {
    return false
  }

  if (!isPortOneInitialized) {
    IMP.init(storeId)
    isPortOneInitialized = true
  }

  return true
}

export async function ensurePortOneReady(storeId = PORTONE_STORE_ID) {
  await loadPortOneScript()

  if (!initPortOne(storeId)) {
    throw new Error('포트원 결제 모듈 초기화에 실패했습니다.')
  }

  return getImp()
}

export function isPortOneReady() {
  return Boolean(getImp()) && isPortOneInitialized
}

export function createMerchantUid() {
  return `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/**
 * KG이니시스 허브형: pg는 PG사 코드, pay_method로 결제수단 구분
 * @see https://developers.portone.io/opi/ko/integration/pg/v1/inicis
 */
export function getPaymentConfig(method) {
  switch (method) {
    case 'bank':
      return { pg: PORTONE_PG, pay_method: 'trans' }
    case 'kakaopay':
      return { pg: PORTONE_PG, pay_method: 'kakaopay' }
    case 'naverpay':
      return { pg: PORTONE_PG, pay_method: 'naverpay' }
    default:
      return { pg: PORTONE_PG, pay_method: 'card' }
  }
}

export function buildRequestPayParams({
  method,
  merchantUid,
  amount,
  orderName,
  buyerEmail,
  buyerName,
  buyerTel,
  buyerAddr,
  buyerPostcode,
}) {
  const { pay_method, pg } = getPaymentConfig(method)

  const params = {
    pg,
    pay_method,
    merchant_uid: merchantUid,
    name: orderName,
    amount,
    buyer_email: buyerEmail,
    buyer_name: buyerName,
    buyer_tel: buyerTel.replace(/-/g, ''),
    buyer_addr: buyerAddr,
  }

  if (buyerPostcode?.trim()) {
    params.buyer_postcode = buyerPostcode.trim()
  }

  return params
}

export function requestPay(params) {
  const IMP = getImp()

  if (!IMP || !isPortOneInitialized) {
    return Promise.reject(new Error('포트원 결제 모듈이 초기화되지 않았습니다.'))
  }

  return new Promise((resolve, reject) => {
    IMP.request_pay(params, (response) => {
      if (response.error_code) {
        reject(new Error(response.error_msg || '결제에 실패했습니다.'))
        return
      }

      if (!response.imp_uid) {
        reject(new Error('결제 정보를 확인할 수 없습니다.'))
        return
      }

      resolve(response)
    })
  })
}
