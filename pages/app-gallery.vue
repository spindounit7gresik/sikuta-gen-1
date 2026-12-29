<template>
  <div class="flex-1 flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div
      class="h-14 px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div>
        <h2 class="text-base font-semibold" :style="{ color: 'var(--color-text-primary)' }">
          App Gallery
        </h2>
        <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
          Seluruh aplikasi pergudangan PT SPINDO Unit 7 Gresik dalam 1 platform terpadu
        </p>
      </div>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
        <!-- 1. SIKUTA INVENTARIS TAHAP 1 -->
        <NuxtLink
          to="/"
          class="group border rounded-2xl p-5 surface-card shadow-2xs space-y-3.5 transition-all hover:border-red-500/60 hover:shadow-md flex flex-col justify-between"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="space-y-3">
            <div
              class="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm"
              :style="{ backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent)' }"
            >
              SK
            </div>
            <div>
              <h3 class="font-bold text-sm group-hover:text-red-500 transition-colors" :style="{ color: 'var(--color-text-primary)' }">
                SIKUTA Inventaris Tahap 1
              </h3>
              <p class="text-xs mt-1 leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                Sistem Pergudangan Pipa &amp; Coil Baja Spindo — Muat, Penerimaan, Transfer Blok, History, &amp; Kartu Stok otomatis.
              </p>
            </div>
          </div>
          <div class="flex items-center justify-between pt-2">
            <span
              class="inline-block px-2.5 py-0.5 text-[10px] font-semibold rounded-full border"
              :style="{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderColor: 'var(--color-success-border)' }"
            >
              Aplikasi Aktif
            </span>
            <span class="text-xs font-semibold text-red-500 group-hover:translate-x-0.5 transition-transform">Buka →</span>
          </div>
        </NuxtLink>

        <!-- 2. DENAH LAYOUT 2D GUDANG (WMS SC-U7) -->
        <NuxtLink
          to="/denah-2d"
          class="group border rounded-2xl p-5 surface-card shadow-2xs space-y-3.5 transition-all hover:border-sky-500/70 hover:shadow-md flex flex-col justify-between"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="space-y-3">
            <div class="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm bg-sky-500/15 text-sky-600 dark:text-sky-400">
              2D
            </div>
            <div>
              <h3 class="font-bold text-sm group-hover:text-sky-500 transition-colors" :style="{ color: 'var(--color-text-primary)' }">
                Denah Layout 2D Gudang (WMS SC-U7)
              </h3>
              <p class="text-xs mt-1 leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                Visualisasi cetak biru 2D interaktif Gedung 100m × 100m (Gudang A–D, 36 Blok A1–L3, SLOC, okupansi, &amp; aksi langsung).
              </p>
            </div>
          </div>
          <div class="flex items-center justify-between pt-2">
            <span
              class="inline-block px-2.5 py-0.5 text-[10px] font-semibold rounded-full border"
              :style="{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderColor: 'var(--color-success-border)' }"
            >
              Terintegrasi • Live
            </span>
            <span class="text-xs font-semibold text-sky-500 group-hover:translate-x-0.5 transition-transform">Buka Denah 2D →</span>
          </div>
        </NuxtLink>

        <!-- 3. SPINDO STOCK OPNAME FISIK & AI COUNTER -->
        <NuxtLink
          to="/stock-opname-fisik"
          class="group border rounded-2xl p-5 surface-card shadow-2xs space-y-3.5 transition-all hover:border-emerald-500/70 hover:shadow-md flex flex-col justify-between"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="space-y-3">
            <div class="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              SO
            </div>
            <div>
              <h3 class="font-bold text-sm group-hover:text-emerald-500 transition-colors" :style="{ color: 'var(--color-text-primary)' }">
                SPINDO Stock Opname Fisik
              </h3>
              <p class="text-xs mt-1 leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                Aplikasi Stock Opname per Gudang &amp; 36 Blok dengan kalkulator Bundle + Pipa Lepas, AI Hitung Foto, &amp; sinkron otomatis ke Rekap Opname.
              </p>
            </div>
          </div>
          <div class="flex items-center justify-between pt-2">
            <span
              class="inline-block px-2.5 py-0.5 text-[10px] font-semibold rounded-full border"
              :style="{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderColor: 'var(--color-success-border)' }"
            >
              Terintegrasi • Live
            </span>
            <span class="text-xs font-semibold text-emerald-500 group-hover:translate-x-0.5 transition-transform">Buka Opname →</span>
          </div>
        </NuxtLink>

        <!-- 4. SIKUTA GEN 1 TAHAP 3 -->
        <div
          class="border rounded-2xl p-5 surface-card shadow-2xs space-y-3.5 opacity-80 flex flex-col justify-between"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="space-y-3">
            <div
              class="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-sm"
              :style="{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info-text)' }"
            >
              G3
            </div>
            <div>
              <h3 class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">SIKUTA Gen 1 Tahap 3</h3>
              <p class="text-xs mt-1 leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                Pengembangan lanjutan sistem pergudangan SIKUTA Gen 1.
              </p>
            </div>
          </div>
          <div class="pt-2">
            <span
              class="inline-block px-2.5 py-0.5 text-[10px] font-semibold rounded-full border"
              :style="{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)', borderColor: 'var(--color-warning-border)' }"
            >
              Upcoming
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
