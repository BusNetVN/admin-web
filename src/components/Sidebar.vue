<script setup lang="ts">
import { computed, type Component } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  Collection,
  Grid,
  OfficeBuilding,
  Service,
  Setting,
  Suitcase,
  User,
} from '@element-plus/icons-vue'
import busnetvnLogo from '../assets/busnetvn-logo.png'

defineProps<{ open: boolean }>()

const emit = defineEmits<{ close: [] }>()

const route = useRoute()
const router = useRouter()

type MenuLink = {
  label: string
  path: string
}

type MenuItem =
  | (MenuLink & { icon: Component })
  | {
    label: string
    id: string
    icon: Component
    children: MenuLink[]
  }

const navigation: MenuItem[] = [
  { label: 'Tổng quan', path: '/dashboard', icon: Grid },
  {
    label: 'Nhà xe',
    id: 'company',
    icon: OfficeBuilding,
    children: [
      { label: 'Danh sách nhà xe', path: '/company' },
      { label: 'Tài khoản nhà xe', path: '/user/operators' },
      { label: 'Tuyến đường', path: '/routes' },
    ],
  },
  {
    label: 'Tài khoản & phân quyền',
    id: 'accounts',
    icon: User,
    children: [
      { label: 'Quản trị viên', path: '/accounts/admins' },
      { label: 'Quyền truy cập', path: '/access/permissions' },
      { label: 'Vai trò', path: '/access/roles' },
    ],
  },
  {
    label: 'Danh mục dùng chung',
    id: 'catalog',
    icon: Collection,
    children: [
      { label: 'Tỉnh/thành & xã/phường', path: '/catalog/locations' },
      { label: 'Điểm đón/trả chung', path: '/catalog/pickup-points' },
    ],
  },
  {
    label: 'Gói dịch vụ',
    id: 'subscriptions',
    icon: Suitcase,
    children: [
      { label: 'Danh sách gói', path: '/plans' },
      { label: 'Đăng ký của nhà xe', path: '/subscriptions' },
      { label: 'Danh sách tính năng', path: '/features' },
    ],
  },
  { label: 'Hỗ trợ', path: '/support', icon: Service },
  {
    label: 'Hệ thống',
    id: 'system',
    icon: Setting,
    children: [
      { label: 'Nhật ký quản trị', path: '/system/audit-logs' },
      { label: 'Cài đặt chung', path: '/settings' },
    ],
  },
]

const hasPage = (path: string) => router.resolve(path).name !== 'not-found'
const visibleMenu = computed(() => navigation.map(item =>
  'children' in item ? { ...item, children: item.children.filter(child => hasPage(child.path)) } : item
).filter(item => 'children' in item ? item.children.length > 0 : hasPage(item.path)))

const menuPaths = navigation.flatMap((item) =>
  'children' in item ? item.children.map((child) => child.path) : [item.path],
)

// Ưu tiên đường dẫn cụ thể nhất nếu nhiều mục cùng khớp.
menuPaths.sort((first, second) => second.length - first.length)

const activeMenu = computed(
  () =>
    menuPaths.find(
      (path) => route.path === path || route.path.startsWith(`${path}/`),
    ) ?? '',
)

async function selectMenu(path: string) {
  if (path !== route.path) {
    const failure = await router.push(path)

    if (failure) return
  }

  emit('close')
}
</script>

<template>
  <aside id="admin-sidebar" :class="[
    'fixed inset-y-0 left-0 z-20 flex w-[270px] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform md:static md:translate-x-0 md:shadow-none',
    open
      ? 'visible translate-x-0'
      : 'invisible -translate-x-full md:visible',
  ]">
    <div class="flex shrink-0 items-center justify-center px-6 py-7">
      <RouterLink to="/dashboard" @click="emit('close')">
        <img :src="busnetvnLogo" alt="BusNetVN" class="block h-auto w-40" />
      </RouterLink>
    </div>

    <nav class="min-h-0 flex-1 overflow-y-auto pb-4" aria-label="Menu quản trị">
      <el-menu :default-active="activeMenu" unique-opened class="busnet-menu" @select="selectMenu">
        <template v-for="item in visibleMenu" :key="'id' in item ? item.id : item.path">
          <el-sub-menu v-if="'children' in item" :index="item.id">
            <template #title>
              <el-icon>
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.label }}</span>
            </template>

            <el-menu-item v-for="child in item.children" :key="child.path" :index="child.path">
              {{ child.label }}
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item v-else :index="item.path">
            <el-icon>
              <component :is="item.icon" />
            </el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </nav>

    <div class="shrink-0 border-t border-slate-100 px-6 py-5">
      <div class="flex items-center gap-2.5">
        <span
          class="grid size-8 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-extrabold text-indigo-700">
          JD
        </span>
        <span class="min-w-0 flex-1">
          <strong class="block truncate text-xs text-slate-700">John Doe</strong>
          <small class="block truncate text-[11px] text-slate-500">
            Quản trị viên
          </small>
        </span>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.busnet-menu {
  border-right: 0;
}

.busnet-menu :deep(.el-menu-item),
.busnet-menu :deep(.el-sub-menu__title) {
  height: 44px;
  margin: 3px 12px;
  border-radius: 9px;
  color: #475569;
  font-weight: 600;
}

.busnet-menu :deep(.el-sub-menu .el-menu-item) {
  min-width: 0;
  height: 40px;
  font-size: 13px;
  font-weight: 500;
}

.busnet-menu :deep(.el-menu-item:hover),
.busnet-menu :deep(.el-sub-menu__title:hover),
.busnet-menu :deep(.el-menu-item.is-active) {
  color: #4338ca;
  background: #eef2ff;
}

.busnet-menu :deep(.el-menu-item.is-active) {
  box-shadow: inset 3px 0 #4f46e5;
}

.busnet-menu :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: #4338ca;
}
</style>
