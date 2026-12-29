<template>
  <div class="min-h-screen flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- STANDALONE NAVBAR (WMS SC-U7 MAPPING 2D — TANPA SIDEBAR SIKUTA) -->
    <div
      class="px-4 sm:px-6 py-3 border-b flex flex-wrap items-center justify-between gap-3 flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-3 min-w-0">
        <NuxtLink
          to="/app-gallery"
          class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors hover:bg-black/5 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          ← Kembali ke SIKUTA
        </NuxtLink>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h2 class="text-sm sm:text-base font-bold truncate" :style="{ color: 'var(--color-text-primary)' }">
              WMS SC-U7 • Denah Layout 2D Gudang
            </h2>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              Live Neon
            </span>
          </div>
          <p class="text-[11px] truncate" :style="{ color: 'var(--color-text-tertiary)' }">
            {{ activeWarehouse ? `Gudang ${activeWarehouse.code} (${activeWarehouse.name}) • 36 Blok (A1–L3)` : 'Gedung Utama 100m × 100m • Klik Gudang A–D untuk membuka denah blok' }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <!-- SEARCH PIPA / BLOK -->
        <div class="relative w-44 sm:w-56">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari pipa, kode, blok..."
            class="w-full px-3 py-1.5 pr-7 rounded-lg border text-xs outline-none"
            :style="{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-primary)',
              color: 'var(--color-text-primary)'
            }"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-xs cursor-pointer"
            :style="{ color: 'var(--color-text-tertiary)' }"
          >
            ✕
          </button>
        </div>

        <!-- ACTION TOOLS: REPORT, PRINT LABEL, EXPORT EXCEL, THEME -->
        <button
          type="button"
          @click="showReportModal = true"
          class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:bg-black/5 transition-colors"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
          title="Kondisi Total Gudang & Top 5 Material"
        >
          📊 Kondisi
        </button>

        <button
          v-if="activeWarehouse"
          type="button"
          @click="printIdentitasBlok(activeWarehouse)"
          class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:bg-black/5 transition-colors"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
          title="Cetak Label Identitas Blok (A3..L1)"
        >
          🖨️ Cetak Label
        </button>

        <button
          v-if="activeWarehouse"
          type="button"
          :disabled="isExporting"
          @click="exportExcel(activeWarehouse.code)"
          class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors disabled:opacity-50"
          style="border-color: rgba(16,185,129,0.4);"
        >
          📥 Excel GD {{ activeWarehouse.code }}
        </button>

        <button
          type="button"
          :disabled="isExporting"
          @click="exportExcel('ALL')"
          class="px-2.5 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer hover:opacity-90 transition-opacity disabled:opacity-50"
          style="background-color: #059669;"
        >
          {{ isExporting ? 'Export...' : '📊 Excel Semua' }}
        </button>

        <button
          type="button"
          @click="toggleTheme"
          class="px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer hover:bg-black/5"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
          :title="isDark ? 'Mode Terang' : 'Mode Gelap'"
        >
          {{ isDark ? '☀️' : '🌙' }}
        </button>
      </div>
    </div>

    <!-- WAREHOUSE TABS BAR -->
    <div
      class="px-4 sm:px-6 py-2 border-b flex items-center justify-between gap-3 flex-wrap"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <div class="flex items-center gap-1.5">
        <button
          type="button"
          @click="closeWarehouse"
          class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          :style="!activeWarehouse
            ? { backgroundColor: '#E53935', color: '#ffffff' }
            : { color: 'var(--color-text-secondary)' }"
        >
          Semua Gudang (100m×100m)
        </button>
        <button
          v-for="wh in blueprintWarehouses"
          :key="wh.code"
          type="button"
          @click="openWarehouse(wh)"
          class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          :style="activeWarehouse?.code === wh.code
            ? { backgroundColor: '#E53935', color: '#ffffff' }
            : { color: 'var(--color-text-secondary)' }"
        >
          GD {{ wh.code }}
        </button>
      </div>

      <button
        type="button"
        @click="initStore(true, true)"
        class="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer hover:bg-black/5"
        :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
      >
        ↻ Refresh Data
      </button>
    </div>

    <!-- MAIN SCROLLABLE BODY -->
    <div class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
      <!-- SUMMARY STRIP -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3.5 rounded-xl border surface-card" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div class="text-[10px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
            {{ activeWarehouse ? `Blok Terisi (GD ${activeWarehouse.code})` : 'Total Blok Terisi' }}
          </div>
          <div class="text-lg font-extrabold font-mono mt-0.5 tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
            {{ summaryMetrics.filledBlocks }} <span class="text-xs font-normal" :style="{ color: 'var(--color-text-tertiary)' }">/ {{ summaryMetrics.totalBlocks }}</span>
          </div>
        </div>
        <div class="p-3.5 rounded-xl border surface-card" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div class="text-[10px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">Total Tumpukan Pipa</div>
          <div class="text-lg font-extrabold font-mono mt-0.5 tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
            {{ summaryMetrics.totalItems.toLocaleString('id-ID') }}
          </div>
        </div>
        <div class="p-3.5 rounded-xl border surface-card" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div class="text-[10px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">Total Stok (PC)</div>
          <div class="text-lg font-extrabold font-mono mt-0.5 tabular-nums text-emerald-600 dark:text-emerald-400">
            {{ summaryMetrics.totalPcs.toLocaleString('id-ID') }}
          </div>
        </div>
        <div class="p-3.5 rounded-xl border surface-card" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div class="text-[10px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">Total Tonase</div>
          <div class="text-lg font-extrabold font-mono mt-0.5 tabular-nums text-sky-600 dark:text-sky-400">
            {{ summaryMetrics.totalTon.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) }} Ton
          </div>
        </div>
      </div>

      <!-- 2D BLUEPRINT SVG CANVAS -->
      <div
        class="relative overflow-x-auto rounded-2xl border p-3 sm:p-5 shadow-sm"
        :style="{
          backgroundColor: isDark ? '#07131c' : '#ffffff',
          borderColor: 'var(--color-border-primary)'
        }"
      >
        <div class="min-w-[820px]">
          <div class="mb-2 flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-widest" :style="{ color: isDark ? 'rgba(165,243,252,0.65)' : '#64748b' }">
            <span>PT SPINDO Tbk — Plant 7 Gresik</span>
            <span>{{ activeWarehouse ? `GUDANG ${activeWarehouse.code} (${activeWarehouse.name}) / FLOOR PLAN` : 'GUDANG A–D / MASTER FLOOR PLAN (100m × 100m)' }}</span>
          </div>

          <!-- VIEW 1: MASTER 4-WAREHOUSE BLUEPRINT -->
          <svg
            v-if="!activeWarehouse"
            viewBox="0 0 1200 1180"
            class="h-auto w-full"
            role="img"
            aria-label="Denah gabungan gedung 100 meter dengan empat gudang"
          >
            <rect width="1200" height="1180" :fill="isDark ? '#07131c' : '#ffffff'" />
            <rect x="100" y="90" width="1000" height="1000" rx="4" :fill="isDark ? '#0b2230' : '#f8fafc'" :stroke="isDark ? 'rgba(207,250,254,0.75)' : '#334155'" stroke-width="4" />
            <rect x="120" y="110" width="960" height="960" fill="none" :stroke="isDark ? 'rgba(165,243,252,0.45)' : '#94a3b8'" stroke-width="2" />
            <text x="120" y="62" :fill="isDark ? '#cffafe' : '#1e293b'" font-size="16" font-family="monospace" font-weight="700">GEDUNG UTAMA / DENAH GUDANG A – D</text>
            <text x="1080" y="62" text-anchor="end" fill="#E53935" font-size="11" font-family="monospace" font-weight="700">100 m × 100 m</text>

            <g
              v-for="(warehouse, index) in blueprintWarehouses"
              :key="warehouse.code"
              @click="openWarehouse(warehouse)"
              @mouseenter="hoveredWarehouse = warehouse.code"
              @mouseleave="hoveredWarehouse = null"
              class="cursor-pointer transition-opacity duration-200"
              :opacity="hoveredWarehouse && hoveredWarehouse !== warehouse.code ? 0.4 : 1"
            >
              <rect v-if="index > 0" x="120" :y="masterHotspot(index).y - 1" width="960" height="2" :fill="isDark ? 'rgba(165,243,252,0.45)' : '#94a3b8'" />
              <text
                x="1060"
                :y="masterHotspot(index).y + 124"
                text-anchor="middle"
                :transform="`rotate(-90 1060 ${masterHotspot(index).y + 124})`"
                fill="#E53935"
                font-size="11"
                font-family="monospace"
                font-weight="700"
              >
                GUDANG {{ warehouse.code }}
              </text>
              <rect :x="masterHotspot(index).x + 12" :y="masterHotspot(index).y + 28" width="876" height="198" :fill="isDark ? '#0b2230' : '#ffffff'" :stroke="isDark ? 'rgba(165,243,252,0.35)' : '#cbd5e1'" stroke-width="1" />
              <rect :x="masterHotspot(index).x + 20" :y="masterHotspot(index).y + 36" width="397" height="36" rx="1" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
              <rect :x="masterHotspot(index).x + 20" :y="masterHotspot(index).y + 124" width="397" height="72" rx="1" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
              <rect :x="masterHotspot(index).x + 505" :y="masterHotspot(index).y + 36" width="367" height="36" rx="1" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
              <rect :x="masterHotspot(index).x + 505" :y="masterHotspot(index).y + 124" width="367" height="72" rx="1" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
              <rect :x="masterHotspot(index).x + 20" :y="masterHotspot(index).y + 86" width="860" height="32" rx="2" :fill="isDark ? 'rgba(251,191,36,0.12)' : 'rgba(251,191,36,0.18)'" stroke="rgba(245,158,11,0.7)" />
              <text :x="masterHotspot(index).x + 450" :y="masterHotspot(index).y + 106" text-anchor="middle" :fill="isDark ? '#fde68a' : '#b45309'" font-size="8" font-family="monospace" font-weight="700">JALUR UTAMA — GUDANG {{ warehouse.code }}</text>
              <rect :x="masterHotspot(index).x + 440" :y="masterHotspot(index).y + 34" width="52" height="182" :fill="isDark ? 'rgba(251,191,36,0.1)' : 'rgba(251,191,36,0.2)'" stroke="rgba(245,158,11,0.6)" stroke-width="1.5" />
              <text :x="masterHotspot(index).x + 466" :y="masterHotspot(index).y + 128" text-anchor="middle" :transform="`rotate(-90 ${masterHotspot(index).x + 466} ${masterHotspot(index).y + 128})`" :fill="isDark ? '#fde68a' : '#b45309'" font-size="7" font-family="monospace" font-weight="700">AKSES</text>

              <g v-for="block in warehouse.blocks" :key="block.sloc">
                <rect
                  :x="masterBlockBox(index, block).x"
                  :y="masterBlockBox(index, block).y"
                  :width="masterBlockBox(index, block).width"
                  :height="masterBlockBox(index, block).height"
                  rx="2"
                  :fill="getMasterBlockFill(block)"
                  :stroke="getMasterBlockStroke(block)"
                  :stroke-width="isBlockSearchMatch(block) ? 2.5 : 1"
                />
                <text
                  :x="masterBlockBox(index, block).x + masterBlockBox(index, block).width / 2"
                  :y="masterBlockBox(index, block).y + 15"
                  text-anchor="middle"
                  :fill="isDark ? '#ecfeff' : '#1e293b'"
                  font-size="6.5"
                  font-family="monospace"
                  font-weight="700"
                >
                  {{ block.sloc }}
                </text>
              </g>
            </g>

            <text x="600" y="1135" text-anchor="middle" :fill="isDark ? 'rgba(165,243,252,0.7)' : '#64748b'" font-size="10" font-family="monospace">
              DIMENSI LUAR 100 m • AREA DALAM 96 m × 96 m • KLIK GUDANG UNTUK ZOOM DETAIL
            </text>
          </svg>

          <!-- VIEW 2: DETAILED SINGLE WAREHOUSE FLOOR PLAN -->
          <svg
            v-else
            viewBox="0 0 1200 760"
            class="h-auto w-full"
            role="img"
            :aria-label="`Blueprint Gudang ${activeWarehouse.code}`"
          >
            <rect width="1200" height="760" :fill="isDark ? '#07131c' : '#ffffff'" />
            <rect x="58" y="42" width="1084" height="670" rx="4" :fill="isDark ? '#0b2230' : '#f8fafc'" :stroke="isDark ? 'rgba(207,250,254,0.8)' : '#334155'" stroke-width="4" />
            <path d="M58 106H1142" :stroke="isDark ? 'rgba(165,243,252,0.4)' : '#94a3b8'" stroke-width="2" />
            <text x="82" y="80" :fill="isDark ? '#cffafe' : '#1e293b'" font-size="16" font-family="monospace" font-weight="700">
              GUDANG {{ activeWarehouse.code }} ({{ activeWarehouse.name.toUpperCase() }}) — FLOOR PLAN
            </text>
            <text
              x="1118"
              y="80"
              text-anchor="end"
              fill="#E53935"
              font-size="11"
              font-family="monospace"
              font-weight="700"
              class="cursor-pointer"
              @click="closeWarehouse"
            >
              ← SEMUA GUDANG
            </text>

            <rect x="78" y="140" width="1044" height="500" :fill="isDark ? '#0b2230' : '#ffffff'" :stroke="isDark ? 'rgba(103,232,249,0.75)' : '#0284c7'" stroke-width="2.5" />
            <rect x="88" y="280" width="1024" height="54" rx="2" :fill="isDark ? 'rgba(251,191,36,0.12)' : 'rgba(251,191,36,0.18)'" stroke="rgba(245,158,11,0.8)" stroke-width="2" />
            <text x="600" y="313" text-anchor="middle" :fill="isDark ? '#fde68a' : '#b45309'" font-size="12" font-family="monospace" font-weight="700">JALUR UTAMA (OVERHEAD CRANE 7.0 m)</text>
            <rect x="716" y="170" width="68" height="351" :fill="isDark ? 'rgba(251,191,36,0.1)' : 'rgba(251,191,36,0.2)'" stroke="rgba(245,158,11,0.65)" stroke-width="1.5" />
            <text x="754" y="490" text-anchor="middle" transform="rotate(-90 754 490)" :fill="isDark ? '#fde68a' : '#b45309'" font-size="9" font-family="monospace" font-weight="700">AKSES</text>
            <rect x="96" y="179" width="588" height="53" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
            <rect x="96" y="344" width="588" height="178" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
            <rect x="822" y="179" width="262" height="53" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />
            <rect x="822" y="344" width="262" height="178" fill="none" stroke="rgba(229,57,53,0.5)" stroke-width="1.5" />

            <g
              v-for="block in activeWarehouse.blocks"
              :key="block.sloc"
              @click="selectedBlock = block"
              class="cursor-pointer"
              role="button"
              tabindex="0"
            >
              <title>GD {{ activeWarehouse.code }} · SLOC {{ block.sloc }} (Blok {{ block.code }}) — {{ block.totalPcs }} PC</title>
              <rect
                :x="detailBlockBox(block).x"
                :y="detailBlockBox(block).y"
                :width="detailBlockBox(block).width"
                :height="detailBlockBox(block).height"
                rx="3"
                :fill="getDetailBlockFill(block)"
                :stroke="selectedBlock?.sloc === block.sloc ? '#E53935' : getDetailBlockStroke(block)"
                :stroke-width="selectedBlock?.sloc === block.sloc || isBlockSearchMatch(block) ? 3 : 1.75"
              />
              <text
                :x="detailBlockBox(block).x + detailBlockBox(block).width / 2"
                :y="detailBlockBox(block).y + 17"
                text-anchor="middle"
                :fill="isDark ? '#ecfeff' : '#0f172a'"
                font-size="9.5"
                font-family="monospace"
                font-weight="700"
              >
                {{ block.sloc }}
              </text>
              <text
                :x="detailBlockBox(block).x + detailBlockBox(block).width / 2"
                :y="detailBlockBox(block).y + 31"
                text-anchor="middle"
                fill="#E53935"
                font-size="8"
                font-family="monospace"
                font-weight="700"
              >
                {{ block.code }}
              </text>
              <text
                :x="detailBlockBox(block).x + detailBlockBox(block).width - 5"
                :y="detailBlockBox(block).y + 16"
                text-anchor="end"
                :fill="isDark ? 'rgba(207,250,254,0.7)' : '#64748b'"
                font-size="7"
                font-family="monospace"
              >
                {{ block.items.length }}
              </text>
              <rect
                :x="detailBlockBox(block).x + 6"
                :y="detailBlockBox(block).y + 40"
                :width="detailBlockBox(block).width - 12"
                height="4"
                rx="2"
                :fill="isDark ? '#07131c' : '#e2e8f0'"
              />
              <rect
                :x="detailBlockBox(block).x + 6"
                :y="detailBlockBox(block).y + 40"
                :width="((detailBlockBox(block).width - 12) * Math.min(100, block.occupancyPct)) / 100"
                height="4"
                rx="2"
                :fill="block.occupancyPct >= 90 ? '#ef4444' : block.occupancyPct >= 60 ? '#f59e0b' : block.items.length ? '#10b981' : '#94a3b8'"
              />
            </g>

            <text x="82" y="680" fill="#E53935" font-size="9.5" font-family="monospace" font-weight="700">
              KLIK BLOK MANA SAJA UNTUK MELIHAT STOK PIPA, TONASE, &amp; AKSI LANGSUNG
            </text>
          </svg>
        </div>
      </div>

      <!-- LEGEND -->
      <div
        class="rounded-xl border p-3.5 text-xs flex flex-wrap items-center justify-between gap-3"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
      >
        <span><strong>Cara pakai:</strong> Klik Gudang A–D → klik blok mana saja untuk melihat daftar pipa &amp; transaksi langsung.</span>
        <div class="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase">
          <span class="inline-flex items-center gap-1.5"><i class="w-3 h-3 rounded-xs border border-emerald-500 bg-emerald-500/20"></i>Terisi</span>
          <span class="inline-flex items-center gap-1.5"><i class="w-3 h-3 rounded-xs border border-slate-400 bg-slate-200/40"></i>Kosong</span>
          <span class="inline-flex items-center gap-1.5"><i class="w-3 h-3 rounded-xs border border-amber-500 bg-amber-500/25"></i>Akses / Match Cari</span>
          <span class="inline-flex items-center gap-1.5"><i class="w-3 h-3 rounded-xs border border-red-500 bg-red-500/25"></i>Penuh (&ge;90%)</span>
        </div>
      </div>
    </div>

    <!-- MODAL KONDISI TOTAL GUDANG & TOP 5 MATERIAL -->
    <div
      v-if="showReportModal"
      @click.self="showReportModal = false"
      class="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
    >
      <div
        class="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <div class="px-5 py-4 border-b flex items-center justify-between" :style="{ borderColor: 'var(--color-border-primary)' }">
          <div>
            <h3 class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">📊 Kondisi Total Gudang SC-U7</h3>
            <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Ringkasan real-time seluruh Gudang A–D dari Neon Cloud</p>
          </div>
          <button type="button" @click="showReportModal = false" class="w-8 h-8 rounded-lg hover:bg-black/10 cursor-pointer" :style="{ color: 'var(--color-text-secondary)' }">✕</button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4 text-xs">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div v-for="wh in blueprintWarehouses" :key="wh.code" class="p-3 rounded-xl border" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
              <div class="font-bold" :style="{ color: 'var(--color-text-primary)' }">Gudang {{ wh.code }}</div>
              <div class="font-mono text-sm font-extrabold text-emerald-500 mt-1">
                {{ wh.blocks.reduce((s, b) => s + b.totalPcs, 0).toLocaleString('id-ID') }} PC
              </div>
              <div class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                {{ wh.blocks.filter(b => b.items.length > 0).length }}/36 blok • {{ wh.blocks.reduce((s, b) => s + b.totalTon, 0).toFixed(1) }} Ton
              </div>
            </div>
          </div>

          <div>
            <div class="text-[11px] font-bold uppercase tracking-wider mb-2" :style="{ color: 'var(--color-text-tertiary)' }">Top 5 Material (Stok Terbanyak)</div>
            <div class="border rounded-xl overflow-hidden" :style="{ borderColor: 'var(--color-border-primary)' }">
              <table class="w-full text-xs">
                <thead>
                  <tr :style="{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-tertiary)' }">
                    <th class="px-3 py-2 text-left">#</th>
                    <th class="px-3 py-2 text-left">Material</th>
                    <th class="px-3 py-2 text-right">Total PC</th>
                    <th class="px-3 py-2 text-right">Ton</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(mat, idx) in topMaterials" :key="mat.sku" class="border-t" :style="{ borderColor: 'var(--color-border-secondary)' }">
                    <td class="px-3 py-2 font-mono">{{ idx + 1 }}</td>
                    <td class="px-3 py-2">
                      <div class="font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ mat.name }}</div>
                      <div class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">{{ mat.sku }}</div>
                    </td>
                    <td class="px-3 py-2 text-right font-mono font-bold text-emerald-500">{{ mat.pcs.toLocaleString('id-ID') }}</td>
                    <td class="px-3 py-2 text-right font-mono text-sky-500">{{ mat.ton.toFixed(2) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- BLOCK DETAIL SLIDE-OVER PANEL -->
    <div
      v-if="selectedBlock && activeWarehouse"
      @click.self="selectedBlock = null"
      class="fixed inset-0 z-[90] flex justify-end bg-black/50 backdrop-blur-xs"
    >
      <div
        class="w-full max-w-xl h-full border-l shadow-2xl flex flex-col overflow-hidden"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <div
          class="px-5 py-4 border-b flex items-center justify-between gap-3 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded font-mono text-xs font-bold text-white" style="background-color: #E53935;">
                {{ selectedBlock.sloc }}
              </span>
              <h3 class="text-sm sm:text-base font-bold" :style="{ color: 'var(--color-text-primary)' }">
                Gudang {{ activeWarehouse.code }} • Blok {{ selectedBlock.code }}
              </h3>
            </div>
            <p class="text-[11px] mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ selectedBlock.items.length }} jenis pipa • {{ selectedBlock.totalPcs.toLocaleString('id-ID') }} PC • {{ selectedBlock.totalTon.toFixed(2) }} Ton
            </p>
          </div>
          <button
            type="button"
            @click="selectedBlock = null"
            class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/10"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            ✕
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-4 space-y-3">
          <div
            v-if="selectedBlock.items.length === 0"
            class="rounded-xl border p-10 text-center text-xs"
            :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
          >
            Blok {{ selectedBlock.code }} ({{ selectedBlock.sloc }}) saat ini kosong (0 PC).
          </div>

          <div
            v-for="pipe in selectedBlock.items"
            :key="pipe.id"
            class="p-3.5 rounded-xl border space-y-2.5"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="text-xs font-bold uppercase leading-snug" :style="{ color: 'var(--color-text-primary)' }">
                  {{ pipe.name }}
                </div>
                <div class="text-[11px] font-mono mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
                  {{ pipe.sku }} • {{ pipe.size || '-' }} {{ pipe.pipe_class || '' }}
                </div>
              </div>
              <div class="text-right flex-shrink-0">
                <div class="text-sm font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {{ Number(pipe.current_stock || 0).toLocaleString('id-ID') }} {{ pipe.unit || 'PC' }}
                </div>
                <div class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                  {{ (Number(pipe.tonase_kg || 0) / 1000).toFixed(2) }} Ton
                </div>
              </div>
            </div>

            <PipeActionButtons @action="(kind) => openPipeAction(kind, pipe)" />
          </div>
        </div>
      </div>
    </div>

    <!-- REUSABLE MUAT / TERIMA / TRANSFER / HISTORY DRAWERS -->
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

definePageMeta({
  layout: false
})

interface BlueprintBlock {
  code: string
  sloc: string
  gudang: string
  items: InventoryItem[]
  totalPcs: number
  totalTon: number
  maxPcs: number
  occupancyPct: number
}

interface BlueprintWarehouse {
  code: string
  name: string
  blocks: BlueprintBlock[]
}

const WAREHOUSE_NAMES: Record<string, string> = {
  A: 'Gudang 1 (A)',
  B: 'Gudang 2 (B)',
  C: 'Gudang 3 (C)',
  D: 'Gudang 4 (D)'
}

const { items, transactions, initStore } = useWarehouse()
const { themeMode, toggleTheme } = useTheme()
const { showSuccess, showError } = useToast()
const isDark = computed(() => themeMode.value === 'dark')

const searchQuery = ref('')
const activeWarehouseCode = ref<string | null>(null)
const hoveredWarehouse = ref<string | null>(null)
const selectedBlockSloc = ref<string | null>(null)
const showReportModal = ref(false)
const isExporting = ref(false)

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

onMounted(() => {
  initStore()
})

const blueprintWarehouses = computed<BlueprintWarehouse[]>(() => {
  const byKey = new Map<string, InventoryItem[]>()
  for (const it of items.value) {
    if (Number(it.current_stock || 0) <= 0) continue
    const g = String(it.gudang || 'A').trim().toUpperCase()
    const b = String(it.blok || 'A1').trim().toUpperCase()
    const k = `${g}:${b}`
    const arr = byKey.get(k) || []
    arr.push(it)
    byKey.set(k, arr)
  }

  return ALL_GUDANGS.map((g) => {
    const blocks: BlueprintBlock[] = ALL_BLOKS.map((b) => {
      const list = byKey.get(`${g}:${b}`) || []
      const totalPcs = list.reduce((s, x) => s + Number(x.current_stock || 0), 0)
      const totalTon = list.reduce((s, x) => s + Number(x.tonase_kg || 0), 0) / 1000
      const maxPcs = list.reduce((s, x) => s + Number(x.max_stock_pc || 0), 0)
      const occupancyPct = maxPcs > 0
        ? Math.min(100, Math.round((totalPcs / maxPcs) * 100))
        : list.length > 0
          ? Math.min(100, Math.max(20, Math.round((totalTon / 50) * 100)))
          : 0
      return {
        code: b,
        sloc: computeNewSloc(g, b),
        gudang: g,
        items: list,
        totalPcs,
        totalTon,
        maxPcs,
        occupancyPct
      }
    })
    return {
      code: g,
      name: WAREHOUSE_NAMES[g] || `Gudang ${g}`,
      blocks
    }
  })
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

const openWarehouse = (wh: BlueprintWarehouse) => {
  activeWarehouseCode.value = wh.code
  selectedBlockSloc.value = null
}

const closeWarehouse = () => {
  activeWarehouseCode.value = null
  selectedBlockSloc.value = null
}

const summaryMetrics = computed(() => {
  const targetWhs = activeWarehouse.value ? [activeWarehouse.value] : blueprintWarehouses.value
  let totalBlocks = 0
  let filledBlocks = 0
  let totalItems = 0
  let totalPcs = 0
  let totalTon = 0
  for (const wh of targetWhs) {
    for (const b of wh.blocks) {
      totalBlocks++
      if (b.items.length > 0) filledBlocks++
      totalItems += b.items.length
      totalPcs += b.totalPcs
      totalTon += b.totalTon
    }
  }
  return { totalBlocks, filledBlocks, totalItems, totalPcs, totalTon }
})

const topMaterials = computed(() => {
  const bySku = new Map<string, { sku: string; name: string; pcs: number; ton: number }>()
  for (const it of items.value) {
    const pcs = Number(it.current_stock || 0)
    if (pcs <= 0) continue
    const prev = bySku.get(it.sku)
    if (prev) {
      prev.pcs += pcs
      prev.ton += Number(it.tonase_kg || 0) / 1000
    } else {
      bySku.set(it.sku, { sku: it.sku, name: it.name || it.sku, pcs, ton: Number(it.tonase_kg || 0) / 1000 })
    }
  }
  return Array.from(bySku.values()).sort((a, b) => b.pcs - a.pcs).slice(0, 5)
})

// Cetak Label Identitas Blok (persis format identitas-blok.blade.php: header #e47867, A3..L1, page-break di I)
const printIdentitasBlok = (wh: BlueprintWarehouse) => {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']
  const byCode = new Map(wh.blocks.map(b => [b.code, b]))

  let tablesHtml = '<table><tbody>'
  for (const letter of letters) {
    if (letter === 'I') {
      tablesHtml += '</tbody></table><div class="page-break"></div><table><tbody>'
    }
    const cols = [`${letter}3`, `${letter}2`, `${letter}1`]
    tablesHtml += '<tr>' + cols.map(c => `<th class="block-header">${c}</th>`).join('') + '</tr>'
    tablesHtml += '<tr>' + cols.map((c) => {
      const blk = byCode.get(c)
      const listHtml = (blk?.items || [])
        .map(p => `<div style="margin-bottom:3px;"><strong>${p.name}</strong><br/><span>${p.current_stock} PC</span></div>`)
        .join('')
      return `<td class="block-content">${listHtml || '-'}</td>`
    }).join('') + '</tr>'
  }
  tablesHtml += '</tbody></table>'

  const win = window.open('', '_blank', 'width=800,height=900')
  if (!win) {
    showError('Popup diblokir browser. Izinkan popup untuk mencetak label.')
    return
  }
  const today = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
  win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Identitas Pipa Per Blok - ${wh.name}</title><style>
    body{font-family:Arial,sans-serif;margin:20px;font-size:11px}
    table{width:100%;max-width:420px;margin:0 auto;border-collapse:collapse;table-layout:fixed}
    th,td{border:2px solid #000;text-align:center;padding:4px;vertical-align:middle;word-wrap:break-word;font-size:10px}
    .block-header{background:#e47867!important;color:#000;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .block-content{height:82px;background:#fff!important}
    .warehouse-label{margin:0 0 8px;font-size:12px;font-weight:bold;text-align:center}
    .footer-date{max-width:420px;margin:12px auto 0;text-align:right;font-size:10px;color:#555}
    .page-break{break-before:page}
    @media print{@page{size:A4 portrait;margin:1cm}body{margin:0}}
  </style></head><body onload="window.print()">
    <div class="warehouse-label">${wh.name} — PT SPINDO UNIT 7 GRESIK</div>
    ${tablesHtml}
    <div class="footer-date">Dicetak: ${today}</div>
  </body></html>`)
  win.document.close()
}

// Export Excel (.xlsx) menggunakan ExcelJS (1 Gudang atau Semua 4 Gudang multi-sheet)
const exportExcel = async (scope: string) => {
  isExporting.value = true
  try {
    const ExcelJS = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    const targetWhs = scope === 'ALL'
      ? blueprintWarehouses.value
      : blueprintWarehouses.value.filter(w => w.code === scope)

    for (const wh of targetWhs) {
      const ws = wb.addWorksheet(`Gudang ${wh.code}`)
      ws.columns = [
        { header: 'SLOC', key: 'sloc', width: 10 },
        { header: 'Blok', key: 'blok', width: 8 },
        { header: 'Kode Material', key: 'sku', width: 22 },
        { header: 'Nama Pipa', key: 'name', width: 38 },
        { header: 'Stok (PC)', key: 'pcs', width: 12 },
        { header: 'Tonase (KG)', key: 'kg', width: 14 }
      ]
      ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
      ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE53935' } }

      for (const blk of wh.blocks) {
        if (blk.items.length === 0) {
          ws.addRow({ sloc: blk.sloc, blok: blk.code, sku: '-', name: '(Kosong)', pcs: 0, kg: 0 })
        } else {
          for (const p of blk.items) {
            ws.addRow({
              sloc: blk.sloc,
              blok: blk.code,
              sku: p.sku,
              name: p.name,
              pcs: Number(p.current_stock || 0),
              kg: Number(p.tonase_kg || 0)
            })
          }
        }
      }
    }

    const buf = await wb.xlsx.writeBuffer()
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Denah-2D-WMS-${scope}-${new Date().toISOString().slice(0, 10)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
    showSuccess(`File Excel Denah 2D (${scope === 'ALL' ? 'Semua Gudang' : `Gudang ${scope}`}) berhasil diunduh!`)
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
  return block.items.some(it =>
    String(it.name || '').toLowerCase().includes(q) ||
    String(it.sku || '').toLowerCase().includes(q) ||
    String(it.size || '').toLowerCase().includes(q)
  )
}

const blockColumn = (block: BlueprintBlock) => Math.max(0, (block.code.charCodeAt(0) || 65) - 65)
const blockRow = (block: BlueprintBlock) => Math.max(0, Number(block.code.slice(1) || 1) - 1)
const masterHotspot = (index: number) => ({ x: 150, y: 120 + index * 235, width: 900, height: 235 })

const masterBlockBox = (index: number, block: BlueprintBlock) => {
  const zone = masterHotspot(index)
  const col = blockColumn(block)
  const row = blockRow(block)
  return col < 8
    ? { x: zone.x + 24 + col * 49, y: zone.y + (row === 0 ? 38 : row === 1 ? 128 : 174), width: 44, height: 25 }
    : { x: zone.x + 510 + (col - 8) * 78, y: zone.y + (row === 0 ? 38 : row === 1 ? 128 : 174), width: 65, height: 25 }
}

const detailBlockBox = (block: BlueprintBlock) => {
  const col = blockColumn(block)
  const row = blockRow(block)
  return col < 8
    ? { x: 98 + col * 75, y: row === 0 ? 185 : row === 1 ? 350 : 465, width: 66, height: 52 }
    : { x: 824 + (col - 8) * 68, y: row === 0 ? 185 : row === 1 ? 350 : 465, width: 60, height: 52 }
}

const getMasterBlockFill = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return isDark.value ? 'rgba(245,158,11,0.45)' : 'rgba(245,158,11,0.35)'
  if (b.code === 'L2') return isDark.value ? 'rgba(202,138,4,0.25)' : '#fef9c3'
  if (b.items.length > 0) return isDark.value ? 'rgba(16,185,129,0.28)' : 'rgba(16,185,129,0.22)'
  return isDark.value ? '#0b2230' : '#ffffff'
}

const getMasterBlockStroke = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return '#f59e0b'
  if (b.items.length > 0) return isDark.value ? 'rgba(110,231,183,0.65)' : 'rgba(5,150,105,0.75)'
  return isDark.value ? 'rgba(207,250,254,0.35)' : '#94a3b8'
}

const getDetailBlockFill = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return isDark.value ? 'rgba(245,158,11,0.38)' : 'rgba(254,243,199,0.95)'
  if (b.code === 'L2') return isDark.value ? 'rgba(202,138,4,0.22)' : '#fef9c3'
  if (b.occupancyPct >= 90) return isDark.value ? 'rgba(239,68,68,0.22)' : '#fee2e2'
  if (b.items.length > 0) return isDark.value ? 'rgba(16,185,129,0.22)' : '#ecfdf5'
  return isDark.value ? '#0d2c3c' : '#ffffff'
}

const getDetailBlockStroke = (b: BlueprintBlock) => {
  if (isBlockSearchMatch(b)) return '#f59e0b'
  if (b.code === 'L2') return isDark.value ? '#fde047' : '#ca8a04'
  if (b.occupancyPct >= 90) return '#ef4444'
  if (b.items.length > 0) return isDark.value ? 'rgba(52,211,153,0.7)' : '#10b981'
  return isDark.value ? 'rgba(165,243,252,0.45)' : '#94a3b8'
}
</script>
