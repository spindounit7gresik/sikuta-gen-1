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
              <button type="button" @click="breakdownModal = 'bundle'" class="so-summary-box cursor-pointer hover:border-amber-500/50 transition-colors">
                <div class="text-xl font-extrabold font-mono text-amber-400 tabular-nums">
                  {{ summary.totalBundles.toLocaleString('id-ID') }}
                </div>
                <div class="text-[10px] font-bold text-gray-400 mt-1">BUNDLE 🔍</div>
              </button>
              <button type="button" @click="breakdownModal = 'pcs'" class="so-summary-box cursor-pointer hover:border-amber-500/50 transition-colors">
                <div class="text-xl font-extrabold font-mono text-white tabular-nums">
                  {{ summary.totalFisikPcs.toLocaleString('id-ID') }}
                </div>
                <div class="text-[10px] font-bold text-gray-400 mt-1">PCS 🔍</div>
              </button>
              <button type="button" @click="breakdownModal = 'opname'" class="so-summary-box cursor-pointer hover:border-amber-500/50 transition-colors">
                <div class="text-xl font-extrabold font-mono text-emerald-400 tabular-nums">
                  {{ summary.totalOpnames.toLocaleString('id-ID') }}
                </div>
                <div class="text-[10px] font-bold text-gray-400 mt-1">OPNAME 🔍</div>
              </button>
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
                    {{ item.size_label }} <span class="text-amber-400">{{ item.grade_code }}</span>
                    <span v-if="item.class_name" class="text-gray-400 font-normal"> / {{ item.class_name }}</span>
                    <div class="text-[10px] text-gray-400 font-normal">{{ item.category_name }} · 👷 {{ item.petugas_name || '-' }}</div>
                  </div>
                  <div v-if="!isGuest" class="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      @click="editOpnameRow(item)"
                      class="px-2 py-0.5 rounded text-xs border cursor-pointer"
                      style="color: #f59e0b; border-color: rgba(245,158,11,0.5); background: rgba(245,158,11,0.12);"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      @click="deleteOpnameRow(item)"
                      class="px-2 py-0.5 rounded text-xs border cursor-pointer"
                      style="color: #ef4444; border-color: rgba(239,68,68,0.45); background: rgba(239,68,68,0.12);"
                      title="Hapus"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-1.5 text-center">
                  <div class="p-1.5 rounded-md" style="background: rgba(245,158,11,0.1);">
                    <div class="text-sm font-extrabold font-mono text-amber-400">{{ Number(item.total_bundles || 0).toLocaleString('id-ID') }}</div>
                    <div class="text-[9px] text-gray-400 font-bold">BUNDLE</div>
                  </div>
                  <div class="p-1.5 rounded-md" style="background: rgba(255,255,255,0.05);">
                    <div class="text-sm font-extrabold font-mono text-white">{{ Number(item.total_pcs || 0).toLocaleString('id-ID') }}</div>
                    <div class="text-[9px] text-gray-400 font-bold">PCS</div>
                  </div>
                  <div class="p-1.5 rounded-md" style="background: rgba(255,255,255,0.03);">
                    <div class="text-[11px] font-bold font-mono text-gray-300 pt-1">{{ item.input_date || '-' }}</div>
                    <div class="text-[9px] text-gray-400 font-bold">TANGGAL</div>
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

            <!-- PILIH CEPAT (TERSEDIA DI BLOK INI — RAPI DI ANDROID & DESKTOP) -->
            <div class="mb-3 pb-2.5 border-b border-dashed" style="border-color: rgba(255,255,255,0.12);">
              <div class="text-[10px] font-bold text-gray-400 uppercase mb-2">
                ⚡ Pilih Cepat (Tersedia di blok ini):
              </div>
              <div v-if="quickSelectOptions.length > 0" class="flex flex-wrap gap-1.5">
                <button
                  v-for="opt in quickSelectOptions"
                  :key="opt.key"
                  type="button"
                  @click="applyQuickOption(opt)"
                  class="px-2.5 py-1.5 rounded-full text-[11px] font-extrabold cursor-pointer transition-all active:scale-95"
                  :style="selectedQuickKey === opt.key
                    ? { background: '#f59e0b', color: '#111827', border: '1px solid #f59e0b' }
                    : { background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.4)' }"
                >
                  {{ opt.label }}
                </button>
              </div>
              <div v-else class="text-[11px] text-gray-500">
                {{ items.length === 0 ? 'Memuat daftar pipa di blok ini...' : 'Belum ada data pipa tersimpan di blok ini — pilih manual di bawah.' }}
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

            <div class="grid grid-cols-2 gap-2 mb-2">
              <div>
                <label class="so-label">Ukuran Pipa</label>
                <select v-model="selectedSizeId" @change="onSizeChanged" class="so-input">
                  <option v-for="sz in masterSizes" :key="sz.id" :value="sz.id">
                    {{ sz.size_label }} ({{ sz.pcs_per_bundle }}/bdl)
                  </option>
                </select>
              </div>
              <div>
                <label class="so-label">Grade</label>
                <select v-model="selectedGrade" class="so-input">
                  <option v-for="gr in masterGrades" :key="gr.code" :value="gr.code">
                    {{ gr.code }}
                  </option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="so-label">Class</label>
                <select v-model="selectedClass" class="so-input">
                  <option value="">— Pilih Class —</option>
                  <option v-for="cl in masterClasses" :key="cl.code" :value="cl.name">
                    {{ cl.name }}
                  </option>
                </select>
              </div>
              <div>
                <label class="so-label">Kategori</label>
                <select v-model="selectedCategory" class="so-input">
                  <option v-for="cat in masterCategories" :key="cat.code" :value="cat.name">
                    {{ cat.name }}
                  </option>
                </select>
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
                class="mt-2 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center justify-between gap-2"
                :class="aiEngine === 'yolo' ? 'text-emerald-300' : 'text-indigo-300'"
                :style="aiEngine === 'yolo'
                  ? { background: 'rgba(16,185,129,0.14)', borderColor: 'rgba(16,185,129,0.35)' }
                  : { background: 'rgba(99,102,241,0.15)', borderColor: 'rgba(99,102,241,0.35)' }"
              >
                <span class="leading-snug">{{ aiEngine === 'yolo' ? '⚡' : '🤖' }} {{ aiResultText }}</span>
                <span
                  v-if="aiEngine"
                  class="px-1.5 py-0.5 rounded text-[9px] font-mono font-extrabold uppercase flex-shrink-0"
                  :style="aiEngine === 'yolo'
                    ? { background: '#10b981', color: '#052e16' }
                    : { background: '#6366f1', color: '#ffffff' }"
                >
                  {{ aiEngine === 'yolo' ? 'YOLO' : 'GEMINI' }}
                </span>
              </div>

              <div v-if="aiPhotoPreview" class="mt-2 space-y-1.5">
                <!-- Toolbar Koreksi Titik -->
                <div
                  class="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border text-[10px]"
                  style="background: rgba(15,23,42,0.8); border-color: rgba(255,255,255,0.1);"
                >
                  <span class="text-amber-300 font-semibold leading-tight">
                    👆 Ketuk pipa kosong = <strong>+1</strong> · Ketuk angka = <strong>-1</strong>
                  </span>
                  <div class="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      @click="aiDotStyle = aiDotStyle === 'number' ? 'dot' : 'number'"
                      class="px-2 py-1 rounded font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 cursor-pointer"
                    >
                      {{ aiDotStyle === 'number' ? '• Titik' : '# Angka' }}
                    </button>
                    <button
                      type="button"
                      :disabled="aiPointsHistory.length === 0"
                      @click="undoAiPoint"
                      class="px-2 py-1 rounded font-bold bg-slate-700 text-gray-200 disabled:opacity-35 cursor-pointer"
                    >
                      ↩️ Undo
                    </button>
                    <button
                      type="button"
                      :disabled="aiPoints.length === 0"
                      @click="resetAiPoints"
                      class="px-2 py-1 rounded font-bold bg-rose-900/70 text-rose-200 disabled:opacity-35 cursor-pointer"
                    >
                      🗑️ Reset
                    </button>
                  </div>
                </div>

                <!-- Interactive Tap-to-Add / Tap-to-Remove Photo Canvas -->
                <div
                  @click="addAiPointFromEvent"
                  class="relative w-full rounded-lg overflow-hidden border cursor-crosshair select-none touch-manipulation"
                  style="border-color: rgba(245,158,11,0.35);"
                >
                  <img
                    :src="aiPhotoPreview"
                    alt="Preview AI"
                    draggable="false"
                    class="w-full h-auto block pointer-events-none select-none"
                  />
                  <button
                    v-for="(pt, pIdx) in aiPoints"
                    :key="`pt-${pIdx}`"
                    type="button"
                    title="Ketuk untuk hapus titik ini"
                    @click.stop="removeAiPoint(pIdx)"
                    class="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/95 hover:bg-rose-500 hover:text-white text-gray-950 font-mono font-extrabold flex items-center justify-center shadow-xs border border-black/80 cursor-pointer transition-transform active:scale-90 leading-none p-0"
                    :class="aiDotStyle === 'dot' ? 'w-2 h-2' : 'w-3 h-3 text-[6.5px]'"
                    :style="{
                      top: `${(Number(pt[0] || 0) / 10)}%`,
                      left: `${(Number(pt[1] || 0) / 10)}%`
                    }"
                  >
                    <span v-if="aiDotStyle === 'number'">{{ pIdx + 1 }}</span>
                  </button>
                </div>
              </div>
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

          <!-- 3 TOMBOL AKSI (EXACT LAYOUT — BISA SIMPAN LANGSUNG TANPA WAJIB SKU SIKUTA) -->
          <div class="space-y-2 pb-4">
            <button
              type="button"
              :disabled="isGuest || isSaving || grandTotalPcs <= 0"
              @click="submitOpname('add_more')"
              class="so-btn w-full disabled:opacity-50"
              style="background: #1f2937; color: #f59e0b; border: 1px solid rgba(245,158,11,0.45);"
            >
              {{ editingEntryId ? '💾 Update & Tambah Pipa Lain' : '➕ Simpan & Tambah Pipa Lain' }}
            </button>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                :disabled="isGuest || isSaving || grandTotalPcs <= 0"
                @click="submitOpname('save')"
                class="so-btn text-white disabled:opacity-50"
                style="background: #16a34a;"
              >
                💾 Simpan &amp; Selesai
              </button>
              <button
                type="button"
                :disabled="isGuest || isSaving || grandTotalPcs <= 0"
                @click="submitOpname('next')"
                class="so-btn text-gray-950 disabled:opacity-50"
                style="background: #f59e0b;"
              >
                Lanjut Blok ➡️
              </button>
            </div>
          </div>
        </template>

        <!-- ==================== 4. SPESIFIKASI / MASTER PIPA (CRUD PERSIS PipeMasterController) ==================== -->
        <template v-else-if="viewMode === 'master'">
          <h3 class="so-section-heading">⚙️ MASTER SPESIFIKASI PIPA</h3>

          <div class="grid grid-cols-4 gap-1.5 mb-3">
            <button
              v-for="mt in masterSubTabs"
              :key="mt.id"
              type="button"
              @click="masterSubTab = mt.id"
              class="py-2 rounded-lg text-[11px] font-extrabold cursor-pointer border transition-colors"
              :style="masterSubTab === mt.id
                ? { background: '#f59e0b', color: '#111827', borderColor: '#f59e0b' }
                : { background: '#1a2234', color: '#9ca3af', borderColor: 'rgba(255,255,255,0.1)' }"
            >
              {{ mt.label }}
            </button>
          </div>

          <!-- SUB-TAB: UKURAN -->
          <div v-if="masterSubTab === 'size'" class="so-card space-y-3">
            <div class="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input v-model="newSizeLabel" type="text" placeholder='Ukuran (cth: 10")' class="so-input text-xs" />
              <input v-model.number="newSizePpb" type="number" min="1" placeholder="Pcs/Bdl" class="so-input text-xs font-mono" />
              <button type="button" @click="addMasterSize" class="px-3 rounded-lg font-extrabold text-xs text-gray-950 cursor-pointer" style="background: #f59e0b;">➕</button>
            </div>
            <div class="divide-y" style="border-color: rgba(255,255,255,0.08);">
              <div v-for="sz in masterSizes" :key="sz.id" class="py-2 flex items-center justify-between text-xs">
                <div>
                  <strong class="text-white font-mono">{{ sz.size_label }}</strong>
                  <span class="text-amber-400 ml-2 font-mono">{{ sz.pcs_per_bundle }} pcs/bdl</span>
                </div>
                <button type="button" @click="removeMasterSize(sz.id)" class="text-rose-400 hover:text-rose-300 text-xs cursor-pointer px-2 py-1">🗑️</button>
              </div>
            </div>
          </div>

          <!-- SUB-TAB: GRADE -->
          <div v-else-if="masterSubTab === 'grade'" class="so-card space-y-3">
            <div class="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input v-model="newGradeCode" type="text" placeholder="Kode (G-C)" class="so-input text-xs" />
              <input v-model="newGradeName" type="text" placeholder="Nama (Grade C)" class="so-input text-xs" />
              <button type="button" @click="addMasterGrade" class="px-3 rounded-lg font-extrabold text-xs text-gray-950 cursor-pointer" style="background: #f59e0b;">➕</button>
            </div>
            <div class="divide-y" style="border-color: rgba(255,255,255,0.08);">
              <div v-for="gr in masterGrades" :key="gr.code" class="py-2 flex items-center justify-between text-xs">
                <div><strong class="text-amber-400 font-mono">{{ gr.code }}</strong> <span class="text-gray-300 ml-2">{{ gr.name }}</span></div>
                <button type="button" @click="removeMasterGrade(gr.code)" class="text-rose-400 text-xs cursor-pointer px-2 py-1">🗑️</button>
              </div>
            </div>
          </div>

          <!-- SUB-TAB: CLASS -->
          <div v-else-if="masterSubTab === 'class'" class="so-card space-y-3">
            <div class="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input v-model="newClassCode" type="text" placeholder="Kode (SCH80)" class="so-input text-xs" />
              <input v-model="newClassName" type="text" placeholder="Nama (SCH 80)" class="so-input text-xs" />
              <button type="button" @click="addMasterClass" class="px-3 rounded-lg font-extrabold text-xs text-gray-950 cursor-pointer" style="background: #f59e0b;">➕</button>
            </div>
            <div class="divide-y" style="border-color: rgba(255,255,255,0.08);">
              <div v-for="cl in masterClasses" :key="cl.code" class="py-2 flex items-center justify-between text-xs">
                <div><strong class="text-amber-400 font-mono">{{ cl.code }}</strong> <span class="text-gray-300 ml-2">{{ cl.name }}</span></div>
                <button type="button" @click="removeMasterClass(cl.code)" class="text-rose-400 text-xs cursor-pointer px-2 py-1">🗑️</button>
              </div>
            </div>
          </div>

          <!-- SUB-TAB: KATEGORI -->
          <div v-else class="so-card space-y-3">
            <div class="grid grid-cols-[1fr_1fr_auto] gap-2">
              <input v-model="newCatCode" type="text" placeholder="Kode (ss)" class="so-input text-xs" />
              <input v-model="newCatName" type="text" placeholder="Nama (STAINLESS)" class="so-input text-xs" />
              <button type="button" @click="addMasterCategory" class="px-3 rounded-lg font-extrabold text-xs text-gray-950 cursor-pointer" style="background: #f59e0b;">➕</button>
            </div>
            <div class="divide-y" style="border-color: rgba(255,255,255,0.08);">
              <div v-for="cat in masterCategories" :key="cat.code" class="py-2 flex items-center justify-between text-xs">
                <div><strong class="text-amber-400 font-mono">{{ cat.code }}</strong> <span class="text-gray-300 ml-2">{{ cat.name }}</span></div>
                <button type="button" @click="removeMasterCategory(cat.code)" class="text-rose-400 text-xs cursor-pointer px-2 py-1">🗑️</button>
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

    <!-- MODAL BREAKDOWN DASHBOARD (BUNDLE / PCS / OPNAME PER GUDANG) -->
    <div
      v-if="breakdownModal"
      @click.self="breakdownModal = null"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
    >
      <div class="w-full max-w-sm rounded-2xl border p-5 space-y-3" style="background: #1e1e2e; border-color: rgba(255,255,255,0.12);">
        <div class="flex items-center justify-between">
          <h3 class="font-extrabold text-sm text-amber-400 uppercase">
            {{ breakdownModal === 'bundle' ? '📦 Rincian Bundle per Gudang' : breakdownModal === 'pcs' ? '🔩 Rincian PCS per Gudang' : '👷 Rincian Opname per Gudang' }}
          </h3>
          <button type="button" @click="breakdownModal = null" class="text-gray-400 text-xl cursor-pointer">&times;</button>
        </div>
        <div class="space-y-2 text-xs">
          <div
            v-for="row in breakdownPerGudang"
            :key="row.code"
            class="p-3 rounded-xl border flex items-center justify-between"
            style="background: rgba(255,255,255,0.03); border-color: rgba(255,255,255,0.08);"
          >
            <span class="font-bold text-white">🏭 Gudang {{ row.code }}</span>
            <span class="font-mono font-extrabold text-amber-400">
              {{ breakdownModal === 'bundle' ? `${row.bundles.toLocaleString('id-ID')} Bdl` : breakdownModal === 'pcs' ? `${row.pcs.toLocaleString('id-ID')} Pcs` : `${row.count} Opname` }}
            </span>
          </div>
        </div>
      </div>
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
import {
  DEFAULT_PIPE_SIZES,
  DEFAULT_PIPE_GRADES,
  DEFAULT_PIPE_CLASSES,
  DEFAULT_PIPE_CATEGORIES,
  normalizePipeSizeKey,
  calcBundleBreakdown
} from '~/utils/spindoPipeMath'

