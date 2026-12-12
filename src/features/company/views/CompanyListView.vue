<script setup lang="ts">
import { computed, ref } from 'vue'
import { Download, Edit, Plus, Search, View } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import CompanyDialog from '../components/CompanyDialog.vue'
import type { Company } from '../components/CompanyDialog.vue'

const search = ref('')
const status = ref('all')
const dialogVisible = ref(false)
const dialogMode = ref<'create' | 'edit' | 'view'>('create')
const selectedCompany = ref<Company | null>(null)

const companies = ref<Company[]>([
  { name: 'Công ty TNHH Vận tải Thành Công', code: 'BTV-000126', representative: 'Nguyễn Thành Công', phone: '0903 123 456', province: 'Hồ Chí Minh', buses: 38, plan: 'Premium', status: 'Đang hoạt động' },
  { name: 'Hợp tác xã Xe khách Miền Đông', code: 'BTV-000125', representative: 'Phạm Quốc Huy', phone: '0918 555 222', province: 'Đồng Nai', buses: 16, plan: 'Standard', status: 'Đang hoạt động' },
  { name: 'Công ty CP Vận tải Hoàng Long', code: 'BTV-000124', representative: 'Lê Hoàng Long', phone: '0988 456 789', province: 'Hải Phòng', buses: 8, plan: 'Trial', status: 'Chờ kích hoạt' },
  { name: 'Công ty TNHH Du lịch Phương Trang', code: 'BTV-000123', representative: 'Trần Minh Phương', phone: '0908 778 899', province: 'Cần Thơ', buses: 52, plan: 'Premium', status: 'Đang hoạt động' },
  { name: 'HTX Vận tải Bắc Nam', code: 'BTV-000122', representative: 'Vũ Đức Anh', phone: '0977 111 333', province: 'Hà Nội', buses: 12, plan: 'Standard', status: 'Tạm khóa' },
])

const filteredCompanies = computed(() => companies.value.filter((company) => {
  const keyword = search.value.trim().toLowerCase()
  const matchesSearch = !keyword || [company.name, company.code, company.representative, company.phone].some((value) => value.toLowerCase().includes(keyword))
  const matchesStatus = status.value === 'all' || company.status === status.value
  return matchesSearch && matchesStatus
}))

function openDialog(mode: 'create' | 'edit' | 'view', company?: Company) {
  dialogMode.value = mode
  selectedCompany.value = company ? { ...company } : null
  dialogVisible.value = true
}

function saveCompany(company: Company) {
  const originalCode = selectedCompany.value?.code.toLowerCase()
  const duplicateCode = companies.value.some((item) =>
    item.code.toLowerCase() === company.code.toLowerCase() && item.code.toLowerCase() !== originalCode,
  )
  if (duplicateCode) {
    ElMessage.error('Mã nhà xe đã tồn tại')
    return
  }

  if (dialogMode.value === 'edit' && selectedCompany.value) {
    const index = companies.value.findIndex((item) => item.code === selectedCompany.value?.code)
    if (index !== -1) companies.value[index] = company
    ElMessage.success('Đã cập nhật thông tin nhà xe')
    return
  }

  companies.value.unshift(company)
  ElMessage.success('Đã thêm nhà xe mới')
}

