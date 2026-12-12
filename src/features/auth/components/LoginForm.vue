<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowRight, User, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { login } from '../services/authService'

const router = useRouter()

const loginForm = ref<FormInstance>()
const loading = ref(false)
const form = ref({ username: '', password: '', rememberMe: false })

const rules: FormRules = {
  username: [{ required: true, whitespace: true, message: 'Vui lòng nhập tên đăng nhập', trigger: 'blur' }],
  password: [{ required: true, message: 'Vui lòng nhập mật khẩu', trigger: 'blur' }],
}

async function submitLogin() {
  const valid = await loginForm.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await login({ username: form.value.username, password: form.value.password })
    ElMessage.success('Đăng nhập thành công')
    await router.push({ name: 'dashboard' })
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'Không thể đăng nhập. Vui lòng thử lại.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <!-- Dùng bên trong <AuthLayout>: chỉ gồm tiêu đề + form, không tự dựng layout -->
  <div>


    <!-- Màu chính của Element Plus = indigo-600, cùng tông với vầng sáng ở AuthLayout -->
    <el-form
      ref="loginForm"
      :model="form"
      :rules="rules"
      label-position="top"
      size="large"
      hide-required-asterisk
      class="[--el-border-radius-base:10px] [--el-color-primary:#4f46e5] [--el-component-size-large:46px] [--el-font-weight-primary:600] [&_.el-checkbox__label]:text-slate-500 [&_.el-form-item]:mb-5 [&_.el-form-item__label]:w-full [&_.el-form-item__label]:pb-2 [&_.el-form-item__label]:font-medium [&_.el-form-item__label]:text-slate-900"
      @submit.prevent="submitLogin"
    >
      <el-form-item label="Tên đăng nhập" prop="username">
        <el-input
          v-model.trim="form.username"
          placeholder="Nhập tên đăng nhập"
          autocomplete="username"
          :prefix-icon="User"
        />
      </el-form-item>

      <el-form-item prop="password">
        <template #label>
          <span class="flex w-full items-center justify-between">
            <span>Mật khẩu</span>

          </span>
        </template>
        <el-input
          v-model="form.password"
          type="password"
          placeholder="Nhập mật khẩu"
          autocomplete="current-password"
          show-password
          :prefix-icon="Lock"
        />
      </el-form-item>

      <el-button native-type="submit" type="primary" :loading="loading" class="mt-6 w-full">
        Đăng nhập
        <el-icon v-if="!loading" class="ml-2"><ArrowRight /></el-icon>
      </el-button>
    </el-form>
  </div>
</template>