definePageMeta({
  layout: false
})

const ROW_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

const { items, initStore } = useWarehouse()
const { masterProducts, loadMasterData } = useMasterData()
const { activeOperator, isGuest } = useOperator()
const { showSuccess, showError } = useToast()

// Isolated Neon database records from `stock_opname_app.*`
const ownEntries = ref<any[]>([])
const editingEntryId = ref<number | null>(null)

const loadOwnOpnameDb = async () => {
  try {
    const res = await $fetch<{
      ok: boolean
      entries: any[]
      sizes: any[]
      grades: any[]
      classes: any[]
      categories: any[]
    }>('/api/opname-app/state')
    if (res?.ok) {
      ownEntries.value = res.entries || []
      if (res.sizes?.length) masterSizes.value = res.sizes
      if (res.grades?.length) masterGrades.value = res.grades
      if (res.classes?.length) masterClasses.value = res.classes
      if (res.categories?.length) masterCategories.value = res.categories
    }
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal memuat database Stock Opname.')
  }
}

const viewMode = ref<'home' | 'warehouse' | 'input' | 'master' | 'report'>('home')
const showWelcome = ref(true)
const selectedGudang = ref('A')
const selectedBlok = ref('A1')
const showHistoryModal = ref(false)
const breakdownModal = ref<'bundle' | 'pcs' | 'opname' | null>(null)

