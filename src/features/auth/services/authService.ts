import axios from 'axios'
import http from '../../../lib/http'
import type { ProblemDetails } from '../../../lib/problemDetails'
import { parseLoginResponse } from '../utils/authResponseParser'
import { saveSession } from '../stores/authSession'
import type { LoginCredentials, LoginResponse } from '../types/auth.type'

export type { LoginCredentials, LoginResponse, LoginUser, RefreshResponse } from '../types/auth.type'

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
    if (axios.isAxiosError<ProblemDetails>(error)) {
      const problem = error.response?.data
      const message = problem?.detail
        ?? 'Đăng nhập thất bại. Vui lòng kiểm tra thông tin và thử lại.'
      throw new Error(message)
    }

    throw error
  }
}
