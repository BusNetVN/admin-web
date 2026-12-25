<script setup lang="ts">
import { ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import UserTable from '../components/UserTable.vue'
import UserDialog from '../components/UserDialog.vue'
const adding = ref(false),
  revision = ref(0)
</script>
<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p class="text-sm font-semibold text-indigo-600">Tài khoản & phân quyền</p>
        <h1 class="mt-1 text-2xl font-bold text-slate-900">Quản trị viên</h1>
      </div>
      <el-button type="primary" :icon="Plus" @click="adding = true">Thêm quản trị viên</el-button>
    </header>
    <section class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <UserTable :key="revision" />
    </section>
    <UserDialog v-if="adding" @close="adding = false" @saved="revision++" />
  </div>
</template>
