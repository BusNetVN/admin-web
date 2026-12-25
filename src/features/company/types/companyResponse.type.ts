import type { CompanyRequest } from './companyRequest.type'

export interface CompanyResponse {
  id: number
  uuid: string
  code: string
  legal_name: string
  display_name: string
  organization_type: CompanyRequest['organization_type']
  tax_code: string | null
  registered_address: string | null
  representative_name: string | null
  representative_title: string | null
  contact_phone: string | null
  contact_email: string | null
  contact_address: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
  deleted_at: string | null
}
