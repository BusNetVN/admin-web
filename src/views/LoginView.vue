<script setup lang="ts">
import AuthLayout from '../layouts/AuthLayout.vue'
import LoginForm from '../features/auth/components/LoginForm.vue'
</script>

<template>
  <AuthLayout>
    <div class="mb-9">
      <p class="mb-3 text-sm font-semibold text-indigo-600">Chào mừng trở lại</p>
      <h2 class="text-3xl font-semibold tracking-tight text-slate-900">Đăng nhập BusNetVN</h2>
    </div>

    <LoginForm />

  </AuthLayout>
</template>
