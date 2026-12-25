import { flushPromises, mount } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import { expect, it, vi } from 'vitest'
import PermissionListView from './PermissionListView.vue'
import { createGroup, createPermission, getGroups, getPermissions, updateGroup, deleteGroup } from '../services/permissionService'

vi.mock('../services/permissionService', () => ({
  getGroups: vi.fn().mockResolvedValue([]),
  getPermissions: vi.fn().mockResolvedValue([]),
  createGroup: vi.fn(),
  updateGroup: vi.fn(),
  deleteGroup: vi.fn(),
  updatePermission: vi.fn(),
  createPermission: vi.fn(),
  deletePermission: vi.fn(),
}))

it('creates a group first, selects it, then sends the permission with that group', async () => {
  const wrapper = mount({
    components: { PermissionListView },
    template: '<KeepAlive><PermissionListView /></KeepAlive>',
  }, {
    global: {
      plugins: [ElementPlus],
      stubs: { ElDialog: { template: '<div><slot /></div>' } },
    },
  })
  try {
    await flushPromises()
    expect(wrapper.text()).not.toContain('Thêm quyền')
    await wrapper.get('header button').trigger('click')
    const group = { code: 'BOOKING', name: 'Đặt vé' }
    vi.mocked(getGroups).mockResolvedValue([group])
    await wrapper.get('input[placeholder="Ví dụ BOOKING"]').setValue('booking')
    await wrapper.get('input[placeholder="Ví dụ Đặt vé"]').setValue(group.name)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(createGroup).toHaveBeenCalledWith(group)
    expect(wrapper.get('aside button').attributes('aria-pressed')).toBe('true')
    await wrapper.get('section button').trigger('click')
    await wrapper.get('input[placeholder="Ví dụ Tạo đơn đặt vé"]').setValue('Tạo vé')
    const code = wrapper.get('input[placeholder="Ví dụ BOOKING_CREATE"]')
    await code.setValue('booking__create')
    await wrapper.get('form').trigger('submit')
    expect(createPermission).not.toHaveBeenCalled()
    await code.setValue('booking_create')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(createPermission).toHaveBeenCalledWith({ group: 'BOOKING', code: 'BOOKING_CREATE', name: 'Tạo vé' })
  } finally {
    wrapper.unmount()
  }
})

it('renames an empty group and deletes it by its new code', async () => {
  vi.mocked(getGroups).mockResolvedValue([{ code: 'BOOKING', name: 'Đặt vé' }])
  const wrapper = mount({
    components: { PermissionListView },
    template: '<KeepAlive><PermissionListView /></KeepAlive>',
  }, {
    global: { plugins: [ElementPlus], stubs: { ElDialog: { template: '<div><slot /></div>' } } },
  })
  try {
    await flushPromises()
    await wrapper.findAll('section button').find(b => b.text() === 'Sửa nhóm')!.trigger('click')
    const renamed = { code: 'TICKET', name: 'Vé xe' }
    vi.mocked(getGroups).mockResolvedValue([renamed])
    await wrapper.get('input[placeholder="Ví dụ BOOKING"]').setValue(renamed.code)
    await wrapper.get('input[placeholder="Ví dụ Đặt vé"]').setValue(renamed.name)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(updateGroup).toHaveBeenCalledWith('BOOKING', renamed)
    vi.mocked(getGroups).mockResolvedValue([])
    await wrapper.findAll('section button').find(b => b.text() === 'Xóa nhóm')!.trigger('click')
    await flushPromises()
    const confirm = document.querySelector<HTMLButtonElement>('.el-message-box__btns .el-button--primary')
    expect(confirm).toBeTruthy()
    confirm!.click()
    await flushPromises()
    expect(deleteGroup).toHaveBeenCalledWith('TICKET', 0)
    expect(wrapper.text()).not.toContain('Thêm quyền')
  } finally {
    wrapper.unmount()
  }
})

it('allows editing a system code and confirms the full group count before deletion', async () => {
  vi.mocked(getGroups).mockResolvedValue([{ code: 'USERS', name: 'Tài khoản' }])
  vi.mocked(getPermissions).mockResolvedValue([
    { id: 1, group: 'USERS', name: 'Xem', code: 'USERS_READ', catalog_code: 'USERS_READ' },
    { id: 2, group: 'USERS', name: 'Thêm', code: 'ADMIN_USERS_CREATE', catalog_code: 'ADMIN_USERS_CREATE' },
  ])
  const wrapper = mount({
    components: { PermissionListView },
    template: '<KeepAlive><PermissionListView /></KeepAlive>',
  }, {
    global: { plugins: [ElementPlus], stubs: { ElDialog: { template: '<div><slot /></div>' } } },
  })
  try {
    await flushPromises()
    const button = (label: string) => wrapper.findAll('section button').find(b => b.text() === label)!
    expect(button('Xóa')).toBeTruthy()
    await button('Sửa').trigger('click')
    const input = wrapper.get('input[placeholder="Ví dụ BOOKING_CREATE"]')
    expect(input.attributes('readonly')).toBeUndefined()
    await input.setValue('users_view')
    await wrapper.findAll('form button').find(b => b.text() === 'Hủy')!.trigger('click')
    await wrapper.get('input[placeholder="Tìm theo mã hoặc tên quyền"]').setValue('USERS_READ')
    await button('Xóa nhóm').trigger('click')
    await flushPromises()
    const dialog = [...document.querySelectorAll('.el-message-box')].find(el => el.textContent?.includes('2 quyền'))
    expect(dialog).toBeTruthy()
    dialog!.querySelector<HTMLButtonElement>('.el-button--primary')!.click()
    await flushPromises()
    expect(deleteGroup).toHaveBeenCalledWith('USERS', 2)
  } finally {
    wrapper.unmount()
  }
})
