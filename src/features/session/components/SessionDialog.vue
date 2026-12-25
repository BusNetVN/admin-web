<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getSessions } from '../services/sessionService'
import type { Session } from '../types/session.type'
import { apiErrorMessage } from '../../../lib/apiResponse'
const props = defineProps<{ uuid: string; username: string }>()
defineEmits<{ close: [] }>()
const rows = ref<Session[]>([]),
  loading = ref(false),
  error = ref('')
async function load() {
  loading.value = true
  error.value = ''
  try {
    rows.value = await getSessions(props.uuid)
  } catch (e) {
    error.value = apiErrorMessage(e, 'Không tải được phiên đăng nhập')
  } finally {
    loading.value = false
  }
}
onMounted(load)
function date(value: string | null) {
  return value ? new Date(value).toLocaleString('vi-VN') : '—'
}
</script>
<template>
  <el-dialog
    append-to-body
    :model-value="true"
    :title="'Phiên còn hiệu lực · ' + username"
    width="min(900px,94vw)"
    @close="$emit('close')"
  >
    <div v-if="error" role="alert">
      {{ error }} <el-button link @click="load">Thử lại</el-button>
    </div>
    <el-table
      v-else
      v-loading="loading"
      :data="rows"
      row-key="id"
      empty-text="Không có phiên còn hiệu lực"
    >
      <el-table-column
        prop="user_agent"
        label="Thiết bị / trình duyệt"
        min-width="200"
        show-overflow-tooltip
      />
      <el-table-column label="Đăng nhập" min-width="165"
        ><template #default="{ row }">{{ date(row.created_at) }}</template></el-table-column
      >
      <el-table-column label="Sử dụng gần nhất" min-width="165"
        ><template #default="{ row }">{{ date(row.last_used_at) }}</template></el-table-column
      >
      <el-table-column label="Hết hạn" min-width="165"
        ><template #default="{ row }">{{ date(row.expires_at) }}</template></el-table-column
      >
    </el-table>
  </el-dialog>
</template>
