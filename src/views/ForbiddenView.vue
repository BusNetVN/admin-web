<script setup lang="ts">
import { useRouter } from 'vue-router'
import { logout } from '../features/auth/services/authService'
const router = useRouter()
async function signOut() {
  await logout().catch(() => undefined)
  await router.replace({ name: 'login' })
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-slate-50">
    <el-result icon="warning" title="Không thể truy cập trang này"
      sub-title="Bạn chưa được cấp quyền hoặc hệ thống chưa xác minh được quyền truy cập.">
      <template #extra>
        <el-button type="primary" @click="router.replace('/dashboard')">Về tổng quan</el-button>
        <el-button @click="signOut">Đăng xuất</el-button>
      </template>
    </el-result>
  </main>
</template>
