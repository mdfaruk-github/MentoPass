import axios from 'axios'

/** Public Axios instance — no auth headers. Used for auth form submissions and public pages. */
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

export default api
