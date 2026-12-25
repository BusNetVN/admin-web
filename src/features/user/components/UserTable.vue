<script setup lang="ts">
import { readSession } from '../../auth/stores/authSession'
import { computed, onMounted, ref } from 'vue'
import { apiErrorMessage } from '../../../lib/apiResponse'
import { ElMessage, ElMessageBox } from 'element-plus'
import AssignmentDialog from '../../access/components/AssignmentDialog.vue'
import SessionDialog from '../../session/components/SessionDialog.vue'
import UserDialog from './UserDialog.vue'
import { getUsers, deleteUser, updateStatus } from '../services/userService'
import type { UserResponse } from '../types/userResponse.type'

const props = defineProps<{ companyUuid?: string }>()
const users = ref<UserResponse[]>([])
const loading = ref(false)
const errorMessage = ref('')

async function load() {
  loading.value = true
  errorMessage.value = ''
  try {
    users.value = await getUsers(props.companyUuid)
  } catch (error) {
    errorMessage.value = apiErrorMessage(error, 'Không tải được danh sách tài khoản')
  } finally {
    loading.value = false
  }
}

const assigning = ref<UserResponse>(),
  viewing = ref<UserResponse>(),
  editing = ref<UserResponse>(),
  profile = ref<UserResponse>()
const saving = ref(false),
  search = ref('')
const statuses = { active: 'Hoạt động', pending: 'Chờ duyệt', inactive: 'Ngừng hoạt động' }
const filtered = computed(() =>
  users.value.filter((x) =>
    (x.username + ' ' + x.full_name).toLowerCase().includes(search.value.toLowerCase().trim()),
  ),
)
async function save() {
  if (!editing.value || saving.value) return
  saving.value = true
  try {
    await updateStatus(editing.value)
    editing.value = undefined
    ElMessage.success('Đã lưu trạng thái')
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không lưu được trạng thái'))
  } finally {
    saving.value = false
  }
}
async function remove(user: UserResponse) {
  if (
    !(await ElMessageBox.confirm('Xóa tài khoản ' + user.username + '?', 'Xác nhận xóa', {
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
      type: 'warning',
    }).catch(() => false))
  )
    return
  loading.value = true
  try {
    await deleteUser(user.uuid)
    ElMessage.success('Đã xóa tài khoản')
    await load()
  } catch (e) {
    ElMessage.error(apiErrorMessage(e, 'Không xóa được tài khoản'))
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>

<template>
  <div class="p-4">
    <el-input
      v-model="search"
      clearable
      class="max-w-sm"
      placeholder="Tìm tên đăng nhập hoặc họ tên"
    />
  </div>
  <el-table v-loading="loading" :data="filtered" row-key="uuid" class="border-t border-slate-100">
    <el-table-column prop="username" label="Tên đăng nhập" min-width="160" />
    <el-table-column prop="full_name" label="Họ và tên" min-width="180" />
    <el-table-column prop="email" label="Email" min-width="180" show-overflow-tooltip />
    <el-table-column label="Trạng thái" min-width="155"
      ><template #default="{ row }">
        <el-tag :type="row.status === 'active' ? 'success' : row.status === 'inactive' ? 'danger' : 'warning'">{{
          statuses[row.status as UserResponse['status']]
        }}</el-tag>
      </template></el-table-column
    >
    <el-table-column label="Thao tác" width="340"
      ><template #default="{ row }">
        <el-button link type="primary" @click="profile = row">Sửa</el-button>
        <el-button link type="primary" @click="assigning = row">Vai trò</el-button>
        <el-button link type="primary" v-if="row.uuid !== readSession()?.user.uuid" @click="editing = { ...row }">Trạng thái</el-button>
        <el-button link type="primary" @click="viewing = row">Phiên đăng nhập</el-button>
        <el-button link type="danger" v-if="row.uuid !== readSession()?.user.uuid" @click="remove(row)">Xóa</el-button>
      </template></el-table-column
    >
    <template #empty>
      <div v-if="errorMessage" role="alert">
        {{ errorMessage }}
        <el-button link type="primary" @click="load">Thử lại</el-button>
      </div>
      <span v-else-if="!loading">Không tìm thấy tài khoản.</span>
    </template>
  </el-table>
  <AssignmentDialog
    v-if="assigning"
    kind="roles"
    :uuid="assigning.uuid"
    :readonly="assigning.uuid === readSession()?.user.uuid"
    :account-type="assigning.account_type" :company-uuid="assigning.company_uuid"
    :label="assigning.username"
    @close="assigning = undefined"
  />
  <UserDialog v-if="profile" :user="profile" @close="profile = undefined" @saved="load" />
  <SessionDialog
    v-if="viewing"
    :uuid="viewing.uuid"
    :username="viewing.username"
    @close="viewing = undefined"
  />
  <el-dialog
    v-if="editing"
    :model-value="true"
    :title="'Trạng thái · ' + editing.username"
    width="min(460px,94vw)"
    :show-close="!saving"
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    @close="editing = undefined"
  >
    <el-select v-model="editing.status" :disabled="saving" aria-label="Trạng thái"
      ><el-option v-for="(label, key) in statuses" :key="key" :value="key" :label="label"
    /></el-select>
    <el-alert
      v-if="editing.status !== 'active'"
      type="warning"
      :closable="false"
      title="Lưu thay đổi sẽ kết thúc các phiên đăng nhập hiện tại."
    />
    <template #footer
      ><el-button :disabled="saving" @click="editing = undefined">Hủy</el-button
      ><el-button type="primary" :loading="saving" @click="save">Lưu</el-button></template
    >
  </el-dialog>
</template>
