import http from '../../../lib/http'
import { adminList, assignmentList } from '../../access/services/adminList'
import type { Feature } from '../types/feature.type'

export const getFeatures = () => adminList<Feature>('features')

export function saveFeature({ id, ...body }: Feature) {
  const path = '/api/admin/features'
  return id ? http.put(path + '/' + encodeURIComponent(id), body) : http.post(path, body)
}

export const companyFeatures = (uuid: string) =>
  assignmentList('companies/' + encodeURIComponent(uuid) + '/features')

