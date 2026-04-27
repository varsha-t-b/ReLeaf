import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../utils/api'

// ── Async actions ──────────────────────────────────────────
export const registerUser = createAsyncThunk(
  'user/register',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed')
    }
  }
)

export const loginUser = createAsyncThunk(
  'user/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', { email, password })
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed')
    }
  }
)

export const logoutUser = createAsyncThunk(
  'user/logout',
  async () => {
    await api.post('/auth/logout')
  }
)

export const fetchMe = createAsyncThunk(
  'user/fetchMe',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/auth/me')
      return data
    } catch {
      return rejectWithValue(null)
    }
  }
)

// ── Slice ──────────────────────────────────────────────────
const userSlice = createSlice({
  name: 'user',
  initialState: {
    currentUser: null,
    loading:     false,
    error:       null,
  },
  reducers: {
    clearError(state) { state.error = null },
  },
  extraReducers: (builder) => {
    // register
    builder.addCase(registerUser.pending,  s => { s.loading = true;  s.error = null })
    builder.addCase(registerUser.fulfilled, (s, a) => { s.loading = false; s.currentUser = a.payload })
    builder.addCase(registerUser.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
    // login
    builder.addCase(loginUser.pending,   s => { s.loading = true;  s.error = null })
    builder.addCase(loginUser.fulfilled, (s, a) => { s.loading = false; s.currentUser = a.payload })
    builder.addCase(loginUser.rejected,  (s, a) => { s.loading = false; s.error = a.payload })
    // logout
    builder.addCase(logoutUser.fulfilled, s => { s.currentUser = null })
    // fetchMe
    builder.addCase(fetchMe.fulfilled, (s, a) => { s.currentUser = a.payload })
  },
})

export const { clearError } = userSlice.actions
export default userSlice.reducer