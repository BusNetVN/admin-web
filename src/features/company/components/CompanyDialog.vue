<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

export interface Company {
  name: string
  code: string
  representative: string
  phone: string
  province: string
  buses: number
  plan: string
  status: string
}

const props = defineProps<{
  modelValue: boolean
  mode: 'create' | 'edit' | 'view'
  company: Company | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  save: [company: Company]
}>()

const formRef = ref<FormInstance>()
const form = reactive<Company>(createEmptyCompany())
const rules: FormRules<Company> = {
  name: [{ required: true, message: 'Vui lòng nhập tên nhà xe', trigger: 'blur' }],
  code: [{ required: true, message: 'Vui lòng nhập mã nhà xe', trigger: 'blur' }],
  representative: [{ required: true, message: 'Vui lòng nhập người đại diện', trigger: 'blur' }],
  phone: [
    { required: true, message: 'Vui lòng nhập số điện thoại', trigger: 'blur' },
    { pattern: /^[0-9+\s().-]{9,16}$/, message: 'Số điện thoại không hợp lệ', trigger: 'blur' },
  ],
  province: [{ required: true, message: 'Vui lòng nhập tỉnh/thành phố', trigger: 'blur' }],
  buses: [{ type: 'number', min: 0, message: 'Số xe không được nhỏ hơn 0', trigger: 'change' }],
}

const title = computed(() => ({
  create: 'Thêm nhà xe',
  edit: 'Cập nhật nhà xe',
  view: 'Thông tin nhà xe',
}[props.mode]))

watch(
  () => [props.modelValue, props.company, props.mode] as const,
  ([visible, company]) => {
    if (!visible) return
    Object.assign(form, company ? { ...company } : createEmptyCompany())
    formRef.value?.clearValidate()
  },
  { immediate: true },
)

function createEmptyCompany(): Company {
  return {
    name: '',
    code: '',
    representative: '',
    phone: '',
    province: '',
    buses: 0,
    plan: 'Standard',
    status: 'Chờ kích hoạt',
  }
}

function close() {
  emit('update:modelValue', false)
}

async function submit() {
  if (props.mode === 'view') {
    close()
    return
  }

  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  emit('save', { ...form })
  close()
}
</script>

<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    width="min(680px, calc(100vw - 32px))"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
    @closed="formRef?.clearValidate()"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent="submit">
      <div class="grid gap-x-5 sm:grid-cols-2">
        <el-form-item label="Tên nhà xe" prop="name" class="sm:col-span-2">
          <el-input v-model="form.name" placeholder="Nhập tên nhà xe" :disabled="mode === 'view'" />
        </el-form-item>
        <el-form-item label="Mã nhà xe" prop="code">
          <el-input v-model="form.code" placeholder="Ví dụ: BTV-000127" :disabled="mode === 'view'" />
        </el-form-item>
        <el-form-item label="Người đại diện" prop="representative">
          <el-input v-model="form.representative" placeholder="Nhập họ tên" :disabled="mode === 'view'" />
        </el-form-item>
        <el-form-item label="Số điện thoại" prop="phone">
          <el-input v-model="form.phone" placeholder="Nhập số điện thoại" :disabled="mode === 'view'" />
        </el-form-item>
        <el-form-item label="Tỉnh / thành phố" prop="province">
          <el-input v-model="form.province" placeholder="Nhập tỉnh/thành phố" :disabled="mode === 'view'" />
        </el-form-item>
        <el-form-item label="Số lượng xe" prop="buses">
          <el-input-number v-model="form.buses" :min="0" class="!w-full" :disabled="mode === 'view'" />
        </el-form-item>
        <el-form-item label="Gói dịch vụ" prop="plan">
          <el-select v-model="form.plan" class="w-full" :disabled="mode === 'view'">
            <el-option label="Trial" value="Trial" />
            <el-option label="Standard" value="Standard" />
            <el-option label="Premium" value="Premium" />
          </el-select>
        </el-form-item>
        <el-form-item label="Trạng thái" prop="status" class="sm:col-span-2">
          <el-select v-model="form.status" class="w-full" :disabled="mode === 'view'">
            <el-option label="Đang hoạt động" value="Đang hoạt động" />
            <el-option label="Chờ kích hoạt" value="Chờ kích hoạt" />
            <el-option label="Tạm khóa" value="Tạm khóa" />
          </el-select>
        </el-form-item>
      </div>
    </el-form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="close">{{ mode === 'view' ? 'Đóng' : 'Hủy' }}</el-button>
        <el-button v-if="mode !== 'view'" type="primary" @click="submit">
          {{ mode === 'create' ? 'Thêm nhà xe' : 'Lưu thay đổi' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
