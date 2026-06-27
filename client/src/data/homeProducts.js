export const popularDeals = [
  {
    id: 1,
    category: '소프트웨어',
    title: '세이프넷 VPN 평생 구독권',
    rating: 4.8,
    reviews: 1234,
    price: 49000,
    originalPrice: 290000,
    discount: 84,
    image:
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    category: '소프트웨어',
    title: 'Microsoft Office 2024 Professional',
    rating: 4.9,
    reviews: 892,
    price: 109000,
    originalPrice: 249000,
    discount: 56,
    image:
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    category: '온라인 강의',
    title: 'Coursera Plus 1년 구독',
    rating: 4.7,
    reviews: 567,
    price: 199000,
    originalPrice: 359000,
    discount: 44,
    image:
      'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    category: '가젯',
    title: 'AirPods Pro 2 (리퍼)',
    rating: 4.6,
    reviews: 2341,
    price: 239000,
    originalPrice: 359000,
    discount: 32,
    image:
      'https://images.unsplash.com/photo-1606841837239-b5d0e331c3ae?auto=format&fit=crop&w=600&q=80',
  },
]

export const allDeals = [
  {
    id: 5,
    category: '소프트웨어',
    title: 'Adobe Creative Cloud 1년',
    rating: 4.9,
    reviews: 1567,
    price: 89000,
    originalPrice: 720000,
    discount: 88,
    image:
      'https://images.unsplash.com/photo-1611162617474-5b21e939e113?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 6,
    category: '디지털',
    title: 'ChatGPT Plus 1년 구독',
    rating: 4.8,
    reviews: 3421,
    price: 159000,
    originalPrice: 288000,
    discount: 45,
    image:
      'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 7,
    category: '가젯',
    title: 'iPad Air M2 (리퍼)',
    rating: 4.7,
    reviews: 876,
    price: 549000,
    originalPrice: 899000,
    discount: 39,
    image:
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 8,
    category: '소프트웨어',
    title: 'Figma Professional 1년',
    rating: 4.9,
    reviews: 654,
    price: 79000,
    originalPrice: 180000,
    discount: 56,
    image:
      'https://images.unsplash.com/photo-1618477388954-7852f7259473?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 9,
    category: '소프트웨어',
    title: 'Notion Plus 1년',
    rating: 4.6,
    reviews: 432,
    price: 39000,
    originalPrice: 96000,
    discount: 59,
    image:
      'https://images.unsplash.com/photo-1611532736597-de2d4265f3a3?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 10,
    category: '가젯',
    title: 'MacBook Air M3 (리퍼)',
    rating: 4.8,
    reviews: 321,
    price: 899000,
    originalPrice: 1590000,
    discount: 43,
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 11,
    category: '소프트웨어',
    title: 'Grammarly Premium 1년',
    rating: 4.5,
    reviews: 789,
    price: 29000,
    originalPrice: 144000,
    discount: 80,
    image:
      'https://images.unsplash.com/photo-1456324504439-367ceeef855a?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 12,
    category: '디지털',
    title: 'Spotify Premium 1년',
    rating: 4.7,
    reviews: 2103,
    price: 49000,
    originalPrice: 178800,
    discount: 73,
    image:
      'https://images.unsplash.com/photo-1614680376573-df3480f0b6a0?auto=format&fit=crop&w=600&q=80',
  },
]

export function formatPrice(value) {
  return `${value.toLocaleString('ko-KR')}원`
}
