<script setup lang="ts">
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import Header from '../components/Header.vue'
import Sidebar from '../components/Sidebar.vue'

const sidebarOpen = ref(false)
</script>

<template>
  <div class="flex h-dvh overflow-hidden bg-slate-50 text-slate-900">
    <button
      v-if="sidebarOpen"
      type="button"
      aria-label="Đóng menu"
      class="fixed inset-0 z-10 bg-slate-900/35 md:hidden"
      @click="sidebarOpen = false"
    ></button>

    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <section class="flex min-w-0 flex-1 flex-col">
      <div class="shrink-0">
        <Header @open-sidebar="sidebarOpen = true" />
      </div>

      <main
        class="min-h-0 flex-1 overflow-y-auto px-5 py-5 "
      >
        <RouterView v-slot="{ Component, route }">
          <KeepAlive>
            <component :is="Component" :key="route.name" />
          </KeepAlive>
        </RouterView>
        <slot />
      </main>
    </section>
  </div>
</template>