// Master Spesifikasi (persisted in localStorage, seeded with official SPINDO defaults)
const masterSizes = ref([...DEFAULT_PIPE_SIZES])
const masterGrades = ref([...DEFAULT_PIPE_GRADES])
const masterClasses = ref([...DEFAULT_PIPE_CLASSES])
const masterCategories = ref([...DEFAULT_PIPE_CATEGORIES])
const masterSubTabs = [
  { id: 'size', label: 'Ukuran' },
  { id: 'grade', label: 'Grade' },
  { id: 'class', label: 'Class' },
  { id: 'category', label: 'Kategori' }
] as const
const masterSubTab = ref<'size' | 'grade' | 'class' | 'category'>('size')
const newSizeLabel = ref('')
const newSizePpb = ref<number | null>(null)
const newGradeCode = ref('')
const newGradeName = ref('')
const newClassCode = ref('')
const newClassName = ref('')
const newCatCode = ref('')
const newCatName = ref('')

const addMasterSize = async () => {
  const lbl = newSizeLabel.value.trim()
  const ppb = Number(newSizePpb.value || 0)
  if (!lbl || ppb <= 0) return
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'size', op: 'add', size_label: lbl, pcs_per_bundle: ppb } })
  newSizeLabel.value = ''
  newSizePpb.value = null
  await loadOwnOpnameDb()
  showSuccess(`Ukuran ${lbl} (${ppb}/bdl) disimpan ke database Stock Opname!`)
}
const removeMasterSize = async (id: string) => {
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'size', op: 'delete', id } })
  await loadOwnOpnameDb()
}
const addMasterGrade = async () => {
  const c = newGradeCode.value.trim()
  if (!c) return
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'grade', op: 'add', code: c, name: newGradeName.value.trim() || c } })
  newGradeCode.value = ''
  newGradeName.value = ''
  await loadOwnOpnameDb()
  showSuccess(`Grade ${c} disimpan!`)
}
const removeMasterGrade = async (code: string) => {
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'grade', op: 'delete', code } })
  await loadOwnOpnameDb()
}
const addMasterClass = async () => {
  const c = newClassCode.value.trim()
  if (!c) return
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'class', op: 'add', code: c, name: newClassName.value.trim() || c } })
  newClassCode.value = ''
  newClassName.value = ''
  await loadOwnOpnameDb()
  showSuccess(`Class ${c} disimpan!`)
}
const removeMasterClass = async (code: string) => {
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'class', op: 'delete', code } })
  await loadOwnOpnameDb()
}
const addMasterCategory = async () => {
  const c = newCatCode.value.trim()
  if (!c) return
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'category', op: 'add', code: c, name: newCatName.value.trim() || c } })
  newCatCode.value = ''
  newCatName.value = ''
  await loadOwnOpnameDb()
  showSuccess(`Kategori ${c} disimpan!`)
}
const removeMasterCategory = async (code: string) => {
  await $fetch('/api/opname-app/master', { method: 'POST', body: { kind: 'category', op: 'delete', code } })
  await loadOwnOpnameDb()
}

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
  loadOwnOpnameDb()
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
  const pad = (n: number) => String(n).padStart(2, '0')
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const y = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  const yestIso = `${y.getFullYear()}-${pad(y.getMonth() + 1)}-${pad(y.getDate())}`
  const monthPrefix = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`

  return ownEntries.value.filter((op: any) => {
    if (periodFilter.value === 'all') return true
    const dStr = String(op.input_date || '')
    if (periodFilter.value === 'today') return dStr === todayIso
    if (periodFilter.value === 'yesterday') return dStr === yestIso
    return dStr.startsWith(monthPrefix)
  })
})

const summary = computed(() => {
  let totalFisikPcs = 0
  let totalBundles = 0
  for (const op of filteredOpnames.value) {
    totalFisikPcs += Number(op.total_pcs || 0)
    totalBundles += Number(op.total_bundles || 0)
  }
  return {
    totalBundles,
    totalFisikPcs,
    totalOpnames: filteredOpnames.value.length
  }
})

const breakdownPerGudang = computed(() =>
  ALL_GUDANGS.map((code) => {
    const list = filteredOpnames.value.filter(o => String(o.gudang || '').toUpperCase() === code)
    const pcs = list.reduce((s, o) => s + Number(o.total_pcs || 0), 0)
    const bundles = list.reduce((s, o) => s + Number(o.total_bundles || 0), 0)
    return { code, pcs, bundles, count: list.length }
  })
)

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
    const pcsSum = ops.reduce((s, o) => s + Number(o.total_pcs || 0), 0)
    return { code, pipeCount, opnameCount: ops.length, pcsSum }
  })
}

// FORM INPUT STATE (EXACT CALCULATOR: Bdl/Baris x Baris Atas + Tambahan Bundle + Pcs Lepas)
const selectedSku = ref('')
const selectedSizeId = ref(DEFAULT_PIPE_SIZES[6].id) // default 2 1/2" (37/bdl)
const selectedGrade = ref('G-B')
const selectedClass = ref('SCH 40')
const selectedCategory = ref('PIPA HITAM')
const pcsPerBundle = ref(37)
const bdlPerRow = ref<number | null>(null)
const rowCount = ref<number | null>(null)
const adjustBundles = ref<number | null>(null)
const loosePcs = ref<number | null>(null)
const isSaving = ref(false)
const isCountingAi = ref(false)
const aiPhotoPreview = ref<string | null>(null)
const aiResultText = ref('')
const aiEngine = ref<'yolo' | 'gemini' | ''>('')
const aiDotStyle = ref<'number' | 'dot'>('number')
const aiPoints = ref<number[][]>([])
const aiPointsHistory = ref<number[][][]>([])
const aiBoxes = ref<number[][]>([])

const onSizeChanged = () => {
  const found = masterSizes.value.find(s => s.id === selectedSizeId.value)
  if (found) pcsPerBundle.value = Number(found.pcs_per_bundle || 1)
}

const syncSizeFromText = (rawText?: string | null) => {
  const norm = normalizePipeSizeKey(rawText)
  if (!norm) return
  const matched = masterSizes.value.find(s => normalizePipeSizeKey(s.size_label) === norm)
  if (matched) {
    selectedSizeId.value = matched.id
    pcsPerBundle.value = Number(matched.pcs_per_bundle || 1)
  }
}

const resetCalc = () => {
  editingEntryId.value = null
  selectedSku.value = ''
  bdlPerRow.value = null
  rowCount.value = null
  adjustBundles.value = null
  loosePcs.value = null
  aiPhotoPreview.value = null
  aiResultText.value = ''
  aiEngine.value = ''
  aiPoints.value = []
  aiPointsHistory.value = []
  aiBoxes.value = []
  onSizeChanged()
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
const selectedQuickKey = ref('')

// Normalisasi Class (MEDIUM -> MED, SCH-40 -> SCH 40, LGH -> L, BSA -> BSA) agar selalu cocok dengan dropdown Class!
const resolveClassOption = (rawClass?: string | null, fallbackName?: string | null): string => {
  const combined = `${rawClass || ''} ${fallbackName || ''}`.toUpperCase()
  if (/SCH[\s-]*40/.test(combined)) return masterClasses.value.find(c => /SCH[\s-]*40/i.test(c.name) || c.code === 'SCH40')?.name || 'SCH 40'
  if (/\b(MEDIUM|MED)\b/.test(combined)) return masterClasses.value.find(c => /\b(MED|MEDIUM)\b/i.test(c.name) || c.code === 'MED')?.name || 'MED'
  if (/\b(LGH|LIGHT|TIPIS)\b/.test(combined)) return masterClasses.value.find(c => c.code === 'L' || c.name === 'L')?.name || 'L'
  if (/\bBSA\b/.test(combined)) return masterClasses.value.find(c => c.code === 'BSA' || c.name === 'BSA')?.name || 'BSA'
  if (/\bM\b/.test(String(rawClass || '').toUpperCase())) return masterClasses.value.find(c => c.code === 'M' || c.name === 'M')?.name || 'M'
  const direct = masterClasses.value.find(c => c.name.toUpperCase() === String(rawClass || '').trim().toUpperCase())
  return direct ? direct.name : ''
}

const resolveGradeOption = (sku?: string | null, rawText?: string | null): string => {
  const t = String(rawText || '').toUpperCase()
  const code = String(sku || '').trim().toUpperCase()
  if (/\b(GRADE\s*B|G-B|GRB)\b/.test(t)) return masterGrades.value.find(g => g.code === 'G-B')?.code || 'G-B'
  if (/\b(GRADE\s*A|G-A|GRA)\b/.test(t)) return masterGrades.value.find(g => g.code === 'G-A')?.code || 'G-A'
  // Kode material SPINDO: H1B / G1B = Grade A, sedangkan H2B / H3B / H4B / G2B / G3B / G4B = Grade B
  if (/^[HG][234]B/i.test(code)) return masterGrades.value.find(g => g.code === 'G-B')?.code || 'G-B'
  if (/^[HG]1B/i.test(code)) return masterGrades.value.find(g => g.code === 'G-A')?.code || 'G-A'
  return masterGrades.value.find(g => g.code === 'G-A')?.code || 'G-A'
}

const resolveCategoryOption = (sku?: string | null, rawText?: string | null): string => {
  const t = String(rawText || '').toUpperCase()
  const code = String(sku || '').trim().toUpperCase()
  if (t.includes('GALVA') || /\b(GLV|PGB|PGBB)\b/.test(t) || code.startsWith('G')) {
    return masterCategories.value.find(c => c.name.toUpperCase().includes('GALVA'))?.name || 'PIPA GALVANIS'
  }
  if (t.includes('KOTAK') || t.includes('HOLLOW') || t.includes('SQUARE')) {
    return masterCategories.value.find(c => c.name.toUpperCase().includes('KOTAK'))?.name || 'PIPA KOTAK / HOLLOW'
  }
  return masterCategories.value.find(c => c.name.toUpperCase().includes('HITAM'))?.name || 'PIPA HITAM'
}

interface QuickSpecOption {
  key: string
  label: string
  sku: string
  sizeText: string
  grade: string
  pipeClass: string
  category: string
}

const quickSelectOptions = computed<QuickSpecOption[]>(() => {
  const opts: QuickSpecOption[] = []
  const seen = new Set<string>()

  // 1. Dari riwayat opname blok ini (persis existingSpecs di Laravel)
  for (const h of blokHistoryOpnames.value) {
    const key = `hist:${h.size_label}:${h.grade_code}:${h.class_name}:${h.category_name}`
    if (seen.has(key)) continue
    seen.add(key)
    const catShort = String(h.category_name || '').toUpperCase().includes('GALVA') ? 'GLV' : String(h.category_name || '').toUpperCase().includes('KOTAK') ? 'KTK' : 'HTM'
    opts.push({
      key,
      label: `${h.size_label} ${h.grade_code}${h.class_name ? ` / ${h.class_name}` : ''} · ${catShort}`,
      sku: h.sku || '',
      sizeText: h.size_label,
      grade: h.grade_code || 'G-A',
      pipeClass: h.class_name || '',
      category: h.category_name || 'PIPA HITAM'
    })
  }

  // 2. Dari daftar pipa di blok ini (urutkan yang punya stok > 0 dulu)
  const sortedPipes = [...blokPipes.value].sort((a, b) => Number(b.current_stock || 0) - Number(a.current_stock || 0))
  for (const p of sortedPipes.slice(0, 12)) {
    const normSize = normalizePipeSizeKey(p.size || p.name)
    const sizeLabel = normSize ? `${normSize.replace(/-/g, ' ')}"` : (p.size || p.sku)
    const cls = resolveClassOption(p.pipe_class, p.name)
    const grd = resolveGradeOption(p.sku, p.name)
    const cat = resolveCategoryOption(p.sku, p.name)
    const catShort = cat.toUpperCase().includes('GALVA') ? 'GLV' : cat.toUpperCase().includes('KOTAK') ? 'KTK' : 'HTM'
    const key = `pipe:${p.sku}`
    if (seen.has(key)) continue
    seen.add(key)
    opts.push({
      key,
      label: `${sizeLabel} ${grd}${cls ? ` / ${cls}` : ''} · ${catShort} (${Number(p.current_stock || 0)} PC)`,
      sku: p.sku,
      sizeText: sizeLabel,
      grade: grd,
      pipeClass: cls,
      category: cat
    })
  }

  return opts
})

