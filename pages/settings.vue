<template>
  <div class="flex-1 flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div
      class="h-14 px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
        Pengaturan Database &amp; Deploy
      </h2>
      <div class="flex items-center gap-2">
        <button
          @click="handleClearLocalCache"
          type="button"
          class="px-3.5 py-1.5 rounded border text-xs font-medium transition-all cursor-pointer hover:bg-red-50/40"
          :style="{ borderColor: '#fca5a5', color: '#E53935', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          Hapus Cache Lokal
        </button>
        <button
          @click="handleTestConnection"
          type="button"
          :disabled="isChecking"
          class="px-3.5 py-1.5 rounded text-xs font-medium text-white transition-all cursor-pointer hover:opacity-90 disabled:opacity-50"
          :style="{ backgroundColor: '#E53935' }"
        >
          {{ isChecking ? 'Memeriksa...' : 'Cek Koneksi Neon' }}
        </button>
      </div>
    </div>

    <!-- MAIN BODY -->
    <div class="flex-1 overflow-y-auto p-6 lg:p-8">
      <div class="max-w-4xl mx-auto space-y-6">
        <!-- CONNECTION STATUS BADGE -->
        <div
          class="p-5 rounded-lg border flex items-center justify-between gap-4 surface-card"
          :style="isConnected
            ? { backgroundColor: 'var(--color-success-bg)', borderColor: 'var(--color-success-border)' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
        >
          <div class="flex items-center gap-3.5">
            <div
              class="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-base text-white flex-shrink-0"
              :style="{ backgroundColor: isConnected ? '#16a34a' : '#d97706' }"
            >
              {{ isConnected ? '✓' : '!' }}
            </div>
            <div>
              <h3 class="text-sm font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                {{ isConnected ? 'Neon PostgreSQL Terhubung (Live Mode)' : 'Mode Demo / Offline Aktif' }}
              </h3>
              <p class="text-xs mt-0.5" :style="{ color: 'var(--color-text-secondary)' }">
                {{ statusMessage }}
              </p>
            </div>
          </div>
        </div>

        <!-- ENVIRONMENT VARIABLES INFO -->
        <div
          class="rounded-lg border p-6 space-y-4 surface-card"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-semibold" :style="{ color: 'var(--color-text-primary)' }">
              Konfigurasi Environment Server (Aman di Sisi Server)
            </h3>
            <span
              class="text-[11px] px-2.5 py-0.5 rounded-full border font-medium"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              Serverless Edge
            </span>
          </div>

          <p class="text-xs leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
            Berbeda dari sebelumnya, kredensial database kini disimpan aman di environment server (file <code class="font-mono">.env</code> untuk lokal atau <strong>Environment Variables</strong> di Cloudflare Pages) sehingga tidak terekspos di browser pengguna.
          </p>

          <div
            class="p-3.5 rounded border font-mono text-xs space-y-1.5"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
          >
            <div>DATABASE_URL=postgresql://user:password@ep-xxx.aws.neon.tech/neondb?sslmode=require</div>
            <div>BACKUP_API_KEY=kode-rahasia-untuk-google-apps-script</div>
            <div>NITRO_PRESET=cloudflare-pages</div>
          </div>
        </div>

        <!-- STEP-BY-STEP PANDUAN NEON, CLOUDFLARE PAGES & APPS SCRIPT -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <!-- 1. NEON SETUP -->
          <div
            class="rounded-lg border p-5 space-y-3 surface-card"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="flex items-center gap-2 font-semibold text-sm" :style="{ color: 'var(--color-text-primary)' }">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white" style="background-color: #16a34a;">1</span>
              <span>Setup Neon (Gratis)</span>
            </div>
            <ol class="list-decimal list-inside space-y-2 leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
              <li>Daftar gratis di <a href="https://neon.tech" target="_blank" class="underline font-medium" style="color: #E53935;">neon.tech</a>.</li>
              <li>Buat project baru (misal <code class="font-mono">sikuta-spindo</code>), pilih region terdekat (Singapore).</li>
              <li>Buka <strong :style="{ color: 'var(--color-text-primary)' }">SQL Editor</strong> lalu jalankan isi file:
                <div class="mt-1 p-2 rounded border font-mono text-[11px]" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
                  database/schema.sql
                </div>
              </li>
              <li>Salin <strong :style="{ color: 'var(--color-text-primary)' }">Connection String</strong> untuk variabel <code class="font-mono">DATABASE_URL</code>.</li>
            </ol>
          </div>

          <!-- 2. CLOUDFLARE PAGES DEPLOY -->
          <div
            class="rounded-lg border p-5 space-y-3 surface-card"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="flex items-center gap-2 font-semibold text-sm" :style="{ color: 'var(--color-text-primary)' }">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white" style="background-color: #ea580c;">2</span>
              <span>Deploy Cloudflare Pages</span>
            </div>
            <ol class="list-decimal list-inside space-y-2 leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
              <li>Push project ini ke GitHub.</li>
              <li>Buka <a href="https://dash.cloudflare.com" target="_blank" class="underline font-medium" style="color: #E53935;">dash.cloudflare.com</a> ➔ <strong :style="{ color: 'var(--color-text-primary)' }">Workers &amp; Pages</strong>.</li>
              <li>Hubungkan repo GitHub, atur Build command: <code class="font-mono">npm run build</code> dan Output: <code class="font-mono">dist</code>.</li>
              <li>Masukkan <code class="font-mono">DATABASE_URL</code> &amp; <code class="font-mono">BACKUP_API_KEY</code> di <strong :style="{ color: 'var(--color-text-primary)' }">Settings ➔ Environment Variables</strong>.</li>
            </ol>
          </div>

          <!-- 3. GOOGLE APPS SCRIPT BACKUP -->
          <div
            class="rounded-lg border p-5 space-y-3 surface-card"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="flex items-center gap-2 font-semibold text-sm" :style="{ color: 'var(--color-text-primary)' }">
              <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs text-white" style="background-color: #2563eb;">3</span>
              <span>Auto-Backup Sheets</span>
            </div>
            <ol class="list-decimal list-inside space-y-2 leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
              <li>Buat Google Sheets baru di Google Drive kantor.</li>
              <li>Buka menu <strong :style="{ color: 'var(--color-text-primary)' }">Extensions ➔ Apps Script</strong>.</li>
              <li>Salin kode dari file:
                <div class="mt-1 p-2 rounded border font-mono text-[11px]" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
                  scripts/google-apps-script-backup.gs
                </div>
              </li>
              <li>Isi URL Cloudflare Pages + <code class="font-mono">BACKUP_API_KEY</code>, lalu pasang Trigger harian (jam 23:00).</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useDatabase } from '~/composables/useDatabase'

const { isConnected, statusMessage, isChecking, checkConnection } = useDatabase()

const handleTestConnection = async () => {
  await checkConnection(true)
}

const handleClearLocalCache = () => {
  if (!import.meta.client) return
  if (confirm('Hapus seluruh data cache lokal (LocalStorage) di browser ini?')) {
    const keys = [
      'sikuta_items',
      'sikuta_transactions',
      'sikuta_opname_rows',
      'sikuta_kode_materials',
      'sikuta_selected_gudang',
      'sikuta_selected_blok'
    ]
    keys.forEach(k => localStorage.removeItem(k))
    window.location.reload()
  }
}

onMounted(() => {
  checkConnection()
})
</script>
