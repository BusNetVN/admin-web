import axios from 'axios'
import http from '../../../lib/http'
import { apiErrorMessage } from '../../../lib/apiResponse'
import { parseLoginResponse } from '../utils/authResponseParser'
import { clearSession, readSession, saveSession } from '../stores/authSession'
import type { LoginCredentials, LoginResponse } from '../types/auth.type'

export type { LoginCredentials, LoginResponse, LoginUser, RefreshResponse } from '../types/auth.type'

export async function logout(): Promise<void> {
  if (!readSession()) return

  try {
    await http.post('/api/admin/auth/logout')
  } finally {
    clearSession()
  }
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  try {
    const response = await http.post('/api/admin/auth/login', credentials)
    const result = parseLoginResponse(response.data)
    if (!result.access_token || !result.refresh_token || !result.expires_at) {
      throw new Error('Phản hồi đăng nhập không hợp lệ.')
    }
    saveSession(result)
    return result
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(apiErrorMessage(error, 'Đăng nhập thất bại. Vui lòng kiểm tra thông tin và thử lại.'))
    }

    throw error
  }
}
