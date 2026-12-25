import http from '../../../lib/http'
import type { CompanyRequest } from '../types/companyRequest.type'
import type { CompanyResponse } from '../types/companyResponse.type'

function requireCompany(data: CompanyResponse | null): CompanyResponse {
  if (!data?.uuid) throw new Error('Phản hồi thiếu UUID nhà xe.')
  return data
}

export async function createCompany(company: CompanyRequest): Promise<CompanyResponse> {
  const { data } = await http.post<CompanyResponse | null>('/api/admin/companies', company)
  return requireCompany(data)
}

export async function updateCompany(uuid: string, company: CompanyRequest): Promise<CompanyResponse> {
  const { data } = await http.put<CompanyResponse | null>(
    `/api/admin/companies/${encodeURIComponent(uuid)}`,
    company,
  )
  return requireCompany(data)
}

export async function deleteCompany(uuid: string): Promise<void> {
    await http.delete(`/api/admin/companies/${encodeURIComponent(uuid)}`)
}


export async function getCompanies(): Promise<CompanyResponse[]> {
  const { data } = await http.get<CompanyResponse[]>('/api/admin/companies')
  if (!Array.isArray(data)) throw new Error('Danh sách nhà xe không hợp lệ')
  return data
}
