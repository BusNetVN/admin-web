<script setup lang="ts">
import { computed, onActivated, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { apiErrorMessage } from '../../../lib/apiResponse'
import { createGroup, createPermission, deletePermission, deleteGroup, updateGroup, updatePermission, getGroups, getPermissions } from '../services/permissionService'
import type { Permission, PermissionGroup } from '../types/permission.type'

const groups = ref<PermissionGroup[]>([])
const rights = ref<Permission[]>([])
const selected = ref('')
const active = computed(() => groups.value.find(g => g.code === selected.value))
const search = ref('')
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const mode = ref<'group' | 'permission'>()
const draft = ref({ code: '', name: '', group: '' })
const original = ref<PermissionGroup | Permission>()
const isSystem = (code: string) => code === 'USERS_READ' || code.startsWith('ADMIN_')
const title = computed(() => mode.value === 'group' ? 'nhóm quyền' : 'quyền')
const visible = computed(() => rights.value.filter(p => p.group === selected.value &&
  (p.catalog_code + ' ' + p.name).toLowerCase().includes(search.value.trim().toLowerCase())))
const counts = computed(() => {
  const map = new Map<string, number>()
  for (const right of rights.value) map.set(right.group, (map.get(right.group) ?? 0) + 1)
  return map
})

function select(code: string) {
  selected.value = code
  search.value = ''
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [items, permissions] = await Promise.all([getGroups(), getPermissions()])
    groups.value = items
    rights.value = permissions
    if (!active.value) select(items[0]?.code ?? '')
  } catch (e) {
    error.value = apiErrorMessage(e, 'Không tải được danh sách quyền')
  } finally {
    loading.value = false
  }
}
onActivated(load)

async function removeGroup(group: PermissionGroup) {
  const members = rights.value.filter(p => p.group === group.code)
  const message = members.length
    ? 'Xóa vĩnh viễn nhóm “' + group.name + '”, toàn bộ ' + members.length +
      ' quyền và các liên kết với vai trò, tính năng? Các API dùng những mã này có thể ngừng truy cập được.'
    : 'Xóa nhóm quyền “' + group.name + '”?'
  if (!await ElMessageBox.confirm(message, 'Xác nhận xóa',
    { type: 'warning', confirmButtonText: 'Xóa', cancelButtonText: 'Hủy' }).catch(() => false)) return
  try {
    await deleteGroup(group.code, members.length)
    ElMessage.success('Đã xóa nhóm quyền')
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không thể xóa nhóm quyền'))
  }
}

function open(kind: 'group' | 'permission', row?: PermissionGroup | Permission) {
  original.value = row
  draft.value = { code: row?.code ?? '', name: row?.name ?? '', group: selected.value }
  mode.value = kind
}

async function save() {
  if (!mode.value || saving.value) return
  const code = draft.value.code.trim().toUpperCase()
  const name = draft.value.name.trim()
  if (!/^[A-Z]+(?:_[A-Z]+)*$/.test(code))
    return ElMessage.warning('Mã chỉ gồm chữ A–Z và dấu gạch dưới giữa các từ.')
  if (mode.value === 'permission' && !original.value && code.startsWith('ADMIN_'))
    return ElMessage.warning('Tiền tố ADMIN_ dành cho quyền quản trị hệ thống.')
  if (!name) return ElMessage.warning('Vui lòng nhập tên ' + title.value)
  if (mode.value === 'permission' && original.value && code !== original.value.code) {
    const accepted = await ElMessageBox.confirm(
      'Đổi mã ' + original.value.code + ' thành ' + code +
      '? Các vai trò liên kết sẽ dùng mã mới. API kiểm tra mã cũ có thể không còn truy cập được.',
      'Xác nhận đổi mã', { type: 'warning', confirmButtonText: 'Đổi mã', cancelButtonText: 'Hủy' },
    ).catch(() => false)
    if (!accepted) return
  }
  saving.value = true
  try {
    if (mode.value === 'group') {
      if (original.value) await updateGroup(original.value.code, { code, name })
      else await createGroup({ code, name })
      select(code)
    } else {
      if (!active.value) return ElMessage.warning('Vui lòng chọn nhóm quyền')
      const body = { code, name, group: draft.value.group }
      if (original.value && 'id' in original.value) await updatePermission(original.value.id, body)
      else await createPermission(body)
      select(body.group)
    }
    ElMessage.success('Đã lưu ' + title.value)
    mode.value = undefined
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không thể lưu ' + title.value))
  } finally {
    saving.value = false
  }
}