const applyQuickOption = (opt: QuickSpecOption) => {
  selectedQuickKey.value = opt.key
  selectedSku.value = opt.sku
  syncSizeFromText(opt.sizeText)
  selectedGrade.value = opt.grade
  selectedClass.value = opt.pipeClass
  selectedCategory.value = opt.category
}

const pickQuickPipe = (pipe: InventoryItem) => {
  selectedQuickKey.value = `pipe:${pipe.sku}`
  selectedSku.value = pipe.sku
  syncSizeFromText(pipe.size || pipe.name)
  selectedGrade.value = resolveGradeOption(pipe.sku, pipe.name)
  selectedClass.value = resolveClassOption(pipe.pipe_class, pipe.name)
  selectedCategory.value = resolveCategoryOption(pipe.sku, pipe.name)
}

const onSkuManualChange = () => {
  selectedQuickKey.value = selectedSku.value ? `pipe:${selectedSku.value}` : ''
  const p = selectedPipeObj.value
  if (p) {
    pickQuickPipe(p)
  } else {
    const mp = masterProducts.value.find(m => m.kodeProduk === selectedSku.value)
    if (mp) {
      syncSizeFromText(mp.ukuran || mp.deskripsi)
      selectedGrade.value = resolveGradeOption(mp.kodeProduk, `${mp.jenis} ${mp.deskripsi}`)
      selectedClass.value = resolveClassOption(mp.kelas, mp.deskripsi)
      selectedCategory.value = resolveCategoryOption(mp.kodeProduk, `${mp.jenis} ${mp.deskripsi}`)
    }
  }
}

