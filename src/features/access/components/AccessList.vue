<script setup lang="ts">
import { computed, ref, onActivated } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { apiErrorMessage } from '../../../lib/apiResponse'
import { getCompanies } from '../../company/services/companyService'
import type { CompanyResponse } from '../../company/types/companyResponse.type'
import { accountTypes } from '../../user/types/accountType'
import { getRoles, saveRole, deleteRole } from '../../role/services/roleService'
import { getFeatures, saveFeature } from '../../feature/services/featureService'
import { getPermissions } from '../../permission/services/permissionService'
import type { Role } from '../../role/types/role.type'
import type { Feature } from '../../feature/types/feature.type'
import type { Permission } from '../../permission/types/permission.type'

type Item = Role | Feature
const props = defineProps<{ kind: 'roles' | 'features' }>()
const title = { roles: 'Vai trò', features: 'Tính năng' }[props.kind]
const rows = ref<Item[]>([]),
  permissions = ref<Permission[]>([]),
  companies = ref<CompanyResponse[]>([])
const loading = ref(false),
  saving = ref(false),
  error = ref(''),
  search = ref('')
const draft = ref<Item>()
const lookupError = ref('')
const scope = (id: string | null) =>
  id ? (companies.value.find((c) => c.uuid === id)?.display_name ?? id) : 'Hệ thống'