async function deleteCompany(company: Company) {
  try {
    await ElMessageBox.confirm(
      `Bạn có chắc muốn xóa “${company.name}” khỏi danh sách?`,
      'Xác nhận xóa nhà xe',
      { confirmButtonText: 'Xóa nhà xe', cancelButtonText: 'Hủy', type: 'warning' },
    )
    companies.value = companies.value.filter((item) => item.code !== company.code)
    ElMessage.success('Đã xóa nhà xe')
  } catch {
    // Người dùng đóng hộp thoại hoặc chọn Hủy.
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-semibold text-indigo-600">Quản lý hệ thống</p>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">Danh sách nhà xe</h1>
        <p class="mt-1 text-sm text-slate-500">Quản lý thông tin, tài khoản và hoạt động của các nhà xe.</p>
      </div>
      <div class="flex gap-3"><el-button :icon="Download">Xuất danh sách</el-button><el-button type="primary"
          :icon="Plus" @click="openDialog('create')">Thêm nhà xe</el-button></div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="stat in [{ label: 'Tổng nhà xe', value: '126', note: '+8 tháng này', color: 'text-indigo-600' }, { label: 'Đang hoạt động', value: '118', note: '93.7% tổng số', color: 'text-emerald-600' }, { label: 'Chờ kích hoạt', value: '05', note: 'Cần xử lý', color: 'text-amber-600' }, { label: 'Tạm khóa', value: '03', note: 'Đang tạm dừng', color: 'text-rose-600' }]"
        :key="stat.label" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-sm text-slate-500">{{ stat.label }}</p>
        <div class="mt-2 flex items-end justify-between gap-2"><strong :class="['text-2xl font-bold', stat.color]">{{
          stat.value }}</strong><span class="text-xs text-slate-400">{{ stat.note }}</span></div>
      </div>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div class="flex flex-wrap gap-3"><el-input v-model="search" class="w-72"
            placeholder="Tìm tên, mã hoặc số điện thoại" :prefix-icon="Search" clearable /><el-select v-model="status"
            class="w-48"><el-option label="Tất cả trạng thái" value="all" /><el-option label="Đang hoạt động"
              value="Đang hoạt động" /><el-option label="Chờ kích hoạt" value="Chờ kích hoạt" /><el-option
              label="Tạm khóa" value="Tạm khóa" /></el-select></div><span class="text-sm text-slate-400">{{
                filteredCompanies.length }} nhà xe</span>
      </div>
      <el-table :data="filteredCompanies" style="width: 100%">
        <el-table-column label="Nhà xe" min-width="270"><template #default="{ row }">
            <div>
              <p class="font-semibold text-slate-700">{{ row.name }}</p>
              <p class="text-xs text-slate-400">{{ row.code }} · {{ row.province }}</p>
            </div>
          </template></el-table-column>
        <el-table-column label="Người đại diện" min-width="180"><template #default="{ row }">
            <p class="text-sm text-slate-700">{{ row.representative }}</p>
            <p class="text-xs text-slate-400">{{ row.phone }}</p>
          </template></el-table-column>
        <el-table-column prop="buses" label="Số xe" width="90" />
        <el-table-column label="Gói dịch vụ" width="140"><template #default="{ row }"><el-tag effect="plain">{{ row.plan
              }}</el-tag></template></el-table-column>
        <el-table-column label="Trạng thái" width="160"><template #default="{ row }"><el-tag
              :type="row.status === 'Đang hoạt động' ? 'success' : row.status === 'Tạm khóa' ? 'danger' : 'warning'"
              effect="light">{{ row.status }}</el-tag></template></el-table-column>
        <el-table-column label="Thao tác" width="190" fixed="right"><template #default="{ row }">
            <div class="flex items-center gap-1">
              <el-button link type="primary" :icon="View" @click="openDialog('view', row)">Chi tiết</el-button>
              <el-button link type="primary" :icon="Edit" aria-label="Chỉnh sửa nhà xe" @click="openDialog('edit', row)" />
              <el-button link type="danger" aria-label="Xóa nhà xe" @click="deleteCompany(row)">Xóa</el-button>
            </div>
          </template></el-table-column>
      </el-table>
      <div class="flex justify-end border-t border-slate-100 p-4"><el-pagination background layout="prev, pager, next"
          :total="126" :page-size="10" /></div>
    </div>
  </div>
  <CompanyDialog
    v-model="dialogVisible"
    :mode="dialogMode"
    :company="selectedCompany"
    @save="saveCompany"
  />
</template>
