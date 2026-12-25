import http from '../../../lib/http'
import { adminList, assignmentList } from '../../access/services/adminList'
import type { Role } from '../types/role.type'

export const getRoles = () => adminList<Role>('roles')

export function saveRole({ id, name, default_for, company_uuid, permission_ids }: Role) {
  const body = { name, default_for, company_uuid, permission_ids }
  const path = '/api/admin/roles'
  return id ? http.put(path + '/' + encodeURIComponent(id), body) : http.post(path, body)
}

export const userRoles = (uuid: string) =>
  assignmentList('users/' + encodeURIComponent(uuid) + '/roles')

export const deleteRole = (id: number) =>
  http.delete('/api/admin/roles/' + encodeURIComponent(id))
