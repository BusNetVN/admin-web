<script setup lang="ts">
import { RouterLink } from 'vue-router'
import busnetvnLogo from '../assets/busnetvn-logo.png'
</script>

<template>
  <main class="grid min-h-screen bg-slate-50 text-slate-900 md:grid-cols-[0.9fr_1.1fr]">
    <!-- Cột thương hiệu (ẩn trên mobile) -->
    <section
      class="relative isolate hidden overflow-hidden bg-blue-950 px-[clamp(36px,6vw,96px)] py-10 text-white md:flex md:flex-col md:justify-between"
      aria-label="Giới thiệu BusNetVN"
    >
      <!-- Lưới mờ -->
      <div
        class="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.18)_1px,transparent_1px)] bg-[size:44px_44px] opacity-20 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
      />
      <!-- Hai vầng sáng -->
      <div class="absolute -right-20 -top-36 -z-10 size-80 rounded-full bg-indigo-600 opacity-80 blur-sm" />
      <div class="absolute -bottom-40 -left-32 -z-10 size-80 rounded-full bg-cyan-600 opacity-80 blur-sm" />

      <RouterLink class="inline-flex w-fit items-center hover:bg-transparent" to="/">
        <img :src="busnetvnLogo" alt="BusNetVN" class="h-auto w-44 object-contain object-left brightness-0 invert" />
      </RouterLink>

      <div class="my-auto max-w-[520px] py-20">
        <p class="mb-5 text-sm font-semibold text-indigo-300">Nền tảng vận hành nhà xe</p>
        <h1 class="max-w-[560px] text-[clamp(38px,4vw,62px)] font-semibold leading-[1.05] tracking-[-.04em]">
          Vận hành nhà xe thông minh, kết nối mọi hành trình.
        </h1>
        <p class="mt-6 max-w-[440px] text-[17px] leading-[1.7] text-indigo-200">
          Quản lý tuyến xe, chuyến đi, tài xế và hành khách trên một nền tảng duy nhất.
        </p>
      </div>
    </section>

    <!-- Cột nội dung: form được đặt vào slot -->
    <section class="flex min-h-screen flex-col justify-center px-6 py-12 sm:px-8 md:px-[clamp(32px,8vw,132px)]">
      <div class="m-auto w-full max-w-[420px]">
        <RouterLink class="mb-12 inline-flex items-center hover:bg-transparent md:hidden" to="/">
          <img :src="busnetvnLogo" alt="BusNetVN" class="h-auto w-44 object-contain object-left" />
        </RouterLink>
        <slot />
      </div>
      <p class="mt-8 text-center text-xs text-slate-400">
        © {{ new Date().getFullYear() }} BusNetVN. Hệ thống quản lý nhà xe.
      </p>
    </section>
  </main>
</template>