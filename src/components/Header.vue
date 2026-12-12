<script setup lang="ts">
import { computed } from 'vue'
import { ArrowDown, Bell, Menu } from '@element-plus/icons-vue'
import { session } from '../features/auth/stores/authSession'

defineEmits<{ openSidebar: [] }>()

const displayName = computed(() => session.value?.user.full_name || session.value?.user.username || 'Tài khoản')
const initials = computed(() => {
  const parts = displayName.value.split(/\s+/).filter(Boolean)
  const letters = parts.length >= 2
    ? `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`
    : displayName.value.slice(0, 2)
  return letters.toUpperCase()
})
</script>

<template>
  <header class="flex h-[76px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-[clamp(18px,4vw,58px)]">
    <el-button text class="md:hidden" aria-label="Mở menu" @click="$emit('openSidebar')">
      <el-icon :size="21"><Menu /></el-icon>
    </el-button>
    <div class="mr-auto flex items-center gap-2.5 text-[13px] text-slate-400">
      <span>BusNetVN</span><b class="font-normal text-slate-300">/</b><strong class="font-semibold text-slate-700">Tổng quan</strong>
    </div>
    <div class="flex items-center gap-3">
      <el-badge is-dot class="mr-2"><el-button text aria-label="Thông báo"><el-icon :size="18"><Bell /></el-icon></el-button></el-badge>
      <el-dropdown>
        <button class="flex items-center gap-2 border-0 bg-transparent text-xs text-slate-700" aria-label="Mở hồ sơ">
          <span class="grid size-[29px] place-items-center rounded-full bg-indigo-100 text-[10px] font-extrabold text-indigo-700">{{ initials }}</span>
          <span class="hidden sm:inline">{{ displayName }}</span><el-icon class="hidden text-slate-400 sm:inline"><ArrowDown /></el-icon>
        </button>
        <template #dropdown><el-dropdown-menu><el-dropdown-item>Hồ sơ cá nhân</el-dropdown-item><el-dropdown-item>Đăng xuất</el-dropdown-item></el-dropdown-menu></template>
      </el-dropdown>
    </div>
  </header>
</template>
