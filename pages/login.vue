<template>
  <div
    class="relative min-h-dvh w-full flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden font-sans transition-colors duration-300"
    :style="{ backgroundColor: isDark ? '#090d16' : '#f4f6f9' }"
  >
    <!-- SUBTLE INDUSTRIAL GRID & RADIAL GLOW BACKGROUND -->
    <div
      class="pointer-events-none absolute inset-0 opacity-60"
      :style="{
        backgroundImage: isDark
          ? 'radial-gradient(circle at 18% 15%, rgba(229,57,53,0.18), transparent 42%), radial-gradient(circle at 85% 85%, rgba(59,130,246,0.12), transparent 45%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)'
          : 'radial-gradient(circle at 18% 15%, rgba(229,57,53,0.10), transparent 45%), radial-gradient(circle at 85% 85%, rgba(17,24,39,0.06), transparent 45%), linear-gradient(to right, rgba(17,24,39,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,24,39,0.04) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 36px 36px, 36px 36px'
      }"
    />

    <!-- TOP-RIGHT THEME SWITCHER -->
    <div class="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
      <button
        @click="toggleTheme"
        type="button"
        class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium backdrop-blur-md transition-all cursor-pointer shadow-xs hover:scale-[1.02]"
        :style="{
          backgroundColor: isDark ? 'rgba(30,41,59,0.75)' : 'rgba(255,255,255,0.85)',
          borderColor: 'var(--color-border-primary)',
          color: 'var(--color-text-secondary)'
        }"
      >
        <svg v-if="isDark" class="w-3.5 h-3.5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <svg v-else class="w-3.5 h-3.5 text-slate-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
        <span>{{ isDark ? 'Terang' : 'Gelap' }}</span>
      </button>
    </div>

    <!-- MAIN FLOATING CARD (CENTERED SINGLE-COLUMN MODERN DESIGN) -->
    <div
      class="relative z-10 w-full max-w-[430px] rounded-3xl overflow-hidden border shadow-[0_24px_60px_-15px_rgba(0,0,0,0.16)] backdrop-blur-xl transition-all"
      :style="{
        backgroundColor: isDark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.96)',
        borderColor: isDark ? 'rgba(148,163,184,0.16)' : 'rgba(17,24,39,0.08)'
      }"
    >
      <!-- TOP SIGNATURE SPINDO RED-CHARCOAL ACCENT STRIP -->
      <div class="h-1.5 w-full" style="background: linear-gradient(90deg, #E53935 0%, #B71C1C 55%, #111827 100%);" />

      <div class="px-6 pt-8 pb-7 sm:px-9 sm:pt-10 sm:pb-9">
        <!-- LOGO & STATUS PILL -->
        <div class="flex flex-col items-center text-center">
          <div
            class="w-20 h-20 rounded-2xl bg-white p-2.5 flex items-center justify-center shadow-lg border mb-4"
            :style="{ borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(229,57,53,0.14)' }"
          >
            <img src="/icon-192.png" alt="SPINDO" class="w-full h-full object-contain" />
          </div>

          <div
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase mb-3 border"
            :style="{
              backgroundColor: isDark ? 'rgba(229,57,53,0.12)' : '#fef2f2',
              borderColor: isDark ? 'rgba(229,57,53,0.28)' : '#fecaca',
              color: isDark ? '#fca5a5' : '#b91c1c'
            }"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Plant 7 Gresik • Live Cloud</span>
          </div>

          <h1
            class="text-2xl sm:text-[26px] font-extrabold tracking-tight leading-tight"
            :style="{ color: 'var(--color-text-primary)' }"
          >
            SIKUTA Gen 1
          </h1>
          <p
            class="mt-1.5 text-xs sm:text-sm leading-relaxed max-w-xs"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            Selamat Datang Di Aplikasi Inventaris Gudang Pipa PT Steel Pipe Industry of Indonesia Tbk.
          </p>
        </div>

        <!-- 3 MINI CAPABILITY CHIPS -->
        <div class="mt-6 grid grid-cols-3 gap-2 text-center">
          <div
            class="py-2 px-1.5 rounded-xl border text-[11px] font-medium"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-secondary)',
              color: 'var(--color-text-secondary)'
            }"
          >
            <div class="text-sm mb-0.5">📦</div>
            <div>Cek Stok</div>
          </div>
          <div
            class="py-2 px-1.5 rounded-xl border text-[11px] font-medium"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-secondary)',
              color: 'var(--color-text-secondary)'
            }"
          >
            <div class="text-sm mb-0.5">🚚</div>
            <div>Muat &amp; Terima</div>
          </div>
          <div
            class="py-2 px-1.5 rounded-xl border text-[11px] font-medium"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-secondary)',
              color: 'var(--color-text-secondary)'
            }"
          >
            <div class="text-sm mb-0.5">📋</div>
            <div>Opname</div>
          </div>
        </div>

        <!-- ERROR BANNER -->
        <div
          v-if="errorMessage"
          class="mt-5 p-3.5 rounded-2xl border text-xs flex items-start gap-2.5"
          :style="{
            backgroundColor: 'var(--color-danger-bg)',
            borderColor: 'var(--color-danger-border)',
            color: 'var(--color-danger-text)'
          }"
        >
          <span class="font-bold text-sm leading-none mt-0.5">⚠</span>
          <div class="leading-relaxed">
            <div class="font-bold">{{ errorTitle }}</div>
            <div class="mt-0.5 opacity-95">{{ errorMessage }}</div>
          </div>
        </div>

        <!-- RESTRICTED ACCESS CARD -->
        <div
          class="mt-6 p-3.5 rounded-2xl border flex items-center gap-3"
          :style="{
            backgroundColor: isDark ? 'rgba(30,41,59,0.55)' : '#f8fafc',
            borderColor: 'var(--color-border-primary)'
          }"
        >
          <div
            class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            :style="{
              backgroundColor: isDark ? 'rgba(229,57,53,0.16)' : '#fee2e2',
              color: '#E53935'
            }"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div class="min-w-0 flex-1">
            <div class="text-[11px] font-medium" :style="{ color: 'var(--color-text-tertiary)' }">
              Khusus Akun Google Terdaftar
            </div>
            <div class="text-xs sm:text-[13px] font-mono font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
              {{ allowedEmail }}
            </div>
          </div>
        </div>

        <!-- GOOGLE SIGN-IN CTA BUTTON -->
        <a
          href="/api/auth/google"
          class="group mt-5 w-full py-3.5 px-5 rounded-2xl font-semibold text-sm text-white flex items-center justify-between shadow-lg transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99]"
          style="background: linear-gradient(135deg, #E53935 0%, #B71C1C 100%);"
        >
          <span class="w-7 h-7 rounded-full bg-white flex items-center justify-center flex-shrink-0 shadow-xs">
            <svg class="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
          </span>
          <span class="tracking-wide">Lanjutkan dengan Google</span>
          <svg
            class="w-4 h-4 opacity-85 transition-transform duration-200 group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </a>
      </div>
    </div>

    <!-- FOOTER BRANDING -->
    <p
      class="relative z-10 mt-6 text-[11px] text-center"
      :style="{ color: 'var(--color-text-tertiary)' }"
    >
      SIKUTA Gen 1 • PT Steel Pipe Industry of Indonesia Tbk — Unit 7 Gresik
    </p>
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
const { isDark, toggleTheme } = useTheme()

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
    return 'Sesi verifikasi kedaluwarsa. Silakan klik tombol Lanjutkan dengan Google lagi.'
  }
  return 'Terjadi kendala saat memverifikasi akun Google. Silakan coba lagi.'
})
</script>