const filtered = computed(() =>
  rows.value.filter((x) => {
    const text =
      x.name + ' ' + ('code' in x ? x.code : scope(x.company_uuid))
    return text.toLowerCase().includes(search.value.trim().toLowerCase())
  }),
)
async function load() {
  loading.value = true
  error.value = ''
  try {
    lookupError.value = ''
    const [rights, items, owners] = await Promise.allSettled([
      getPermissions(),
      props.kind === 'roles' ? getRoles() : getFeatures(),
      props.kind === 'roles' ? getCompanies() : [],
    ])
    if (items.status === 'rejected') throw items.reason
    rows.value = items.value
    permissions.value = rights.status === 'fulfilled' ? rights.value : []
    companies.value = owners.status === 'fulfilled' ? owners.value : []
    if (rights.status === 'rejected' || owners.status === 'rejected') {
      lookupError.value = 'Chưa tải được dữ liệu cần thiết cho biểu mẫu. Bạn vẫn có thể xem danh sách.'
    }
  } catch (e) {
    error.value = apiErrorMessage(e, 'Không tải được danh sách')
  } finally {
    loading.value = false
  }
}
onActivated(() => {
  if (!loading.value && !draft.value) void load()
})
function add() {
  if (lookupError.value) return ElMessage.warning(lookupError.value)
  const base = { id: 0, name: '', permission_ids: [] }
  draft.value =
    props.kind === 'roles'
        ? { ...base, company_uuid: null, default_for: null }
        : { ...base, code: '', is_active: true }
}
function edit(row: Role | Feature) {
  if (lookupError.value) return ElMessage.warning(lookupError.value)
  draft.value = { ...row, permission_ids: [...row.permission_ids] }
}
async function save() {
  const item = draft.value
  if (!item || saving.value) return
  if ('code' in item && !/^[a-z][a-z0-9_.-]{1,99}$/.test(item.code))
    return ElMessage.warning(
      'Mã dài 2–100 ký tự, bắt đầu bằng chữ thường và chỉ gồm chữ thường, số, dấu chấm, gạch dưới hoặc gạch ngang.',
    )
  if (!item.name)
    return ElMessage.warning('Vui lòng nhập đủ thông tin')
  saving.value = true
  try {
    if ('company_uuid' in item) await saveRole(item)
    else await saveFeature(item)
    draft.value = undefined
    ElMessage.success('Đã lưu ' + title.toLowerCase())
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không thể lưu thay đổi'))
  } finally {
    saving.value = false
  }
}
async function remove(row: Role) {
  const label = row.name
  if (
    !(await ElMessageBox.confirm(
      'Xóa “' + label + '” và các liên kết phân quyền liên quan?',
      'Xác nhận xóa',
      { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'warning' },
    ).catch(() => false))
  )
    return
  loading.value = true
  try {
    await deleteRole(row.id)
    ElMessage.success('Đã xóa')
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không thể xóa'))
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <div class="space-y-6">
    <header class="flex flex-wrap justify-between items-center gap-3">
      <div>
        <p class="text-sm font-semibold text-indigo-600">
          {{ kind === 'features' ? 'Gói dịch vụ' : 'Tài khoản & phân quyền' }}
        </p>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">{{ title }}</h1>
      </div>
      <el-button type="primary" :icon="Plus" :disabled="loading || !!error" @click="add"
        >Thêm {{ title.toLowerCase() }}</el-button
      >
    </header>
    <section
      v-loading="loading"
      class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden"
    >
      <div v-if="error" class="p-5" role="alert">
        {{ error }} <el-button link @click="load">Thử lại</el-button>
      </div>
      <template v-else>
        <div v-if="lookupError" class="px-5 pt-4 text-sm text-amber-700" role="alert">
          {{ lookupError }} <el-button link @click="load">Thử lại</el-button>
        </div>
        <div class="p-5 flex items-center justify-between gap-4">
          <el-input
            v-model="search"
            :prefix-icon="Search"
            clearable
            class="max-w-sm"
            :placeholder="'Tìm ' + title.toLowerCase()"
          /><span class="text-sm text-slate-500 whitespace-nowrap"
            >{{ filtered.length }} kết quả</span
          >
        </div>
        <el-table :data="filtered" row-key="id" empty-text="Không có dữ liệu">
          <el-table-column v-if="kind !== 'roles'" label="Mã" prop="code" min-width="190" />
          <el-table-column label="Tên" prop="name" min-width="180" />
          <el-table-column v-if="kind === 'roles'" label="Mặc định cho" min-width="145">
            <template #default="{ row }">{{ row.default_for ? accountTypes[row.default_for as keyof typeof accountTypes] : '—' }}</template>
          </el-table-column>
          <el-table-column v-if="kind === 'roles'" label="Phạm vi" min-width="160"
            ><template #default="{ row }">{{ scope(row.company_uuid) }}</template></el-table-column
          >
          <el-table-column v-if="kind === 'features'" label="Trạng thái" width="140"
            ><template #default="{ row }"
              ><el-tag :type="row.is_active ? 'success' : 'info'">{{
                row.is_active ? 'Hoạt động' : 'Đã tắt'
              }}</el-tag></template
            ></el-table-column
          >
          <el-table-column label="Số quyền" width="100"
            ><template #default="{ row }">{{
              row.permission_ids.length
            }}</template></el-table-column
          >
          <el-table-column label="Thao tác" fixed="right" width="135"
            ><template #default="{ row }">
              <el-button v-if="!row.is_system" link type="primary" @click="edit(row)"
                >Sửa</el-button
              >
              <el-button v-if="!row.is_system && kind !== 'features'" link type="danger" @click="remove(row)"
                >Xóa</el-button
              >
            </template></el-table-column
          >
        </el-table></template
      >
    </section>
    <el-dialog
      v-if="draft"
      :model-value="true"
      :title="(draft.id ? 'Sửa ' : 'Thêm ') + title.toLowerCase()"
      width="min(560px,94vw)"
      :show-close="!saving"
      :close-on-click-modal="false"
      :close-on-press-escape="!saving"
      @close="draft = undefined"
    >
      <el-form label-position="top" :disabled="saving" @submit.prevent="save">
        <el-form-item v-if="'code' in draft" label="Mã" required
          ><el-input v-model.trim="draft.code" maxlength="100" placeholder="Ví dụ: booking.view"
        /></el-form-item>

          <el-form-item label="Tên" required
            ><el-input v-model.trim="draft.name" :maxlength="kind === 'roles' ? 100 : 150"
          /></el-form-item>
          <template v-if="'company_uuid' in draft">
            <el-form-item label="Phạm vi"
              ><el-select
                v-model="draft.company_uuid"
                :disabled="!!draft.id"
                filterable
                clearable
                :value-on-clear="null"
                placeholder="Hệ thống"
                ><el-option
                  v-for="c in companies"
                  :key="c.uuid"
                  :value="c.uuid"
                  :label="c.display_name + ' · ' + c.code" /></el-select
            ></el-form-item>
            <el-form-item label="Vai trò mặc định cho"
              ><el-select
                v-model="draft.default_for"
                clearable
                :value-on-clear="null"
                placeholder="Không đặt mặc định"
                ><el-option
                  v-for="(label, key) in accountTypes"
                  :disabled="key === 'admin' && !!draft.company_uuid"
                  :key="key"
                  :value="key"
                  :label="label" /></el-select
            ></el-form-item>
          </template>
          <el-form-item v-else label="Hoạt động"
            ><el-switch v-model="draft.is_active"
          /></el-form-item>
          <el-form-item label="Quyền truy cập"
            ><el-select
              v-model="draft.permission_ids"
              multiple
              filterable
              placeholder="Chọn quyền"
              no-data-text="Chưa có quyền"
              ><el-option
                v-for="p in permissions"
                :disabled="p.code.startsWith('ADMIN_') && (!('company_uuid' in draft) || !!draft.company_uuid)"
                :key="p.id"
                :label="p.group + ' · ' + p.name + ' (' + p.catalog_code + ')'"
                :value="p.id" /></el-select
          ></el-form-item>
        <div class="flex justify-end">
          <el-button @click="draft = undefined">Hủy</el-button
          ><el-button type="primary" native-type="submit" :loading="saving">Lưu</el-button>
        </div>
      </el-form></el-dialog
    >
  </div>
</template>
