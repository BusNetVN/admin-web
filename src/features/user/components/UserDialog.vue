<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { apiErrorMessage } from '../../../lib/apiResponse'
import type { CompanyResponse } from '../../company/types/companyResponse.type'
import { createUser, updateUser } from '../services/userService'
import type { UserResponse } from '../types/userResponse.type'
const props = defineProps<{ company?: CompanyResponse; user?: UserResponse }>()
const emit = defineEmits<{ close: []; saved: [] }>()

const form = ref<FormInstance>()
const saving = ref(false)
const editing = Boolean(props.user)
const fields = reactive({
  username: props.user?.username ?? '',
  password: '',
  full_name: props.user?.full_name ?? '',
  email: props.user?.email ?? '',
  phone_number: props.user?.phone_number ?? '',
})

const rules: FormRules = {
  full_name: [{ required: true, message: 'Nhập họ và tên' }],
  username: [{ required: true, message: 'Nhập tên đăng nhập' }],
  password: editing ? [] : [{ required: true, whitespace: true, message: 'Nhập mật khẩu' }],
  email: [{ type: 'email', message: 'Email không hợp lệ' }],
}

async function submit() {
  if (saving.value || !form.value) return
  saving.value = true
  try {
    if (!(await form.value.validate().catch(() => false))) return

    if (fields.password && new TextEncoder().encode(fields.password).length > 72) {
      ElMessage.warning('Mật khẩu không được vượt quá 72 byte UTF-8')
      return
    }
    const profile = {
      username: fields.username,
      full_name: fields.full_name,
      email: fields.email || null,
      phone_number: fields.phone_number || null,
    }
    if (props.user) {
      await updateUser(props.user.uuid, { ...profile, password: fields.password || null })
      ElMessage.success('Đã cập nhật tài khoản')
    } else {
      await createUser({
        ...profile,
        password: fields.password,
        company_uuid: props.company?.uuid ?? null,
        account_type: props.company ? 'operator' : 'admin',
      })
      ElMessage.success('Đã thêm tài khoản')
    }
    emit('saved')
    emit('close')
  } catch (error) {
    ElMessage.error(apiErrorMessage(error, editing ? 'Không thể cập nhật tài khoản' : 'Không thể thêm tài khoản'))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <el-dialog
    :model-value="true"
    :title="user ? 'Sửa tài khoản' : company ? 'Thêm tài khoản' : 'Thêm quản trị viên'"
    width="min(480px, 94vw)"
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    :show-close="!saving"
    @close="emit('close')"
  >
    <p v-if="company" class="mb-4 font-semibold text-indigo-600">
      {{ company.display_name }} · {{ company.code }}
    </p>
    <el-form
      ref="form"
      :model="fields"
      :rules="rules"
      label-position="top"
      :disabled="saving"
      @submit.prevent="submit"
    >
      <el-form-item label="Họ và tên" prop="full_name">
        <el-input v-model.trim="fields.full_name" maxlength="150" />
      </el-form-item>
      <el-form-item label="Tên đăng nhập" prop="username">
        <el-input
          v-model.trim="fields.username"
          maxlength="100"
          autocomplete="username"
          :disabled="saving"
        />
      </el-form-item>
      <el-form-item :label="user ? 'Mật khẩu mới' : 'Mật khẩu'" prop="password">
        <el-input
          v-model="fields.password"
          type="password"
          show-password
          autocomplete="new-password"
          :placeholder="user ? 'Để trống nếu không đổi' : ''"
        />
      </el-form-item>
      <el-form-item label="Email" prop="email">
        <el-input v-model.trim="fields.email" maxlength="255" />
      </el-form-item>
      <el-form-item label="Số điện thoại" prop="phone_number">
        <el-input v-model.trim="fields.phone_number" type="tel" maxlength="20" />
      </el-form-item>

      <div class="flex justify-end pt-2">
        <el-button :disabled="saving" @click="emit('close')">Hủy</el-button>
        <el-button type="primary" native-type="submit" :loading="saving">
          {{ user ? 'Lưu thay đổi' : 'Thêm tài khoản' }}
        </el-button>
      </div>
    </el-form>
  </el-dialog>
</template>
