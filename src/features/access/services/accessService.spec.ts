import { describe, expect, it, vi } from 'vitest'
import http from '../../../lib/http'
import { saveRole, userRoles } from '../../role/services/roleService'
import { saveFeature, companyFeatures } from '../../feature/services/featureService'

vi.mock('../../../lib/http', () => ({
  default: { put: vi.fn(), post: vi.fn(), get: vi.fn() },
}))

describe('IdentityService', () => {
  const uuid = 'ad515cbc-c35b-4094-aefa-11f39167e601'

  it('sends a numeric ID array for role assignment', async () => {
    await userRoles(uuid).save([17])
    expect(http.put).toHaveBeenCalledWith('/api/admin/users/' + uuid + '/roles', [17])
  })

  it('allows clearing company features', async () => {
    await companyFeatures(uuid).save([])
    expect(http.put).toHaveBeenCalledWith('/api/admin/companies/' + uuid + '/features', [])
  })

  it('keeps the feature ID in the URL only', async () => {
    const body = { name: 'Vé', code: 'tickets', is_active: false, permission_ids: [17] }
    await saveFeature({ id: 42, ...body })
    expect(http.put).toHaveBeenCalledWith('/api/admin/features/42', body)
  })

  it('creates a role with a company scope', async () => {
    const body = { name: 'Điều hành', company_uuid: uuid, default_for: null, permission_ids: [] }
    await saveRole({ id: 0, ...body })
    expect(http.post).toHaveBeenCalledWith('/api/admin/roles', body)
  })
})
