import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../utils/api'

export const placeOrder = createAsyncThunk(
  'cart/placeOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/orders', orderData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Order failed')
    }
  }
)

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], orderLoading: false, orderError: null },
  reducers: {
    addToCart(state, action) {
      const existing = state.items.find(i => i.id === action.payload.id)
      if (existing) existing.quantity++
      else state.items.push({ ...action.payload, quantity: 1 })
    },
    removeFromCart(state, action) {
      state.items = state.items.filter(i => i.id !== action.payload)
    },
    changeQty(state, action) {
      const { id, delta } = action.payload
      const item = state.items.find(i => i.id === id)
      if (item) {
        item.quantity += delta
        if (item.quantity <= 0)
          state.items = state.items.filter(i => i.id !== id)
      }
    },
    clearCart(state) { state.items = [] },
  },
  extraReducers: (builder) => {
    builder.addCase(placeOrder.pending,   s => { s.orderLoading = true;  s.orderError = null })
    builder.addCase(placeOrder.fulfilled, s => { s.orderLoading = false; s.items = [] })
    builder.addCase(placeOrder.rejected,  (s, a) => { s.orderLoading = false; s.orderError = a.payload })
  }
})

export const { addToCart, removeFromCart, changeQty, clearCart } = cartSlice.actions
export default cartSlice.reducer