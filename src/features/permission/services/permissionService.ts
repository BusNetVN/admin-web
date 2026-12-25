import http from '../../../lib/http'
import { adminList } from '../../access/services/adminList'
import type { Permission, PermissionGroup } from '../types/permission.type'

export const getPermissions = () => adminList<Permission>('permissions')

export const getGroups = () => adminList<PermissionGroup>('permission-groups')
export const createGroup = (body: PermissionGroup) => http.post('/api/admin/permission-groups', body)

export const createPermission = (body: PermissionGroup & { group: string }) =>
  http.post('/api/admin/permissions', body)

export const updateGroup = (code: string, body: PermissionGroup) =>
  http.put('/api/admin/permission-groups/' + encodeURIComponent(code), body)

export const deleteGroup = (code: string, expectedCount = 0) =>
  http.delete('/api/admin/permission-groups/' + encodeURIComponent(code), { params: { expectedCount } })

export const updatePermission = (id: number, body: PermissionGroup & { group: string }) =>
  http.put('/api/admin/permissions/' + encodeURIComponent(id), body)

export const deletePermission = (id: number) =>
  http.delete('/api/admin/permissions/' + encodeURIComponent(id))
