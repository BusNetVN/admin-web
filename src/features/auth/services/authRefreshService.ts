import axios from 'axios'
import { apiBaseURL } from '../../../lib/apiBase'
import { unwrapResponse } from '../../../lib/apiResponse'
import { parseRefreshResponse } from '../utils/authResponseParser'
import { applyRefresh, clearSession, readSession } from '../stores/authSession'

let refreshing: Promise<void> | null = null

async function requestRefresh(): Promise<void> {
  const current = readSession()
  if (!current?.refresh_token) {
    clearSession()
    throw new Error('Phiên đăng nhập đã hết hạn.')
  }

  try {
    const response = await axios.post(
      `${apiBaseURL}/api/admin/auth/refresh`,
      { refresh_token: current.refresh_token },
      {
        timeout: 15_000,
        headers: { 'Content-Type': 'application/json' },
      },
    )
    const next = parseRefreshResponse(unwrapResponse(response).data)
    if (!next.access_token || !next.refresh_token || !next.expires_at) {
      throw new Error('Phản hồi làm mới phiên không hợp lệ.')
    }
    applyRefresh(next)
  } catch (error) {
    clearSession()
    throw error
  }
}

/** Nhiều request cùng lúc chỉ gọi refresh một lần. */
export function refreshAccessToken(): Promise<void> {
  if (!refreshing) {
    refreshing = requestRefresh().finally(() => {
      refreshing = null
    })
  }
  return refreshing
}
