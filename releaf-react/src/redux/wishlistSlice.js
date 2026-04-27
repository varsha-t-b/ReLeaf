import { createSlice } from '@reduxjs/toolkit'

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [] },
  reducers: {
    toggleWishlist(state, action) {
      const product = action.payload
      const id      = product._id || product.id
      const idx     = state.items.findIndex(i => (i._id || i.id) === id)
      if (idx > -1) state.items.splice(idx, 1)
      else state.items.push(product)
    },
    clearWishlist(state) {
      state.items = []
    },
  },
})

export const { toggleWishlist, clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer
