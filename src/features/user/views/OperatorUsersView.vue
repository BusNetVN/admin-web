<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { apiErrorMessage } from '../../../lib/apiResponse'
import { getCompanies } from '../../company/services/companyService'
import type { CompanyResponse } from '../../company/types/companyResponse.type'
import UserDialog from '../components/UserDialog.vue'
import UserTable from '../components/UserTable.vue'

const companies = ref<CompanyResponse[]>([])
const uuid = ref('')
const selected = computed(() => companies.value.find(company => company.uuid === uuid.value))
const loading = ref(false)
const errorMessage = ref('')
const adding = ref(false)
const revision = ref(0)

async function loadCompanies() {
  loading.value = true
  errorMessage.value = ''
  try {
    companies.value = await getCompanies()
  } catch (error) {
    errorMessage.value = apiErrorMessage(error, 'Không tải được danh sách nhà xe')
  } finally {
    loading.value = false
  }
}

onMounted(loadCompanies)
</script>

<template>
  <div class="space-y-6">
    <header>
      <p class="text-sm font-semibold text-indigo-600">Tài khoản & phân quyền</p>
      <h1 class="mt-1 text-2xl font-bold text-slate-900">Tài khoản nhà xe</h1>
      <p class="mt-1 text-sm text-slate-500">Chọn nhà xe để xem danh sách và thêm tài khoản.</p>
    </header>
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-3 p-5">
        <div v-if="errorMessage" role="alert" class="text-sm text-red-600">
          {{ errorMessage }}
          <el-button link type="primary" @click="loadCompanies">Thử lại</el-button>
        </div>
        <el-select v-else v-model="uuid" filterable clearable :loading="loading"
          class="max-w-md" aria-label="Nhà xe" placeholder="Chọn nhà xe"
          no-data-text="Chưa có nhà xe" no-match-text="Không tìm thấy nhà xe">
          <el-option v-for="company in companies" :key="company.uuid" :value="company.uuid"
            :label="company.display_name + ' · ' + company.code" />
        </el-select>
        <el-button v-if="selected" type="primary" :icon="Plus" @click="adding = true">
          Thêm tài khoản
        </el-button>
      </div>
      <UserTable v-if="selected" :key="selected.uuid + ':' + revision" :company-uuid="selected.uuid" />
    </section>
    <UserDialog v-if="selected && adding" :company="selected"
      @close="adding = false" @saved="revision++" />
  </div>
</template>
