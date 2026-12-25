import type { AccountType } from './accountType'
export interface UserResponse {
  uuid: string
  username: string
  full_name: string
  email: string
  phone_number: string
  account_type: AccountType
  company_uuid: string | null
  status: 'pending' | 'active' | 'inactive'
  is_active: boolean
}
