<script setup lang="ts">
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import Header from '../components/Header.vue'
import Sidebar from '../components/Sidebar.vue'

const sidebarOpen = ref(false)

</script>

<template>
  <div class="flex min-h-screen bg-slate-50 text-slate-900">
    <div v-if="sidebarOpen" class="fixed inset-0 z-10 bg-slate-900/35 md:hidden" @click="sidebarOpen = false" />

    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <section class="min-w-0 flex-1">
      <Header @open-sidebar="sidebarOpen = true" />
      <main class="admin-content">
        <RouterView v-slot="{ Component }">
          <KeepAlive>
            <component :is="Component" />
          </KeepAlive>
        </RouterView>
        <slot />
      </main>
    </section>
  </div>
</template>

<style scoped>
.admin-layout { min-height: 100vh; display: flex; color: #172033; background: #f8fafc; }
.admin-sidebar { z-index: 20; display: flex; width: 258px; flex-shrink: 0; flex-direction: column; padding: 28px 16px 18px; border-right: 1px solid #e5e7eb; background: #fff; }
.admin-sidebar__top { display: flex; align-items: center; justify-content: space-between; padding: 0 12px 45px; }
.admin-brand { display: inline-flex; align-items: center; gap: 10px; color: #172033; font-size: 16px; font-weight: 750; }
.admin-brand:hover { background: transparent; }
.admin-brand__mark { display: grid; width: 32px; height: 32px; place-items: center; border-radius: 10px; color: #fff; background: #4f46e5; font-weight: 800; }
.admin-sidebar__label { padding: 0 12px; color: #94a3b8; font-size: 10px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
.admin-nav { display: grid; gap: 5px; margin-top: 13px; }
.admin-nav__item { display: flex; align-items: center; gap: 13px; padding: 11px 12px; border-radius: 9px; color: #64748b; font-size: 13px; font-weight: 600; }
.admin-nav__item:hover, .admin-nav__item.router-link-active { color: #4338ca; background: #eef2ff; }
.admin-nav__item svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.8; }
.admin-sidebar__bottom { margin-top: auto; padding: 16px 6px 0; border-top: 1px solid #f1f5f9; }
.admin-user { display: flex; align-items: center; gap: 10px; }
.admin-user__avatar { display: grid; width: 32px; height: 32px; flex: 0 0 auto; place-items: center; border-radius: 50%; color: #4338ca; background: #e0e7ff; font-size: 10px; font-weight: 800; }
.admin-user__details { min-width: 0; flex: 1; }
.admin-user__details strong, .admin-user__details small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.admin-user__details strong { color: #334155; font-size: 12px; }
.admin-user__details small { color: #94a3b8; font-size: 11px; }
.icon-button { position: relative; border: 0; padding: 5px; color: #94a3b8; background: transparent; cursor: pointer; font-size: 17px; }
.icon-button:hover { color: #4338ca; background: #f8fafc; }
.admin-sidebar__close, .admin-header__menu { display: none; }
.admin-layout__main { min-width: 0; flex: 1; }
.admin-header { height: 76px; display: flex; align-items: center; justify-content: space-between; padding: 0 clamp(24px, 4vw, 58px); border-bottom: 1px solid #e5e7eb; background: #fff; }
.admin-header__crumbs { display: flex; align-items: center; gap: 10px; color: #94a3b8; font-size: 13px; }
.admin-header__crumbs b { color: #cbd5e1; font-weight: 400; }.admin-header__crumbs strong { color: #334155; font-weight: 650; }
.admin-header__actions { display: flex; align-items: center; gap: 18px; }.notification-dot { position: absolute; top: 4px; right: 3px; width: 5px; height: 5px; border: 1px solid white; border-radius: 50%; background: #ef4444; }
.admin-header__profile { display: flex; align-items: center; gap: 9px; border: 0; color: #334155; background: transparent; font-size: 12px; cursor: pointer; }.admin-header__profile .admin-user__avatar { width: 29px; height: 29px; }.chevron { color: #94a3b8; font-size: 16px; }
.admin-content { min-height: calc(100vh - 76px); padding: clamp(24px, 4vw, 58px); }
.admin-layout__backdrop { display: none; }
@media (max-width: 720px) { .admin-sidebar { position: fixed; inset: 0 auto 0 0; transform: translateX(-100%); transition: transform .2s ease; box-shadow: 16px 0 40px rgba(15, 23, 42, .12); }.admin-sidebar--open { transform: translateX(0); }.admin-sidebar__close, .admin-header__menu { display: block; }.admin-layout__backdrop { position: fixed; z-index: 10; inset: 0; display: block; background: rgba(15, 23, 42, .35); }.admin-header { gap: 12px; padding: 0 18px; }.admin-header__crumbs { margin-right: auto; }.admin-header__profile span:not(.admin-user__avatar), .admin-header__profile .chevron { display: none; }.admin-content { padding: 24px 18px; } }
</style>
