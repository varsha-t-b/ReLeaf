import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../redux/cartSlice'
import { toggleWishlist } from '../redux/wishlistSlice'
import toast from 'react-hot-toast'

function renderStars(n) { return '★'.repeat(n) + '☆'.repeat(5 - n) }

export default function ProductCard({ product, onView }) {
  const dispatch  = useDispatch()
  const wishlist  = useSelector(s => s.wishlist.items)
  const inWish    = wishlist.some(w => w.id === product.id)
  const { id, name, description, price, image, categories, rating } = product

  function handleAdd(e) {
    e.stopPropagation()
    dispatch(addToCart(product))
    toast.success(`${name} added to cart 🛒`)
  }

  function handleWishlist(e) {
    e.stopPropagation()
    dispatch(toggleWishlist(product))
    toast(inWish ? `Removed from wishlist` : `${name} added to wishlist ❤️`,
      { icon: inWish ? 'ℹ️' : '❤️' })
  }

  return (
    <div style={{
      background: 'white', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      overflow: 'hidden', display: 'flex', flexDirection: 'column',
      border: '1px solid #eef4f0', transition: 'transform 0.25s, box-shadow 0.25s',
      cursor: 'pointer'
    }}
      onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.12)' }}
      onMouseOut={e  => { e.currentTarget.style.transform = 'translateY(0)';    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)' }}
    >
      {/* Image */}
      <div style={{ position: 'relative', background: '#f2faf5', height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <span style={{ position: 'absolute', top: 10, left: 10, background: '#14784a', color: 'white', fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 20 }}>
          🌱 Eco
        </span>
        <button onClick={handleWishlist} style={{
          position: 'absolute', top: 10, right: 10, width: 32, height: 32,
          background: 'white', border: 'none', borderRadius: '50%', cursor: 'pointer',
          fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)', color: inWish ? '#e53e3e' : '#bbb', zIndex: 10
        }}>♥</button>
        <img src={image} alt={name}
          onError={e => e.target.src = 'https://placehold.co/200x140/e8f5ee/14784a?text=🌿'}
          style={{ height: 140, width: '100%', objectFit: 'contain', padding: 10 }} />
      </div>

      {/* Body */}
      <div style={{ padding: '14px 16px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <p style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#1a9a5c', fontWeight: 600, marginBottom: 4 }}>{categories[0]}</p>
        <p style={{ fontWeight: 600, fontSize: 15, color: '#1a1a1a', marginBottom: 5, lineHeight: 1.3 }}>{name}</p>
        <p style={{ fontSize: 12, color: '#8a9ba8', marginBottom: 10, flex: 1, lineHeight: 1.5 }}>{description}</p>
        <div style={{ color: '#f0a500', fontSize: 12, marginBottom: 10 }}>
          {renderStars(rating)} <span style={{ color: '#8a9ba8', fontSize: 11 }}>(0)</span>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ fontWeight: 700, fontSize: 18, color: '#0a4a2f', fontFamily: 'Playfair Display, serif' }}>
            ₹{price.toLocaleString('en-IN')}
            <br /><small style={{ fontSize: 11, color: '#8a9ba8', fontFamily: 'DM Sans, sans-serif', fontWeight: 400 }}>incl. taxes</small>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <button onClick={() => onView(product)} style={{ background: '#f2faf5', color: '#14784a', border: '1px solid #c8e6d4', padding: '7px 13px', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>View</button>
            <button onClick={handleAdd} style={{ background: '#14784a', color: 'white', border: 'none', padding: '7px 13px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>+ Add</button>
          </div>
        </div>
      </div>
    </div>
  )
}