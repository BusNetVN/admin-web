import { ref } from 'vue'
import type { LoginResponse, RefreshResponse } from '../types/auth.type'

const STORAGE_KEY = 'busnet.auth.session'

/** Gọi refresh khi access token còn dưới 60 giây hoặc đã hết hạn. */
export const ACCESS_TOKEN_REFRESH_SKEW_MS = 60_000

function storage(): Storage | null {
  return typeof localStorage === 'undefined' ? null : localStorage
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (value === null || typeof value !== 'object') return false
  const session = value as Partial<LoginResponse>
  return Boolean(session.access_token && session.refresh_token && session.expires_at && session.user)
}

function loadSession(): LoginResponse | null {
  const raw = storage()?.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)

    return isLoginResponse(parsed) ? parsed : null
  } catch {
    return null
  }
}

export const session = ref<LoginResponse | null>(loadSession())

export function readSession(): LoginResponse | null {
  return session.value
}

export function saveSession(next: LoginResponse): void {
  session.value = next
  storage()?.setItem(STORAGE_KEY, JSON.stringify(next))
}

export function applyRefresh(next: RefreshResponse): void {
  const current = session.value
  if (!current) return
  saveSession({
    ...current,
    access_token: next.access_token,
    refresh_token: next.refresh_token,
    expires_at: next.expires_at,
    token_type: next.token_type || current.token_type,
  })
}

export function clearSession(): void {
  session.value = null
  storage()?.removeItem(STORAGE_KEY)
}

export function accessTokenExpiresSoon(at = Date.now()): boolean {
  const current = session.value
  if (!current?.access_token || !current.refresh_token) return false
  const expiresAt = Date.parse(current.expires_at)
  if (Number.isNaN(expiresAt)) return true
  return expiresAt - at <= ACCESS_TOKEN_REFRESH_SKEW_MS
}