const editOpnameRow = (row: any) => {
  editingEntryId.value = Number(row.id)
  selectedSku.value = row.sku || ''
  selectedSizeId.value = row.size_label || selectedSizeId.value
  pcsPerBundle.value = Number(row.pcs_per_bundle || 1)
  selectedGrade.value = row.grade_code || 'G-B'
  selectedClass.value = row.class_name || ''
  selectedCategory.value = row.category_name || 'PIPA HITAM'
  bdlPerRow.value = Number(row.bdl_per_row || 0)
  rowCount.value = Number(row.row_count || 0)
  adjustBundles.value = Number(row.adjust_bundles || 0)
  loosePcs.value = Number(row.loose_pcs || 0)
  showSuccess(`Data ${row.size_label} ${row.grade_code} dimuat untuk diedit.`)
}

const deleteOpnameRow = async (row: any) => {
  if (typeof window !== 'undefined' && !window.confirm(`Hapus opname ${row.size_label} ${row.grade_code} (${row.total_pcs} PC)?`)) return
  try {
    await $fetch(`/api/opname-app/entries/${encodeURIComponent(row.id)}`, { method: 'DELETE' })
    await loadOwnOpnameDb()
    showSuccess('Data opname berhasil dihapus dari database Stock Opname!')
  } catch (err: any) {
    showError(err?.data?.statusMessage || 'Gagal menghapus opname.')
  }
}

