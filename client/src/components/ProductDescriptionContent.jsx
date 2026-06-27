function ProductDescriptionContent({ description }) {
  const lines = description.split('\n')
  const elements = []
  let listItems = []

  function flushList() {
    if (listItems.length === 0) {
      return
    }

    elements.push(
      <ul key={`list-${elements.length}`} className="product-detail-curriculum">
        {listItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>,
    )
    listItems = []
  }

  lines.forEach((line, index) => {
    const trimmed = line.trim()

    if (!trimmed) {
      flushList()
      return
    }

    if (trimmed === '목차' || trimmed === '교육대상') {
      flushList()
      elements.push(
        <h3 key={`heading-${index}`} className="product-detail-curriculum__heading">
          {trimmed}
        </h3>,
      )
      return
    }

    if (/^\d차시\s:/.test(trimmed) || trimmed.startsWith('•')) {
      listItems.push(trimmed)
      return
    }

    flushList()
    elements.push(
      <p key={`para-${index}`} className="product-detail-curriculum__title">
        {trimmed}
      </p>,
    )
  })

  flushList()

  return <div className="product-detail-curriculum__wrap">{elements}</div>
}

export default ProductDescriptionContent
