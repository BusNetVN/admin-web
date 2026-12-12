<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Lock, UserFilled } from '@element-plus/icons-vue'

const activeRole = ref('Quản trị viên')
const roles = [{ name: 'Super Admin', description: 'Toàn quyền trên hệ thống', users: 2, type: 'Hệ thống' }, { name: 'Quản trị viên', description: 'Quản lý vận hành và tài khoản', users: 8, type: 'Tùy chỉnh' }, { name: 'Điều hành', description: 'Theo dõi hoạt động nhà xe', users: 10, type: 'Tùy chỉnh' }, { name: 'Kế toán', description: 'Quản lý thanh toán và gói dịch vụ', users: 4, type: 'Tùy chỉnh' }]
const permissions = ['Xem tổng quan', 'Quản lý nhà xe', 'Quản lý tài khoản', 'Quản lý gói dịch vụ', 'Xem báo cáo', 'Cấu hình hệ thống']
</script>

<template>
  <div class="space-y-6"><div class="flex flex-wrap items-start justify-between gap-4"><div><p class="text-sm font-semibold text-indigo-600">Tài khoản & phân quyền</p><h1 class="mt-1 text-2xl font-bold text-slate-900">Vai trò & quyền hạn</h1><p class="mt-1 text-sm text-slate-500">Thiết lập quyền truy cập theo từng nhóm người dùng.</p></div><el-button type="primary" :icon="Plus">Tạo vai trò mới</el-button></div>
      <div class="grid gap-6 lg:grid-cols-[280px_1fr]"><div class="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"><p class="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Danh sách vai trò</p><button v-for="role in roles" :key="role.name" :class="['mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition', activeRole === role.name ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50']" @click="activeRole = role.name"><span class="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-500"><el-icon><UserFilled /></el-icon></span><span class="min-w-0 flex-1"><strong class="block text-sm">{{ role.name }}</strong><small class="block text-xs text-slate-400">{{ role.users }} người dùng</small></span></button></div>
        <div class="rounded-xl border border-slate-200 bg-white shadow-sm"><div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-6"><div><h2 class="text-lg font-bold text-slate-800">{{ activeRole }}</h2><p class="mt-1 text-sm text-slate-500">Cấu hình quyền cho vai trò được chọn.</p></div><el-tag type="info" effect="plain"><el-icon class="mr-1"><Lock /></el-icon> Được bảo vệ</el-tag></div><div class="grid gap-3 p-6 sm:grid-cols-2"><label v-for="permission in permissions" :key="permission" class="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-4 hover:border-indigo-300"><el-checkbox :model-value="permission !== 'Cấu hình hệ thống' || activeRole === 'Super Admin'" /><span class="text-sm font-medium text-slate-700">{{ permission }}</span></label></div><div class="flex justify-end gap-3 border-t border-slate-100 p-5"><el-button>Hủy</el-button><el-button type="primary">Lưu thay đổi</el-button></div></div></div>
    </div>
</template>
