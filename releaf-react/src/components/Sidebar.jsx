const CATEGORIES = [
  'All',
  'Personal Care',
  'Home & Kitchen',
  'Clothing',
  'Stationery',
  'Food & Drink',
  'Garden',
  'Accessories',
]

const CAT_ICONS = {
  'All':           '🛍️',
  'Personal Care': '🧴',
  'Home & Kitchen':'🏡',
  'Clothing':      '👕',
  'Stationery':    '✏️',
  'Food & Drink':  '🍵',
  'Garden':        '🌱',
  'Accessories':   '🎒',
}

export default function Sidebar({ activeCategory, setActiveCategory, minPrice, setMinPrice, maxPrice, setMaxPrice, onApply, onClear }) {
  return (
    <aside style={{
      width: 230, minWidth: 230, flexShrink: 0,
      background: 'white', borderRight: '1px solid #e5e7eb',
      padding: '24px 14px', position: 'sticky',
      top: 68, height: 'calc(100vh - 68px)', overflowY: 'auto'
    }}>
      <p style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 10, fontWeight: 700, paddingLeft: 4 }}>Categories</p>
      {CATEGORIES.map(cat => (
        <div key={cat} onClick={() => setActiveCategory(cat)}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '9px 12px', borderRadius: 10, cursor: 'pointer',
            marginBottom: 3, fontSize: 13, transition: 'all 0.15s',
            background: activeCategory === cat ? '#f0fdf4' : 'transparent',
            color:      activeCategory === cat ? '#15803d' : '#4b5563',
            fontWeight: activeCategory === cat ? 700 : 400,
            borderLeft: activeCategory === cat ? '3px solid #15803d' : '3px solid transparent',
          }}>
          <span style={{ fontSize: 16 }}>{CAT_ICONS[cat]}</span>
          <span>{cat === 'All' ? 'All Products' : cat}</span>
        </div>
      ))}

      <div style={{ borderTop: '1px solid #f3f4f6', margin: '20px 0' }} />

      {/* Price Filter */}
      <p style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, fontWeight: 700, paddingLeft: 4 }}>Price Range (₹)</p>
      <input type="number" placeholder="Min price" value={minPrice} onChange={e => setMinPrice(e.target.value)} min="0"
        style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans',sans-serif", background: '#f9fafb', marginBottom: 8, outline: 'none', color: '#111827', boxSizing:'border-box' }} />
      <input type="number" placeholder="Max price" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} min="0"
        style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #e5e7eb', borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans',sans-serif", background: '#f9fafb', marginBottom: 12, outline: 'none', color: '#111827', boxSizing:'border-box' }} />

      <button onClick={onApply} style={{ width: '100%', padding: '10px', background: '#052e16', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', marginBottom: 8, fontFamily: "'DM Sans',sans-serif" }}>
        Apply Filters
      </button>
      <button onClick={onClear} style={{ width: '100%', padding: '10px', background: 'transparent', color: '#15803d', border: '1.5px solid #15803d', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif" }}>
        Clear All
      </button>
    </aside>
  )
}