const baseBundles = computed(() => Math.max(0, Number(bdlPerRow.value || 0) * Number(rowCount.value || 0)))
const grandTotalBundles = computed(() => Math.max(0, baseBundles.value + Number(adjustBundles.value || 0)))
const grandTotalPcs = computed(() =>
  Math.max(0, grandTotalBundles.value * Math.max(1, Number(pcsPerBundle.value || 1)) + Number(loosePcs.value || 0))
)

const blokHistoryOpnames = computed(() =>
  ownEntries.value.filter(
    o => String(o.gudang || '').toUpperCase() === selectedGudang.value && String(o.blok || '').toUpperCase() === selectedBlok.value
  )
)

const blokTodayOpnames = computed(() => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  return blokHistoryOpnames.value.filter(o => String(o.input_date || '') === todayIso)
})

const compressImageForAi = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca foto'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(String(reader.result || ''))
      img.onload = () => {
        const maxDim = 800
        let w = img.width
        let h = img.height
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h)
          w = Math.round(w * ratio)
          h = Math.round(h * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) { resolve(String(reader.result || '')); return }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', 0.75))
      }
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  })
}

const pushAiHistory = () => {
  aiPointsHistory.value.push(aiPoints.value.map(p => [p[0], p[1]]))
  if (aiPointsHistory.value.length > 30) aiPointsHistory.value.shift()
}

