// Dữ liệu người dùng được phép nhập
export interface CompanyRequest {
  code: string
  legal_name: string
  display_name: string
  organization_type: 'enterprise' | 'household_business' | 'cooperative' | null
  tax_code: string | null
  registered_address: string | null
  representative_name: string | null
  representative_title: string | null
  contact_phone: string | null
  contact_email: string | null
  contact_address: string | null
  is_active: boolean
}
