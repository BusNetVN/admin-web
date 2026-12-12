<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <main class="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-5 py-12 text-slate-800">
    <!-- Decorative background -->
    <div class="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-indigo-200/50 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

    <section class="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/80 bg-white/80 shadow-2xl shadow-slate-300/40 backdrop-blur-xl md:grid-cols-2">
      <div class="relative flex min-h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100 px-8 py-12 md:min-h-[480px]">
        <div class="absolute h-72 w-72 rounded-full border border-indigo-300/40" />
        <div class="absolute h-52 w-52 rounded-full border border-dashed border-violet-300/60" />
        <span class="absolute left-[22%] top-[25%] text-2xl text-amber-400">✦</span>
        <span class="absolute bottom-[25%] right-[20%] text-lg text-sky-500">✧</span>
        <span class="relative bg-gradient-to-br from-indigo-500 to-violet-500 bg-clip-text text-8xl font-black tracking-[-0.1em] text-transparent drop-shadow-[0_12px_12px_rgba(99,102,241,0.2)] sm:text-9xl">404</span>
      </div>

      <div class="flex flex-col justify-center px-7 py-12 sm:px-12 md:px-14">
        <p class="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">Page not found</p>
        <h1 class="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">Oops! Trang này không tồn tại</h1>
        <p class="mt-5 leading-7 text-slate-500">Đường dẫn bạn truy cập có thể đã bị thay đổi hoặc không còn khả dụng. Hãy quay lại trang trước hoặc trở về trang chủ để tiếp tục.</p>

        <div class="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            class="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 font-semibold text-slate-600 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
            @click="router.back()"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M19 12H5m7 7-7-7 7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            Quay lại
          </button>
          <RouterLink
            to="/"
            class="inline-flex min-h-12 items-center gap-2 rounded-xl bg-indigo-600 px-5 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-indigo-500/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
          >
            Về trang chủ
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14m-7-7 7 7-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </RouterLink>
        </div>
      </div>
    </section>
  </main>
</template>
