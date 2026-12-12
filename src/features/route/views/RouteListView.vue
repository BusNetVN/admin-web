<script setup lang="ts">
import { computed, ref } from 'vue'
import { Download, Plus, Search } from '@element-plus/icons-vue'

const search = ref('')
const status = ref('all')

const routes = [
  { code: 'SG-DL-001', name: 'Sài Gòn - Đà Lạt', operator: 'Thành Công', departure: 'TP. Hồ Chí Minh', destination: 'Đà Lạt', distance: '308 km', trips: 18, status: 'Đang khai thác' },
  { code: 'HN-HP-002', name: 'Hà Nội - Hải Phòng', operator: 'Hoàng Long', departure: 'Hà Nội', destination: 'Hải Phòng', distance: '120 km', trips: 24, status: 'Đang khai thác' },
  { code: 'CT-SG-003', name: 'Cần Thơ - Sài Gòn', operator: 'Phương Trang', departure: 'Cần Thơ', destination: 'TP. Hồ Chí Minh', distance: '170 km', trips: 16, status: 'Đang khai thác' },
  { code: 'DN-HUE-004', name: 'Đà Nẵng - Huế', operator: 'Miền Trung Express', departure: 'Đà Nẵng', destination: 'Huế', distance: '100 km', trips: 8, status: 'Tạm dừng' },
  { code: 'NT-SG-005', name: 'Nha Trang - Sài Gòn', operator: 'Thành Công', departure: 'Nha Trang', destination: 'TP. Hồ Chí Minh', distance: '440 km', trips: 10, status: 'Chờ duyệt' },
]

const filteredRoutes = computed(() => routes.filter((route) => {
  const keyword = search.value.trim().toLowerCase()
  const matchesSearch = !keyword || [route.code, route.name, route.operator, route.departure, route.destination].some((value) => value.toLowerCase().includes(keyword))
  return matchesSearch && (status.value === 'all' || route.status === status.value)
}))
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div><p class="text-sm font-semibold text-indigo-600">Quản lý nhà xe</p><h1 class="mt-1 text-2xl font-bold text-slate-900">Tuyến đường</h1><p class="mt-1 text-sm text-slate-500">Quản lý các tuyến vận tải và lịch khai thác trên hệ thống.</p></div>
      <div class="flex gap-3"><el-button :icon="Download">Xuất danh sách</el-button><el-button type="primary" :icon="Plus">Thêm tuyến đường</el-button></div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="stat in [{ label: 'Tổng tuyến đường', value: '84', note: '+6 tháng này', color: 'text-indigo-600' }, { label: 'Đang khai thác', value: '76', note: '90.5% tổng số', color: 'text-emerald-600' }, { label: 'Chờ duyệt', value: '05', note: 'Cần xử lý', color: 'text-amber-600' }, { label: 'Tạm dừng', value: '03', note: 'Đang tạm dừng', color: 'text-rose-600' }]" :key="stat.label" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p class="text-sm text-slate-500">{{ stat.label }}</p><div class="mt-2 flex items-end justify-between gap-2"><strong :class="['text-2xl font-bold', stat.color]">{{ stat.value }}</strong><span class="text-xs text-slate-400">{{ stat.note }}</span></div></div>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div class="flex flex-wrap gap-3"><el-input v-model="search" class="w-72" placeholder="Tìm tên, mã hoặc nhà xe" :prefix-icon="Search" clearable /><el-select v-model="status" class="w-48"><el-option label="Tất cả trạng thái" value="all" /><el-option label="Đang khai thác" value="Đang khai thác" /><el-option label="Chờ duyệt" value="Chờ duyệt" /><el-option label="Tạm dừng" value="Tạm dừng" /></el-select></div><span class="text-sm text-slate-400">{{ filteredRoutes.length }} tuyến đường</span></div>
      <el-table :data="filteredRoutes" style="width: 100%">
        <el-table-column label="Tuyến đường" min-width="250"><template #default="{ row }"><p class="font-semibold text-slate-700">{{ row.name }}</p><p class="text-xs text-slate-400">{{ row.code }} · {{ row.operator }}</p></template></el-table-column>
        <el-table-column label="Lộ trình" min-width="220"><template #default="{ row }"><p class="text-sm text-slate-700">{{ row.departure }} <span class="px-1 text-slate-300">→</span> {{ row.destination }}</p><p class="text-xs text-slate-400">{{ row.distance }}</p></template></el-table-column>
        <el-table-column prop="trips" label="Chuyến/ngày" width="120" />
        <el-table-column label="Trạng thái" width="160"><template #default="{ row }"><el-tag :type="row.status === 'Đang khai thác' ? 'success' : row.status === 'Tạm dừng' ? 'danger' : 'warning'" effect="light">{{ row.status }}</el-tag></template></el-table-column>
        <el-table-column label="Thao tác" width="100"><template #default="{ row }"><el-button link type="primary">Chi tiết</el-button></template></el-table-column>
      </el-table>
      <div class="flex justify-end border-t border-slate-100 p-4"><el-pagination background layout="prev, pager, next" :total="84" :page-size="10" /></div>
    </div>
  </div>
</template>
