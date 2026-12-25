export interface UserRequest {
  username: string
  password: string
  full_name: string
  email: string | null
  phone_number: string | null
  account_type: 'admin' | 'operator'
  company_uuid: string | null
}

export interface UserProfileRequest {
  username: string
  full_name: string
  email: string | null
  phone_number: string | null
  password: string | null
}
