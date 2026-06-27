import { memo } from 'react'
import { categories } from '../../data/homeCategories.js'

const categoryIcons = {
  software: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 9L4 12L8 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 9L20 12L16 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M13 5L11 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  courses: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3L22 8L12 13L2 8L12 3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 10.5V16.5L12 19.5L18 16.5V10.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  ),
  gadgets: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 14C4 10 7 7 12 7C17 7 20 10 20 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <rect x="3" y="14" width="18" height="4" rx="2" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  digital: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
      <path d="M9 12H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 9V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
}

function HomeCategories() {
  return (
    <section className="home-section home-categories">
      <div className="home-section__inner">
        {categories.map((category) => (
          <button key={category.id} type="button" className="home-category-card">
            <span className="home-category-card__icon">{categoryIcons[category.id]}</span>
            <div>
              <strong>{category.title}</strong>
              <span>{category.description}</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  )
}

export default memo(HomeCategories)