const syncLooseFromPoints = () => {
  loosePcs.value = aiPoints.value.length
  aiResultText.value = `Total terhitung: ${aiPoints.value.length} pipa lepas (bisa ketuk foto untuk koreksi)`
}

const addAiPointFromEvent = (ev: MouseEvent) => {
  if (isCountingAi.value) return
  const el = ev.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const px = Math.min(995, Math.max(5, Math.round(((ev.clientX - rect.left) / rect.width) * 1000)))
  const py = Math.min(995, Math.max(5, Math.round(((ev.clientY - rect.top) / rect.height) * 1000)))
  pushAiHistory()
  aiPoints.value = [...aiPoints.value, [py, px]]
  syncLooseFromPoints()
}

const removeAiPoint = (idx: number) => {
  if (isCountingAi.value) return
  pushAiHistory()
  aiPoints.value = aiPoints.value.filter((_, i) => i !== idx)
  syncLooseFromPoints()
}

const undoAiPoint = () => {
  const prev = aiPointsHistory.value.pop()
  if (!prev) return
  aiPoints.value = prev
  syncLooseFromPoints()
}

const resetAiPoints = () => {
  if (aiPoints.value.length === 0) return
  pushAiHistory()
  aiPoints.value = []
  syncLooseFromPoints()
}

