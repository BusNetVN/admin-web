<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Download, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { apiErrorMessage } from '../../../lib/apiResponse'
import CompanyDialog from '../components/CompanyDialog.vue'
import CompanyTable from '../components/CompanyTable.vue'
import { deleteCompany, getCompanies } from '../services/companyService.ts'
import type { CompanyResponse } from '../types/companyResponse.type'

const search = ref('')
const status = ref<'all' | 'active' | 'inactive'>('all')
const dialogVisible = ref(false)
const dialogMode = ref<'create' | 'edit' | 'view'>('create')
const selectedCompany = ref<CompanyResponse | null>(null)

const companies = ref<CompanyResponse[]>([])
const loading = ref(false)

const filteredCompanies = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return companies.value.filter((company) => {
    const matchesSearch =
      !keyword ||
      [company.display_name, company.code, company.representative_name, company.contact_phone].some(
        (value) => value?.toLowerCase().includes(keyword),
      )
    const matchesStatus =
      status.value === 'all' || company.is_active === (status.value === 'active')
    return matchesSearch && matchesStatus
  })
})

const stats = computed(() => {
  const total = companies.value.length
  const active = companies.value.filter((company) => company.is_active).length
  return [
    { label: 'Tổng nhà xe', value: total, color: 'text-indigo-600' },
    { label: 'Đang hoạt động', value: active, color: 'text-emerald-600' },
    { label: 'Chưa kích hoạt', value: total - active, color: 'text-amber-600' },
  ]
})

function openDialog(mode: 'create' | 'edit' | 'view', company?: CompanyResponse) {
  dialogMode.value = mode
  selectedCompany.value = company ? { ...company } : null
  dialogVisible.value = true
}

async function loadCompanies() {
  loading.value = true
  try {
    companies.value = await getCompanies()
  } catch (error) {
    ElMessage.error(apiErrorMessage(error, 'Không tải được danh sách nhà xe'))
  } finally {
    loading.value = false
  }
}

function onCompanySaved(saved: CompanyResponse) {
  const index = companies.value.findIndex((company) => company.uuid === saved.uuid)
  if (index === -1) {
    companies.value.unshift(saved)
  } else {
    companies.value[index] = saved
  }

  const isEdit = dialogMode.value === 'edit'
  ElMessage.success(isEdit ? 'Đã cập nhật thông tin nhà xe' : 'Đã thêm nhà xe mới')
}

async function removeCompany(company: CompanyResponse) {
  try {
    await ElMessageBox.confirm(
      `Bạn có chắc muốn xóa “${company.display_name}” khỏi danh sách?`,
      'Xác nhận xóa nhà xe',
      { confirmButtonText: 'Xóa nhà xe', cancelButtonText: 'Hủy', type: 'warning' },
    )
  } catch {
    return // Người dùng chọn Hủy
  }

  try {
    await deleteCompany(company.uuid)
  } catch (error) {
    ElMessage.error(apiErrorMessage(error, 'Xóa nhà xe thất bại'))
    return
  }

  companies.value = companies.value.filter((item) => item.uuid !== company.uuid)
  ElMessage.success('Đã xóa nhà xe')
}

onMounted(loadCompanies)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p class="text-sm font-semibold text-indigo-600">Quản lý hệ thống</p>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">Danh sách nhà xe</h1>
        <p class="mt-1 text-sm text-slate-500">Quản lý thông tin, tài khoản và hoạt động của các nhà xe.</p>
      </div>
      <div class="flex gap-3">
        <el-button :icon="Download">Xuất danh sách</el-button>
        <el-button type="primary" :icon="Plus" @click="openDialog('create')">Thêm nhà xe</el-button>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div v-for="stat in stats" :key="stat.label" class="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-sm text-slate-500">{{ stat.label }}</p>
        <strong :class="['mt-2 block text-2xl font-bold', stat.color]">{{ stat.value }}</strong>
      </div>
    </div>

    <div class="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <div class="flex flex-wrap gap-3">
          <el-input v-model="search" class="w-72" placeholder="Tìm tên, mã hoặc số điện thoại" :prefix-icon="Search" clearable />
          <el-select v-model="status" class="w-48">
            <el-option label="Tất cả trạng thái" value="all" />
            <el-option label="Đang hoạt động" value="active" />
            <el-option label="Chưa kích hoạt" value="inactive" />
          </el-select>
        </div>
        <span class="text-sm text-slate-400">{{ filteredCompanies.length }} nhà xe</span>
      </div>

      <CompanyTable
        v-loading="loading"
        :companies="filteredCompanies"
        @view="openDialog('view', $event)"
        @edit="openDialog('edit', $event)"
        @delete="removeCompany"
      />
    </div>
  </div>

  <CompanyDialog
    v-model="dialogVisible"
    :mode="dialogMode"
    :company="selectedCompany"
    @saved="onCompanySaved"
  />
</template>
