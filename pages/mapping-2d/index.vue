<template>
  <div :class="isDark ? 'bg-[#090d16] text-slate-300' : 'bg-[#f4f6f9] text-slate-900'" class="min-h-screen flex flex-col antialiased transition-colors">
    <!-- WELCOME TRANSITION OVERLAY: SELAMAT DATANG DI MAPPING 2D -->
    <transition
      leave-active-class="transition duration-300 ease-out"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showWelcome"
        class="fixed inset-0 z-[150] flex items-center justify-center p-6"
        style="background: radial-gradient(circle at top, #0c2638 0%, #07131c 100%);"
      >
        <div class="text-center space-y-4 max-w-sm">
          <div class="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center font-mono text-2xl font-black text-white shadow-2xl border border-sky-400/40" style="background: linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%);">
            2D
          </div>
          <div>
            <p class="font-mono text-[10px] tracking-[0.25em] uppercase text-sky-400 font-bold">PT SPINDO Tbk · WMS SC-U7</p>
            <h1 class="text-xl sm:text-2xl font-black text-white mt-1">Selamat Datang di Mapping 2D</h1>
            <p class="text-xs text-slate-400 mt-1">Denah Layout &amp; Inventaris Gudang 100m × 100m</p>
          </div>
          <div class="w-44 h-1 mx-auto rounded-full overflow-hidden bg-white/10">
            <div class="h-full bg-sky-400 animate-pulse w-full" />
          </div>
        </div>
      </div>
    </transition>

    <!-- EXACT NAVBAR FROM Project-Supply-Chain-Spindo (Navbar.vue) -->
    <header
      :class="isDark ? 'bg-[#090d16]/95 border-slate-800' : 'bg-white/95 border-slate-200'"
      class="sticky top-0 z-40 border-b backdrop-blur"
    >
      <div class="max-w-screen-2xl mx-auto px-4 sm:px-6">
        <div class="flex h-16 items-center justify-between gap-3">
          <!-- Brand Wordmark -->
          <div class="flex items-center space-x-3">
            <span class="border-l-4 border-sky-600 pl-2 text-base font-black tracking-tight" :class="isDark ? 'text-white' : 'text-slate-900'">
              SPINDO
            </span>
            <div :class="isDark ? 'bg-slate-700' : 'bg-slate-300'" class="h-5 w-px" />
            <span :class="isDark ? 'text-slate-400' : 'text-slate-500'" class="font-mono text-[10px] font-semibold tracking-[0.16em]">
              WMS SC-U7 PIPE
            </span>
          </div>

          <!-- Right Controls -->
          <div class="flex items-center space-x-2">
            <button
              type="button"
              @click="showReportModal = true"
              class="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded transition cursor-pointer border"
              :class="isDark ? 'border-slate-800 hover:bg-slate-800/60' : 'border-slate-200 hover:bg-slate-100'"
              title="Klik untuk melihat Kondisi Total Gudang"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span :class="isDark ? 'text-slate-300' : 'text-slate-600'" class="font-mono text-[9px] font-bold tracking-wider">SIKUTA LIVE</span>
            </button>

            <button
              type="button"
              @click="handleRefresh"
              :disabled="isRefreshing"
              :class="isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-amber-400' : 'text-slate-500 hover:bg-slate-100 hover:text-amber-600'"
              class="p-2 rounded transition cursor-pointer"
              title="Sinkronkan & muat ulang denah"
            >
              <svg :class="isRefreshing ? 'animate-spin' : ''" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            <button
              type="button"
              @click="toggleTheme"
              :class="isDark ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'"
              class="p-2 rounded transition cursor-pointer"
              :title="isDark ? 'Gunakan light mode' : 'Gunakan dark mode'"
            >
              <svg v-if="isDark" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="4" /><path stroke-linecap="round" stroke-width="2" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
              </svg>
              <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
              </svg>
            </button>

            <NuxtLink
              to="/app-gallery"
              class="px-2.5 py-1.5 rounded border font-mono text-[10px] font-bold transition"
              :class="isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'"
            >
              ← SIKUTA
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <!-- MAIN CONTENT (EXACT BlueprintWarehouseMap.vue LAYOUT) -->
    <main class="mx-auto w-full max-w-screen-2xl px-4 py-5 sm:px-6 sm:py-7 flex-1">
      <section class="space-y-4">
        <!-- HEADER SECTION -->
        <div
          class="flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end"
          :class="isDark ? 'border-slate-800' : 'border-slate-200'"
        >
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
              SC-U7 / DENAH OPERASIONAL
            </p>
            <h1 class="mt-1 text-2xl font-black tracking-tight" :class="isDark ? 'text-slate-100' : 'text-slate-900'">
              Denah Gedung Supply Chain
            </h1>
            <p class="mt-1 max-w-3xl text-sm leading-6" :class="isDark ? 'text-slate-400' : 'text-slate-500'">
              Pilih gudang untuk membuka blok, SLOC, dan stok pipa. Pilih blok untuk melihat rincian inventaris.
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wide" :class="isDark ? 'text-slate-400' : 'text-slate-500'">
            <span class="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Data WMS aktif</span>

            <input
              v-model="searchQuery"
              type="text"
              placeholder="Cari pipa / blok..."
              class="ml-1 px-2.5 py-1.5 rounded border text-[11px] font-sans normal-case outline-none w-36 sm:w-44"
              :class="isDark ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'"
            />

            <button
              v-if="activeWarehouse"
              type="button"
              @click="printIdentitasBlok(activeWarehouse)"
              class="rounded border px-2.5 py-1.5 font-sans font-black transition cursor-pointer"
              :class="isDark ? 'border-slate-600 bg-slate-800 text-slate-200 hover:border-cyan-500 hover:text-cyan-300' : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-sky-500 hover:text-sky-600'"
            >
              🖨️ Cetak Label
            </button>

            <button
              v-if="activeWarehouse"
              type="button"
              :disabled="isExporting"
              @click="exportExcel(activeWarehouse.code)"
              class="rounded border px-2.5 py-1.5 font-sans font-black transition cursor-pointer disabled:opacity-50"
              :class="isDark ? 'border-emerald-800 bg-emerald-900/30 text-emerald-400' : 'border-emerald-300 bg-emerald-50 text-emerald-700'"
            >
              📊 Excel (Ini)
            </button>

            <button
              type="button"
              :disabled="isExporting"
              @click="exportExcel('ALL')"
              class="rounded border border-emerald-600 bg-emerald-600 px-2.5 py-1.5 font-sans font-black text-white shadow-sm transition hover:bg-emerald-500 cursor-pointer disabled:opacity-50"
            >
              {{ isExporting ? 'Export...' : '📊 Excel (Semua)' }}
            </button>

            <button
              v-if="activeWarehouse"
              type="button"
              @click="closeWarehouse"
              class="rounded border px-2.5 py-1.5 font-sans font-black transition cursor-pointer"
              :class="isDark ? 'border-slate-700 text-slate-300 hover:border-amber-500 hover:text-amber-400' : 'border-slate-300 text-slate-600 hover:border-amber-500 hover:text-amber-600'"
            >
              Kembali ke semua gudang
            </button>
          </div>
        </div>

        <!-- BLUEPRINT CANVAS -->
        <div
          class="relative overflow-x-auto border p-2 sm:p-4"
          :class="isDark ? 'border-slate-700 bg-[#07131c]' : 'border-slate-200 bg-white'"
        >
          <div class="min-w-[800px] pb-4">
            <div class="mb-2 flex items-center justify-between px-2 font-mono text-[9px] uppercase tracking-[0.15em]" :class="isDark ? 'text-cyan-200/60' : 'text-slate-500'">
              <span>PT SPINDO Tbk - Unit 7 Gresik</span>
              <span>GUDANG 1-4 / FLOOR PLAN</span>
            </div>

            <!-- MASTER 4-WAREHOUSE SVG (EXACT) -->
            <svg v-if="!activeWarehouse" viewBox="0 0 1200 1240" class="h-auto w-full" role="img" aria-label="Denah gabungan gedung 100 meter dengan empat gudang">
              <defs>
                <marker id="dimension-arrow" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                  <path d="M0 0L8 4L0 8Z" :fill="isDark ? 'rgba(165,243,252,0.6)' : '#64748b'" />
                </marker>
              </defs>
              <rect width="1200" height="1240" :fill="isDark ? '#07131c' : '#ffffff'" />
              <rect x="100" y="100" width="1000" height="1000" rx="2" :fill="isDark ? '#0b2230' : '#ffffff'" :stroke="isDark ? 'rgba(207,250,254,0.8)' : '#334155'" stroke-width="4" />
              <rect x="120" y="120" width="960" height="960" fill="none" :stroke="isDark ? 'rgba(165,243,252,0.5)' : '#94a3b8'" stroke-width="2" />
              <text x="120" y="68" :fill="isDark ? '#cffafe' : '#334155'" font-size="16" font-family="monospace" font-weight="700">GEDUNG UTAMA / DENAH GUDANG 1-4</text>
              <text x="1080" y="68" text-anchor="end" fill="#f59e0b" font-size="10" font-family="monospace" font-weight="700">100 m x 100 m</text>

              <g
                v-for="(warehouse, index) in blueprintWarehouses"
                :key="warehouse.code"
                @click="openWarehouse(warehouse)"
                @mouseenter="hoveredWarehouse = warehouse.code"
                @mouseleave="hoveredWarehouse = null"
                class="cursor-pointer transition-opacity duration-200"
                :opacity="hoveredWarehouse && hoveredWarehouse !== warehouse.code ? 0.3 : 1"
              >
                <rect v-if="index > 0" x="120" :y="masterHotspot(index).y - 1" width="960" height="2" :fill="isDark ? 'rgba(165,243,252,0.5)' : '#94a3b8'" />
                <text x="1060" :y="masterHotspot(index).y + 124" text-anchor="middle" :transform="`rotate(-90 1060 ${masterHotspot(index).y + 124})`" fill="#f59e0b" font-size="11" font-family="monospace" font-weight="700">
                  {{ warehouse.name.toUpperCase() }}
                </text>
                <rect :x="masterHotspot(index).x + 12" :y="masterHotspot(index).y + 28" width="876" height="198" :fill="isDark ? '#0b2230' : '#ffffff'" :stroke="isDark ? 'rgba(165,243,252,0.4)' : 'rgba(148,163,184,0.7)'" stroke-width="1" />
                <rect :x="masterHotspot(index).x + 20" :y="masterHotspot(index).y + 36" width="397" height="36" rx="1" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
                <rect :x="masterHotspot(index).x + 20" :y="masterHotspot(index).y + 124" width="397" height="72" rx="1" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
                <rect :x="masterHotspot(index).x + 505" :y="masterHotspot(index).y + 36" width="367" height="36" rx="1" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
                <rect :x="masterHotspot(index).x + 505" :y="masterHotspot(index).y + 124" width="367" height="72" rx="1" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
                <rect :x="masterHotspot(index).x + 20" :y="masterHotspot(index).y + 86" width="860" height="32" rx="2" :fill="isDark ? 'rgba(252,211,77,0.1)' : 'rgba(251,191,36,0.15)'" stroke="rgba(245,158,11,0.7)" />
                <text :x="masterHotspot(index).x + 450" :y="masterHotspot(index).y + 106" text-anchor="middle" :fill="isDark ? '#fde68a' : '#b45309'" font-size="7" font-family="monospace" font-weight="700">JALUR UTAMA</text>
                <rect :x="masterHotspot(index).x + 440" :y="masterHotspot(index).y + 34" width="52" height="182" :fill="isDark ? 'rgba(252,211,77,0.1)' : 'rgba(252,211,77,0.2)'" stroke="rgba(245,158,11,0.6)" stroke-width="1.5" />
                <text :x="masterHotspot(index).x + 466" :y="masterHotspot(index).y + 128" text-anchor="middle" :transform="`rotate(-90 ${masterHotspot(index).x + 466} ${masterHotspot(index).y + 128})`" :fill="isDark ? '#fde68a' : '#b45309'" font-size="6" font-family="monospace" font-weight="700">AKSES</text>
                <g v-for="block in warehouse.blocks" :key="block.sloc">
                  <rect :x="masterBlockBox(index, block).x" :y="masterBlockBox(index, block).y" :width="masterBlockBox(index, block).width" :height="masterBlockBox(index, block).height" rx="2" :fill="getMasterBlockFill(block)" :stroke="getMasterBlockStroke(block)" :stroke-width="isBlockSearchMatch(block) ? 2.5 : 1" />
                  <text :x="masterBlockBox(index, block).x + masterBlockBox(index, block).width / 2" :y="masterBlockBox(index, block).y + 14" text-anchor="middle" :fill="isDark ? '#ecfeff' : '#334155'" font-size="6.5" font-family="monospace" font-weight="700">{{ block.sloc }}</text>
                </g>
              </g>
              <path d="M100 1130H1100" fill="none" :stroke="isDark ? 'rgba(165,243,252,0.6)' : '#64748b'" marker-start="url(#dimension-arrow)" marker-end="url(#dimension-arrow)" />
              <text x="600" y="1150" text-anchor="middle" :fill="isDark ? 'rgba(165,243,252,0.7)' : '#64748b'" font-size="10" font-family="monospace">DIMENSI LUAR 100 m</text>
              <path d="M1130 100V1100" fill="none" :stroke="isDark ? 'rgba(165,243,252,0.6)' : '#64748b'" marker-start="url(#dimension-arrow)" marker-end="url(#dimension-arrow)" />
              <text x="1120" y="600" text-anchor="middle" transform="rotate(-90 1120 600)" :fill="isDark ? 'rgba(165,243,252,0.7)' : '#64748b'" font-size="10" font-family="monospace">DIMENSI LUAR 100 m</text>
              <text x="600" y="88" text-anchor="middle" :fill="isDark ? 'rgba(165,243,252,0.7)' : '#64748b'" font-size="8" font-family="monospace">AREA DALAM 96 m x 96 m / SKALA 1 m = 10 UNIT</text>
            </svg>

            <!-- DETAIL SINGLE WAREHOUSE SVG (EXACT) -->
            <svg v-else viewBox="0 0 1200 800" class="h-auto w-full" role="img" :aria-label="`Blueprint ${activeWarehouse.name}`">
              <rect width="1200" height="800" :fill="isDark ? '#07131c' : '#ffffff'" />
              <rect x="58" y="62" width="1084" height="680" :fill="isDark ? '#0b2230' : '#ffffff'" :stroke="isDark ? 'rgba(207,250,254,0.8)' : '#334155'" stroke-width="4" />
              <path d="M58 126H1142" :stroke="isDark ? 'rgba(165,243,252,0.4)' : '#64748b'" stroke-width="2" />
              <text x="82" y="96" :fill="isDark ? '#cffafe' : '#334155'" font-size="16" font-family="monospace" font-weight="700">GD-{{ activeWarehouse.code }} / {{ activeWarehouse.name.toUpperCase() }} - FLOOR PLAN</text>
              <text x="1118" y="96" text-anchor="end" fill="#f59e0b" font-size="10" font-family="monospace" font-weight="700" class="cursor-pointer" @click="closeWarehouse">BACK TO GUDANG</text>
              <rect x="78" y="160" width="1044" height="500" :fill="isDark ? '#0b2230' : '#ffffff'" :stroke="isDark ? 'rgba(103,232,249,0.8)' : 'rgba(8,145,178,0.9)'" stroke-width="3" />
              <rect x="88" y="300" width="1024" height="54" rx="2" :fill="isDark ? 'rgba(252,211,77,0.1)' : 'rgba(251,191,36,0.15)'" stroke="rgba(245,158,11,0.8)" stroke-width="2" />
              <text x="600" y="333" text-anchor="middle" :fill="isDark ? '#fde68a' : '#b45309'" font-size="11" font-family="monospace" font-weight="700">JALUR UTAMA</text>
              <rect x="716" y="190" width="68" height="351" :fill="isDark ? 'rgba(252,211,77,0.1)' : 'rgba(252,211,77,0.2)'" stroke="rgba(245,158,11,0.6)" stroke-width="1.5" />
              <text x="754" y="510" text-anchor="middle" transform="rotate(-90 754 510)" :fill="isDark ? '#fde68a' : '#b45309'" font-size="8" font-family="monospace" font-weight="700">AKSES</text>
              <rect x="96" y="199" width="588" height="53" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
              <rect x="96" y="364" width="588" height="178" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
              <rect x="822" y="199" width="262" height="53" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />
              <rect x="822" y="364" width="262" height="178" fill="none" stroke="rgba(239,68,68,0.55)" stroke-width="1.5" />

              <g v-for="block in activeWarehouse.blocks" :key="block.sloc" @click="selectedBlock = block" class="cursor-pointer" role="button" tabindex="0">
                <title>GD {{ activeWarehouse.code }} · SLOC {{ block.sloc }} (Blok {{ block.code }})</title>
                <rect :x="detailBlockBox(block).x" :y="detailBlockBox(block).y" :width="detailBlockBox(block).width" :height="detailBlockBox(block).height" rx="2" :fill="getDetailBlockFill(block)" :stroke="selectedBlock?.sloc === block.sloc ? '#f59e0b' : getDetailBlockStroke(block)" stroke-width="2" />
                <text :x="detailBlockBox(block).x + detailBlockBox(block).width / 2" :y="detailBlockBox(block).y + 18" text-anchor="middle" :fill="isDark ? '#ecfeff' : '#1e293b'" font-size="9.5" font-family="monospace" font-weight="700">{{ block.sloc }}</text>
                <text :x="detailBlockBox(block).x + detailBlockBox(block).width / 2" :y="detailBlockBox(block).y + 32" text-anchor="middle" fill="#f59e0b" font-size="7.5" font-family="monospace" font-weight="700">{{ block.code }}</text>
                <text :x="detailBlockBox(block).x + detailBlockBox(block).width - 6" :y="detailBlockBox(block).y + 18" text-anchor="end" :fill="isDark ? 'rgba(207,250,254,0.6)' : '#64748b'" font-size="7" font-family="monospace">{{ block.items.length }}</text>
                <rect :x="detailBlockBox(block).x + 6" :y="detailBlockBox(block).y + 38" :width="detailBlockBox(block).width - 12" height="3" rx="1" :fill="isDark ? '#07131c' : '#e2e8f0'" />
                <rect :x="detailBlockBox(block).x + 6" :y="detailBlockBox(block).y + 38" :width="(detailBlockBox(block).width - 12) * Math.min(100, block.occupancyPct) / 100" height="3" rx="1" :fill="block.occupancyPct >= 90 ? '#ef4444' : block.occupancyPct >= 60 ? '#f59e0b' : block.items.length ? '#10b981' : '#cbd5e1'" />
              </g>
              <text x="82" y="700" fill="#f59e0b" font-size="9" font-family="monospace" font-weight="700">LAYOUT PENYIMPANAN / JALUR UTAMA</text>
            </svg>
          </div>
        </div>

        <!-- LEGEND BAR (EXACT) -->
        <div
          class="grid gap-3 rounded-lg border p-3 text-xs sm:grid-cols-[1fr_auto] sm:items-center"
          :class="isDark ? 'border-slate-800 bg-slate-900 text-slate-300' : 'border-slate-200 bg-white text-slate-500'"
        >
          <p><span class="font-semibold" :class="isDark ? 'text-white' : 'text-slate-900'">Cara menggunakan:</span> pilih gudang, lalu pilih blok untuk melihat stok.</p>
          <div class="flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-wide">
            <span class="inline-flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm border border-emerald-500 bg-emerald-500/25" />Terisi</span>
            <span class="inline-flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm border border-slate-400 bg-white dark:bg-[#0d2c3c]" />Kosong</span>
            <span class="inline-flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm border border-yellow-600 bg-yellow-400/25" />Akses</span>
          </div>
        </div>
      </section>
    </main>

    <footer class="mt-8 border-t py-5 text-center text-[11px] font-mono" :class="isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-500'">
      PT Steel Pipe Industry of Indonesia Tbk (SPINDO) &mdash; WMS SC-U7 &copy; 2026
    </footer>

    <!-- EXACT WarehouseBlockPanel.vue SLIDE-OVER -->
    <div
      v-if="selectedBlock && activeWarehouse"
      @click.self="selectedBlock = null"
      class="fixed inset-0 z-50 bg-black/60 p-0 sm:p-5 flex justify-end"
    >
      <aside
        class="flex h-full w-full max-w-xl flex-col border shadow-2xl"
        :class="isDark ? 'border-slate-700 bg-slate-900 text-slate-200' : 'border-slate-200 bg-white text-slate-900'"
      >
        <div class="flex items-start justify-between gap-4 border-b p-5" :class="isDark ? 'border-slate-800' : 'border-slate-200'">
          <div>
            <p class="text-[10px] font-black uppercase tracking-[0.18em] text-amber-500">GD-{{ activeWarehouse.code }} &middot; {{ activeWarehouse.name }}</p>
            <h2 class="mt-1 text-2xl font-black flex items-center gap-2.5" :class="isDark ? 'text-white' : 'text-slate-900'">
              <span>SLOC {{ selectedBlock.sloc }}</span>
              <span class="rounded bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-xs font-bold text-amber-500 font-mono">Blok {{ selectedBlock.code }}</span>
            </h2>
          </div>
          <button
            type="button"
            @click="selectedBlock = null"
            class="rounded-md border px-3 py-2 font-mono text-[10px] font-bold cursor-pointer"
            :class="isDark ? 'border-slate-700 text-slate-400 hover:border-cyan-400 hover:text-cyan-300' : 'border-slate-300 text-slate-500 hover:border-red-500 hover:text-red-500'"
          >
            Tutup (Esc)
          </button>
        </div>

        <div class="grid grid-cols-4 gap-px border-b" :class="isDark ? 'border-slate-800 bg-slate-800' : 'border-slate-200 bg-slate-200'">
          <div class="p-4" :class="isDark ? 'bg-slate-950' : 'bg-white'">
            <span class="block text-[9px] font-black uppercase text-slate-500">Bundle</span>
            <strong class="mt-1 block font-mono text-lg">{{ selectedBlock.totalBundles.toLocaleString('id-ID') }}</strong>
          </div>
          <div class="p-4" :class="isDark ? 'bg-slate-950' : 'bg-white'">
            <span class="block text-[9px] font-black uppercase text-slate-500">Eceran</span>
            <strong class="mt-1 block font-mono text-lg">{{ selectedBlock.totalLoosePcs.toLocaleString('id-ID') }}</strong>
          </div>
          <div class="p-4" :class="isDark ? 'bg-slate-950' : 'bg-white'">
            <span class="block text-[9px] font-black uppercase text-slate-500">Total Pcs</span>
            <strong class="mt-1 block font-mono text-lg">{{ selectedBlock.totalPcs.toLocaleString('id-ID') }}</strong>
          </div>
          <div class="p-4" :class="isDark ? 'bg-slate-950' : 'bg-white'">
            <span class="block text-[9px] font-black uppercase text-slate-500">Weight</span>
            <strong class="mt-1 block font-mono text-lg">{{ selectedBlock.totalTon.toFixed(2) }}T</strong>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-5 space-y-2.5">
          <div class="mb-2 flex items-center justify-between">
            <h3 class="text-xs font-black uppercase tracking-wide">Pipa tersimpan</h3>
            <span class="font-mono text-[10px] text-slate-400">
              {{ selectedBlock.items.length }} RECORDS · AREA {{ selectedBlock.utilizedAreaM2 }}/{{ MAX_BLOCK_AREA_M2 }}m² ({{ selectedBlock.occupancyPct }}%)
            </span>
          </div>

          <div v-if="!selectedBlock.items.length" class="rounded-lg border border-dashed px-4 py-12 text-center text-sm text-slate-500" :class="isDark ? 'border-slate-700' : 'border-slate-300'">
            Belum ada bundle pipa tersimpan di blok ini.
          </div>

          <article
            v-for="pipe in selectedBlock.items"
            :key="pipe.id"
            @click="detailPipe = pipe"
            class="group cursor-pointer rounded-lg border p-3.5 space-y-2 transition-all hover:shadow-md"
            :class="isDark ? 'border-slate-800 bg-slate-950/70 hover:border-cyan-400/60' : 'border-slate-200 bg-slate-50 hover:border-sky-500 hover:bg-white'"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <h4 class="text-sm font-bold leading-snug group-hover:text-sky-500 transition-colors" :class="isDark ? 'text-white' : 'text-slate-900'">
                  {{ pipe.name }}
                </h4>
                <p class="mt-0.5 font-mono text-xs font-semibold text-sky-500">{{ pipe.sku }}</p>
              </div>
              <div class="flex flex-col items-end gap-1 shrink-0">
                <span class="font-mono text-[9px] font-black text-emerald-500">PASSED</span>
                <span class="text-[9px] font-mono text-slate-400 group-hover:text-sky-400">Detail &rarr;</span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 border-t pt-2 font-mono text-[10px]" :class="isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'">
              <span>{{ isPipeDrat(pipe.sku, pipe.name) ? 'DRAT (Threaded)' : 'PLAIN-END' }}</span>
              <span class="text-right">
                <template v-if="getPipeBreakdown(pipe).bundles > 0">{{ getPipeBreakdown(pipe).bundles }} Bdl </template>
                <template v-if="getPipeBreakdown(pipe).bundles > 0 && getPipeBreakdown(pipe).loosePcs > 0">+ </template>
                <template v-if="getPipeBreakdown(pipe).loosePcs > 0 || getPipeBreakdown(pipe).bundles === 0">{{ getPipeBreakdown(pipe).loosePcs }} Pcs </template>
                <span class="text-[9px] opacity-70">({{ Number(pipe.current_stock || 0).toLocaleString('id-ID') }} total)</span>
              </span>
              <span>{{ pipe.size || '-' }} {{ pipe.pipe_class || '' }}</span>
              <span class="text-right font-bold" :class="isDark ? 'text-slate-200' : 'text-slate-900'">{{ (Number(pipe.tonase_kg || 0) / 1000).toFixed(2) }} Ton</span>
            </div>
          </article>
        </div>
      </aside>
    </div>

    <!-- EXACT DETAIL RINCIAN PIPA MODAL FROM WarehouseBlockPanel.vue -->
    <div
      v-if="detailPipe && selectedBlock && activeWarehouse"
      @click.self="detailPipe = null"
      class="fixed inset-0 z-[65] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm"
    >
      <div
        class="relative w-full max-w-lg rounded-2xl border p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4"
        :class="isDark ? 'border-slate-700 bg-slate-900 text-slate-200' : 'border-slate-200 bg-white text-slate-900'"
      >
        <div class="flex items-start justify-between gap-3 border-b pb-3" :class="isDark ? 'border-slate-800' : 'border-slate-100'">
          <div>
            <span class="inline-block font-mono text-[10px] font-black uppercase tracking-wider text-sky-500">
              SIKUTA &middot; DETAIL RINCIAN PIPA
            </span>
            <h3 class="mt-1 text-base sm:text-lg font-black leading-tight" :class="isDark ? 'text-white' : 'text-slate-900'">
              {{ detailPipe.name }}
            </h3>
          </div>
          <button
            type="button"
            @click="detailPipe = null"
            class="rounded-lg border p-1.5 text-slate-400 hover:text-white cursor-pointer"
            :class="isDark ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'"
          >
            ✕
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-md px-2.5 py-1 text-[11px] font-bold font-mono border" :class="String(detailPipe.name || '').toUpperCase().includes('GALVA') ? 'bg-amber-500/15 text-amber-400 border-amber-500/40' : 'bg-slate-500/15 text-slate-300 border-slate-500/40'">
            {{ String(detailPipe.name || '').toUpperCase().includes('GALVA') ? 'PIPA GALVANIS' : 'PIPA HITAM' }}
          </span>
          <span class="rounded-md px-2.5 py-1 text-[11px] font-bold font-mono border" :class="isPipeDrat(detailPipe.sku, detailPipe.name) ? 'bg-indigo-500/15 text-indigo-400 border-indigo-500/40' : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40'">
            {{ isPipeDrat(detailPipe.sku, detailPipe.name) ? 'DRAT (Threaded)' : 'PLAIN-END (Tanpa Drat)' }}
          </span>
          <span class="rounded-md px-2.5 py-1 text-[11px] font-bold font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/40">
            QC: PASSED
          </span>
        </div>

        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="rounded-lg border p-2.5" :class="isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'">
            <span class="block text-[10px] text-slate-400">Kode SAP / Material</span>
            <div class="mt-0.5 flex items-center justify-between gap-1">
              <strong class="font-mono text-xs truncate">{{ detailPipe.sku }}</strong>
              <button type="button" @click="copySku(detailPipe.sku)" class="text-[10px] font-bold text-sky-400 hover:underline cursor-pointer">
                {{ copiedSku ? 'Tersalin!' : 'Salin' }}
              </button>
            </div>
          </div>
          <div class="rounded-lg border p-2.5" :class="isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'">
            <span class="block text-[10px] text-slate-400">Ukuran &amp; Class</span>
            <strong class="mt-0.5 block font-mono text-xs">{{ detailPipe.size || '-' }} {{ detailPipe.pipe_class || '' }}</strong>
          </div>
          <div class="rounded-lg border p-2.5" :class="isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'">
            <span class="block text-[10px] text-slate-400">Isi Standar per Bundle</span>
            <strong class="mt-0.5 block font-mono text-xs">{{ getPipeBreakdown(detailPipe).pcsPerBundle || '-' }} Pcs / Bdl</strong>
          </div>
          <div class="rounded-lg border p-2.5" :class="isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'">
            <span class="block text-[10px] text-slate-400">Storage Location (SLOC)</span>
            <strong class="mt-0.5 block font-mono text-xs text-sky-400">{{ selectedBlock.sloc }} · Blok {{ selectedBlock.code }}</strong>
          </div>
          <div class="rounded-lg border p-2.5" :class="isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'">
            <span class="block text-[10px] text-slate-400">Rincian Fisik</span>
            <strong class="mt-0.5 block font-mono text-xs">
              {{ getPipeBreakdown(detailPipe).bundles }} Bdl + {{ getPipeBreakdown(detailPipe).loosePcs }} Pcs Eceran
            </strong>
          </div>
          <div class="rounded-lg border p-2.5" :class="isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'">
            <span class="block text-[10px] text-slate-400">Total Batang &amp; Berat</span>
            <strong class="mt-0.5 block font-mono text-xs">
              {{ Number(detailPipe.current_stock || 0).toLocaleString('id-ID') }} Pcs · {{ (Number(detailPipe.tonase_kg || 0) / 1000).toFixed(2) }} Ton
            </strong>
          </div>
        </div>

        <div class="pt-2 border-t" :class="isDark ? 'border-slate-800' : 'border-slate-200'">
          <PipeActionButtons @action="(kind) => openPipeAction(kind, detailPipe!)" />
        </div>
      </div>
    </div>

    <!-- MODAL KONDISI GUDANG -->
    <div v-if="showReportModal" @click.self="showReportModal = false" class="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div class="w-full max-w-2xl rounded-xl border shadow-2xl overflow-hidden flex flex-col max-h-[85vh]" :class="isDark ? 'border-slate-700 bg-slate-900 text-slate-200' : 'border-slate-200 bg-white text-slate-900'">
        <div class="px-5 py-4 border-b flex items-center justify-between" :class="isDark ? 'border-slate-800' : 'border-slate-200'">
          <h3 class="text-sm font-bold">📊 Kondisi Total Gudang SC-U7</h3>
          <button type="button" @click="showReportModal = false" class="text-slate-400 hover:text-white cursor-pointer">✕</button>
        </div>
        <div class="p-5 overflow-y-auto space-y-4 text-xs">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div v-for="wh in blueprintWarehouses" :key="wh.code" class="p-3 rounded-lg border" :class="isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-50'">
              <div class="font-bold">{{ wh.name }}</div>
              <div class="font-mono text-sm font-black text-emerald-500 mt-1">{{ wh.blocks.reduce((s, b) => s + b.totalPcs, 0).toLocaleString('id-ID') }} PC</div>
              <div class="text-[10px] font-mono text-slate-400">{{ wh.blocks.filter(b => b.items.length > 0).length }}/36 blok · {{ wh.blocks.reduce((s, b) => s + b.totalTon, 0).toFixed(1) }} T</div>
            </div>
          </div>
          <div class="border rounded-lg overflow-hidden" :class="isDark ? 'border-slate-800' : 'border-slate-200'">
            <table class="w-full text-xs">
              <thead>
                <tr :class="isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'">
                  <th class="px-3 py-2 text-left">#</th>
                  <th class="px-3 py-2 text-left">Top 5 Material</th>
                  <th class="px-3 py-2 text-right">Pcs</th>
                  <th class="px-3 py-2 text-right">Ton</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(mat, idx) in topMaterials" :key="mat.sku" class="border-t" :class="isDark ? 'border-slate-800' : 'border-slate-200'">
                  <td class="px-3 py-2 font-mono">{{ idx + 1 }}</td>
                  <td class="px-3 py-2"><div class="font-semibold">{{ mat.name }}</div><div class="text-[10px] font-mono text-slate-400">{{ mat.sku }}</div></td>
                  <td class="px-3 py-2 text-right font-mono font-bold text-emerald-500">{{ mat.pcs.toLocaleString('id-ID') }}</td>
                  <td class="px-3 py-2 text-right font-mono text-sky-500">{{ mat.ton.toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <PipeActionDrawers
      :active-modal="activePipeAction"
      :item="actionItem"
      :history="actionItemHistory"
      :default-gudang="activeWarehouse?.code || 'A'"
      :default-blok="selectedBlock?.code || 'A1'"
      @close="activePipeAction = null"
      @done="onPipeActionDone"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { InventoryItem } from '~/types/inventory'
import { ALL_BLOKS, ALL_GUDANGS, computeNewSloc } from '~/composables/useMasterData'
import { useWarehouse } from '~/composables/useWarehouse'
import { useTheme } from '~/composables/useTheme'
import { useToast } from '~/composables/useToast'
import type { PipeModalKind } from '~/components/PipeActionDrawers.vue'
import { MAX_BLOCK_AREA_M2, calcBundleBreakdown, calcUtilizedAreaM2, isPipeDrat } from '~/utils/spindoPipeMath'

definePageMeta({
  layout: false
})

interface BlueprintBlock {
  code: string
  sloc: string
  gudang: string
  items: InventoryItem[]
  totalBundles: number
  totalLoosePcs: number
  totalPcs: number
  totalTon: number
  maxPcs: number
  utilizedAreaM2: number
  occupancyPct: number
}

interface BlueprintWarehouse {
  code: string
  name: string
  blocks: BlueprintBlock[]
}

const WAREHOUSE_NAMES: Record<string, string> = {
  A: 'Gudang 1',
  B: 'Gudang 2',
  C: 'Gudang 3',
  D: 'Gudang 4'
}

const { transactions, initStore } = useWarehouse()
const { themeMode, toggleTheme } = useTheme()
const { showSuccess, showError } = useToast()
const isDark = computed(() => themeMode.value === 'dark')

// Isolated Neon database records from `mapping_2d_app.block_inventories`
const mapInventories = ref<InventoryItem[]>([])
const lastMapSync = ref<any>(null)

const loadMapping2dFromOwnDb = async () => {
  try {
    const res = await $fetch<{ ok: boolean; inventories: any[]; lastSync: any }>('/api/mapping-2d/map')
    if (res?.ok && Array.isArray(res.inventories)) {
      mapInventories.value = res.inventories.map((r: any) => ({
        id: r.id,
        sku: r.sku,
        name: r.nama_mudah,
        gudang: r.gudang,
        blok: r.blok,
        sloc: r.sloc_code,
        size: r.size_label,
        pipe_class: r.pipe_class,
        current_stock: Number(r.qty_pcs || 0),
        max_stock_pc: Number(r.max_stock_pc || 0),
        tonase_kg: Number(r.total_weight_kg || 0),
        unit: 'PC'
      } as InventoryItem))
      lastMapSync.value = res.lastSync || null
    }
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal memuat database Mapping 2D.')
  }
}

const showWelcome = ref(true)
const searchQuery = ref('')
const activeWarehouseCode = ref<string | null>(null)
const hoveredWarehouse = ref<string | null>(null)
const selectedBlockSloc = ref<string | null>(null)
const detailPipe = ref<InventoryItem | null>(null)
const copiedSku = ref(false)
const showReportModal = ref(false)
const isExporting = ref(false)
const isRefreshing = ref(false)

const getPipeBreakdown = (pipe: InventoryItem) =>
  calcBundleBreakdown(Number(pipe.current_stock || 0), pipe.size || pipe.name)

const copySku = (sku: string) => {
  navigator.clipboard?.writeText(sku).then(() => {
    copiedSku.value = true
    setTimeout(() => { copiedSku.value = false }, 1800)
  })
}

const activePipeAction = ref<PipeModalKind>(null)
const actionItem = ref<InventoryItem | null>(null)

const actionItemHistory = computed(() => {
  if (!actionItem.value) return []
  const sku = actionItem.value.sku
  const gd = String(actionItem.value.gudang || '').toUpperCase()
  const bl = String(actionItem.value.blok || '').toUpperCase()
  return transactions.value.filter(t =>
    t.kode_material === sku &&
    String(t.gudang || '').toUpperCase() === gd &&
    String(t.blok || '').toUpperCase() === bl
  )
})

const openPipeAction = (kind: PipeModalKind, pipe: InventoryItem) => {
  actionItem.value = pipe
  activePipeAction.value = kind
}

const onPipeActionDone = ({ message }: { message: string }) => {
  activePipeAction.value = null
  if (message) showSuccess(message)
}

const handleRefresh = async () => {
  isRefreshing.value = true
  try {
    const syncRes = await $fetch<{ ok: boolean; lastSync?: any }>('/api/mapping-2d/sync', { method: 'POST' })
    await loadMapping2dFromOwnDb()
    const ls = syncRes?.lastSync
    const deltaMsg = ls
      ? ` (+${ls.added_count || 0} baru, ↑${ls.increased_count || 0}, ↓${ls.decreased_count || 0}, -${ls.removed_count || 0} habis)`
      : ''
    showSuccess(`Database Mapping 2D tersinkron!${deltaMsg}`)
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal sinkronisasi Mapping 2D.')
  } finally {
    isRefreshing.value = false
  }
}

onMounted(() => {
  loadMapping2dFromOwnDb()
  initStore()
  setTimeout(() => { showWelcome.value = false }, 1100)
})

const blueprintWarehouses = computed<BlueprintWarehouse[]>(() => {
  const byKey = new Map<string, InventoryItem[]>()
  for (const it of mapInventories.value) {
    if (Number(it.current_stock || 0) <= 0) continue
    const g = String(it.gudang || 'A').trim().toUpperCase()
    const b = String(it.blok || 'A1').trim().toUpperCase()
    const k = `${g}:${b}`
    const arr = byKey.get(k) || []
    arr.push(it)
    byKey.set(k, arr)
  }
  return ALL_GUDANGS.map((g) => ({
    code: g,
    name: WAREHOUSE_NAMES[g] || `Gudang ${g}`,
    blocks: ALL_BLOKS.map((b) => {
      const list = byKey.get(`${g}:${b}`) || []
      let totalBundles = 0
      let totalLoosePcs = 0
      for (const x of list) {
        const bd = calcBundleBreakdown(Number(x.current_stock || 0), x.size || x.name)
        totalBundles += bd.bundles
        totalLoosePcs += bd.loosePcs
      }
      const totalPcs = list.reduce((s, x) => s + Number(x.current_stock || 0), 0)
      const totalTon = list.reduce((s, x) => s + Number(x.tonase_kg || 0), 0) / 1000
      const maxPcs = list.reduce((s, x) => s + Number(x.max_stock_pc || 0), 0)
      // Exact geometric occupancy calculation from WmsService.php (area_m2 / 21.44 m2)
      const utilizedAreaM2 = calcUtilizedAreaM2(list)
      let occupancyPct = 0
      if (utilizedAreaM2 > 0) {
        occupancyPct = Math.min(110, Math.round((utilizedAreaM2 / MAX_BLOCK_AREA_M2) * 100))
      } else if (maxPcs > 0) {
        occupancyPct = Math.min(100, Math.round((totalPcs / maxPcs) * 100))
      } else if (list.length > 0) {
        occupancyPct = Math.min(100, Math.round((totalTon / 50) * 100))
      }
      return { code: b, sloc: computeNewSloc(g, b), gudang: g, items: list, totalBundles, totalLoosePcs, totalPcs, totalTon, maxPcs, utilizedAreaM2, occupancyPct }
    })
  }))
})

const activeWarehouse = computed(() =>
  blueprintWarehouses.value.find(w => w.code === activeWarehouseCode.value) || null
)

const selectedBlock = computed({
  get() {
    if (!selectedBlockSloc.value || !activeWarehouse.value) return null
    return activeWarehouse.value.blocks.find(b => b.sloc === selectedBlockSloc.value) || null
  },
  set(val: BlueprintBlock | null) {
    selectedBlockSloc.value = val ? val.sloc : null
  }
})

const openWarehouse = (wh: BlueprintWarehouse) => { activeWarehouseCode.value = wh.code; selectedBlockSloc.value = null }
const closeWarehouse = () => { activeWarehouseCode.value = null; selectedBlockSloc.value = null }

const topMaterials = computed(() => {
  const bySku = new Map<string, { sku: string; name: string; pcs: number; ton: number }>()
  for (const it of mapInventories.value) {
    const pcs = Number(it.current_stock || 0)
    if (pcs <= 0) continue
    const prev = bySku.get(it.sku)
    if (prev) { prev.pcs += pcs; prev.ton += Number(it.tonase_kg || 0) / 1000 }
    else bySku.set(it.sku, { sku: it.sku, name: it.name || it.sku, pcs, ton: Number(it.tonase_kg || 0) / 1000 })
  }
  return Array.from(bySku.values()).sort((a, b) => b.pcs - a.pcs).slice(0, 5)
})

// Format isi kotak Identitas Blok persis GudangSheetExport.php: dikelompokkan per kategori lalu digabung " + "
const formatBlockIdentityText = (blk?: BlueprintBlock) => {
  if (!blk || !blk.items.length) return '-'
  const byCat = new Map<string, string[]>()
  for (const p of blk.items) {
    const upperName = String(p.name || '').toUpperCase()
    const cat = upperName.includes('GALVA')
      ? 'PIPA GALVANIS'
      : upperName.includes('KOTAK') || upperName.includes('HOLLOW')
        ? 'PIPA KOTAK'
        : 'PIPA HITAM'
    const rawSize = String(p.size || '').trim()
    const size = rawSize ? `${rawSize.replace(/["”″]+$/, '')}"` : ''
    const spec = String(p.pipe_class || '').trim().toUpperCase()
    const fallbackDesc = upperName
      .replace(/^PIPA\s+(?:HITAM|GALVANIS|GALVA|KOTAK)(?:\s+(?:GRADE\s+[AB]|NON[-\s]?DRAT|DRAT))*\s*/i, '')
      .trim()
    const desc = [size, spec].filter(Boolean).join(' ').trim() || fallbackDesc || p.sku
    const arr = byCat.get(cat) || []
    if (!arr.includes(desc)) arr.push(desc)
    byCat.set(cat, arr)
  }
  const lines: string[] = []
  for (const [cat, list] of byCat.entries()) {
    lines.push(`${cat} ${list.join(' + ')}`)
  }
  return lines.length ? lines.join('\n') : '-'
}

const printIdentitasBlok = (wh: BlueprintWarehouse) => {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
  const byCode = new Map(wh.blocks.map(b => [b.code, b]))
  let tablesHtml = '<table><tbody>'
  for (const letter of letters) {
    if (letter === 'I') tablesHtml += '</tbody></table><div class="page-break"></div><table><tbody>'
    const cols = [`${letter}3`, `${letter}2`, `${letter}1`]
    tablesHtml += '<tr>' + cols.map(c => `<th class="block-header">${byCode.get(c)?.sloc || computeNewSloc(wh.code, c)}</th>`).join('') + '</tr>'
    tablesHtml += '<tr>' + cols.map((c) => {
      const text = formatBlockIdentityText(byCode.get(c)).replace(/\n/g, '<br/>')
      return `<td class="block-content">${text}</td>`
    }).join('') + '</tr>'
  }
  tablesHtml += '</tbody></table>'
  const win = window.open('', '_blank', 'width=800,height=900')
  if (!win) { showError('Popup diblokir browser.'); return }
  const today = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Identitas Pipa Per Blok - ${wh.name}</title><style>
    body{font-family:Arial,sans-serif;margin:20px;font-size:11px}
    table{width:100%;max-width:420px;margin:0 auto;border-collapse:collapse;table-layout:fixed}
    th,td{border:2px solid #000;text-align:center;padding:4px;vertical-align:middle;word-wrap:break-word;font-size:10px}
    .block-header{background:#e47867!important;color:#000;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .block-content{height:85px;background:#fff!important;font-weight:400}
    .warehouse-label{margin:0 0 8px;font-size:12px;font-weight:bold;text-align:center}
    .footer-date{max-width:420px;margin:12px auto 0;text-align:right;font-size:10px;font-weight:bold;color:#555}
    .page-break{break-before:page}
    @media print{@page{size:A4 portrait;margin:1cm}body{margin:0}}
  </style></head><body onload="window.print()"><div class="warehouse-label">${wh.name.toUpperCase()} — IDENTITAS PIPA PER BLOK</div>${tablesHtml}<div class="footer-date">PRINTED ON ${today}</div></body></html>`)
  win.document.close()
}

// Export Excel (.xlsx) PERSIS Identitas_Pipa_Semua_Gudang.xlsx (GudangSheetExport.php + excel-gudang-side-by-side.blade.php)
const exportExcel = async (scope: string) => {
  isExporting.value = true
  try {
    const ExcelJS = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
    const now = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    const printedOn = `PRINTED ON ${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`

    const pairs: BlueprintWarehouse[][] = scope === 'ALL'
      ? [
          blueprintWarehouses.value.slice(0, 2), // Gudang 1 & Gudang 2
          blueprintWarehouses.value.slice(2, 4)  // Gudang 3 & Gudang 4
        ].filter(p => p.length > 0)
      : [blueprintWarehouses.value.filter(w => w.code === scope)]

    const thinBlack = { style: 'thin' as const, color: { argb: 'FF000000' } }
    const medBlack = { style: 'medium' as const, color: { argb: 'FF000000' } }

    for (const pair of pairs) {
      const sheetName = pair.map(w => w.name).join(' & ')
      const ws = wb.addWorksheet(sheetName, {
        pageSetup: {
          orientation: 'portrait',
          fitToPage: true,
          fitToWidth: 1,
          fitToHeight: 0,
          margins: { left: 0.25, right: 0.25, top: 0.5, bottom: 0.5, header: 0.3, footer: 0.3 }
        }
      })

      const hasSecond = pair.length > 1
      ws.getColumn(1).width = 30
      ws.getColumn(2).width = 30
      ws.getColumn(3).width = 30
      if (hasSecond) {
        ws.getColumn(4).width = 5
        ws.getColumn(5).width = 30
        ws.getColumn(6).width = 30
        ws.getColumn(7).width = 30
      }

      // Row 1: GUDANG 1 | (gap) | GUDANG 2
      ws.mergeCells('A1:C1')
      ws.getCell('A1').value = pair[0].name.toUpperCase()
      ws.getCell('A1').font = { name: 'Calibri', size: 14, bold: false }
      ws.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' }
      if (hasSecond) {
        ws.mergeCells('E1:G1')
        ws.getCell('E1').value = pair[1].name.toUpperCase()
        ws.getCell('E1').font = { name: 'Calibri', size: 14, bold: false }
        ws.getCell('E1').alignment = { horizontal: 'center', vertical: 'middle' }
      }
      ws.getRow(1).height = 20

      // Row 2: IDENTITAS PIPA PER BLOK
      ws.mergeCells('A2:C2')
      ws.getCell('A2').value = 'IDENTITAS PIPA PER BLOK'
      ws.getCell('A2').font = { name: 'Calibri', size: 16, bold: true }
      ws.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' }
      if (hasSecond) {
        ws.mergeCells('E2:G2')
        ws.getCell('E2').value = 'IDENTITAS PIPA PER BLOK'
        ws.getCell('E2').font = { name: 'Calibri', size: 16, bold: true }
        ws.getCell('E2').alignment = { horizontal: 'center', vertical: 'middle' }
      }
      ws.getRow(2).height = 25

      // Row 3: spacer
      ws.getRow(3).height = 10

      const byCode0 = new Map(pair[0].blocks.map(b => [b.code, b]))
      const byCode1 = hasSecond ? new Map(pair[1].blocks.map(b => [b.code, b])) : null

      let rowIdx = 4
      for (const letter of letters) {
        const cols = [`${letter}3`, `${letter}2`, `${letter}1`]
        const headerRow = ws.getRow(rowIdx)
        const contentRow = ws.getRow(rowIdx + 1)
        headerRow.height = 25
        contentRow.height = 90

        const writeBlockGroup = (colOffset: number, wh: BlueprintWarehouse, map: Map<string, BlueprintBlock>) => {
          cols.forEach((c, idx) => {
            const colNum = colOffset + idx
            const blk = map.get(c)
            const sloc = blk?.sloc || computeNewSloc(wh.code, c)

            const hCell = headerRow.getCell(colNum)
            hCell.value = sloc
            hCell.font = { name: 'Calibri', size: 12, bold: true, color: { argb: 'FF000000' } }
            hCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE47867' } }
            hCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
            hCell.border = {
              top: medBlack,
              bottom: thinBlack,
              left: idx === 0 ? medBlack : thinBlack,
              right: idx === 2 ? medBlack : thinBlack
            }

            const cCell = contentRow.getCell(colNum)
            cCell.value = formatBlockIdentityText(blk)
            cCell.font = { name: 'Calibri', size: 10, bold: false, color: { argb: 'FF000000' } }
            cCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
            cCell.border = {
              top: thinBlack,
              bottom: medBlack,
              left: idx === 0 ? medBlack : thinBlack,
              right: idx === 2 ? medBlack : thinBlack
            }
          })
        }

        writeBlockGroup(1, pair[0], byCode0)
        if (hasSecond && byCode1) {
          writeBlockGroup(5, pair[1], byCode1)
        }
        rowIdx += 2
      }

      // Footer spacer + PRINTED ON dd/mm/yyyy
      const footerRowIdx = rowIdx + 1
      ws.mergeCells(`A${footerRowIdx}:C${footerRowIdx}`)
      ws.getCell(`A${footerRowIdx}`).value = printedOn
      ws.getCell(`A${footerRowIdx}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF555555' } }
      ws.getCell(`A${footerRowIdx}`).alignment = { horizontal: 'right', vertical: 'middle' }
      if (hasSecond) {
        ws.mergeCells(`E${footerRowIdx}:G${footerRowIdx}`)
        ws.getCell(`E${footerRowIdx}`).value = printedOn
        ws.getCell(`E${footerRowIdx}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF555555' } }
        ws.getCell(`E${footerRowIdx}`).alignment = { horizontal: 'right', vertical: 'middle' }
      }
    }

    const buf = await wb.xlsx.writeBuffer()
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    const a = document.createElement('a')
    a.href = url
    a.download = scope === 'ALL' ? 'Identitas_Pipa_Semua_Gudang.xlsx' : `Identitas_Pipa_Gudang_${scope}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
    showSuccess('File Identitas Pipa Excel berhasil diunduh!')
  } catch (err: any) {
    showError(err?.message || 'Gagal export Excel.')
  } finally {
    isExporting.value = false
  }
}

const isBlockSearchMatch = (block: BlueprintBlock) => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return false
  if (block.code.toLowerCase().includes(q) || block.sloc.toLowerCase().includes(q)) return true
  return block.items.some(it => `${it.name || ''} ${it.sku || ''} ${it.size || ''}`.toLowerCase().includes(q))
}

const blockColumn = (b: BlueprintBlock) => Math.max(0, (b.code.charCodeAt(0) || 65) - 65)
const blockRow = (b: BlueprintBlock) => Math.max(0, Number(b.code.slice(1) || 1) - 1)
const masterHotspot = (index: number) => ({ x: 150, y: 130 + index * 235, width: 900, height: 235 })
const masterBlockBox = (index: number, block: BlueprintBlock) => {
  const zone = masterHotspot(index); const col = blockColumn(block); const row = blockRow(block)
  return col < 8
    ? { x: zone.x + 24 + col * 49, y: zone.y + (row === 0 ? 38 : row === 1 ? 128 : 174), width: 44, height: 25 }
    : { x: zone.x + 510 + (col - 8) * 78, y: zone.y + (row === 0 ? 38 : row === 1 ? 128 : 174), width: 65, height: 25 }
}
const detailBlockBox = (block: BlueprintBlock) => {
  const col = blockColumn(block); const row = blockRow(block)
  return col < 8
    ? { x: 98 + col * 75, y: row === 0 ? 205 : row === 1 ? 370 : 485, width: 66, height: 52 }
    : { x: 824 + (col - 8) * 68, y: row === 0 ? 205 : row === 1 ? 370 : 485, width: 60, height: 52 }
}
const getMasterBlockFill = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return 'rgba(245,158,11,0.4)'
  if (b.items.length > 0) return isDark.value ? 'rgba(6,78,59,0.4)' : 'rgba(167,243,208,0.6)'
  return isDark.value ? '#0b2230' : '#ffffff'
}
const getMasterBlockStroke = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return '#f59e0b'
  if (b.items.length > 0) return isDark.value ? 'rgba(110,231,183,0.6)' : 'rgba(5,150,105,0.7)'
  return isDark.value ? 'rgba(207,250,254,0.4)' : 'rgba(100,116,139,0.7)'
}
const getDetailBlockFill = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return 'rgba(245,158,11,0.35)'
  if (b.code === 'L2') return isDark.value ? 'rgba(113,63,18,0.4)' : '#fef9c3'
  if (b.items.length > 0) return isDark.value ? 'rgba(6,78,59,0.3)' : '#ecfdf5'
  return isDark.value ? '#0d2c3c' : '#ffffff'
}
const getDetailBlockStroke = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return '#f59e0b'
  if (b.code === 'L2') return isDark.value ? '#fde047' : '#ca8a04'
  if (b.items.length > 0) return isDark.value ? 'rgba(52,211,153,0.6)' : 'rgba(16,185,129,0.7)'
  return isDark.value ? 'rgba(165,243,252,0.5)' : '#94a3b8'
}
</script>
