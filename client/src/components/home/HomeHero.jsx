import { memo } from 'react'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=80'

function HomeHero() {
  return (
    <section className="home-hero">
      <div className="home-hero__content">
        <span className="home-hero__badge">이번 주 한정 특가</span>
        <h1>평생 소장하는 프리미엄 제품을 반값 이하로</h1>
        <p>
          소프트웨어, 온라인 강의, 디지털 가젯까지 — 정가 대비 최대 90% 할인된 프리미엄 딜을 매일
          업데이트합니다.
        </p>
        <div className="home-hero__actions">
          <button type="button" className="home-hero__btn home-hero__btn--primary">
            오늘의 특가 보기
            <span aria-hidden="true">›</span>
          </button>
          <button type="button" className="home-hero__btn home-hero__btn--secondary">
            카테고리 둘러보기
          </button>
        </div>
        <div className="home-hero__stats">
          <div>
            <strong>50만+</strong>
            <span>누적 고객</span>
          </div>
          <div>
            <strong>최대 90%</strong>
            <span>할인율</span>
          </div>
          <div>
            <strong>4.8/5</strong>
            <span>평균 평점</span>
          </div>
        </div>
      </div>
      <div className="home-hero__visual">
        <img src={HERO_IMAGE} alt="노트북과 디지털 제품" loading="lazy" />
      </div>
    </section>
  )
}

export default memo(HomeHero)