async function remove(row: Permission) {
  if (!await ElMessageBox.confirm('Xóa vĩnh viễn quyền “' + row.name + '” (' + row.code + ') và các liên kết với vai trò, tính năng? Các API dùng mã này có thể ngừng truy cập được.',
    'Xác nhận xóa', { type: 'warning', confirmButtonText: 'Xóa', cancelButtonText: 'Hủy' }).catch(() => false)) return
  try {
    await deletePermission(row.id)
    ElMessage.success('Đã xóa quyền')
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không thể xóa quyền'))
  }
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p class="text-sm font-semibold text-indigo-600">Tài khoản & phân quyền</p>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">Quyền truy cập</h1>
      </div>
      <el-button :icon="Plus" :disabled="loading || !!error" @click="open('group')">Thêm nhóm quyền</el-button>
    </header>
    <div v-if="error" role="alert">{{ error }} <el-button link @click="load">Thử lại</el-button></div>
    <div v-else v-loading="loading" class="grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside class="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <h2 class="px-3 py-2 font-semibold text-slate-900">Nhóm quyền ({{ groups.length }})</h2>
        <button v-for="g in groups" :key="g.code" type="button" :aria-pressed="selected === g.code"
          class="mt-1 flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left"
          :class="selected === g.code ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'"
          @click="select(g.code)">
          <span class="min-w-0 break-words text-sm font-semibold">{{ g.name }}
            <span class="mt-1 block break-all font-mono text-xs font-normal">{{ g.code }}</span>
          </span>
          <span class="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">{{ counts.get(g.code) ?? 0 }}</span>
        </button>
      </aside>
      <section class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <template v-if="active">
          <div class="flex flex-wrap items-center justify-between gap-3 p-5">
            <h2 class="break-words text-lg font-semibold text-slate-900">{{ active.name }}</h2>
            <el-button type="primary" :icon="Plus" @click="open('permission')">Thêm quyền</el-button>
            <div class="flex gap-2">
              <el-button link type="primary" @click="open('group', active)">Sửa nhóm</el-button>
              <el-button link type="danger" @click="removeGroup(active)">Xóa nhóm</el-button>
            </div>
            <el-input v-model="search" clearable :prefix-icon="Search" placeholder="Tìm theo mã hoặc tên quyền" />
          </div>
          <el-table :data="visible" row-key="id" :empty-text="search ? 'Không tìm thấy quyền' : 'Nhóm này chưa có quyền'">
            <el-table-column prop="catalog_code" label="Mã quyền" min-width="210" />
            <el-table-column prop="name" label="Tên quyền" min-width="200" />
            <el-table-column label="Thao tác" width="200">
              <template #default="{ row }">
                <el-button link type="primary" @click="open('permission', row)">Sửa</el-button>
                <el-button link type="danger" @click="remove(row)">Xóa</el-button>
                <span v-if="isSystem(row.code)" class="text-xs text-slate-500">Hệ thống</span>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <el-empty v-else description="Hãy tạo nhóm quyền trước khi thêm quyền" />
      </section>
    </div>
    <el-dialog v-if="mode" :model-value="true" :title="(original ? 'Sửa ' : 'Thêm ') + title" width="min(480px,94vw)"
      :show-close="!saving" :close-on-click-modal="false" :close-on-press-escape="!saving" @close="mode = undefined">
      <el-form label-position="top" :disabled="saving" @submit.prevent="save">
        <el-form-item v-if="mode === 'permission'" label="Nhóm quyền">
          <el-select v-if="original" v-model="draft.group" filterable>
            <el-option v-for="g in groups" :key="g.code" :value="g.code" :label="g.name + ' · ' + g.code" />
          </el-select>
          <el-input v-else :model-value="active?.name + ' · ' + selected" readonly />
        </el-form-item>
        <el-form-item :label="'Mã ' + title" required>
          <el-input :model-value="draft.code" maxlength="100" @update:model-value="draft.code = $event.toUpperCase()"
            :placeholder="mode === 'group' ? 'Ví dụ BOOKING' : 'Ví dụ BOOKING_CREATE'" />
        </el-form-item>
        <el-form-item :label="'Tên ' + title" required>
          <el-input v-model="draft.name" maxlength="150" :placeholder="mode === 'group' ? 'Ví dụ Đặt vé' : 'Ví dụ Tạo đơn đặt vé'" />
        </el-form-item>
        <div class="flex justify-end">
          <el-button @click="mode = undefined">Hủy</el-button>
          <el-button type="primary" native-type="submit" :loading="saving">Lưu</el-button>
        </div>
      </el-form>
    </el-dialog>
  </div>
</template>
