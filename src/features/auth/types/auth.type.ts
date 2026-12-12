export interface LoginCredentials {
  username: string
  password: string
}

export interface LoginUser {
  uuid: string
  username: string
  full_name: string
  email: string
  phone_number: string
  account_type: string
}

export interface LoginResponse {
  access_token: string
  token_type: string
  expires_at: string
  refresh_token: string
  user: LoginUser
}

export interface RefreshResponse {
  access_token: string
  token_type: string
  expires_at: string
  refresh_token: string
}
