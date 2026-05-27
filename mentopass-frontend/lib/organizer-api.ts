import axios from 'axios'

/** Organizer Axios instance — attaches sanctum_token Bearer on every request. */
const organizerApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { Accept: 'application/json' },
})

organizerApi.interceptors.request.use(async (config) => {
  // FormData: let browser set multipart/form-data with boundary automatically.
  // JSON: set Content-Type explicitly.
  if (!(config.data instanceof FormData)) {
    config.headers['Content-Type'] = 'application/json'
  }
  const res = await fetch('/api/auth/get-token?guard=organizer')
  const { token } = await res.json()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

organizerApi.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      await fetch('/api/auth/clear-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guard: 'organizer' }),
      })
      window.location.href = '/organizer/login'
    }
    return Promise.reject(error)
  },
)

export default organizerApi