const handleAiPhoto = async (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  isCountingAi.value = true
  aiEngine.value = ''
  aiPoints.value = []
  aiPointsHistory.value = []
  aiBoxes.value = []
  aiResultText.value = 'Menghitung ujung pipa dengan AI...'
  try {
    const dataUrl = await compressImageForAi(file)
    aiPhotoPreview.value = dataUrl
    const res = await $fetch<{
      ok: boolean
      engine?: 'yolo' | 'gemini'
      count?: number
      notes?: string
      points?: number[][]
      boxes?: number[][]
      error?: string
    }>('/api/opname/count-pipes', {
      method: 'POST',
      body: { image: dataUrl }
    })
    aiEngine.value = res.engine || ''
    if (res.ok && typeof res.count === 'number') {
      const pts = Array.isArray(res.points) ? res.points : []
      aiPoints.value = pts
      aiBoxes.value = []
      loosePcs.value = pts.length > 0 ? pts.length : res.count
      aiResultText.value = `Terdeteksi ${loosePcs.value} pipa lepas${res.notes ? ` — ${res.notes}` : ''}`
      showSuccess(`${res.engine === 'yolo' ? 'YOLO' : 'AI'} mendeteksi ${loosePcs.value} pipa lepas!`)
    } else {
      aiResultText.value = `${res.error || 'AI belum dapat menghitung foto ini.'} (Tetap bisa ketuk foto untuk hitung manual)`
      showError(res.error || 'AI belum dapat menghitung foto ini.')
    }
  } catch (err: any) {
    aiResultText.value = `${err?.data?.statusMessage || 'Gagal menghubungi AI Counter.'} (Tetap bisa ketuk foto untuk hitung manual)`
    showError(err?.data?.statusMessage || 'Gagal menghubungi AI Counter.')
  } finally {
    isCountingAi.value = false
    input.value = ''
  }
}

const submitOpname = async (action: 'add_more' | 'save' | 'next') => {
  if (grandTotalPcs.value <= 0) return
  isSaving.value = true
  try {
    await $fetch('/api/opname-app/entries', {
      method: 'POST',
      body: {
        id: editingEntryId.value,
        gudang: selectedGudang.value,
        blok: selectedBlok.value,
        sloc: computeNewSloc(selectedGudang.value, selectedBlok.value),
        sku: selectedSku.value || '',
        size_label: selectedSizeId.value,
        pcs_per_bundle: pcsPerBundle.value,
        grade_code: selectedGrade.value,
        class_name: selectedClass.value,
        category_name: selectedCategory.value,
        bdl_per_row: Number(bdlPerRow.value || 0),
        row_count: Number(rowCount.value || 0),
        adjust_bundles: Number(adjustBundles.value || 0),
        loose_pcs: Number(loosePcs.value || 0),
        petugas_name: activeOperator.value || 'Operator'
      }
    })
    await loadOwnOpnameDb()
    try { localStorage.removeItem('sikuta_last_version') } catch {}
    showSuccess(`Opname ${selectedSizeId.value} ${selectedGrade.value} (${grandTotalBundles.value} Bdl / ${grandTotalPcs.value} PC) tersimpan ke Neon & SIKUTA GEN 1!`)

    if (action === 'add_more') {
      resetCalc()
    } else if (action === 'next') {
      const idx = ALL_BLOKS.indexOf(selectedBlok.value)
      const nextBlok = idx >= 0 && idx + 1 < ALL_BLOKS.length ? ALL_BLOKS[idx + 1] : null
      if (nextBlok) openBlokInput(nextBlok)
      else viewMode.value = 'warehouse'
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
  const pad = (n: number) => String(n).padStart(2, '0')
  const counts = new Map<string, number>()
  for (const op of ownEntries.value) {
    const k = String(op.input_date || '')
    if (k) counts.set(k, (counts.get(k) || 0) + 1)
  }
  let maxVal = 1
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const c = counts.get(k) || 0
    if (c > maxVal) maxVal = c
    days.push({ key: k, label: `${d.getDate()}/${d.getMonth() + 1}`, count: c, pct: 0 })
  }
  for (const day of days) day.pct = Math.round((day.count / maxVal) * 100)
  return days
})

const recentOpnames = computed(() =>
  filteredOpnames.value.slice(0, 10).map((o: any) => ({
    ...o,
    operator: o.petugas_name,
    total_opname: o.total_pcs,
    tanggal_opname: o.input_date,
    sku: `${o.size_label} ${o.grade_code}${o.class_name ? ' / ' + o.class_name : ''}`
  }))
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
  return ownEntries.value
    .map((o: any) => ({
      ...o,
      sku: `${o.size_label} ${o.grade_code}${o.class_name ? ' / ' + o.class_name : ''} (${o.category_name})`,
      operator: o.petugas_name,
      total_opname: o.total_pcs,
      total_stok: o.total_bundles,
      selisih: 0,
      tanggal_opname: o.input_date
    }))
    .filter((r) => {
      if (reportGudang.value && String(r.gudang || '').toUpperCase() !== reportGudang.value) return false
      if (q) {
        const hay = `${r.sku || ''} ${r.gudang || ''} ${r.blok || ''} ${r.operator || ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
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
