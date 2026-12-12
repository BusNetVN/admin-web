<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Search } from '@element-plus/icons-vue'

const search = ref('')
const operators = [
  { company: 'Công ty TNHH Vận tải Thành Công', contact: 'Nguyễn Thành Công', phone: '0903 123 456', plan: 'Premium', status: 'Đang hoạt động', buses: 38 },
  { company: 'Hợp tác xã Xe khách Miền Đông', contact: 'Phạm Quốc Huy', phone: '0918 555 222', plan: 'Standard', status: 'Đang hoạt động', buses: 16 },
  { company: 'Công ty CP Vận tải Hoàng Long', contact: 'Lê Hoàng Long', phone: '0988 456 789', plan: 'Trial', status: 'Chờ kích hoạt', buses: 8 },
]
</script>

<template>
  <div class="space-y-6">
      <div class="flex flex-wrap items-start justify-between gap-4"><div><p class="text-sm font-semibold text-indigo-600">Tài khoản & phân quyền</p><h1 class="mt-1 text-2xl font-bold text-slate-900">Tài khoản nhà xe</h1><p class="mt-1 text-sm text-slate-500">Theo dõi các đơn vị vận tải đang kết nối với BusNetVN.</p></div><el-button type="primary" :icon="Plus">Thêm tài khoản nhà xe</el-button></div>
      <div class="grid gap-4 sm:grid-cols-3"><div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p class="text-sm text-slate-500">Tổng nhà xe</p><p class="mt-2 text-2xl font-bold text-indigo-600">126</p></div><div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p class="text-sm text-slate-500">Đang hoạt động</p><p class="mt-2 text-2xl font-bold text-emerald-600">118</p></div><div class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p class="text-sm text-slate-500">Chờ kích hoạt</p><p class="mt-2 text-2xl font-bold text-amber-600">08</p></div></div>
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm"><div class="flex flex-wrap gap-3 border-b border-slate-100 p-4"><el-input v-model="search" class="max-w-xs" placeholder="Tìm tên nhà xe, liên hệ" :prefix-icon="Search" clearable /><el-button>Xuất danh sách</el-button></div><el-table :data="operators" style="width: 100%"><el-table-column label="Nhà xe" min-width="260"><template #default="{ row }"><p class="font-semibold text-slate-700">{{ row.company }}</p><p class="text-xs text-slate-400">{{ row.contact }} · {{ row.phone }}</p></template></el-table-column><el-table-column prop="buses" label="Số xe" width="100" /><el-table-column prop="plan" label="Gói dịch vụ" width="140"><template #default="{ row }"><el-tag effect="plain">{{ row.plan }}</el-tag></template></el-table-column><el-table-column label="Trạng thái" width="160"><template #default="{ row }"><el-tag :type="row.status === 'Đang hoạt động' ? 'success' : 'warning'">{{ row.status }}</el-tag></template></el-table-column><el-table-column label="Thao tác" width="100"><template #default="{ row }"><el-button link type="primary">Chi tiết</el-button></template></el-table-column></el-table><div class="flex justify-end border-t border-slate-100 p-4"><el-pagination background layout="prev, pager, next" :total="126" :page-size="10" /></div></div>
  </div>
</template>
