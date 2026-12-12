import type { LoginResponse, LoginUser, RefreshResponse } from '../types/auth.type'

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function readString(source: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'string') return value
  }
  return ''
}

function parseUser(value: unknown): LoginUser {
  const user = asRecord(value)
  return {
    uuid: readString(user, 'uuid'),
    username: readString(user, 'username'),
    full_name: readString(user, 'full_name', 'fullName'),
    email: readString(user, 'email'),
    phone_number: readString(user, 'phone_number', 'phoneNumber'),
    account_type: readString(user, 'account_type', 'accountType'),
  }
}

export function parseLoginResponse(payload: unknown): LoginResponse {
  const data = asRecord(payload)
  return {
    access_token: readString(data, 'access_token', 'accessToken'),
    token_type: readString(data, 'token_type', 'tokenType') || 'Bearer',
    expires_at: readString(data, 'expires_at', 'expiresAt'),
    refresh_token: readString(data, 'refresh_token', 'refreshToken'),
    user: parseUser(data.user),
  }
}

export function parseRefreshResponse(payload: unknown): RefreshResponse {
  const data = asRecord(payload)
  return {
    access_token: readString(data, 'access_token', 'accessToken'),
    token_type: readString(data, 'token_type', 'tokenType') || 'Bearer',
    expires_at: readString(data, 'expires_at', 'expiresAt'),
    refresh_token: readString(data, 'refresh_token', 'refreshToken'),
  }
}
