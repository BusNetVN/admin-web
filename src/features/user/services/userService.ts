import http from '../../../lib/http'
import type { UserProfileRequest, UserRequest } from '../types/userRequest.type'
import type { UserResponse } from '../types/userResponse.type'

export async function getUsers(companyUuid?: string) {
  const { data } = await http.get<UserResponse[]>('/api/admin/users', { params: { companyUuid } })
  if (!Array.isArray(data)) throw new Error('Danh sách tài khoản không hợp lệ')
  return companyUuid ? data : data.filter((user) => user.account_type === 'admin')
}
export async function createUser(user: UserRequest) {
  await http.post('/api/admin/users', user)
}
export async function updateUser(uuid: string, user: UserProfileRequest) {
  await http.put('/api/admin/users/' + encodeURIComponent(uuid), user)
}
export async function updateStatus({ uuid, status }: UserResponse) {
  await http.put('/api/admin/users/' + encodeURIComponent(uuid) + '/status', { status })
}
export async function deleteUser(uuid: string) {
  await http.delete('/api/admin/users/' + encodeURIComponent(uuid))
}
