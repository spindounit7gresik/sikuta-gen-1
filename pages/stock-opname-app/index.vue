<template>
  <div class="so-outer">
    <!-- WELCOME TRANSITION OVERLAY: SELAMAT DATANG DI STOCK OPNAME CERDAS -->
    <transition
      leave-active-class="transition duration-300 ease-out"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showWelcome"
        class="fixed inset-0 z-[150] flex items-center justify-center p-6"
        style="background: radial-gradient(circle at top, #1e1b4b 0%, #0a0e17 100%);"
      >
        <div class="text-center space-y-4 max-w-sm">
          <div class="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center font-mono text-2xl font-black text-gray-950 shadow-2xl" style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);">
            SO
          </div>
          <div>
            <p class="font-mono text-[10px] tracking-[0.25em] uppercase text-amber-400 font-bold">PT SPINDO Tbk · Unit 7</p>
            <h1 class="text-xl sm:text-2xl font-black text-white mt-1">Selamat Datang di Stock Opname Cerdas</h1>
            <p class="text-xs text-gray-400 mt-1">Hitung Fisik Bundle, Pipa Lepas &amp; AI Photo Counter</p>
          </div>
          <div class="w-44 h-1 mx-auto rounded-full overflow-hidden bg-white/10">
            <div class="h-full bg-amber-400 animate-pulse w-full" />
          </div>
        </div>
      </div>
    </transition>

    <div class="so-shell">
      <!-- HEADER (EXACT SPINDO STOCK OPNAME) -->
      <header class="so-header">
        <div class="so-brand" @click="goHome">
          <img
            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgNjAiPjx0ZXh0IHg9IjEwIiB5PSI0NSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXdlaWdodD0iOTAwIiBmb250LXN0eWxlPSJpdGFsaWMiIGZvbnQtc2l6ZT0iNDIiIGZpbGw9IiNEMzJGMkYiIGxldHRlci1zcGFjaW5nPSItMSI+U1BJTkRPPC90ZXh0Pjwvc3ZnPg=="
            alt="Spindo Logo"
            class="h-7 rounded bg-white p-0.5"
          />
          <div>
            <span class="so-brand-title">Stock Opname</span>
            <span class="so-brand-sub">PT SPINDO Tbk · Unit 7</span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <div class="so-operator-pill">
            👷 {{ activeOperator || 'Guest' }}
          </div>
          <NuxtLink
            to="/app-gallery"
            class="px-2 py-1 rounded-md text-[11px] font-bold border transition-colors hover:bg-white/10"
            style="border-color: rgba(255,255,255,0.14); color: #9ca3af;"
            title="Kembali ke SIKUTA GEN 1"
          >
            ← SIKUTA
          </NuxtLink>
        </div>
      </header>

      <!-- MAIN BODY -->
      <main class="so-main">
        <!-- ==================== 1. HOME / DASHBOARD ==================== -->
        <template v-if="viewMode === 'home'">
          <!-- RINGKASAN FISIK CARD -->
          <div class="so-card">
            <div class="flex items-center justify-between gap-2 mb-3">
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-sm text-gray-100">Ringkasan Fisik</span>
                <select v-model="periodFilter" class="so-filter-select">
                  <option value="today">Hari Ini</option>
                  <option value="yesterday">Kemarin</option>
                  <option value="month">Bulan Ini</option>
                  <option value="all">Semua Waktu</option>
                </select>
              </div>
              <div class="font-mono text-xs font-bold text-amber-400 flex items-center gap-1">
                <span>🕒</span>
                <span>{{ liveClock }}</span>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-2">
              <div class="so-summary-box">
                <div class="text-xl font-extrabold font-mono text-amber-400 tabular-nums">
                  {{ summary.totalBundles.toLocaleString('id-ID') }}
                </div>
                <div class="text-[10px] font-bold text-gray-400 mt-1">BUNDLE 🔍</div>
              </div>
              <div class="so-summary-box">
                <div class="text-xl font-extrabold font-mono text-white tabular-nums">
                  {{ summary.totalFisikPcs.toLocaleString('id-ID') }}
                </div>
                <div class="text-[10px] font-bold text-gray-400 mt-1">PCS 🔍</div>
              </div>
              <div class="so-summary-box">
                <div class="text-xl font-extrabold font-mono text-emerald-400 tabular-nums">
                  {{ summary.totalOpnames.toLocaleString('id-ID') }}
                </div>
                <div class="text-[10px] font-bold text-gray-400 mt-1">OPNAME 🔍</div>
              </div>
            </div>
          </div>

          <!-- PILIH GUDANG -->
          <h3 class="so-section-heading">PILIH GUDANG</h3>
          <div class="space-y-3">
            <button
              v-for="wh in warehouseCards"
              :key="wh.code"
              type="button"
              @click="openWarehouse(wh.code)"
              class="so-card w-full text-left cursor-pointer transition-all hover:border-amber-500/50 active:scale-[0.99]"
            >
              <div class="flex items-center justify-between mb-1">
                <div class="font-extrabold text-sm text-gray-100">🏭 Gudang {{ wh.code }}</div>
                <div class="text-xs font-mono font-bold text-amber-400">{{ wh.countedBlocks }}/36 Blok</div>
              </div>
              <div class="text-[11px] text-gray-400 mb-2.5">
                Area Penyimpanan Pipa Unit 7 · {{ wh.activeItems }} tumpukan aktif
              </div>
              <div class="so-progress-bg">
                <div class="so-progress-fill" :style="{ width: `${wh.pct}%` }" />
              </div>
            </button>
          </div>

          <!-- TREN OPNAME (7 HARI TERAKHIR) -->
          <h3 class="so-section-heading mt-6">📈 TREN OPNAME (7 HARI TERAKHIR)</h3>
          <div class="so-card">
            <div class="grid grid-cols-7 gap-2 items-end h-32 pt-3">
              <div v-for="day in trend7Days" :key="day.key" class="flex flex-col items-center gap-1 h-full justify-end">
                <span class="text-[10px] font-mono font-bold text-amber-300">{{ day.count }}</span>
                <div
                  class="w-full max-w-[28px] rounded-t"
                  :style="{
                    height: `${Math.max(8, day.pct)}%`,
                    background: day.count > 0 ? 'linear-gradient(180deg, #f59e0b 0%, #d97706 100%)' : 'rgba(255,255,255,0.08)'
                  }"
                />
                <span class="text-[9px] font-mono text-gray-400">{{ day.label }}</span>
              </div>
            </div>
          </div>

          <!-- AKTIVITAS TERBARU -->
          <h3 class="so-section-heading mt-6">⚡ AKTIVITAS TERBARU</h3>
          <div class="so-card space-y-2.5">
            <div v-if="recentOpnames.length === 0" class="text-xs text-gray-400 text-center py-4">
              Belum ada aktivitas opname pada periode ini.
            </div>
            <div
              v-for="act in recentOpnames"
              :key="act.id"
              class="pb-2.5 last:pb-0 border-b last:border-b-0 flex items-start justify-between gap-2 text-xs"
              style="border-color: rgba(255,255,255,0.07);"
            >
              <div class="min-w-0">
                <div class="font-bold text-gray-200">👷 {{ act.operator || 'Operator' }}</div>
                <div class="text-[11px] text-gray-400 mt-0.5 leading-snug">
                  Menginput <strong class="text-amber-400">{{ Number(act.total_opname || 0).toLocaleString('id-ID') }} Pcs</strong>
                  ({{ act.sku }}) di Gudang {{ act.gudang }} Blok {{ act.blok }}
                </div>
              </div>
              <span class="text-[10px] font-mono text-gray-500 flex-shrink-0">
                {{ act.tanggal_opname || '-' }}
              </span>
            </div>
          </div>
        </template>

        <!-- ==================== 2. PETA BLOK GUDANG (BARIS A - L) ==================== -->
        <template v-else-if="viewMode === 'warehouse'">
          <div class="flex items-center justify-between mb-3">
            <button type="button" @click="viewMode = 'home'" class="text-xs font-bold text-gray-400 hover:text-white cursor-pointer">
              ← Kembali
            </button>
            <div class="font-extrabold text-sm text-gray-100">
              Gudang {{ selectedGudang }}
              <span class="text-xs font-semibold text-amber-400 ml-1">({{ periodLabel }})</span>
            </div>
            <div class="w-14" />
          </div>

          <!-- PROGRESS FISIK -->
          <div class="so-card mb-4">
            <div class="flex items-center justify-between text-xs mb-2">
              <span class="font-semibold text-gray-300">Progress Fisik</span>
              <span class="font-mono font-bold text-amber-400">
                {{ currentWarehouseStat.countedBlocks }}/36 Blok ({{ currentWarehouseStat.pct }}%)
              </span>
            </div>
            <div class="so-progress-bg">
              <div class="so-progress-fill" :style="{ width: `${currentWarehouseStat.pct}%` }" />
            </div>
          </div>

          <!-- BARIS A .. L (3 BLOK PER BARIS) -->
          <div class="space-y-3.5">
            <div v-for="rowLetter in ROW_LETTERS" :key="rowLetter" class="space-y-1.5">
              <div class="text-[11px] font-extrabold tracking-wider text-gray-400 uppercase">
                BARIS {{ rowLetter }}
              </div>
              <div class="grid grid-cols-3 gap-2">
                <button
                  v-for="b in getRowBlocks(rowLetter)"
                  :key="b.code"
                  type="button"
                  @click="openBlokInput(b.code)"
                  class="so-block-item"
                  :class="b.opnameCount > 0 ? 'has-data' : ''"
                >
                  <span class="text-base font-extrabold font-mono text-white">{{ b.code }}</span>
                  <span class="text-[10px] mt-0.5 leading-tight" :class="b.opnameCount > 0 ? 'text-emerald-300 font-semibold' : 'text-gray-400'">
                    {{ b.opnameCount > 0 ? `${b.pcsSum.toLocaleString('id-ID')} pcs (${b.opnameCount} jenis)` : (b.pipeCount > 0 ? `${b.pipeCount} pipa · Belum` : 'Belum') }}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </template>

        <!-- ==================== 3. FORM INPUT OPNAME BLOK ==================== -->
        <template v-else-if="viewMode === 'input'">
          <!-- TOP NAV -->
          <div class="flex items-center justify-between mb-3">
            <button type="button" @click="viewMode = 'warehouse'" class="text-xs font-bold text-gray-400 hover:text-white cursor-pointer">
              ← Peta Blok
            </button>
            <div class="font-extrabold text-sm text-amber-400 text-center">
              Blok {{ selectedBlok }}
              <span class="text-[11px] font-mono text-gray-400">({{ computeNewSloc(selectedGudang, selectedBlok) }})</span>
            </div>
            <button
              type="button"
              @click="showHistoryModal = true"
              class="px-2.5 py-1 rounded-md text-[11px] font-bold text-gray-300 border cursor-pointer hover:bg-white/10"
              style="background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.12);"
            >
              🕒 Histori
            </button>
          </div>

          <!-- INPUT HARI INI DI BLOK INI -->
          <div
            v-if="blokTodayOpnames.length > 0"
            class="so-card mb-3"
            style="border-color: rgba(34,197,94,0.4); background: rgba(34,197,94,0.06);"
          >
            <div class="text-[11px] font-extrabold text-emerald-400 uppercase mb-2">
              📦 Input Hari Ini ({{ todayDateLabel }}) — {{ blokTodayOpnames.length }} Jenis
            </div>
            <div class="space-y-2">
              <div
                v-for="item in blokTodayOpnames"
                :key="item.id"
                class="p-2.5 rounded-xl border"
                style="background: #0a0e17; border-color: rgba(255,255,255,0.08);"
              >
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <div class="text-xs font-bold text-white truncate">
                    {{ item.sku }} <span class="text-amber-400 font-normal">· 👷 {{ item.operator || '-' }}</span>
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-1.5 text-center">
                  <div class="p-1.5 rounded-md" style="background: rgba(245,158,11,0.1);">
                    <div class="text-sm font-extrabold font-mono text-amber-400">{{ Number(item.total_stok || 0).toLocaleString('id-ID') }}</div>
                    <div class="text-[9px] text-gray-400 font-bold">SISTEM</div>
                  </div>
                  <div class="p-1.5 rounded-md" style="background: rgba(255,255,255,0.05);">
                    <div class="text-sm font-extrabold font-mono text-white">{{ Number(item.total_opname || 0).toLocaleString('id-ID') }}</div>
                    <div class="text-[9px] text-gray-400 font-bold">FISIK PCS</div>
                  </div>
                  <div class="p-1.5 rounded-md" style="background: rgba(255,255,255,0.03);">
                    <div class="text-sm font-extrabold font-mono" :class="Number(item.selisih || 0) === 0 ? 'text-emerald-400' : 'text-rose-400'">
                      {{ Number(item.selisih || 0) >= 0 ? '+' : '' }}{{ Number(item.selisih || 0) }}
                    </div>
                    <div class="text-[9px] text-gray-400 font-bold">SELISIH</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- CARD 1: SPESIFIKASI PIPA + PILIH CEPAT -->
          <div class="so-card mb-3">
            <div class="text-[11px] font-extrabold text-amber-400 uppercase mb-2.5">
              ➕ Spesifikasi Pipa
            </div>

            <!-- PILIH CEPAT (TERSEDIA DI BLOK INI) -->
            <div v-if="blokPipes.length > 0" class="mb-3 pb-2.5 border-b border-dashed" style="border-color: rgba(255,255,255,0.12);">
              <div class="text-[10px] font-bold text-gray-400 uppercase mb-2">
                ⚡ Pilih Cepat (Tersedia di blok ini):
              </div>
              <div class="flex gap-2 overflow-x-auto pb-1">
                <button
                  v-for="p in blokPipes"
                  :key="p.id"
                  type="button"
                  @click="pickQuickPipe(p)"
                  class="flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-extrabold cursor-pointer transition-all"
                  :style="selectedSku === p.sku
                    ? { background: '#f59e0b', color: '#111827', border: '1px solid #f59e0b' }
                    : { background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.4)' }"
                >
                  {{ p.size || p.sku }} {{ p.pipe_class || '' }} ({{ p.current_stock }} PC)
                </button>
              </div>
            </div>

            <div class="text-[10px] font-bold text-gray-400 uppercase mb-2">
              Atau Pilih Material &amp; Spesifikasi:
            </div>

            <div class="mb-2.5">
              <label class="so-label">Kode Material (Sinkron Neon &amp; Sheets)</label>
              <select v-model="selectedSku" @change="onSkuManualChange" class="so-input">
                <option value="">-- Pilih Pipa di Blok {{ selectedBlok }} --</option>
                <option v-for="p in blokPipes" :key="p.id" :value="p.sku">
                  {{ p.name }} ({{ p.sku }}) — Stok: {{ p.current_stock }} PC
                </option>
                <option v-for="mp in extraMasterProducts" :key="mp.kodeProduk" :value="mp.kodeProduk">
                  [Master] {{ mp.deskripsi || mp.namaMudah }} ({{ mp.kodeProduk }})
                </option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="so-label">Pcs / Bundle</label>
                <input v-model.number="pcsPerBundle" type="number" min="1" class="so-input font-mono" placeholder="Contoh: 37" />
              </div>
              <div>
                <label class="so-label">Ukuran / Spec</label>
                <input v-model="specSizeLabel" type="text" class="so-input" placeholder='Contoh: 3" SCH-40' />
              </div>
            </div>
          </div>

          <!-- CARD 2: MODE TOTAL (KANAN + KIRI) — EXACT INDIGO CALCULATOR -->
          <div class="so-card mb-3" style="border-color: rgba(99,102,241,0.35); background: rgba(99,102,241,0.06);">
            <div class="flex items-center justify-between mb-2.5">
              <span class="font-extrabold text-xs text-indigo-300">⬛ TOTAL (Kanan + Kiri)</span>
              <span class="font-mono text-xs font-bold text-gray-300">{{ grandTotalPcs.toLocaleString('id-ID') }} pcs</span>
            </div>

            <!-- Bdl/Baris x Baris Atas = Bundle -->
            <div class="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-1.5">
              <div>
                <label class="block text-[10px] font-bold text-gray-400 text-center mb-1">Bdl/Baris</label>
                <input v-model.number="bdlPerRow" type="number" min="0" placeholder="0" class="so-calc-input" />
              </div>
              <span class="pb-2 font-extrabold text-indigo-300 text-base">×</span>
              <div>
                <label class="block text-[10px] font-bold text-gray-400 text-center mb-1">Baris Atas</label>
                <input v-model.number="rowCount" type="number" min="0" placeholder="0" class="so-calc-input" />
              </div>
              <span class="pb-2 font-extrabold text-indigo-300 text-base">=</span>
              <div>
                <label class="block text-[10px] font-bold text-gray-400 text-center mb-1">Bundle</label>
                <div class="so-calc-result">{{ baseBundles }}</div>
              </div>
            </div>

            <!-- Tambahan Bundle -->
            <div class="mt-3 flex items-center justify-between gap-2">
              <label class="text-xs font-semibold text-gray-300">📦 Tambahan Bundle:</label>
              <input v-model.number="adjustBundles" type="number" placeholder="0" class="so-loose-input" />
            </div>

            <!-- Pcs Lepas + Foto + Upload -->
            <div class="mt-2.5">
              <div class="flex items-center justify-between gap-2">
                <label class="text-xs font-semibold text-gray-300">🔩 Pcs Lepas:</label>
                <div class="flex items-center gap-1.5">
                  <input v-model.number="loosePcs" type="number" min="0" placeholder="0" class="so-loose-input" />
                  <label
                    class="px-2.5 py-2 rounded-lg text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
                    style="background: linear-gradient(135deg, #6366f1, #8b5cf6);"
                  >
                    {{ isCountingAi ? '...' : '📷 Foto' }}
                    <input type="file" accept="image/*" capture="environment" class="hidden" :disabled="isCountingAi" @change="handleAiPhoto" />
                  </label>
                  <label
                    class="px-2.5 py-2 rounded-lg text-[11px] font-bold text-white cursor-pointer whitespace-nowrap"
                    style="background: linear-gradient(135deg, #f59e0b, #d97706);"
                  >
                    📁 Upload
                    <input type="file" accept="image/*" class="hidden" :disabled="isCountingAi" @change="handleAiPhoto" />
                  </label>
                </div>
              </div>

              <div
                v-if="aiResultText"
                class="mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-indigo-300 border"
                style="background: rgba(99,102,241,0.15); border-color: rgba(99,102,241,0.35);"
              >
                🤖 {{ aiResultText }}
              </div>
              <img
                v-if="aiPhotoPreview"
                :src="aiPhotoPreview"
                alt="Preview AI"
                class="mt-2 w-full max-h-48 object-contain rounded-lg border"
                style="border-color: rgba(255,255,255,0.12);"
              />
            </div>
          </div>

          <!-- CARD 3: HASIL ITEM INI -->
          <div class="so-card mb-3" style="border-color: rgba(245,158,11,0.4); background: rgba(245,158,11,0.06);">
            <div class="text-[11px] font-extrabold text-amber-400 uppercase text-center mb-2">
              📊 HASIL ITEM INI
            </div>
            <div class="grid grid-cols-3 gap-1.5 text-center">
              <div class="p-2 rounded-lg border" style="background: rgba(245,158,11,0.12); border-color: rgba(245,158,11,0.25);">
                <div class="text-2xl font-extrabold font-mono text-amber-400 tabular-nums">{{ grandTotalBundles }}</div>
                <div class="text-[9px] text-gray-400 font-bold">BUNDLE</div>
              </div>
              <div class="p-2 rounded-lg border" style="background: rgba(255,255,255,0.05); border-color: rgba(255,255,255,0.08);">
                <div class="text-2xl font-extrabold font-mono text-white tabular-nums">{{ grandTotalPcs.toLocaleString('id-ID') }}</div>
                <div class="text-[9px] text-gray-400 font-bold">PCS</div>
              </div>
              <div class="p-2 rounded-lg border" style="background: rgba(255,255,255,0.03); border-color: rgba(255,255,255,0.08);">
                <div class="text-[11px] font-bold font-mono text-gray-300 pt-1.5">{{ liveClock }}</div>
                <div class="text-[9px] text-gray-400 font-bold mt-0.5">WAKTU INPUT</div>
              </div>
            </div>
            <div v-if="selectedPipeObj" class="mt-2 text-center text-[11px] text-gray-300">
              Stok Sistem: <strong>{{ selectedPipeObj.current_stock }} PC</strong> · Selisih:
              <strong :class="(grandTotalPcs - Number(selectedPipeObj.current_stock || 0)) === 0 ? 'text-emerald-400' : 'text-rose-400'">
                {{ grandTotalPcs - Number(selectedPipeObj.current_stock || 0) >= 0 ? '+' : '' }}{{ grandTotalPcs - Number(selectedPipeObj.current_stock || 0) }} PC
              </strong>
            </div>
          </div>

          <!-- 3 TOMBOL AKSI (EXACT LAYOUT) -->
          <div class="space-y-2 pb-4">
            <button
              type="button"
              :disabled="isGuest || isSaving || !selectedSku"
              @click="submitOpname('add_more')"
              class="so-btn w-full disabled:opacity-50"
              style="background: #1f2937; color: #f59e0b; border: 1px solid rgba(245,158,11,0.45);"
            >
              ➕ Simpan &amp; Tambah Pipa Lain
            </button>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                :disabled="isGuest || isSaving || !selectedSku"
                @click="submitOpname('save')"
                class="so-btn text-white disabled:opacity-50"
                style="background: #16a34a;"
              >
                💾 Simpan &amp; Selesai
              </button>
              <button
                type="button"
                :disabled="isGuest || isSaving || !selectedSku"
                @click="submitOpname('next')"
                class="so-btn text-gray-950 disabled:opacity-50"
                style="background: #f59e0b;"
              >
                Lanjut Blok ➡️
              </button>
            </div>
          </div>
        </template>

        <!-- ==================== 4. SPESIFIKASI / MASTER PIPA ==================== -->
        <template v-else-if="viewMode === 'master'">
          <h3 class="so-section-heading">⚙️ MASTER SPESIFIKASI PIPA ({{ filteredMasterProducts.length }})</h3>
          <div class="so-card space-y-3">
            <input
              v-model="masterSearch"
              type="text"
              placeholder="Cari kode material, ukuran, kelas, jenis..."
              class="so-input"
            />
            <div class="divide-y max-h-[65vh] overflow-y-auto" style="border-color: rgba(255,255,255,0.08);">
              <div v-for="p in filteredMasterProducts.slice(0, 100)" :key="p.kodeProduk" class="py-2.5 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-amber-400">{{ p.ukuran || '-' }} {{ p.kelas || '' }}</span>
                  <span class="font-mono text-[10px] text-gray-400">{{ p.kodeProduk }}</span>
                </div>
                <div class="text-gray-200 mt-0.5">{{ p.deskripsi || p.namaMudah || '-' }}</div>
                <div class="text-[10px] text-gray-500">{{ p.jenis || '-' }}</div>
              </div>
            </div>
          </div>
        </template>

        <!-- ==================== 5. LAPORAN & EXPORT EXCEL ==================== -->
        <template v-else-if="viewMode === 'report'">
          <div class="flex items-center justify-between mb-3">
            <h3 class="so-section-heading !my-0">📊 LAPORAN STOCK OPNAME</h3>
            <button
              type="button"
              :disabled="isExportingReport"
              @click="exportOpnameExcel"
              class="px-3 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              style="background: #16a34a;"
            >
              {{ isExportingReport ? 'Export...' : '📥 Export Excel' }}
            </button>
          </div>

          <div class="so-card space-y-3">
            <div class="grid grid-cols-2 gap-2">
              <select v-model="reportGudang" class="so-input text-xs">
                <option value="">Semua Gudang</option>
                <option v-for="g in ALL_GUDANGS" :key="g" :value="g">Gudang {{ g }}</option>
              </select>
              <select v-model="reportStatus" class="so-input text-xs">
                <option value="all">Semua Status</option>
                <option value="selisih">Ada Selisih</option>
                <option value="sesuai">Sesuai (0)</option>
              </select>
            </div>
            <input v-model="reportSearch" type="text" placeholder="Cari SKU, Blok, atau Petugas..." class="so-input text-xs" />

            <div class="divide-y max-h-[60vh] overflow-y-auto" style="border-color: rgba(255,255,255,0.08);">
              <div v-for="r in reportRows.slice(0, 100)" :key="r.id" class="py-2.5 flex items-center justify-between gap-2 text-xs">
                <div class="min-w-0">
                  <div class="font-mono font-bold text-gray-100 truncate">{{ r.sku }}</div>
                  <div class="text-[11px] text-gray-400">GD {{ r.gudang }} Blok {{ r.blok }} · 👷 {{ r.operator || '-' }}</div>
                  <div class="text-[10px] font-mono text-gray-500">{{ r.tanggal_opname || '-' }}</div>
                </div>
                <div class="text-right font-mono flex-shrink-0">
                  <div class="font-extrabold text-white">{{ Number(r.total_opname || 0).toLocaleString('id-ID') }} PC</div>
                  <div class="text-[10px]" :class="Number(r.selisih || 0) === 0 ? 'text-emerald-400' : 'text-rose-400'">
                    Selisih: {{ Number(r.selisih || 0) >= 0 ? '+' : '' }}{{ Number(r.selisih || 0) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </main>

      <!-- FIXED BOTTOM NAV BAR (EXACT 3 TABS: HOME, SPESIFIKASI, LAPORAN) -->
      <nav class="so-navbar">
        <button
          type="button"
          @click="goHome"
          class="so-nav-item"
          :class="viewMode === 'home' || viewMode === 'warehouse' || viewMode === 'input' ? 'active' : ''"
        >
          <span class="text-lg leading-none">🏠</span>
          <span>Home</span>
        </button>
        <button
          type="button"
          @click="viewMode = 'master'"
          class="so-nav-item"
          :class="viewMode === 'master' ? 'active' : ''"
        >
          <span class="text-lg leading-none">⚙️</span>
          <span>Spesifikasi</span>
        </button>
        <button
          type="button"
          @click="viewMode = 'report'"
          class="so-nav-item"
          :class="viewMode === 'report' ? 'active' : ''"
        >
          <span class="text-lg leading-none">📊</span>
          <span>Laporan</span>
        </button>
      </nav>
    </div>

    <!-- MODAL RIWAYAT BLOK -->
    <div
      v-if="showHistoryModal"
      @click.self="showHistoryModal = false"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
    >
      <div class="w-full max-w-md rounded-2xl border p-5 max-h-[80vh] flex flex-col" style="background: #1e1e2e; border-color: rgba(255,255,255,0.12);">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-extrabold text-sm text-white">🗂️ Riwayat Opname Blok {{ selectedBlok }}</h3>
          <button type="button" @click="showHistoryModal = false" class="text-gray-400 text-xl cursor-pointer">&times;</button>
        </div>
        <div class="overflow-y-auto space-y-2 text-xs">
          <div v-if="blokHistoryOpnames.length === 0" class="text-gray-400 text-center py-6">
            Belum ada riwayat opname di blok ini.
          </div>
          <div
            v-for="h in blokHistoryOpnames"
            :key="h.id"
            class="p-3 rounded-lg border flex items-center justify-between gap-2"
            style="background: rgba(255,255,255,0.03); border-color: rgba(255,255,255,0.07);"
          >
            <div class="min-w-0">
              <div class="font-mono font-bold text-amber-400 truncate">{{ h.sku }}</div>
              <div class="text-[10px] text-gray-400">📅 {{ h.tanggal_opname || '-' }} · 👷 {{ h.operator || '-' }}</div>
            </div>
            <div class="text-right font-mono flex-shrink-0">
              <div class="font-extrabold text-white">{{ Number(h.total_opname || 0).toLocaleString('id-ID') }} pcs</div>
              <div class="text-[10px]" :class="Number(h.selisih || 0) === 0 ? 'text-emerald-400' : 'text-rose-400'">
                {{ Number(h.selisih || 0) >= 0 ? '+' : '' }}{{ Number(h.selisih || 0) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { InventoryItem } from '~/types/inventory'
import { ALL_BLOKS, ALL_GUDANGS, computeNewSloc, useMasterData } from '~/composables/useMasterData'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import { useToast } from '~/composables/useToast'
import { parseSikutaTimestamp } from '~/utils/dateSort'

definePageMeta({
  layout: false
})

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

const { items, opnames, initStore } = useWarehouse()
const { masterProducts, loadMasterData } = useMasterData()
const { activeOperator, isGuest } = useOperator()
const { showSuccess, showError } = useToast()

const viewMode = ref<'home' | 'warehouse' | 'input' | 'master' | 'report'>('home')
const showWelcome = ref(true)
const selectedGudang = ref('A')
const selectedBlok = ref('A1')
const showHistoryModal = ref(false)

const liveClock = ref('--:--:--')
let clockTimer: ReturnType<typeof setInterval> | null = null

const updateClock = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  liveClock.value = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

const todayDateLabel = computed(() => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`
})

onMounted(() => {
  initStore()
  loadMasterData()
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
  setTimeout(() => { showWelcome.value = false }, 1100)
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
})

const goHome = () => {
  viewMode.value = 'home'
}

const periodFilter = ref<'today' | 'yesterday' | 'month' | 'all'>('all')
const periodLabel = computed(() => ({
  today: 'Hari Ini',
  yesterday: 'Kemarin',
  month: 'Bulan Ini',
  all: 'Semua Waktu'
}[periodFilter.value]))

const filteredOpnames = computed(() => {
  const now = new Date()
  const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  return (opnames.value || []).filter((op: any) => {
    if (periodFilter.value === 'all') return true
    const ts = parseSikutaTimestamp(op.tanggal_opname)
    if (!ts) return false
    const d = new Date(ts)
    if (periodFilter.value === 'today') {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
    }
    if (periodFilter.value === 'yesterday') {
      return d.getFullYear() === yest.getFullYear() && d.getMonth() === yest.getMonth() && d.getDate() === yest.getDate()
    }
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  })
})

const summary = computed(() => {
  let totalFisikPcs = 0
  for (const op of filteredOpnames.value as any[]) {
    totalFisikPcs += Number(op.total_opname || 0)
  }
  return {
    totalBundles: Math.round(totalFisikPcs / 37),
    totalFisikPcs,
    totalOpnames: filteredOpnames.value.length
  }
})

const warehouseCards = computed(() =>
  ALL_GUDANGS.map((code) => {
    const whOps = (filteredOpnames.value as any[]).filter(o => String(o.gudang || '').toUpperCase() === code)
    const countedBlocks = new Set(whOps.map(o => String(o.blok || '').toUpperCase())).size
    const activeItems = items.value.filter(i => String(i.gudang || '').toUpperCase() === code && Number(i.current_stock || 0) > 0).length
    return { code, countedBlocks, pct: Math.round((countedBlocks / 36) * 100), activeItems }
  })
)

const currentWarehouseStat = computed(() =>
  warehouseCards.value.find(w => w.code === selectedGudang.value) || { countedBlocks: 0, pct: 0 }
)

const openWarehouse = (code: string) => {
  selectedGudang.value = code
  viewMode.value = 'warehouse'
}

const getRowBlocks = (letter: string) => {
  const g = selectedGudang.value
  return [1, 2, 3].map((n) => {
    const code = `${letter}${n}`
    const pipeCount = items.value.filter(i => String(i.gudang || '').toUpperCase() === g && String(i.blok || '').toUpperCase() === code && Number(i.current_stock || 0) > 0).length
    const ops = (filteredOpnames.value as any[]).filter(o => String(o.gudang || '').toUpperCase() === g && String(o.blok || '').toUpperCase() === code)
    const pcsSum = ops.reduce((s, o) => s + Number(o.total_opname || 0), 0)
    return { code, pipeCount, opnameCount: ops.length, pcsSum }
  })
}

// FORM INPUT STATE (EXACT CALCULATOR: Bdl/Baris x Baris Atas + Tambahan Bundle + Pcs Lepas)
const selectedSku = ref('')
const pcsPerBundle = ref(1)
const specSizeLabel = ref('')
const bdlPerRow = ref<number | null>(null)
const rowCount = ref<number | null>(null)
const adjustBundles = ref<number | null>(null)
const loosePcs = ref<number | null>(null)
const isSaving = ref(false)
const isCountingAi = ref(false)
const aiPhotoPreview = ref<string | null>(null)
const aiResultText = ref('')

const resetCalc = () => {
  selectedSku.value = ''
  pcsPerBundle.value = 1
  specSizeLabel.value = ''
  bdlPerRow.value = null
  rowCount.value = null
  adjustBundles.value = null
  loosePcs.value = null
  aiPhotoPreview.value = null
  aiResultText.value = ''
}

const openBlokInput = (blokCode: string) => {
  selectedBlok.value = blokCode
  resetCalc()
  viewMode.value = 'input'
}

const blokPipes = computed(() =>
  items.value.filter(
    i => String(i.gudang || '').toUpperCase() === selectedGudang.value && String(i.blok || '').toUpperCase() === selectedBlok.value
  )
)

const extraMasterProducts = computed(() => {
  const inBlok = new Set(blokPipes.value.map(p => p.sku))
  return masterProducts.value.filter(mp => !inBlok.has(mp.kodeProduk)).slice(0, 80)
})

const selectedPipeObj = computed(() => blokPipes.value.find(p => p.sku === selectedSku.value) || null)

const pickQuickPipe = (pipe: InventoryItem) => {
  selectedSku.value = pipe.sku
  specSizeLabel.value = `${pipe.size || ''} ${pipe.pipe_class || ''}`.trim() || pipe.name
  pcsPerBundle.value = 1
}

const onSkuManualChange = () => {
  const p = selectedPipeObj.value
  if (p) {
    specSizeLabel.value = `${p.size || ''} ${p.pipe_class || ''}`.trim() || p.name
  } else {
    const mp = masterProducts.value.find(m => m.kodeProduk === selectedSku.value)
    if (mp) specSizeLabel.value = `${mp.ukuran || ''} ${mp.kelas || ''}`.trim()
  }
}

const baseBundles = computed(() => Math.max(0, Number(bdlPerRow.value || 0) * Number(rowCount.value || 0)))
const grandTotalBundles = computed(() => Math.max(0, baseBundles.value + Number(adjustBundles.value || 0)))
const grandTotalPcs = computed(() =>
  Math.max(0, grandTotalBundles.value * Math.max(1, Number(pcsPerBundle.value || 1)) + Number(loosePcs.value || 0))
)

const blokHistoryOpnames = computed(() =>
  ((opnames.value || []) as any[])
    .filter(o => String(o.gudang || '').toUpperCase() === selectedGudang.value && String(o.blok || '').toUpperCase() === selectedBlok.value)
    .sort((a, b) => (parseSikutaTimestamp(b.tanggal_opname) || 0) - (parseSikutaTimestamp(a.tanggal_opname) || 0))
)

const blokTodayOpnames = computed(() => {
  const now = new Date()
  return blokHistoryOpnames.value.filter((o) => {
    const ts = parseSikutaTimestamp(o.tanggal_opname)
    if (!ts) return false
    const d = new Date(ts)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
  })
})

const handleAiPhoto = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  isCountingAi.value = true
  aiResultText.value = 'Menghitung ujung pipa dengan AI...'
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result || ''))
      reader.onerror = () => reject(new Error('Gagal membaca foto'))
      reader.readAsDataURL(file)
    })
    aiPhotoPreview.value = dataUrl
    const res = await $fetch<{ ok: boolean; count?: number; notes?: string; error?: string }>('/api/opname/count-pipes', {
      method: 'POST',
      body: { image: dataUrl }
    })
    if (res.ok && typeof res.count === 'number') {
      loosePcs.value = res.count
      aiResultText.value = `Terdeteksi ${res.count} pipa lepas${res.notes ? ` — ${res.notes}` : ''}`
      showSuccess(`AI mendeteksi ${res.count} pipa lepas!`)
    } else {
      aiResultText.value = res.error || 'AI belum dapat menghitung foto ini.'
      showError(aiResultText.value)
    }
  } catch (err: any) {
    aiResultText.value = err?.data?.statusMessage || 'Gagal menghubungi AI Counter.'
    showError(aiResultText.value)
  } finally {
    isCountingAi.value = false
    input.value = ''
  }
}

const submitOpname = async (action: 'add_more' | 'save' | 'next') => {
  if (!selectedSku.value) return
  isSaving.value = true
  try {
    await $fetch('/api/opname/save', {
      method: 'POST',
      body: {
        sku: selectedSku.value,
        gudang: selectedGudang.value,
        blok: selectedBlok.value,
        totalOpname: grandTotalPcs.value,
        totalStok: Number(selectedPipeObj.value?.current_stock || 0),
        operator: activeOperator.value || 'Operator'
      }
    })
    await initStore(true, true)
    showSuccess(`Opname ${selectedSku.value} (${grandTotalPcs.value} PC) berhasil disimpan!`)

    if (action === 'add_more') {
      resetCalc()
    } else if (action === 'next') {
      const idx = ALL_BLOKS.indexOf(selectedBlok.value)
      const nextBlok = idx >= 0 && idx + 1 < ALL_BLOKS.length ? ALL_BLOKS[idx + 1] : null
      if (nextBlok) {
        openBlokInput(nextBlok)
      } else {
        viewMode.value = 'warehouse'
      }
    } else {
      viewMode.value = 'warehouse'
    }
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal menyimpan opname.')
  } finally {
    isSaving.value = false
  }
}

const trend7Days = computed(() => {
  const days: Array<{ key: string; label: string; count: number; pct: number }> = []
  const now = new Date()
  const counts = new Map<string, number>()
  for (const op of (opnames.value || []) as any[]) {
    const ts = parseSikutaTimestamp(op.tanggal_opname)
    if (!ts) continue
    const d = new Date(ts)
    const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    counts.set(k, (counts.get(k) || 0) + 1)
  }
  let maxVal = 1
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    const c = counts.get(k) || 0
    if (c > maxVal) maxVal = c
    days.push({ key: k, label: `${d.getDate()}/${d.getMonth() + 1}`, count: c, pct: 0 })
  }
  for (const day of days) day.pct = Math.round((day.count / maxVal) * 100)
  return days
})

const recentOpnames = computed(() =>
  [...(filteredOpnames.value as any[])]
    .sort((a, b) => (parseSikutaTimestamp(b.tanggal_opname) || 0) - (parseSikutaTimestamp(a.tanggal_opname) || 0))
    .slice(0, 10)
)

const masterSearch = ref('')
const filteredMasterProducts = computed(() => {
  const q = masterSearch.value.trim().toLowerCase()
  if (!q) return masterProducts.value
  return masterProducts.value.filter(p =>
    `${p.kodeProduk} ${p.jenis} ${p.deskripsi} ${p.ukuran} ${p.kelas} ${p.namaMudah}`.toLowerCase().includes(q)
  )
})

const reportGudang = ref('')
const reportStatus = ref<'all' | 'selisih' | 'sesuai'>('all')
const reportSearch = ref('')
const isExportingReport = ref(false)

const reportRows = computed(() => {
  const q = reportSearch.value.trim().toLowerCase()
  return [...((opnames.value || []) as any[])]
    .filter((r) => {
      if (reportGudang.value && String(r.gudang || '').toUpperCase() !== reportGudang.value) return false
      if (reportStatus.value === 'selisih' && Number(r.selisih || 0) === 0) return false
      if (reportStatus.value === 'sesuai' && Number(r.selisih || 0) !== 0) return false
      if (q) {
        const hay = `${r.sku || ''} ${r.gudang || ''} ${r.blok || ''} ${r.operator || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .sort((a, b) => (parseSikutaTimestamp(b.tanggal_opname) || 0) - (parseSikutaTimestamp(a.tanggal_opname) || 0))
})

const exportOpnameExcel = async () => {
  isExportingReport.value = true
  try {
    const ExcelJS = await import('exceljs')
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Laporan Stock Opname')
    ws.columns = [
      { header: 'Kode Material', key: 'sku', width: 24 },
      { header: 'Gudang', key: 'gudang', width: 10 },
      { header: 'Blok', key: 'blok', width: 10 },
      { header: 'Stok Sistem', key: 'stok', width: 14 },
      { header: 'Stok Fisik', key: 'fisik', width: 14 },
      { header: 'Selisih', key: 'selisih', width: 12 },
      { header: 'Tanggal Opname', key: 'tgl', width: 20 },
      { header: 'Petugas', key: 'petugas', width: 20 }
    ]
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
    ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF59E0B' } }
    for (const r of reportRows.value) {
      ws.addRow({
        sku: r.sku,
        gudang: r.gudang,
        blok: r.blok,
        stok: Number(r.total_stok || 0),
        fisik: Number(r.total_opname || 0),
        selisih: Number(r.selisih || 0),
        tgl: r.tanggal_opname || '-',
        petugas: r.operator || '-'
      })
    }
    const buf = await wb.xlsx.writeBuffer()
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Laporan-Stock-Opname-SPINDO-${new Date().toISOString().slice(0, 10)}.xlsx`
    a.click()
    URL.revokeObjectURL(url)
    showSuccess(`Laporan Stock Opname (${reportRows.value.length} baris) berhasil diunduh!`)
  } catch (err: any) {
    showError(err?.message || 'Gagal export Excel.')
  } finally {
    isExportingReport.value = false
  }
}
</script>

<style scoped>
.so-outer {
  background-color: #0a0e17;
  color: #f3f4f6;
  min-height: 100vh;
  display: flex;
  justify-content: center;
}
.so-shell {
  width: 100%;
  max-width: 480px;
  min-height: 100vh;
  background: #111827;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 0 50px rgba(0, 0, 0, 0.8);
}
.so-header {
  padding: 14px 16px;
  background: rgba(17, 24, 39, 0.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.so-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.so-brand-title {
  display: block;
  font-size: 1rem;
  font-weight: 800;
  color: #f59e0b;
  line-height: 1.1;
}
.so-brand-sub {
  display: block;
  font-size: 0.65rem;
  color: #6b7280;
  font-weight: 500;
}
.so-operator-pill {
  font-size: 0.7rem;
  color: #f59e0b;
  font-weight: 700;
  background: rgba(245, 158, 11, 0.12);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(245, 158, 11, 0.4);
  white-space: nowrap;
}
.so-main {
  flex: 1;
  padding: 16px;
  padding-bottom: 84px;
}
.so-card {
  background: rgba(17, 24, 39, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}
.so-section-heading {
  font-size: 0.72rem;
  font-weight: 800;
  color: #9ca3af;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin: 18px 0 10px;
}
.so-filter-select {
  background: #1a2234;
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #f3f4f6;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 8px;
  outline: none;
}
.so-summary-box {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 10px;
  padding: 10px 6px;
  text-align: center;
}
.so-progress-bg {
  width: 100%;
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}
.so-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f59e0b 0%, #22c55e 100%);
  transition: width 0.4s ease;
}
.so-block-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 6px;
  border-radius: 12px;
  background: #1a2234;
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.15s;
}
.so-block-item:hover {
  border-color: rgba(245, 158, 11, 0.6);
}
.so-block-item.has-data {
  background: rgba(34, 197, 94, 0.14);
  border-color: rgba(34, 197, 94, 0.5);
}
.so-label {
  display: block;
  font-size: 0.65rem;
  font-weight: 700;
  color: #9ca3af;
  text-transform: uppercase;
  margin-bottom: 4px;
}
.so-input {
  width: 100%;
  padding: 9px 11px;
  background: #1a2234;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.82rem;
  outline: none;
}
.so-calc-input {
  width: 100%;
  padding: 9px 6px;
  text-align: center;
  background: #0a0e17;
  border: 1px solid rgba(99, 102, 241, 0.45);
  border-radius: 10px;
  color: #ffffff;
  font-family: monospace;
  font-weight: 800;
  font-size: 1rem;
  outline: none;
}
.so-calc-result {
  width: 100%;
  padding: 9px 6px;
  text-align: center;
  background: rgba(99, 102, 241, 0.14);
  border: 1px solid rgba(99, 102, 241, 0.45);
  border-radius: 10px;
  color: #a5b4fc;
  font-family: monospace;
  font-weight: 800;
  font-size: 1rem;
}
.so-loose-input {
  width: 84px;
  padding: 7px 8px;
  text-align: center;
  background: #0a0e17;
  border: 1px solid rgba(99, 102, 241, 0.45);
  border-radius: 10px;
  color: #ffffff;
  font-family: monospace;
  font-weight: 800;
  font-size: 0.9rem;
  outline: none;
}
.so-btn {
  padding: 11px 14px;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 800;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.1s;
}
.so-btn:active {
  transform: scale(0.98);
}
.so-navbar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  background: rgba(17, 24, 39, 0.95);
  backdrop-filter: blur(12px);
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 8px 0 calc(8px + env(safe-area-inset-bottom, 0px));
  z-index: 40;
}
.so-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 0.68rem;
  font-weight: 700;
  color: #9ca3af;
  cursor: pointer;
  background: none;
  border: none;
}
.so-nav-item.active {
  color: #f59e0b;
}
</style>
