import type { AccountType } from '../../user/types/accountType'

export interface Role {
  id: number
  name: string
  company_uuid: string | null
  default_for: AccountType | null
  is_system?: boolean
  has_admin_permissions?: boolean
  permission_ids: number[]
}
