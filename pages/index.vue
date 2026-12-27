<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER: STEP 1 (FORM PILIH GUDANG & BLOK - DESKTOP ONLY) -->
    <div
      v-if="!hasCheckedStock"
      class="hidden md:flex h-14 px-4 sm:px-6 border-b items-center justify-between flex-shrink-0 gap-3"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal truncate" :style="{ color: 'var(--color-text-primary)' }">
        Inventaris Gudang
      </h2>

      <div class="flex items-center gap-2.5 flex-shrink-0">
        <!-- KARTU STOK GOOGLE DRIVE BUTTON -->
        <button
          @click="openKartuStokDrive"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center transition-all cursor-pointer hover:bg-red-50/40"
          :style="{ borderColor: '#fca5a5', color: '#e53935', backgroundColor: 'var(--color-surface-elevated)' }"
          title="Buka Kartu Stok (Google Drive)"
          aria-label="Buka Kartu Stok (Google Drive)"
        >
          <svg
            class="w-4 h-4"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h11a3.5 3.5 0 00.5-6.965A5.002 5.002 0 009.172 8.01 4.5 4.5 0 003 12.5V15z" />
          </svg>
        </button>

        <!-- DATA MASTER SPREADSHEET (BOOK) BUTTON -->
        <button
          @click="openDataMasterSheet"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center transition-all cursor-pointer hover:bg-red-50/40"
          :style="{ borderColor: '#fca5a5', color: '#e53935', backgroundColor: 'var(--color-surface-elevated)' }"
          title="Buka Data Master (Google Sheets)"
          aria-label="Buka Data Master (Google Sheets)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </button>

        <!-- CEK STOK BUTTON -->
        <button
          @click="handleCekStok"
          type="button"
          class="flex items-center gap-1.5 px-4 py-1.5 rounded font-medium text-xs text-white transition-all shadow-xs cursor-pointer hover:opacity-90 active:scale-95"
          :style="{ backgroundColor: '#E53935' }"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
          <span>Cek Stok</span>
        </button>
      </div>
    </div>

    <!-- SUB-HEADER: STEP 2 & 3 (BREADCRUMB + SEARCH + PENERIMAAN) -->
    <div
      v-else
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :class="selectedPipe ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <!-- BREADCRUMB -->
      <div class="flex items-center gap-1.5 text-sm sm:text-base min-w-0">
        <button
          @click="backToSelector"
          type="button"
          class="hover:underline cursor-pointer truncate"
          :style="{ color: 'var(--color-text-secondary)' }"
        >
          Inventaris Gudang
        </button>
        <span :style="{ color: 'var(--color-text-tertiary)' }">&gt;</span>
        <span class="font-medium truncate" :style="{ color: 'var(--color-text-primary)' }">
          Gudang {{ selectedGudang }} Blok {{ selectedBlok }}
        </span>
      </div>

      <!-- SEARCH & PENERIMAAN ACTION -->
      <div class="flex items-center gap-2 w-full sm:w-auto">
        <div class="relative flex-1 sm:w-64">
          <svg
            class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            :style="{ color: 'var(--color-text-tertiary)' }"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="stockFilterQuery"
            type="text"
            :placeholder="`Cari pipa di Gudang ${selectedGudang} Blok ${selectedBlok}...`"
            class="w-full pl-8 pr-8 py-1.5 border rounded-full text-xs outline-none transition-colors"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-primary)',
              color: 'var(--color-text-primary)'
            }"
          />
          <button
            v-if="stockFilterQuery"
            type="button"
            @click="stockFilterQuery = ''"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs cursor-pointer"
            :style="{ color: 'var(--color-text-tertiary)' }"
            aria-label="Hapus pencarian"
          >
            ✕
          </button>
        </div>

        <button
          v-if="!isGuest"
          @click="openActionModal('PENERIMAAN')"
          type="button"
          class="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 rounded font-medium text-xs text-white transition-all shadow-xs cursor-pointer hover:opacity-90 flex-shrink-0"
          :style="{ backgroundColor: '#E53935' }"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>Penerimaan</span>
        </button>
      </div>
    </div>

    <!-- TOAST NOTIFICATION -->
    <transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="toastMessage"
        class="mx-4 sm:mx-6 mt-4 max-w-2xl sm:mx-auto px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between shadow-xs flex-shrink-0"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: '#bbf7d0', color: '#15803d' }"
      >
        <div class="flex items-center gap-2">
          <span>✓</span>
          <span>{{ toastMessage }}</span>
        </div>
        <button @click="toastMessage = ''" class="text-gray-400 hover:text-gray-600 ml-3">✕</button>
      </div>
    </transition>

    <!-- STEP 1 BODY: FRIENDLY GREETING + KPI SUMMARY + FORM PILIH GUDANG & BLOK -->
    <div v-if="!hasCheckedStock" class="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
      <div class="max-w-2xl mx-auto space-y-5">
        <!-- MODERN HERO BANNER & QUICK STATS (ADAPTIVE LIGHT & DARK) -->
        <div
          class="rounded-2xl p-5 sm:p-6 relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4 border"
          :style="isDark
            ? {
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 58%, #7f1d1d 100%)',
                borderColor: 'rgba(255,255,255,0.08)',
                boxShadow: '0 10px 28px -8px rgba(0, 0, 0, 0.45)'
              }
            : {
                background: 'linear-gradient(135deg, #ffffff 0%, #fff7f7 58%, #fee2e2 100%)',
                borderColor: '#fecaca',
                boxShadow: '0 10px 28px -10px rgba(229, 57, 53, 0.14), 0 1px 3px rgba(15, 23, 42, 0.04)'
              }"
        >
          <div class="relative z-10">
            <div
              class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border"
              :style="isDark
                ? { backgroundColor: 'rgba(255,255,255,0.1)', color: '#fecaca', borderColor: 'rgba(255,255,255,0.15)' }
                : { backgroundColor: '#ffffff', color: '#dc2626', borderColor: '#fecaca' }"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Plant 7 Gresik • {{ todayLabel }}</span>
            </div>
            <h3
              class="text-lg sm:text-xl font-extrabold mt-2 tracking-tight"
              :style="{ color: isDark ? '#ffffff' : '#0f172a' }"
            >
              Halo, {{ activeOperator || 'Dendi Setiawan' }}
            </h3>
            <p
              class="text-xs mt-1"
              :style="{ color: isDark ? '#cbd5e1' : '#475569' }"
            >
              Pilih Gudang &amp; Blok di bawah untuk mengecek atau memperbarui stok pipa secara realtime.
            </p>
          </div>

          <div class="grid grid-cols-3 gap-2 sm:gap-2.5 flex-shrink-0 relative z-10">
            <NuxtLink
              to="/list-pipa"
              class="px-3 py-2.5 rounded-xl border text-center transition-all hover:-translate-y-0.5"
              :style="isDark
                ? { backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.15)' }
                : { backgroundColor: 'rgba(255,255,255,0.9)', borderColor: '#e2e8f0', boxShadow: '0 2px 8px rgba(15,23,42,0.04)' }"
            >
              <div class="text-base sm:text-lg font-extrabold tabular-nums" :style="{ color: isDark ? '#ffffff' : '#0f172a' }">
                {{ activeStacksCount }}
              </div>
              <div class="text-[10px] font-medium" :style="{ color: isDark ? '#cbd5e1' : '#64748b' }">Tumpukan Aktif</div>
            </NuxtLink>

            <NuxtLink
              to="/total-stok"
              class="px-3 py-2.5 rounded-xl border text-center transition-all hover:-translate-y-0.5"
              :style="isDark
                ? { backgroundColor: 'rgba(239,68,68,0.2)', borderColor: 'rgba(248,113,113,0.35)' }
                : { backgroundColor: '#fef2f2', borderColor: '#fecaca', boxShadow: '0 2px 8px rgba(229,57,53,0.08)' }"
            >
              <div class="text-base sm:text-lg font-extrabold tabular-nums" :style="{ color: isDark ? '#fecaca' : '#dc2626' }">
                {{ totalAllStock.toLocaleString('id-ID') }}
              </div>
              <div class="text-[10px] font-medium" :style="{ color: isDark ? 'rgba(254,226,226,0.85)' : '#b91c1c' }">Total Stok</div>
            </NuxtLink>

            <NuxtLink
              to="/history-stok"
              class="px-3 py-2.5 rounded-xl border text-center transition-all hover:-translate-y-0.5"
              :style="isDark
                ? { backgroundColor: 'rgba(16,185,129,0.15)', borderColor: 'rgba(52,211,153,0.25)' }
                : { backgroundColor: '#ecfdf5', borderColor: '#a7f3d0', boxShadow: '0 2px 8px rgba(16,185,129,0.08)' }"
              :title="`Transaksi hari ini (${todayLabel}) — otomatis reset ke 0 setiap pergantian hari`"
            >
              <div class="text-base sm:text-lg font-extrabold tabular-nums" :style="{ color: isDark ? '#a7f3d0' : '#059669' }">
                {{ todayTransactionsCount }}
              </div>
              <div class="text-[10px] font-medium" :style="{ color: isDark ? 'rgba(209,250,229,0.85)' : '#047857' }">Trx Hari Ini</div>
            </NuxtLink>
          </div>
        </div>

        <!-- FORM CARD: PILIH GUDANG, PILIH BLOK, NAMA -->
        <div
          class="border rounded-2xl p-5 md:p-7 surface-card"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="space-y-6 text-sm">
            <!-- ROW 1: PILIH GUDANG -->
            <div class="space-y-2.5">
              <label class="block text-xs font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-secondary)' }">
                1. Pilih Gudang
              </label>
              <div class="grid grid-cols-4 gap-2.5">
                <button
                  v-for="g in ['A', 'B', 'C', 'D']"
                  :key="g"
                  type="button"
                  @click="selectGudang(g)"
                  class="py-3 px-2 rounded-xl border-2 text-center transition-all cursor-pointer select-none flex flex-col items-center justify-center gap-0.5 active:scale-95"
                  :style="selectedGudang === g
                    ? { background: 'linear-gradient(135deg, #E53935 0%, #C62828 100%)', borderColor: '#E53935', color: '#ffffff', boxShadow: '0 6px 14px rgba(229,57,53,0.25)' }
                    : { backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
                >
                  <span class="text-base sm:text-lg font-extrabold leading-none">{{ g }}</span>
                  <span
                    class="text-[10px] font-medium opacity-85"
                    :style="selectedGudang === g ? { color: '#fee2e2' } : { color: 'var(--color-text-tertiary)' }"
                  >
                    {{ countByGudang(g) }} item
                  </span>
                </button>
              </div>
            </div>

            <!-- ROW 2: PILIH BLOK -->
            <div class="space-y-2">
              <label class="block text-xs font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-secondary)' }">
                2. Pilih Blok
              </label>
              <div class="relative w-full">
                <select
                  v-model="selectedBlok"
                  class="w-full px-4 py-3 border-2 rounded-xl text-sm font-semibold appearance-none outline-none cursor-pointer transition-colors pr-10"
                  :style="{
                    borderColor: 'var(--color-border-primary)',
                    backgroundColor: 'var(--color-surface-secondary)',
                    color: 'var(--color-text-primary)'
                  }"
                >
                  <option v-for="blok in bloks" :key="blok" :value="blok">
                    Blok {{ blok }}
                  </option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center px-3.5 pointer-events-none" :style="{ color: 'var(--color-text-tertiary)' }">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <!-- ROW 3: NAMA OPERATOR -->
            <div
              class="flex items-center justify-between px-4 py-3 rounded-xl border"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
            >
              <span class="text-xs font-medium" :style="{ color: 'var(--color-text-tertiary)' }">Petugas / Operator</span>
              <span class="text-sm font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                {{ activeOperator || 'Dendi Setiawan' }}
              </span>
            </div>

            <!-- PRIMARY FRIENDLY CTA -->
            <button
              @click="handleCekStok"
              type="button"
              class="w-full py-3.5 px-5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.99]"
              style="background: linear-gradient(135deg, #E53935 0%, #B71C1C 100%);"
            >
              <span>Cek Stok Gudang {{ selectedGudang }} Blok {{ selectedBlok }}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>

            <!-- BLOK TERAKHIR DICEK (1-TAP SHORTCUTS) -->
            <div v-if="recentBloks.length > 0" class="pt-2 border-t space-y-2" :style="{ borderColor: 'var(--color-border-secondary)' }">
              <div class="text-[11px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                Terakhir Dicek (Akses 1 Klik)
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="rb in recentBloks"
                  :key="`${rb.gudang}-${rb.blok}`"
                  type="button"
                  @click="quickOpenBlok(rb.gudang, rb.blok)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono font-medium transition-colors cursor-pointer hover:border-red-400/70"
                  :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
                >
                  <span class="w-1.5 h-1.5 rounded-full" style="background-color: #E53935;"></span>
                  <span>GD {{ rb.gudang }} • {{ rb.blok }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- PERINGATAN GUDANG (#2) -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <NuxtLink
            to="/total-stok"
            class="border rounded-2xl p-4 surface-card flex items-center gap-3 transition-all hover:-translate-y-0.5 hover:border-amber-400/70"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style="background-color: rgba(245, 158, 11, 0.14); color: #d97706;">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-lg font-extrabold leading-tight tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
                {{ lowStockStacksCount }}
              </div>
              <div class="text-[11px] font-medium truncate" :style="{ color: 'var(--color-text-tertiary)' }">
                Stok Menipis (&le; 20 PC)
              </div>
            </div>
          </NuxtLink>

          <NuxtLink
            to="/stock-opname"
            class="border rounded-2xl p-4 surface-card flex items-center gap-3 transition-all hover:-translate-y-0.5 hover:border-red-400/70"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style="background-color: rgba(229, 57, 53, 0.12); color: #dc2626;">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-lg font-extrabold leading-tight tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
                {{ opnameDiffCount }}
              </div>
              <div class="text-[11px] font-medium truncate" :style="{ color: 'var(--color-text-tertiary)' }">
                Selisih Stock Opname
              </div>
            </div>
          </NuxtLink>

          <NuxtLink
            to="/list-pipa"
            class="border rounded-2xl p-4 surface-card flex items-center gap-3 transition-all hover:-translate-y-0.5 hover:border-blue-400/70"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style="background-color: rgba(37, 99, 235, 0.12); color: #2563eb;">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div class="min-w-0">
              <div class="text-lg font-extrabold leading-tight tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
                {{ overstockStacksCount }}
              </div>
              <div class="text-[11px] font-medium truncate" :style="{ color: 'var(--color-text-tertiary)' }">
                Overstock (&gt; Max PC)
              </div>
            </div>
          </NuxtLink>
        </div>

        <!-- GRAFIK RINGKAS STOK PER GUDANG (#4) -->
        <div
          class="border rounded-2xl p-5 surface-card space-y-3.5"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">
                Distribusi Stok per Gudang
              </h4>
              <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                Klik gudang untuk langsung memilih di form atas
              </p>
            </div>
            <span class="text-xs font-mono font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              {{ totalAllTonase.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }} ton
            </span>
          </div>

          <div class="space-y-3">
            <button
              v-for="stat in warehouseStats"
              :key="stat.gudang"
              type="button"
              @click="selectGudang(stat.gudang)"
              class="w-full text-left group cursor-pointer space-y-1.5"
            >
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2 min-w-0">
                  <span
                    class="w-6 h-6 rounded-lg font-extrabold text-[11px] flex items-center justify-center text-white flex-shrink-0"
                    :style="{ background: stat.color }"
                  >
                    {{ stat.gudang }}
                  </span>
                  <span class="font-semibold truncate group-hover:underline" :style="{ color: 'var(--color-text-primary)' }">
                    Gudang {{ stat.gudang }}
                  </span>
                  <span class="text-[11px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                    ({{ stat.activeStacks }} item)
                  </span>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0 tabular-nums">
                  <span class="font-bold" :style="{ color: 'var(--color-text-primary)' }">
                    {{ stat.totalPc.toLocaleString('id-ID') }} PC
                  </span>
                  <span class="text-[11px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                    {{ stat.sharePct }}%
                  </span>
                </div>
              </div>
              <div class="h-2.5 w-full rounded-full overflow-hidden" :style="{ backgroundColor: 'var(--color-surface-tertiary)' }">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :style="{ width: `${Math.max(stat.sharePct, stat.totalPc > 0 ? 3 : 0)}%`, background: stat.color }"
                />
              </div>
              <div class="text-[10px] font-mono text-right" :style="{ color: 'var(--color-text-tertiary)' }">
                {{ stat.totalTon.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }} ton
              </div>
            </button>
          </div>
        </div>

        <!-- TRANSAKSI TERBARU RINGKAS -->
        <div
          v-if="recentTransactions.length > 0"
          class="border rounded-2xl p-5 surface-card space-y-3"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center justify-between gap-2">
            <div>
              <h4 class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">
                Transaksi Terbaru
              </h4>
              <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                Aktivitas masuk &amp; muat terakhir di Plant 7 Gresik
              </p>
            </div>
            <NuxtLink
              to="/history-stok"
              class="text-xs font-semibold hover:underline flex-shrink-0"
              style="color: #E53935;"
            >
              Lihat Semua →
            </NuxtLink>
          </div>

          <div class="divide-y" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <div
              v-for="trx in recentTransactions"
              :key="trx.id"
              class="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
            >
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-mono text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                    {{ trx.kode_material || trx.transaction_number }}
                  </span>
                  <span
                    class="text-[10px] font-mono px-1.5 py-0.5 rounded border flex-shrink-0"
                    :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                  >
                    GD {{ trx.gudang || '-' }} • {{ trx.blok || '-' }}
                  </span>
                </div>
                <div class="text-[11px] truncate mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
                  {{ trx.notes || '-' }} • {{ formatSikutaDateTime(trx.created_at || trx.transaction_date, true) }}
                </div>
              </div>

              <StockDeltaBadge
                :type="trx.transaction_type"
                :value="trx.items?.reduce((s, l) => s + Number(l.quantity || 0), 0) || 0"
                class="flex-shrink-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- STEP 2 & 3 BODY: PIPE CARDS GRID (GAMBAR 3) & SPLIT-VIEW DETAIL (GAMBAR 4) -->
    <div
      v-else
      ref="splitContainerRef"
      class="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden p-4 sm:p-6"
      :class="{ 'select-none': isResizing, 'gap-5': !selectedPipe }"
    >
      <!-- PIPE LIST / GRID -->
      <div
        class="overflow-y-auto min-h-0"
        :class="selectedPipe
          ? 'hidden lg:block lg:flex-shrink-0 pr-1'
          : 'flex-1'"
        :style="selectedPipe ? { width: `${leftPaneWidth}%` } : undefined"
      >
        <div
          v-if="filteredMatchingItems.length === 0"
          class="border rounded-lg p-10 text-center surface-card"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <p class="text-sm font-medium" :style="{ color: 'var(--color-text-primary)' }">
            Belum ada data pipa di Gudang {{ selectedGudang }} Blok {{ selectedBlok }}
          </p>
          <p class="text-xs mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
            Klik tombol Penerimaan di pojok kanan atas untuk menambahkan material baru.
          </p>
        </div>

        <div
          v-else
          class="grid gap-3.5"
          :style="{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }"
        >
          <button
            v-for="item in filteredMatchingItems"
            :key="item.id"
            type="button"
            @click="selectPipe(item)"
            class="w-full text-left border rounded-lg p-4 sm:p-5 transition-all cursor-pointer surface-card hover:shadow-sm flex flex-col justify-between gap-3"
            :style="selectedPipe?.id === item.id
              ? {
                  borderColor: '#E53935',
                  backgroundColor: 'var(--color-surface-elevated)',
                  boxShadow: '0 0 0 1px #E53935'
                }
              : {
                  borderColor: 'var(--color-border-primary)',
                  backgroundColor: 'var(--color-surface-elevated)'
                }"
          >
            <div>
              <div class="text-sm sm:text-base font-medium leading-snug uppercase break-words" :style="{ color: 'var(--color-text-primary)' }">
                {{ item.name }} {{ item.sku }}
              </div>
              <div class="text-xs mt-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
                Gudang {{ item.gudang || selectedGudang }} Blok {{ item.blok || selectedBlok }}
              </div>
            </div>

            <div class="flex items-center justify-between pt-2 border-t text-xs" :style="{ borderColor: 'var(--color-border-secondary)' }">
              <span class="font-medium" :style="{ color: 'var(--color-text-secondary)' }">
                {{ item.current_stock }} {{ item.unit }}
              </span>
              <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                {{ formatTonase(item) }} KG
              </span>
            </div>
          </button>
        </div>
      </div>

      <!-- VERTICAL RESIZER HANDLE (DESKTOP) -->
      <div
        v-if="selectedPipe"
        @mousedown.prevent="startResize"
        @touchstart.prevent="startResize"
        @dblclick="resetSplitWidth"
        class="hidden lg:flex w-4 flex-shrink-0 cursor-col-resize items-center justify-center group select-none"
        title="Geser kiri/kanan untuk ubah ukuran (klik 2x untuk reset)"
      >
        <div
          class="w-1 h-14 rounded-full transition-all group-hover:h-20"
          :style="{ backgroundColor: isResizing ? '#E53935' : 'var(--color-border-primary)' }"
        ></div>
      </div>

      <!-- DETAIL PANEL (GAMBAR 4) -->
      <div
        v-if="selectedPipe"
        class="flex-1 min-w-0 lg:min-w-[280px] min-h-0 border rounded-lg flex flex-col overflow-hidden surface-card shadow-xs"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <!-- DETAIL HEADER -->
        <div
          class="px-5 py-3.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center gap-2 min-w-0">
            <button
              @click="selectedPipeId = null"
              type="button"
              class="lg:hidden px-2 py-1 rounded border text-xs cursor-pointer"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              ← Kembali
            </button>
            <h3 class="text-sm sm:text-base font-semibold truncate uppercase" :style="{ color: 'var(--color-text-primary)' }">
              {{ selectedPipe.name }} {{ selectedPipe.sku }}
            </h3>
          </div>
          <button
            @click="selectedPipeId = null"
            type="button"
            class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
            :style="{ color: 'var(--color-text-tertiary)' }"
            title="Tutup Detail"
          >
            ✕
          </button>
        </div>

        <!-- DETAIL SCROLLABLE BODY -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <!-- 4 CIRCULAR ACTION BUTTONS: MUAT, PENERIMAAN, TRANSFER BLOK, HISTORY PIPA -->
          <PipeActionButtons @action="openActionModal" />

          <!-- DETAIL FIELDS (MATCHING GAMBAR 4) -->
          <div class="space-y-4 text-xs sm:text-sm">
            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
              <div class="font-medium uppercase" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.name }} {{ selectedPipe.sku }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
              <div :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.gudang || selectedGudang }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
              <div :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.blok || selectedBlok }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">SLOC</div>
              <div class="font-mono" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.sloc || 'AAAA' }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal Masuk Tumpukan</div>
              <div :style="{ color: 'var(--color-text-primary)' }">
                {{ formatShortDate(selectedPipe.tanggal_masuk_tumpukan) }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">TOTAL STOCK</div>
              <div class="font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedPipe.current_stock }} {{ selectedPipe.unit }} | {{ formatTonase(selectedPipe) }} KG
              </div>
            </div>

            <div>
              <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">MAX STOCK</div>
              <div :style="{ color: 'var(--color-text-primary)' }">
                {{ effectiveMaxStockPc }} {{ selectedPipe.unit }} | {{ effectiveMaxStockKg }} KG
              </div>
            </div>

            <div>
              <div class="text-xs mb-1" :style="{ color: 'var(--color-text-tertiary)' }">KEKURANGAN STOCK</div>
              <div
                class="font-bold flex items-center gap-1.5"
                :style="{ color: stockGapPc > 0 ? '#E53935' : '#16a34a' }"
              >
                <span>{{ stockGapPc > 0 ? '⚠️' : '✓' }}</span>
                <span>{{ stockGapDisplay }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- DRAWERS: MUAT, PENERIMAAN, TRANSFER BLOK, HISTORY PIPA -->
    <PipeActionDrawers
      :active-modal="activeModal"
      :item="selectedPipe"
      :history="selectedPipeHistory"
      :default-gudang="selectedGudang"
      :default-blok="selectedBlok"
      @close="activeModal = null"
      @done="onDrawerDone"
    />

    <!-- MOBILE FLOATING ACTION BUTTONS: STEP 1 (CLOUD, BOOK, CEK STOK -> ABOVE IPHONE SAFE-AREA NAVBAR) -->
    <div
      v-if="!hasCheckedStock"
      class="md:hidden fixed right-4 z-20 flex flex-col gap-2.5"
      style="bottom: calc(5.25rem + env(safe-area-inset-bottom, 0px));"
    >
      <button
        @click="openKartuStokDrive"
        type="button"
        class="w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
        style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
        title="Buka Kartu Stok (Google Drive)"
        aria-label="Buka Kartu Stok (Google Drive)"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19.35 10.04A7.49 7.49 0 0012 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 000 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
        </svg>
      </button>

      <button
        @click="openDataMasterSheet"
        type="button"
        class="w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
        style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
        title="Buka Data Master (Google Sheets)"
        aria-label="Buka Data Master (Google Sheets)"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z" />
        </svg>
      </button>

      <button
        @click="handleCekStok"
        type="button"
        class="w-11 h-11 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
        style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
        aria-label="Cek Stok"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>
    </div>

    <!-- MOBILE FAB: STEP 2 (PENERIMAAN - HIDDEN FOR GUEST) -->
    <button
      v-else-if="!selectedPipe && !isGuest"
      @click="openActionModal('PENERIMAAN')"
      type="button"
      class="md:hidden fixed right-4 z-20 w-12 h-12 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%); bottom: calc(5.25rem + env(safe-area-inset-bottom, 0px));"
      aria-label="Penerimaan Baru"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import { useTheme } from '~/composables/useTheme'
import { ALL_BLOKS, useMasterData } from '~/composables/useMasterData'
import type { InventoryItem } from '~/types/inventory'
import { parseSikutaTimestamp, matchesSmartSearch, formatSikutaDateTime } from '~/utils/dateSort'

const route = useRoute()
const router = useRouter()

const {
  items,
  warehouses,
  categories,
  transactions,
  opnames,
  isSyncing,
  initStore,
  addItem,
  updateItem,
  addTransaction
} = useWarehouse()

const { activeOperator, isGuest } = useOperator()
const { isDark } = useTheme()

const selectedGudang = ref('A')
const selectedBlok = ref('A1')
const hasCheckedStock = ref(false)
const selectedPipeId = ref<string | null>(null)
const toastMessage = ref('')
const stockFilterQuery = ref('')

// SPLIT VIEW VERTICAL RESIZER STATE
const splitContainerRef = ref<HTMLElement | null>(null)
const leftPaneWidth = ref(58)
const isResizing = ref(false)

const updateSplitWidth = (clientX: number) => {
  if (!splitContainerRef.value) return
  const rect = splitContainerRef.value.getBoundingClientRect()
  if (rect.width <= 0) return
  const pct = ((clientX - rect.left) / rect.width) * 100
  leftPaneWidth.value = Math.min(75, Math.max(25, Math.round(pct * 10) / 10))
}

const onPointerMove = (e: MouseEvent | TouchEvent) => {
  if (!isResizing.value) return
  const clientX = 'touches' in e ? e.touches[0]?.clientX : e.clientX
  if (typeof clientX === 'number') {
    updateSplitWidth(clientX)
  }
}

const stopResize = () => {
  if (!isResizing.value) return
  isResizing.value = false
  window.removeEventListener('mousemove', onPointerMove)
  window.removeEventListener('mouseup', stopResize)
  window.removeEventListener('touchmove', onPointerMove)
  window.removeEventListener('touchend', stopResize)
  if (import.meta.client) {
    localStorage.setItem('sikuta_split_width', String(leftPaneWidth.value))
  }
}

const startResize = () => {
  isResizing.value = true
  window.addEventListener('mousemove', onPointerMove)
  window.addEventListener('mouseup', stopResize)
  window.addEventListener('touchmove', onPointerMove, { passive: true })
  window.addEventListener('touchend', stopResize)
}

const resetSplitWidth = () => {
  leftPaneWidth.value = 58
  if (import.meta.client) {
    localStorage.setItem('sikuta_split_width', '58')
  }
}

const bloks = ALL_BLOKS
const { loadMasterData } = useMasterData()

const activeStacksCount = computed(() => {
  return items.value.filter(i => Number(i.current_stock || 0) > 0).length
})

const totalAllStock = computed(() => {
  return items.value.reduce((sum, item) => sum + Math.max(0, Number(item.current_stock || 0)), 0)
})

const totalAllTonase = computed(() => {
  const totalKg = items.value.reduce((sum, item) => sum + Math.max(0, Number(item.tonase_kg || 0)), 0)
  return totalKg / 1000
})

const lowStockStacksCount = computed(() => {
  return items.value.filter(i => {
    const stok = Number(i.current_stock || 0)
    return stok > 0 && stok <= 20
  }).length
})

const overstockStacksCount = computed(() => {
  return items.value.filter(i => {
    const stok = Number(i.current_stock || 0)
    const maxPc = Number(i.max_stock || 0)
    return maxPc > 0 && stok > maxPc
  }).length
})

const opnameDiffCount = computed(() => {
  return (opnames.value || []).filter((o: any) => o.selisih !== null && o.selisih !== undefined && Number(o.selisih) !== 0).length
})

const WAREHOUSE_COLORS: Record<string, string> = {
  A: 'linear-gradient(90deg, #E53935 0%, #ef5350 100%)',
  B: 'linear-gradient(90deg, #2563eb 0%, #3b82f6 100%)',
  C: 'linear-gradient(90deg, #059669 0%, #10b981 100%)',
  D: 'linear-gradient(90deg, #d97706 0%, #f59e0b 100%)'
}

const warehouseStats = computed(() => {
  const grandTotal = totalAllStock.value || 1
  return ['A', 'B', 'C', 'D'].map((g) => {
    const list = items.value.filter(i => (i.gudang || '').trim().toUpperCase() === g)
    const activeStacks = list.filter(i => Number(i.current_stock || 0) > 0).length
    const totalPc = list.reduce((s, i) => s + Math.max(0, Number(i.current_stock || 0)), 0)
    const totalTon = list.reduce((s, i) => s + Math.max(0, Number(i.tonase_kg || 0)), 0) / 1000
    const sharePct = Math.round((totalPc / grandTotal) * 100)
    return {
      gudang: g,
      activeStacks,
      totalPc,
      totalTon,
      sharePct,
      color: WAREHOUSE_COLORS[g]
    }
  })
})

const getLocalDateKey = (d = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const currentDayKey = ref(getLocalDateKey())
let dayTickTimer: ReturnType<typeof setInterval> | null = null

const todayLabel = computed(() => {
  // Touch currentDayKey so label auto-refreshes at midnight
  void currentDayKey.value
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
})

const todayTransactionsCount = computed(() => {
  const targetDay = currentDayKey.value
  return transactions.value.filter((t) => {
    const raw = String(t.transaction_date || t.created_at || '').trim()
    if (!raw) return false
    const ts = parseSikutaTimestamp(raw)
    if (!ts) return false
    return getLocalDateKey(new Date(ts)) === targetDay
  }).length
})

const countByGudang = (g: string) => {
  const target = g.trim().toUpperCase()
  return items.value.filter(i => (i.gudang || '').trim().toUpperCase() === target && Number(i.current_stock || 0) > 0).length
}

const selectGudang = (g: string) => {
  selectedGudang.value = g
}

const showToast = (msg: string) => {
  toastMessage.value = msg
  setTimeout(() => {
    if (toastMessage.value === msg) {
      toastMessage.value = ''
    }
  }, 3500)
}

const KARTU_STOK_DRIVE_URL = 'https://drive.google.com/drive/folders/1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e'
const DATA_MASTER_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8/edit?gid=1435857518#gid=1435857518'

const openKartuStokDrive = () => {
  if (import.meta.client) {
    window.open(KARTU_STOK_DRIVE_URL, '_blank', 'noopener,noreferrer')
  }
}

const openDataMasterSheet = () => {
  if (import.meta.client) {
    window.open(DATA_MASTER_SHEET_URL, '_blank', 'noopener,noreferrer')
  }
}

const handleSave = () => {
  if (import.meta.client) {
    localStorage.setItem('sikuta_selected_gudang', selectedGudang.value)
    localStorage.setItem('sikuta_selected_blok', selectedBlok.value)
  }
  showToast(`Pilihan Gudang ${selectedGudang.value} & Blok ${selectedBlok.value} berhasil disimpan.`)
}

const recentBloks = ref<{ gudang: string; blok: string }[]>([])

const recordRecentBlok = (gudang: string, blok: string) => {
  const g = gudang.trim().toUpperCase()
  const b = blok.trim().toUpperCase()
  if (!g || !b) return
  const filtered = recentBloks.value.filter(r => !(r.gudang === g && r.blok === b))
  recentBloks.value = [{ gudang: g, blok: b }, ...filtered].slice(0, 5)
  if (import.meta.client) {
    localStorage.setItem('sikuta_recent_bloks', JSON.stringify(recentBloks.value))
  }
}

const quickOpenBlok = (gudang: string, blok: string) => {
  selectedGudang.value = gudang
  selectedBlok.value = blok
  if (import.meta.client) {
    localStorage.setItem('sikuta_selected_gudang', gudang)
    localStorage.setItem('sikuta_selected_blok', blok)
  }
  handleCekStok()
}

const recentTransactions = computed(() => {
  return [...transactions.value]
    .sort((a, b) => (parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)) - (parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)))
    .slice(0, 4)
})

const handleCekStok = () => {
  hasCheckedStock.value = true
  selectedPipeId.value = null
  stockFilterQuery.value = ''
  recordRecentBlok(selectedGudang.value, selectedBlok.value)
}

const backToSelector = () => {
  hasCheckedStock.value = false
  selectedPipeId.value = null
}

const selectPipe = (item: InventoryItem) => {
  selectedPipeId.value = item.id
}

// MATCHING ITEMS STRICTLY BY SELECTED GUDANG & BLOK
const matchingItems = computed(() => {
  const gLetter = selectedGudang.value.trim().toUpperCase()
  const bLetter = selectedBlok.value.trim().toUpperCase()

  return items.value.filter(item => {
    const ig = (item.gudang || '').trim().toUpperCase()
    const ib = (item.blok || '').trim().toUpperCase()
    if (ig || ib) {
      return ig === gLetter && ib === bLetter
    }
    const rack = (item.rack_location || '').toUpperCase()
    return rack.includes(gLetter) && rack.includes(bLetter)
  })
})

const filteredMatchingItems = computed(() => {
  const list = matchingItems.value.filter(item =>
    matchesSmartSearch(stockFilterQuery.value, [
      item.sku,
      item.name,
      item.jenis_pipa,
      item.deskripsi,
      item.ukuran,
      item.kelas,
      item.sloc,
      item.tanggal_masuk_tumpukan
    ])
  )
  return [...list].sort((a, b) => {
    const aHas = Number(a.current_stock || 0) > 0 ? 1 : 0
    const bHas = Number(b.current_stock || 0) > 0 ? 1 : 0
    if (bHas !== aHas) return bHas - aHas
    const tb = parseSikutaTimestamp(b.tanggal_masuk_tumpukan) || parseSikutaTimestamp(b.updated_at)
    const ta = parseSikutaTimestamp(a.tanggal_masuk_tumpukan) || parseSikutaTimestamp(a.updated_at)
    if (tb !== ta) return tb - ta
    return Number(b.current_stock || 0) - Number(a.current_stock || 0)
  })
})

const selectedPipe = computed(() => {
  if (!selectedPipeId.value) return null
  return items.value.find(i => i.id === selectedPipeId.value) || null
})

const formatTonase = (item: InventoryItem) => {
  if (item.tonase_kg !== undefined && item.tonase_kg !== null) {
    return Number(item.tonase_kg).toFixed(1)
  }
  return (item.current_stock * 63.24).toFixed(1)
}

const formatShortDate = (dateStr?: string) => {
  if (!dateStr) return 'Nov 27, 2026'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const effectiveMaxStockPc = computed(() => {
  if (!selectedPipe.value) return 200
  const m = Number(selectedPipe.value.max_stock || 0)
  return m > 0 ? m : 200
})

const effectiveMaxStockKg = computed(() => {
  if (!selectedPipe.value) return 0
  const mKg = Number(selectedPipe.value.max_stock_kg || 0)
  if (mKg > 0) return Number(mKg.toFixed(1))
  const curPc = Number(selectedPipe.value.current_stock || 0)
  const curKg = Number(formatTonase(selectedPipe.value))
  if (curPc > 0 && curKg > 0) {
    return Number(((curKg / curPc) * effectiveMaxStockPc.value).toFixed(1))
  }
  return 0
})

const stockGapPc = computed(() => {
  if (!selectedPipe.value) return 0
  return Math.max(0, effectiveMaxStockPc.value - Number(selectedPipe.value.current_stock || 0))
})

const stockGapDisplay = computed(() => {
  if (!selectedPipe.value) return '0 PC | 0 KG'
  const diffPc = stockGapPc.value
  const diffKg = Math.max(0, effectiveMaxStockKg.value - Number(formatTonase(selectedPipe.value))).toFixed(1)
  return `${diffPc} ${selectedPipe.value.unit} | ${diffKg} KG`
})

const selectedPipeHistory = computed(() => {
  if (!selectedPipe.value) return []
  return transactions.value.filter(t =>
    t.items?.some(line => line.item_id === selectedPipe.value?.id) ||
    (t.notes && t.notes.includes(selectedPipe.value.sku))
  )
})

// ACTION MODALS (MUAT, PENERIMAAN, TRANSFER, HISTORY)
type ModalKind = 'MUAT' | 'PENERIMAAN' | 'PENERIMAAN_ITEM' | 'TRANSFER' | 'HISTORY' | null
const activeModal = ref<ModalKind>(null)

const openActionModal = (kind: ModalKind) => {
  if (isGuest.value && kind !== 'HISTORY') return
  activeModal.value = kind
}

const onDrawerDone = (payload: { message: string; createdId?: string }) => {
  if (payload.createdId) selectedPipeId.value = payload.createdId
  showToast(payload.message)
  activeModal.value = null
}

const applyRouteBlokQuery = () => {
  const qg = typeof route.query.gudang === 'string' ? route.query.gudang.trim().toUpperCase() : ''
  const qb = typeof route.query.blok === 'string' ? route.query.blok.trim().toUpperCase() : ''
  if (qg && qb) {
    selectedGudang.value = qg
    selectedBlok.value = qb
    handleCekStok()
    router.replace({ path: '/', query: {} })
  }
}

watch(() => [route.query.gudang, route.query.blok], () => {
  applyRouteBlokQuery()
})

onMounted(() => {
  initStore()
  if (import.meta.client) {
    currentDayKey.value = getLocalDateKey()
    dayTickTimer = setInterval(() => {
      const nextKey = getLocalDateKey()
      if (nextKey !== currentDayKey.value) {
        currentDayKey.value = nextKey
      }
    }, 60000)

    const savedG = localStorage.getItem('sikuta_selected_gudang')
    if (savedG) selectedGudang.value = savedG
    const savedB = localStorage.getItem('sikuta_selected_blok')
    if (savedB) selectedBlok.value = savedB
    const savedSplit = Number(localStorage.getItem('sikuta_split_width'))
    if (savedSplit >= 25 && savedSplit <= 75) leftPaneWidth.value = savedSplit
    try {
      const savedRecent = JSON.parse(localStorage.getItem('sikuta_recent_bloks') || '[]')
      if (Array.isArray(savedRecent)) recentBloks.value = savedRecent.slice(0, 5)
    } catch {}
  }
  applyRouteBlokQuery()
})

onUnmounted(() => {
  stopResize()
  if (dayTickTimer) {
    clearInterval(dayTickTimer)
    dayTickTimer = null
  }
})
</script>
