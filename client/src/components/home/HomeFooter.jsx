import { memo } from 'react'

const footerLinks = [
  {
    title: '쇼핑',
    links: [
      { label: '소프트웨어', href: '#software' },
      { label: '온라인 강의', href: '#courses' },
      { label: '가젯', href: '#gadgets' },
      { label: '디지털', href: '#digital' },
    ],
  },
  {
    title: '고객지원',
    links: [
      { label: 'FAQ', href: '#faq' },
      { label: '주문 조회', href: '#orders' },
      { label: '환불 정책', href: '#refund' },
      { label: '문의하기', href: '#contact' },
    ],
  },
  {
    title: '회사',
    links: [
      { label: '회사 소개', href: '#about' },
      { label: '채용', href: '#careers' },
      { label: '블로그', href: '#blog' },
      { label: '개인정보처리방침', href: '#privacy' },
    ],
  },
]

function HomeFooter() {
  return (
    <footer className="home-footer">
      <div className="home-footer__inner">
        <div className="home-footer__brand">
          <strong>딜허브</strong>
          <p>
            프리미엄 디지털 제품을 합리적인 가격에. 소프트웨어부터 가젯까지, 검증된 딜만 모았습니다.
          </p>
        </div>
        <div className="home-footer__links">
          {footerLinks.map((group) => (
            <div key={group.title}>
              <strong>{group.title}</strong>
              {group.links.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="home-footer__bottom">
        <p>딜허브 주식회사 | 대표: 홍길동 | 사업자등록번호: 123-45-67890</p>
        <p>© 2026 DealHub. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default memo(HomeFooter)
