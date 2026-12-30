<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div
      class="h-14 px-5 md:px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-2.5">
        <h2 class="text-base font-bold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
          About SIKUTA
        </h2>
        <span
          class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white"
          style="background: linear-gradient(135deg, #E53935 0%, #B71C1C 100%);"
        >
          GEN 1 · v2.0.0
        </span>
      </div>
      <span class="text-[11px] font-mono hidden sm:inline" :style="{ color: 'var(--color-text-tertiary)' }">
        PT SPINDO Tbk — Unit 7 Gresik
      </span>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
      <div class="max-w-3xl mx-auto space-y-5">
        <!-- HERO CARD -->
        <div
          class="p-5 sm:p-6 border rounded-2xl surface-card shadow-xs space-y-5"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <div class="flex items-center gap-3.5">
              <div
                class="w-14 h-14 rounded-2xl bg-white p-2 flex items-center justify-center shadow-sm border flex-shrink-0"
                style="border-color: rgba(229,57,53,0.22);"
              >
                <img src="/icon-192.png" alt="SPINDO" class="w-full h-full object-contain" />
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <h3 class="text-lg font-extrabold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
                    SIKUTA GEN 1
                  </h3>
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    Smart Warehouse Platform
                  </span>
                </div>
                <p class="text-xs mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
                  Sistem Informasi Pergudangan &amp; Supply Chain · PT Steel Pipe Industry of Indonesia Tbk (Unit 7 Gresik)
                </p>
              </div>
            </div>
          </div>

          <p class="text-xs sm:text-[13px] leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
            <strong :style="{ color: 'var(--color-text-primary)' }">SIKUTA GEN 1</strong> adalah platform manajemen gudang terpadu generasi terbaru untuk tim operasional dan logistik
            <strong :style="{ color: 'var(--color-text-primary)' }">PT SPINDO Plant 7 Gresik</strong>.
            Dirancang untuk pencatatan stok pipa baja yang instan, akurat, hemat kuota, serta terintegrasi penuh dengan
            <strong :style="{ color: 'var(--color-text-primary)' }">Mapping 2D Gudang</strong>,
            <strong :style="{ color: 'var(--color-text-primary)' }">Stock Opname Cerdas (YOLO AI)</strong>, dan backup otomatis ke
            <strong :style="{ color: 'var(--color-text-primary)' }">Google Sheets &amp; Kartu Stok Drive</strong>.
          </p>

          <!-- ECOSYSTEM MODULES -->
          <div class="space-y-2.5">
            <div class="text-[11px] font-bold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
              Ekosistem Aplikasi Terintegrasi (1 Domain)
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <NuxtLink
                to="/"
                class="p-3.5 rounded-xl border transition-all hover:border-red-400/70 space-y-1.5 block"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold" :style="{ color: 'var(--color-text-primary)' }">📦 SIKUTA GEN 1</span>
                  <span class="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">Aktif</span>
                </div>
                <p class="text-[11px] leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                  Inventaris Gudang A–D, Penerimaan, Pengiriman, Transfer Antar Blok, History Bulanan, Verifikasi Kasie/Kadep &amp; Cetak Kartu Stok.
                </p>
              </NuxtLink>

              <NuxtLink
                to="/mapping-2d"
                class="p-3.5 rounded-xl border transition-all hover:border-sky-400/70 space-y-1.5 block"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold" :style="{ color: 'var(--color-text-primary)' }">🗺️ Mapping 2D</span>
                  <span class="text-[10px] font-mono text-sky-600 dark:text-sky-400 font-bold">WMS SC-U7</span>
                </div>
                <p class="text-[11px] leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                  Peta denah 2D interaktif 144 blok (A–L), kalkulasi okupansi geometris pipa, cetak identitas blok &amp; export Excel 4 Gudang.
                </p>
              </NuxtLink>

              <NuxtLink
                to="/stock-opname-app"
                class="p-3.5 rounded-xl border transition-all hover:border-amber-400/70 space-y-1.5 block"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <div class="flex items-center justify-between">
                  <span class="text-xs font-extrabold" :style="{ color: 'var(--color-text-primary)' }">📋 Opname Cerdas</span>
                  <span class="text-[10px] font-mono text-amber-600 dark:text-amber-400 font-bold">YOLO AI</span>
                </div>
                <p class="text-[11px] leading-relaxed" :style="{ color: 'var(--color-text-tertiary)' }">
                  Kalkulator bundle/baris, penghitung ujung pipa lepas otomatis via YOLO AI + koreksi ketuk titik langsung di foto &amp; sinkron Neon.
                </p>
              </NuxtLink>
            </div>
          </div>

          <!-- TECHNICAL SPECS GRID -->
          <div class="space-y-2.5 pt-1">
            <div class="text-[11px] font-bold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
              Arsitektur &amp; Teknologi
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                class="p-3.5 rounded-xl border space-y-1"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="text-xs font-bold block" :style="{ color: 'var(--color-text-primary)' }">Versi &amp; Framework</span>
                <span class="font-mono text-[11px] block" :style="{ color: 'var(--color-text-tertiary)' }">
                  v2.0.0 · Nuxt 3 + Vue 3 + Tailwind CSS v4 (PWA)
                </span>
              </div>

              <div
                class="p-3.5 rounded-xl border space-y-1"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="text-xs font-bold block" :style="{ color: 'var(--color-text-primary)' }">Database &amp; Hosting</span>
                <span class="font-mono text-[11px] block" :style="{ color: 'var(--color-text-tertiary)' }">
                  Cloudflare Pages + Neon PostgreSQL (3 Skema Terisolasi)
                </span>
              </div>

              <div
                class="p-3.5 rounded-xl border space-y-1"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="text-xs font-bold block" :style="{ color: 'var(--color-text-primary)' }">Sinkronisasi Google Sheets</span>
                <span class="font-mono text-[11px] block" :style="{ color: 'var(--color-text-tertiary)' }">
                  1 Arah Event-Driven Wakeup (~10 dtk) + Mode Hemat Neon
                </span>
              </div>

              <div
                class="p-3.5 rounded-xl border space-y-1"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="text-xs font-bold block" :style="{ color: 'var(--color-text-primary)' }">AI Computer Vision</span>
                <span class="font-mono text-[11px] block" :style="{ color: 'var(--color-text-tertiary)' }">
                  Roboflow YOLO Pipe Counter + Tap-to-Correct
                </span>
              </div>
            </div>
          </div>

          <!-- FOOTER -->
          <div
            class="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]"
            :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }"
          >
            <span>© {{ new Date().getFullYear() }} Supply Chain &amp; Warehouse — PT SPINDO Tbk Unit 7 Gresik</span>
            <NuxtLink
              to="/app-gallery"
              class="font-semibold hover:underline"
              style="color: var(--color-accent);"
            >
              Buka App Gallery →
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
