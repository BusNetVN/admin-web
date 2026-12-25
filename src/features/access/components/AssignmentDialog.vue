<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { apiErrorMessage } from '../../../lib/apiResponse'
import { getRoles, userRoles } from '../../role/services/roleService'
import { getFeatures, companyFeatures } from '../../feature/services/featureService'
const props = defineProps<{
  kind: 'roles' | 'features'
  uuid: string
  label: string
  readonly?: boolean
  accountType?: string
  companyUuid?: string | null
}>()
const emit = defineEmits<{ close: [] }>()
const api = props.kind === 'roles' ? userRoles(props.uuid) : companyFeatures(props.uuid)
const defaults = ref<string[]>([])
const selected = ref<number[]>([])
const options = ref<{ id: number; label: string }[]>([])
const ready = ref(false),
  saving = ref(false),
  error = ref('')
async function load() {
  error.value = ''
  try {
    const [ids, items] = await Promise.all([
      api.load(),
      props.kind === 'roles' ? getRoles() : getFeatures(),
    ])
    options.value = items
      .filter(
        (x) => !('company_uuid' in x) || ((!x.company_uuid || x.company_uuid === props.companyUuid) &&
          (!x.has_admin_permissions || props.accountType === 'admin' || ids.includes(x.id))),
      )
      .map((x) => ({
        id: x.id,
        label:
          x.name +
          ' · ' +
          ('code' in x
            ? x.code + (x.is_active ? '' : ' (đã tắt)')
            : x.company_uuid
              ? 'Nhà xe'
              : 'Hệ thống'),
      }))
    defaults.value = items.filter(x => 'default_for' in x && x.default_for === props.accountType &&
      (!x.company_uuid || x.company_uuid === props.companyUuid)).map(x => x.name)
    selected.value = ids
    ready.value = true
  } catch (e) {
    error.value = apiErrorMessage(e, 'Không tải được dữ liệu phân quyền')
  }
}
onMounted(load)
async function save() {
  if (props.readonly) return
  saving.value = true
  try {
    await api.save(selected.value)
    ElMessage.success('Đã lưu thay đổi')
    emit('close')
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không lưu được thay đổi'))
  } finally {
    saving.value = false
  }
}
</script>
<template>
  <el-dialog
    append-to-body
    :model-value="true"
    :title="(kind === 'roles' ? 'Vai trò của ' : 'Tính năng của ') + label"
    width="min(540px,94vw)"
    :show-close="!saving"
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    @close="emit('close')"
  >
    <p v-if="defaults.length" class="mb-3 text-sm text-slate-600">
      Vai trò mặc định được áp dụng tự động — {{ defaults.join(', ') }}.
    </p>
    <div v-if="error" role="alert">
      {{ error }} <el-button link @click="load">Thử lại</el-button>
    </div>
    <el-select
      v-else
      v-model="selected"
      :loading="!ready"
      multiple
      filterable
      :disabled="saving || readonly"
      :placeholder="kind === 'roles' ? 'Chọn vai trò' : 'Chọn tính năng'"
      no-data-text="Chưa có lựa chọn"
    >
      <el-option v-for="item in options" :key="item.id" :value="item.id" :label="item.label" />
    </el-select>
    <template #footer
      ><el-button :disabled="saving" @click="emit('close')">{{ readonly ? 'Đóng' : 'Hủy' }}</el-button
      ><el-button v-if="!readonly" type="primary" :disabled="!ready" :loading="saving" @click="save"
        >Lưu thay đổi</el-button
      ></template
    >
  </el-dialog>
</template>
