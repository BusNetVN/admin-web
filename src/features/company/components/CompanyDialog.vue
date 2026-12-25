<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { apiErrorMessage } from '../../../lib/apiResponse'

import { createCompany, updateCompany } from '../services/companyService'
import type { CompanyRequest } from '../types/companyRequest.type'
import type { CompanyResponse } from '../types/companyResponse.type'

type TextKey = Exclude<keyof CompanyRequest, 'organization_type' | 'is_active'>

interface TextField {
  prop: TextKey
  label: string
  max: number
  required?: boolean
  full?: boolean
  textarea?: boolean
}

const props = defineProps<{
  modelValue: boolean
  mode: 'create' | 'edit' | 'view'
  company: CompanyResponse | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [company: CompanyResponse]
}>()

// Độ dài tối đa lấy theo [MaxLength] của entity
const sections: { title: string; fields: TextField[] }[] = [
  {
    title: 'Thông tin đăng ký',
    fields: [
      { prop: 'code', label: 'Mã nhà xe', max: 32, required: true },
      { prop: 'display_name', label: 'Tên hiển thị', max: 255, required: true },
      { prop: 'legal_name', label: 'Tên pháp lý', max: 255, required: true, full: true },
      { prop: 'tax_code', label: 'Mã số thuế', max: 20 },
      { prop: 'registered_address', label: 'Địa chỉ đăng ký', max: 500, full: true, textarea: true },
    ],
  },
  {
    title: 'Người đại diện',
    fields: [
      { prop: 'representative_name', label: 'Họ và tên', max: 150 },
      { prop: 'representative_title', label: 'Chức danh', max: 100 },
    ],
  },
  {
    title: 'Thông tin liên hệ',
    fields: [
      { prop: 'contact_phone', label: 'Số điện thoại', max: 30 },
      { prop: 'contact_email', label: 'Email', max: 254 },
      { prop: 'contact_address', label: 'Địa chỉ liên hệ', max: 500, full: true, textarea: true },
    ],
  },
]

const organizationTypes = [
  { label: 'Doanh nghiệp', value: 'enterprise' },
  { label: 'Hộ kinh doanh', value: 'household_business' },
  { label: 'Hợp tác xã', value: 'cooperative' },
]

const formRef = ref<FormInstance>()
const submitting = ref(false)
const form = reactive<CompanyRequest>(toPayload(null))
const isView = computed(() => props.mode === 'view')

const rules: FormRules<CompanyRequest> = {}
for (const { fields } of sections) {
  for (const { prop, label, max, required } of fields) {
    rules[prop] = [
      ...(required
        ? [{ required: true, whitespace: true, message: `Vui lòng nhập ${label.toLowerCase()}`, trigger: 'blur' }]
        : []),
      { max, message: `${label} tối đa ${max} ký tự`, trigger: 'blur' },
    ]
  }
}
rules.contact_email = [
  { type: 'email', message: 'Email không hợp lệ', trigger: 'blur' },
  { max: 254, message: 'Email tối đa 254 ký tự', trigger: 'blur' },
]

const title = computed(() => ({
  create: 'Thêm nhà xe',
  edit: 'Cập nhật nhà xe',
  view: 'Thông tin nhà xe',
}[props.mode]))

watch(
  () => [props.modelValue, props.company, props.mode] as const,
  ([visible, company]) => {
    if (!visible) return
    Object.assign(form, toPayload(company))
    formRef.value?.clearValidate()
  },
  { immediate: true },
)

// Chỉ lấy các trường được phép sửa, không kéo theo id, uuid, created_at...
function toPayload(company: CompanyResponse | null): CompanyRequest {
  return {
    code: company?.code ?? '',
    legal_name: company?.legal_name ?? '',
    display_name: company?.display_name ?? '',
    organization_type: company?.organization_type ?? null,
    tax_code: company?.tax_code ?? '',
    registered_address: company?.registered_address ?? '',
    representative_name: company?.representative_name ?? '',
    representative_title: company?.representative_title ?? '',
    contact_phone: company?.contact_phone ?? '',
    contact_email: company?.contact_email ?? '',
    contact_address: company?.contact_address ?? '',
    is_active: company?.is_active ?? false,
  }
}

