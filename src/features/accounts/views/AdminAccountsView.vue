<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Search } from '@element-plus/icons-vue'

const search = ref('')
const status = ref('Tất cả trạng thái')
const admins = [
  { name: 'Nguyễn Văn Tuấn', email: 'tuan.nguyen@busnetvn.vn', role: 'Super Admin', status: 'Đang hoạt động', lastLogin: 'Hôm nay, 08:42' },
  { name: 'Trần Minh Anh', email: 'anh.tran@busnetvn.vn', role: 'Quản trị viên', status: 'Đang hoạt động', lastLogin: 'Hôm qua, 17:20' },
  { name: 'Lê Hoàng Nam', email: 'nam.le@busnetvn.vn', role: 'Điều hành', status: 'Tạm khóa', lastLogin: '12/06/2025, 09:15' },
  { name: 'Phạm Thu Hà', email: 'ha.pham@busnetvn.vn', role: 'Kế toán', status: 'Đang hoạt động', lastLogin: '11/06/2025, 14:08' },
]
</script>

<template>
  <div class="space-y-6">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div><p class="text-sm font-semibold text-indigo-600">Tài khoản & phân quyền</p><h1 class="mt-1 text-2xl font-bold text-slate-900">Quản trị viên</h1><p class="mt-1 text-sm text-slate-500">Quản lý tài khoản nội bộ và quyền truy cập hệ thống.</p></div>
        <el-button type="primary" :icon="Plus">Thêm quản trị viên</el-button>
      </div>

      <div class="grid gap-4 sm:grid-cols-3">
        <div v-for="stat in [{ label: 'Tổng tài khoản', value: '24', tone: 'indigo' }, { label: 'Đang hoạt động', value: '21', tone: 'emerald' }, { label: 'Tạm khóa', value: '03', tone: 'amber' }]" :key="stat.label" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p class="text-sm text-slate-500">{{ stat.label }}</p><p :class="['mt-2 text-2xl font-bold', stat.tone === 'indigo' ? 'text-indigo-600' : stat.tone === 'emerald' ? 'text-emerald-600' : 'text-amber-600']">{{ stat.value }}</p></div>
      </div>

      <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div class="flex flex-wrap gap-3 border-b border-slate-100 p-4"><el-input v-model="search" class="max-w-xs" placeholder="Tìm theo tên hoặc email" :prefix-icon="Search" clearable /><el-select v-model="status" class="w-52"><el-option label="Tất cả trạng thái" value="Tất cả trạng thái" /><el-option label="Đang hoạt động" value="Đang hoạt động" /><el-option label="Tạm khóa" value="Tạm khóa" /></el-select></div>
        <el-table :data="admins" style="width: 100%"><el-table-column label="Quản trị viên" min-width="240"><template #default="{ row }"><div><p class="font-semibold text-slate-700">{{ row.name }}</p><p class="text-xs text-slate-400">{{ row.email }}</p></div></template></el-table-column><el-table-column prop="role" label="Vai trò" min-width="150" /><el-table-column label="Trạng thái" width="160"><template #default="{ row }"><el-tag :type="row.status === 'Đang hoạt động' ? 'success' : 'warning'" effect="light">{{ row.status }}</el-tag></template></el-table-column><el-table-column prop="lastLogin" label="Đăng nhập gần nhất" min-width="180" /><el-table-column label="Thao tác" width="100"><template #default="{ row }"><el-button link type="primary">Chi tiết</el-button></template></el-table-column></el-table>
        <div class="flex justify-end border-t border-slate-100 p-4"><el-pagination background layout="prev, pager, next" :total="24" :page-size="10" /></div>
      </div>
  </div>
</template>
