import { afterEach, expect, it, vi } from 'vitest'
import { clearSession, saveSession } from '../features/auth/stores/authSession'
import router from './index'

const get = vi.hoisted(() => vi.fn())
vi.mock('../lib/http', () => ({ default: { get } }))

afterEach(() => {
  clearSession()
  get.mockClear()
})

it('requires a session for admin pages', async () => {
  clearSession()
  await router.push('/access/roles')
  expect(router.currentRoute.value.name).toBe('login')
})

it.each(['/dashboard', '/company', '/routes', '/accounts/admins', '/user/operators',
  '/access/permissions', '/access/roles', '/features'])('opens %s without requesting grants', async path => {
  saveSession({
    access_token: 'token', refresh_token: 'refresh', token_type: 'Bearer', expires_at: 'later',
    user: { uuid: 'one', account_type: 'admin', full_name: '', username: '', email: '', phone_number: '' },
  })
  await router.push(path)
  expect(router.currentRoute.value.path).toBe(path)
  expect(router.currentRoute.value.name).not.toBe('not-found')
  expect(get).not.toHaveBeenCalled()
})