// Cắt khoảng trắng, chuyển chuỗi rỗng thành null cho các trường nullable
function normalize(): CompanyRequest {
  const clean = (value: string | null) => value?.trim() || null
  return {
    code: form.code.trim(),
    legal_name: form.legal_name.trim(),
    display_name: form.display_name.trim(),
    organization_type: form.organization_type || null,
    tax_code: clean(form.tax_code),
    registered_address: clean(form.registered_address),
    representative_name: clean(form.representative_name),
    representative_title: clean(form.representative_title),
    contact_phone: clean(form.contact_phone),
    contact_email: clean(form.contact_email),
    contact_address: clean(form.contact_address),
    is_active: form.is_active,
  }
}

function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleString('vi-VN') : '—'
}

function close() {
  emit('update:modelValue', false)
}

async function submit() {
  if (submitting.value) return
  if (isView.value) {
    close()
    return
  }

  submitting.value = true
  try {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    const company = normalize()
    let saved: CompanyResponse
    if (props.mode === 'edit') {
      const uuid = props.company?.uuid
      if (!uuid) {
        ElMessage.error('Không thể cập nhật nhà xe chưa có UUID trên hệ thống.')
        return
      }
      saved = await updateCompany(uuid, company)
    } else {
      saved = await createCompany(company)
    }
    emit('saved', saved)
    close()
  } catch (error) {
    ElMessage.error(apiErrorMessage(error, 'Không thể lưu nhà xe. Vui lòng thử lại.'))
  } finally {
    submitting.value = false
  }
}

// Mã nhà xe luôn là chữ thường, kể cả khi gõ, dán hoặc nạp dữ liệu cũ
watch(
  () => form.code,
  (code) => {
    form.code = code.toLowerCase()
  },
)
</script>

<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    width="min(720px, calc(100vw - 32px))"
    top="5vh"
    :close-on-click-modal="!submitting"
    :close-on-press-escape="!submitting"
    :show-close="!submitting"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
    @closed="formRef?.clearValidate()"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      :disabled="isView || submitting"
      label-position="top"
      class="max-h-[70vh] overflow-y-auto overflow-x-hidden pr-2"
      @submit.prevent="submit"
    >
      <section v-for="(section, index) in sections" :key="section.title">
        <h3 class="mb-3 text-base font-semibold">{{ section.title }}</h3>
        <div class="grid gap-x-5 sm:grid-cols-2">
          <el-form-item v-if="index === 0" label="Loại đơn vị" prop="organization_type" class="sm:col-span-2">
            <el-select v-model="form.organization_type" class="w-full" placeholder="Chọn loại đơn vị" clearable>
              <el-option v-for="item in organizationTypes" :key="item.value" v-bind="item" />
            </el-select>
          </el-form-item>

          <el-form-item
            v-for="field in section.fields"
            :key="field.prop"
            :label="field.label"
            :prop="field.prop"
            :class="{ 'sm:col-span-2': field.full }"
          >
            <el-input
              v-model="form[field.prop]"
              :type="field.textarea ? 'textarea' : 'text'"
              :maxlength="field.max"
              :show-word-limit="field.textarea && !isView"
              :placeholder="isView ? '—' : `Nhập ${field.label.toLowerCase()}`"
            />
          </el-form-item>
        </div>
      </section>

      <el-form-item label="Trạng thái" prop="is_active">
        <el-switch v-model="form.is_active" active-text="Đang hoạt động" inactive-text="Chưa kích hoạt" />
      </el-form-item>

      <el-descriptions v-if="isView && company" title="Thông tin hệ thống" :column="1" border>
        <el-descriptions-item label="UUID">{{ company.uuid || '—' }}</el-descriptions-item>
        <el-descriptions-item label="Ngày tạo">{{ formatDate(company.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="Cập nhật lần cuối">{{ formatDate(company.updated_at) }}</el-descriptions-item>
      </el-descriptions>
    </el-form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button :disabled="submitting" @click="close">{{ isView ? 'Đóng' : 'Hủy' }}</el-button>
        <el-button v-if="!isView" type="primary" :loading="submitting" @click="submit">
          {{ mode === 'create' ? 'Thêm nhà xe' : 'Lưu thay đổi' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
