import axios from 'axios'

/** Admin Axios instance — attaches admin_token Bearer on every request. */
const adminApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { Accept: 'application/json' },
})

adminApi.interceptors.request.use(async (config) => {
  // FormData: let browser set multipart/form-data with boundary automatically.
  // JSON: set Content-Type explicitly.
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json'
  }
  const res = await fetch('/api/auth/get-token?guard=admin')
  const { token } = await res.json()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

adminApi.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      await fetch('/api/auth/clear-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guard: 'admin' }),
      })
      window.location.href = '/admin/login'
    }
    return Promise.reject(error)
  },
)

export default adminApi
