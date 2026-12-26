<template>
  <div
    class="min-h-dvh w-full flex items-center justify-center p-4 sm:p-6 font-sans transition-colors"
    :style="{ backgroundColor: 'var(--color-surface-secondary)' }"
  >
    <div
      class="w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border grid grid-cols-1 md:grid-cols-12"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
    >
      <!-- LEFT NAVY BRAND PANEL (SPINDO) -->
      <div
        class="md:col-span-5 p-7 sm:p-9 flex flex-col justify-between text-white"
        style="background: linear-gradient(160deg, #0b1e44 0%, #102a5c 60%, #15346d 100%);"
      >
        <div>
          <div class="flex items-center gap-3.5 mb-8">
            <div class="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md flex-shrink-0">
              <img src="/icon-192.png" alt="SPINDO" class="w-full h-full object-contain" />
            </div>
            <div>
              <div class="text-base font-bold tracking-tight leading-tight">SIKUTA Gen 1</div>
              <div class="text-xs text-blue-200/80 mt-0.5">Plant 7 • Pengendalian Stok</div>
            </div>
          </div>

          <h1 class="text-2xl sm:text-[26px] font-bold leading-snug tracking-tight">
            Selamat Datang Di Aplikasi SIKUTA Gen 1.
          </h1>
          <p class="mt-3.5 text-xs sm:text-sm text-blue-100/80 leading-relaxed">
            Sistem pencatatan stok pipa, mutasi muat &amp; penerimaan, transfer blok, dan stock opname
            PT Steel Pipe Industry of Indonesia Tbk.
          </p>
        </div>

        <div class="mt-8 pt-5 border-t border-white/15 text-[11px] text-blue-200/75 leading-relaxed">
          Akses dibatasi khusus menggunakan akun Google resmi gudang:
          <div class="font-mono text-white/95 font-semibold mt-0.5">{{ allowedEmail }}</div>
        </div>
      </div>

      <!-- RIGHT LOGIN PANEL -->
      <div class="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
        <div class="flex items-start justify-between gap-3 mb-6">
          <div>
            <h2 class="text-xl sm:text-2xl font-bold" :style="{ color: 'var(--color-text-primary)' }">
              Masuk ke akun Anda
            </h2>
            <p class="text-xs sm:text-sm mt-1" :style="{ color: 'var(--color-text-secondary)' }">
              Login dengan akun Google resmi gudang untuk membuka aplikasi.
            </p>
          </div>

          <button
            @click="toggleTheme"
            type="button"
            class="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer flex-shrink-0"
            :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            title="Ganti Tema"
          >
            <svg v-if="themeMode === 'dark'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>
        </div>

        <!-- ERROR BANNER -->
        <div
          v-if="errorMessage"
          class="mb-5 p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5"
          :style="{
            backgroundColor: 'var(--color-danger-bg)',
            borderColor: 'var(--color-danger-border)',
            color: 'var(--color-danger-text)'
          }"
        >
          <span class="font-bold mt-0.5">⚠</span>
          <div class="leading-relaxed">
            <div class="font-semibold">{{ errorTitle }}</div>
            <div class="mt-0.5 opacity-90">{{ errorMessage }}</div>
          </div>
        </div>

        <!-- INFO BOX: REQUIRED ACCOUNT -->
        <div
          class="mb-6 p-4 rounded-xl border text-xs space-y-1.5"
          :style="{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-secondary)'
          }"
        >
          <div class="font-semibold" :style="{ color: 'var(--color-text-primary)' }">
            Akun Google yang Diizinkan
          </div>
          <div class="font-mono text-xs sm:text-sm font-semibold" style="color: #E53935;">
            {{ allowedEmail }}
          </div>
          <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
            Akun Google lain akan otomatis ditolak oleh sistem keamanan.
          </p>
        </div>

        <!-- GOOGLE SIGN-IN BUTTON -->
        <a
          href="/api/auth/google"
          class="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-3 shadow-md transition-all active:scale-[0.98] hover:opacity-95"
          style="background-color: #C62828;"
        >
          <span class="w-6 h-6 rounded-full bg-white flex items-center justify-center flex-shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          </span>
          <span>Masuk dengan Google</span>
        </a>

        <p class="mt-6 text-[11px] text-center" :style="{ color: 'var(--color-text-tertiary)' }">
          Hanya petugas dan administrator gudang Plant 7 yang berwenang yang dapat masuk.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { useTheme } from '~/composables/useTheme'

definePageMeta({
  layout: false
})

const route = useRoute()
const { allowedEmail } = useAuth()
const { themeMode, toggleTheme } = useTheme()

const errorCode = computed(() => String(route.query.error || ''))
const attemptedEmail = computed(() => String(route.query.email || ''))

const errorTitle = computed(() => {
  if (errorCode.value === 'unauthorized') return 'Akses Ditolak'
  if (errorCode.value === 'not_configured') return 'Google OAuth Belum Dikonfigurasi'
  if (errorCode.value === 'access_denied') return 'Login Dibatalkan'
  return 'Gagal Masuk dengan Google'
})

const errorMessage = computed(() => {
  if (!errorCode.value) return ''
  if (errorCode.value === 'unauthorized') {
    const who = attemptedEmail.value ? ` (${attemptedEmail.value})` : ''
    return `Akun Google tersebut${who} tidak memiliki izin. Silakan login menggunakan ${allowedEmail.value}.`
  }
  if (errorCode.value === 'not_configured') {
    return 'Variabel GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum ditambahkan di Cloudflare Pages.'
  }
  if (errorCode.value === 'access_denied') {
    return 'Proses login Google dibatalkan. Silakan coba lagi.'
  }
  if (errorCode.value === 'invalid_state') {
    return 'Sesi verifikasi kedaluwarsa. Silakan klik tombol Masuk dengan Google lagi.'
  }
  return 'Terjadi kendala saat memverifikasi akun Google. Silakan coba lagi.'
})
</script>
