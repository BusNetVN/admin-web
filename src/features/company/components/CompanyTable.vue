<script setup lang="ts">
import { ref } from 'vue'
import AssignmentDialog from '../../access/components/AssignmentDialog.vue'
import { Edit, View } from '@element-plus/icons-vue'
import type { CompanyResponse } from '../types/companyResponse.type'

const granting = ref<CompanyResponse>()

defineProps<{
  companies: CompanyResponse[]
}>()

const emit = defineEmits<{
  view: [company: CompanyResponse]
  edit: [company: CompanyResponse]
  delete: [company: CompanyResponse]
}>()

const organizationLabels = {
  enterprise: 'Doanh nghiệp',
  household_business: 'Hộ kinh doanh',
  cooperative: 'Hợp tác xã',
} satisfies Record<NonNullable<CompanyResponse['organization_type']>, string>

function organizationLabel(type: CompanyResponse['organization_type']) {
  return type ? (organizationLabels[type] ?? '—') : '—'
}

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString('vi-VN') : '—'
}
</script>

<template>
  <el-table :data="companies" row-key="id" style="width: 100%">
    <el-table-column label="Nhà xe" min-width="260" fixed="left">
      <template #default="{ row }">
        <p class="font-semibold text-slate-700">{{ row.display_name }}</p>
        <p class="text-xs text-slate-400">{{ row.code }}</p>
      </template>
    </el-table-column>
    <el-table-column prop="legal_name" label="Tên pháp lý" min-width="260" show-overflow-tooltip />
    <el-table-column label="Loại đơn vị" width="150">
      <template #default="{ row }">{{ organizationLabel(row.organization_type) }}</template>
    </el-table-column>
    <el-table-column label="Mã số thuế" width="140">
      <template #default="{ row }">{{ row.tax_code || '—' }}</template>
    </el-table-column>
    <el-table-column
      prop="registered_address"
      label="Địa chỉ đăng ký"
      min-width="240"
      show-overflow-tooltip
    />
    <el-table-column label="Người đại diện" min-width="180">
      <template #default="{ row }">
        <p>{{ row.representative_name || '—' }}</p>
        <p class="text-xs text-slate-400">{{ row.representative_title }}</p>
      </template>
    </el-table-column>
    <el-table-column label="Liên hệ" min-width="220">
      <template #default="{ row }">
        <p>{{ row.contact_phone || '—' }}</p>
        <p class="text-xs text-slate-400">{{ row.contact_email }}</p>
      </template>
    </el-table-column>
    <el-table-column
      prop="contact_address"
      label="Địa chỉ liên hệ"
      min-width="240"
      show-overflow-tooltip
    />
    <el-table-column label="Trạng thái" width="160">
      <template #default="{ row }">
        <el-tag :type="row.is_active ? 'success' : 'warning'">
          {{ row.is_active ? 'Đang hoạt động' : 'Chưa kích hoạt' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="Ngày tạo" width="180">
      <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
    </el-table-column>
    <el-table-column label="Cập nhật" width="180">
      <template #default="{ row }">{{ formatDate(row.updated_at) }}</template>
    </el-table-column>
    <el-table-column label="Thao tác" width="295" fixed="right">
      <template #default="{ row }">
        <div class="flex items-center gap-1">
          <el-button link type="primary" @click="granting = row">Tính năng</el-button>
          <el-button link type="primary" :icon="View" @click="emit('view', row)"
            >Chi tiết</el-button
          >
          <el-button
            link
            type="primary"
            :icon="Edit"
            aria-label="Chỉnh sửa nhà xe"
            @click="emit('edit', row)"
          />
          <el-button link type="danger" aria-label="Xóa nhà xe" @click="emit('delete', row)"
            >Xóa</el-button
          >
        </div>
      </template>
    </el-table-column>
  </el-table>
  <AssignmentDialog
    v-if="granting"
    kind="features"
    :uuid="granting.uuid"
    :label="granting.display_name"
    @close="granting = undefined"
  />
</template>
