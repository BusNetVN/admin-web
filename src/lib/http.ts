import axios, { type InternalAxiosRequestConfig } from 'axios'
import { accessTokenExpiresSoon, readSession } from '../features/auth/stores/authSession'
import { refreshAccessToken } from '../features/auth/services/authRefreshService'
import { apiBaseURL } from './apiBase'
import { unwrapResponse, type ApiResponse } from './apiResponse'

const http = axios.create({
  baseURL: apiBaseURL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

function isAnonymousAuthRequest(url?: string): boolean {
  if (!url) return false
  return url.includes('/api/admin/auth/login') || url.includes('/api/admin/auth/refresh')
}

async function redirectToLogin(): Promise<void> {
  const { default: router } = await import('../router')
  if (router.currentRoute.value.name !== 'login') {
    await router.replace({ name: 'login' })
  }
}

http.interceptors.request.use(async (config) => {
  if (isAnonymousAuthRequest(config.url)) return config

  if (accessTokenExpiresSoon()) {
    try {
      await refreshAccessToken()
    } catch (error) {
      await redirectToLogin()
      throw error
    }
  }

  const token = readSession()?.access_token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(unwrapResponse)
http.interceptors.response.use(
  undefined,
  async (error: unknown) => {
    if (!axios.isAxiosError<ApiResponse<unknown>>(error)) return Promise.reject(error)

    const config = error.config as RetryConfig | undefined
    const unauthorized = error.response?.status === 401 || error.response?.data?.status === 401
    if (!unauthorized || !config || config._retry || isAnonymousAuthRequest(config.url)) {
      return Promise.reject(error)
    }

    config._retry = true
    try {
      await refreshAccessToken()
      const token = readSession()?.access_token
      if (token) config.headers.Authorization = `Bearer ${token}`
      return http(config)
    } catch (refreshError) {
      await redirectToLogin()
      return Promise.reject(refreshError)
    }
  },
)

export default http
