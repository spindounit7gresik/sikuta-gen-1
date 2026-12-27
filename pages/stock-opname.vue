<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER: GAMBAR 1 (LIST OPNAME) -->
    <div
      v-if="!selectedRow"
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-2 min-w-0">
        <template v-if="isCorrectionView">
          <button
            type="button"
            @click="isCorrectionView = false"
            class="text-sm sm:text-base hover:underline cursor-pointer truncate"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            Stock Opname
          </button>
          <span :style="{ color: 'var(--color-text-tertiary)' }">&gt;</span>
          <h2 class="text-sm sm:text-base font-medium truncate" :style="{ color: 'var(--color-text-primary)' }">
            Correction Stock Opname
          </h2>
        </template>
        <template v-else>
          <h2 class="hidden md:block text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
            Stock Opname
          </h2>
          <span
            v-if="diffCount > 0"
            class="hidden md:inline-block text-xs px-2 py-0.5 rounded-full font-medium border"
            :style="{ backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)', borderColor: 'var(--color-danger-border)' }"
          >
            {{ diffCount }} selisih
          </span>
        </template>
      </div>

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
            v-model="searchQuery"
            type="text"
            :placeholder="isCorrectionView ? 'Search Correction Stock Opname...' : 'Cari kode material, blok, gudang, operator...'"
            class="w-full pl-8 pr-8 py-1.5 border rounded-full text-xs outline-none transition-colors"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-primary)',
              color: 'var(--color-text-primary)'
            }"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs cursor-pointer"
            :style="{ color: 'var(--color-text-tertiary)' }"
            aria-label="Hapus pencarian"
          >
            ✕
          </button>
        </div>

        <button
          type="button"
          @click="exportOpnameCsv"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer hover:border-emerald-500/60 flex-shrink-0"
          :style="{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-primary)'
          }"
          title="Download data stock opname ke Excel (CSV)"
        >
          <svg class="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span class="hidden sm:inline">Export Excel</span>
        </button>

        <button
          v-if="!isCorrectionView"
          @click="isCorrectionView = true"
          type="button"
          class="hidden md:flex items-center gap-1.5 px-3.5 py-1.5 rounded font-medium text-xs text-white transition-all shadow-xs cursor-pointer hover:opacity-90 flex-shrink-0"
          :style="{ backgroundColor: '#E53935' }"
          title="Buka halaman Correction Stock Opname"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
          </svg>
          <span>Correction</span>
        </button>
      </div>
    </div>

    <!-- SUB-HEADER: GAMBAR 2 (DETAIL FORM OPNAME) -->
    <div
      v-else
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-1.5 text-sm sm:text-base min-w-0">
        <button
          @click="selectedRowId = null; isCorrectionView = false"
          type="button"
          class="hover:underline cursor-pointer truncate"
          :style="{ color: 'var(--color-text-secondary)' }"
        >
          Stock Opname
        </button>
        <template v-if="isCorrectionView">
          <span :style="{ color: 'var(--color-text-tertiary)' }">&gt;</span>
          <button
            @click="selectedRowId = null"
            type="button"
            class="hover:underline cursor-pointer truncate"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            Correction Stock Opname
          </button>
        </template>
        <span :style="{ color: 'var(--color-text-tertiary)' }">&gt;</span>
        <span class="font-medium truncate font-mono text-xs sm:text-sm" :style="{ color: 'var(--color-text-primary)' }">
          {{ selectedRow.sku }}-{{ selectedRow.gudang }}-{{ selectedRow.blok }}
        </span>
      </div>

      <div class="flex items-center gap-1.5 sm:gap-2">
        <!-- HAPUS OPNAME (TRASH) -->
        <button
          @click="showDeleteOpnameModal = true"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10"
          style="border-color: rgba(229,57,53,0.45); color: #E53935; background-color: var(--color-surface-elevated);"
          title="Hapus Data Opname"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>

        <!-- CORRECTION ITEM INI -->
        <button
          @click="openSingleCorrectionConfirm"
          :disabled="isCorrecting || liveSelisih === 0"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed"
          style="border-color: rgba(229,57,53,0.45); color: #E53935; background-color: var(--color-surface-elevated);"
          title="Correction item ini saja"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
          </svg>
        </button>

        <!-- EXPORT ROW CSV -->
        <button
          @click="exportSingleOpnameCsv"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10"
          style="border-color: rgba(229,57,53,0.45); color: #E53935; background-color: var(--color-surface-elevated);"
          title="Download data opname ini (Excel/CSV)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>

        <!-- RESET NILAI -->
        <button
          @click="resetRowForm"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10"
          style="border-color: rgba(229,57,53,0.45); color: #E53935; background-color: var(--color-surface-elevated);"
          title="Reset Nilai Opname"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        <!-- EDIT FULL DRAWER (GAMBAR 3 & 4) -->
        <button
          @click="openEditDrawer"
          type="button"
          class="flex items-center gap-1.5 px-4 py-1.5 rounded font-medium text-xs text-white transition-all shadow-xs cursor-pointer hover:opacity-90 active:scale-95"
          :style="{ backgroundColor: '#E53935' }"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <span>Edit</span>
        </button>
      </div>
    </div>

    <!-- FILTER CHIPS: STATUS SELISIH OPNAME -->
    <div
      v-if="!selectedRow"
      class="px-4 sm:px-6 py-2 border-b flex items-center gap-1.5 overflow-x-auto flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <button
        v-for="st in [
          { v: 'ALL', l: 'Semua' },
          { v: 'DIFF', l: 'Ada Selisih' },
          { v: 'MATCH', l: 'Sesuai (0)' },
          { v: 'PENDING', l: 'Belum Opname' }
        ]"
        :key="st.v"
        type="button"
        @click="opnameStatusFilter = st.v"
        class="px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
        :style="opnameStatusFilter === st.v
          ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
          : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
      >
        {{ st.l }}
      </button>
    </div>

    <!-- TOAST -->
    <div
      v-if="toastMessage"
      class="mx-4 sm:mx-6 mt-3 px-4 py-2 rounded-lg border text-xs flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: '#bbf7d0', color: '#15803d' }"
    >
      <span>✓ {{ toastMessage }}</span>
      <button @click="toastMessage = ''" class="cursor-pointer">✕</button>
    </div>

    <!-- STATE 1: LIST VIEW WITH GUDANG SIDEBAR (GAMBAR 1) -->
    <div v-if="!selectedRow" class="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
      <!-- MOBILE GUDANG LIST (SCREENSHOT 2: All >, A >, B >, C >, D >) -->
      <div
        v-if="!mobileShowOpnameList && !searchQuery.trim()"
        class="md:hidden flex-1 overflow-y-auto"
        :style="{ backgroundColor: 'var(--color-surface-primary)' }"
      >
        <div
          class="px-4 py-3 text-sm font-semibold border-b"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
        >
          Gudang
        </div>
        <button
          v-for="g in ['All', 'A', 'B', 'C', 'D']"
          :key="g"
          type="button"
          @click="selectMobileGudang(g)"
          class="w-full px-4 py-3.5 border-b flex items-center justify-between text-sm active:bg-black/5 cursor-pointer"
          :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-primary)' }"
        >
          <span>{{ g }}</span>
          <svg class="w-4 h-4" :style="{ color: 'var(--color-text-tertiary)' }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- LEFT FILTER GUDANG (DESKTOP SIDEBAR) -->
      <div
        class="hidden md:flex md:w-44 lg:w-52 border-r p-3 flex-col gap-1.5 flex-shrink-0"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <button
          v-for="g in ['All', 'A', 'B', 'C', 'D']"
          :key="g"
          type="button"
          @click="selectedGudangFilter = g"
          class="px-3.5 py-2 rounded-md text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          :style="selectedGudangFilter === g
            ? { backgroundColor: 'var(--color-accent-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
            : { color: 'var(--color-text-secondary)' }"
        >
          {{ g }}
        </button>
      </div>

      <!-- RIGHT TABLE (GROUPED BY BLOK) -->
      <div
        class="flex-1 overflow-y-auto p-4 sm:p-6"
        :class="mobileShowOpnameList || searchQuery.trim() ? 'block' : 'hidden md:block'"
      >
        <!-- MOBILE BACK TO GUDANG HEADER -->
        <div class="md:hidden mb-3 flex items-center justify-between">
          <button
            type="button"
            @click="mobileShowOpnameList = false"
            class="inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
            :style="{ color: '#E53935' }"
          >
            ← Pilih Gudang ({{ selectedGudangFilter }})
          </button>
          <span class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
            {{ filteredRows.length }} item
          </span>
        </div>
        <!-- DESKTOP TABLE -->
        <div class="hidden md:block border rounded-lg overflow-hidden surface-card">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs whitespace-nowrap">
              <thead>
                <tr
                  class="border-b font-medium"
                  :style="{ backgroundColor: 'var(--color-table-header-bg)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                >
                  <th class="py-3 px-4">Gudang</th>
                  <th class="py-3 px-4">Blok</th>
                  <th class="py-3 px-4">Kode Material</th>
                  <th class="py-3 px-4 text-right">Total Stok</th>
                  <th class="py-3 px-4">Tanggal Update</th>
                  <th class="py-3 px-4 text-right">Total Opname</th>
                  <th class="py-3 px-4">Tanggal Opname</th>
                  <th class="py-3 px-4">Selisih</th>
                  <th class="py-3 px-4">Operator</th>
                  <th class="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody :style="{ color: 'var(--color-text-secondary)' }">
                <template v-for="group in groupedByBlok" :key="group.blok">
                  <!-- BLOK GROUP HEADER -->
                  <tr
                    class="border-b"
                    :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
                  >
                    <td colspan="10" class="py-2 px-4 font-semibold text-xs" :style="{ color: 'var(--color-text-primary)' }">
                      {{ group.blok }}
                    </td>
                  </tr>

                  <!-- OPNAME ROWS -->
                  <tr
                    v-for="row in group.rows"
                    :key="row.id"
                    @click="openRowDetail(row)"
                    class="transition-colors border-b cursor-pointer"
                    :style="{ borderColor: 'var(--color-table-divider)' }"
                    @mouseenter="($event.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-table-row-hover)'"
                    @mouseleave="($event.currentTarget as HTMLElement).style.backgroundColor = 'transparent'"
                  >
                    <td class="py-2.5 px-4 font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ row.gudang }}</td>
                    <td class="py-2.5 px-4" :style="{ color: 'var(--color-text-primary)' }">{{ row.blok }}</td>
                    <td class="py-2.5 px-4 font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ row.sku }}</td>
                    <td class="py-2.5 px-4 text-right">{{ row.totalStok }}</td>
                    <td class="py-2.5 px-4" :style="{ color: 'var(--color-text-tertiary)' }">{{ row.tanggalUpdate }}</td>
                    <td class="py-2.5 px-4 text-right font-medium" :style="{ color: 'var(--color-text-primary)' }">
                      {{ row.totalOpname !== null ? row.totalOpname : '' }}
                    </td>
                    <td class="py-2.5 px-4" :style="{ color: 'var(--color-text-tertiary)' }">{{ row.tanggalOpname || '' }}</td>
                    <td class="py-2.5 px-4">
                      <StockDeltaBadge
                        v-if="row.totalOpname !== null"
                        type="AUTO"
                        :value="row.totalOpname - row.totalStok"
                      />
                    </td>
                    <td class="py-2.5 px-4" :style="{ color: 'var(--color-text-primary)' }">{{ row.operator || '' }}</td>
                    <td class="py-2.5 px-2 text-right" :style="{ color: 'var(--color-text-tertiary)' }">&gt;</td>
                  </tr>
                </template>
                <tr v-if="groupedByBlok.length === 0">
                  <td colspan="10" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Belum ada data Stock Opname.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- MOBILE CARD LIST -->
        <div class="md:hidden space-y-3">
          <div
            v-if="filteredRows.length === 0"
            class="border rounded-lg p-8 text-center text-xs surface-card"
            :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
          >
            Belum ada data Stock Opname.
          </div>
          <button
            v-for="row in filteredRows"
            :key="row.id"
            type="button"
            @click="openRowDetail(row)"
            class="w-full text-left border rounded-lg p-4 space-y-1.5 surface-card cursor-pointer"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-xs font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ row.sku }}</span>
              <span
                v-if="row.totalOpname !== null"
                class="text-xs font-bold"
                :style="{
                  color: row.totalOpname - row.totalStok > 0
                    ? '#16a34a'
                    : row.totalOpname - row.totalStok < 0
                      ? '#dc2626'
                      : 'var(--color-text-secondary)'
                }"
              >
                Selisih: {{ row.totalOpname - row.totalStok }}
              </span>
            </div>
            <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
              Gudang {{ row.gudang }} • Blok {{ row.blok }} • Stok Sistem: {{ row.totalStok }}
            </div>
            <div class="text-xs flex justify-between pt-2 border-t" :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-secondary)' }">
              <span>Opname: {{ row.totalOpname ?? '-' }}</span>
              <span>{{ row.operator || '-' }}</span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- STATE 2: FORM DETAIL OPNAME (GAMBAR 2) -->
    <div v-else class="flex-1 overflow-y-auto p-4 sm:p-8">
      <div
        class="max-w-xl mx-auto border rounded-lg p-6 sm:p-8 space-y-5 surface-card shadow-2xs"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <div class="space-y-4 text-xs sm:text-sm">
          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
            <div class="font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ selectedRow.gudang }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
            <div class="font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ selectedRow.blok }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
            <div class="font-mono font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ selectedRow.sku }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Total Stok</div>
            <div class="font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ selectedRow.totalStok }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal Update</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedRow.tanggalUpdate }}</div>
          </div>

          <!-- TOTAL OPNAME WITH - / + STEPPER -->
          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Total Opname</label>
            <div
              class="flex items-center border rounded overflow-hidden"
              :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
            >
              <input
                v-model.number="formTotalOpname"
                type="number"
                class="flex-1 px-3.5 py-2.5 text-sm outline-none bg-transparent font-medium"
                :style="{ color: 'var(--color-text-primary)' }"
              />
              <button
                type="button"
                @click="formTotalOpname = Math.max(0, Number(formTotalOpname || 0) - 1)"
                class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
                :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
              >
                −
              </button>
              <button
                type="button"
                @click="formTotalOpname = Number(formTotalOpname || 0) + 1"
                class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
                :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
              >
                +
              </button>
            </div>
          </div>

          <!-- TANGGAL OPNAME -->
          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal Opname</label>
            <input
              v-model="formTanggalOpname"
              type="datetime-local"
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            />
          </div>

          <!-- SELISIH (AUTO COMPUTED) -->
          <div>
            <div class="text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Selisih</div>
            <StockDeltaBadge type="AUTO" :value="liveSelisih" size="md" />
          </div>

          <!-- OPERATOR -->
          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Operator</div>
            <div class="font-medium" :style="{ color: 'var(--color-text-primary)' }">
              {{ formOperator }}
            </div>
          </div>

          <div class="pt-4 border-t flex items-center justify-between gap-3" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <button type="button" @click="selectedRowId = null" class="btn-appsheet-cancel">
              ← Kembali ke Daftar
            </button>
            <button type="button" @click="saveSelectedOpname" class="btn-appsheet-save">
              Simpan Opname
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MOBILE RED CORRECTION FAB (BUKA VIEW CORRECTION STOCK OPNAME) -->
    <button
      v-if="!selectedRow && !isCorrectionView"
      @click="isCorrectionView = true"
      type="button"
      class="md:hidden fixed right-4 bottom-20 z-20 w-13 h-13 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      style="background-color: #E53935;"
      aria-label="Buka Correction Stock Opname"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
      </svg>
    </button>

    <!-- KONFIRMASI CORRECTION MODAL (MENCEGAH SPAM / TIDAK SENGAJA) -->
    <div
      v-if="showCorrectionModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xs"
      :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
      @click.self="!isCorrecting && (showCorrectionModal = false)"
    >
      <div
        class="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <div class="px-5 py-3.5 border-b flex items-center justify-between" :style="{ borderColor: 'var(--color-border-primary)' }">
          <h3 class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">
            Konfirmasi Correction Stock Opname
          </h3>
          <button
            type="button"
            :disabled="isCorrecting"
            @click="showCorrectionModal = false"
            class="text-sm cursor-pointer disabled:opacity-40"
            :style="{ color: 'var(--color-text-tertiary)' }"
          >
            ✕
          </button>
        </div>

        <div class="p-5 overflow-y-auto space-y-3 text-xs">
          <p :style="{ color: 'var(--color-text-secondary)' }">
            Akan dilakukan penyesuaian stok untuk <strong :style="{ color: 'var(--color-text-primary)' }">{{ pendingCorrectionRows.length }} item</strong> yang memiliki selisih opname (hanya selisihnya saja yang dicatat, tidak dobel):
          </p>

          <div class="border rounded-xl divide-y max-h-60 overflow-y-auto" :style="{ borderColor: 'var(--color-border-primary)' }">
            <div
              v-for="r in pendingCorrectionRows"
              :key="r.id"
              class="px-3.5 py-2.5 flex items-center justify-between gap-2"
              :style="{ borderColor: 'var(--color-border-secondary)' }"
            >
              <div class="min-w-0">
                <div class="font-mono font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">{{ r.sku }}</div>
                <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                  GD {{ r.gudang }} • Blok {{ r.blok }} • Sistem {{ r.totalStok }} → Fisik {{ r.totalOpname }}
                </div>
              </div>
              <StockDeltaBadge type="AUTO" :value="(r.totalOpname || 0) - r.totalStok" class="flex-shrink-0" />
            </div>
          </div>

          <div v-if="isCorrecting" class="text-xs font-medium text-amber-600 flex items-center gap-2">
            <span class="w-3.5 h-3.5 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
            <span>Memproses {{ correctionProgress }} / {{ pendingCorrectionRows.length }} item... Mohon tunggu.</span>
          </div>
        </div>

        <div class="px-5 py-3 border-t flex items-center justify-end gap-2" :style="{ borderColor: 'var(--color-border-secondary)' }">
          <button
            type="button"
            :disabled="isCorrecting"
            @click="showCorrectionModal = false"
            class="btn-appsheet-cancel disabled:opacity-40"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="isCorrecting"
            @click="applyCorrectionAll"
            class="btn-appsheet-save disabled:opacity-50"
          >
            {{ isCorrecting ? 'Menyimpan...' : `Ya, Koreksi (${pendingCorrectionRows.length} item)` }}
          </button>
        </div>
      </div>
    </div>

    <!-- SLIDE-OVER EDIT DRAWER (GAMBAR 3 & 4) -->
    <div
      v-if="showEditDrawer && selectedRow"
      class="fixed inset-0 z-50 flex justify-end backdrop-blur-xs"
      :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
      @click.self="!isSavingEdit && (showEditDrawer = false)"
    >
      <div
        class="w-full max-w-lg h-full border-l flex flex-col shadow-2xl overflow-hidden"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <!-- HEADER -->
        <div
          class="px-5 py-3.5 border-b flex items-center justify-between gap-2 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              :disabled="isSavingEdit"
              @click="showEditDrawer = false"
              class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-secondary)' }"
            >
              ✕
            </button>
            <span class="font-mono text-xs sm:text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
              {{ editForm.id }}
            </span>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <button type="button" :disabled="isSavingEdit" @click="showEditDrawer = false" class="btn-appsheet-cancel">
              Cancel
            </button>
            <button
              type="button"
              :disabled="isSavingEdit"
              @click="saveEditDrawer"
              class="btn-appsheet-save disabled:opacity-60"
            >
              {{ isSavingEdit ? 'Menyimpan...' : 'Save' }}
            </button>
          </div>
        </div>

        <!-- BODY FORM (EXACT FIELDS FROM GAMBAR 3 & 4) -->
        <div class="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-tertiary)' }">
              id <span class="text-red-500">*</span>
            </label>
            <input
              v-model="editForm.id"
              type="text"
              disabled
              class="appsheet-input font-mono opacity-65 cursor-not-allowed"
            />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Kode Material
            </label>
            <input v-model="editForm.sku" type="text" class="appsheet-input font-mono" />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Gudang
            </label>
            <select v-model="editForm.gudang" class="appsheet-input">
              <option v-for="g in ['A', 'B', 'C', 'D']" :key="g" :value="g">{{ g }}</option>
            </select>
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Blok
            </label>
            <select v-model="editForm.blok" class="appsheet-input font-mono">
              <option v-if="editForm.blok && !ALL_BLOKS.includes(editForm.blok)" :value="editForm.blok">{{ editForm.blok }}</option>
              <option v-for="b in ALL_BLOKS" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              SLOC (Column_5)
            </label>
            <input v-model="editForm.sloc" type="text" class="appsheet-input font-mono" placeholder="Contoh: AAAA" />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Jenis (Column_6)
            </label>
            <input v-model="editForm.jenis" type="text" class="appsheet-input" placeholder="Contoh: PIPA HITAM" />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Diameter (Column_7)
            </label>
            <input v-model="editForm.diameter" type="text" class="appsheet-input" placeholder='Contoh: 1-1/2"' />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Class (Column_8)
            </label>
            <input v-model="editForm.kelas" type="text" class="appsheet-input" placeholder="Contoh: MEDIUM / SCH-40" />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Total Stok <span class="text-red-500">*</span>
            </label>
            <div class="flex items-center gap-2">
              <input v-model.number="editForm.totalStok" type="number" class="appsheet-input font-mono flex-1" />
              <button
                type="button"
                @click="editForm.totalStok = Math.max(0, Number(editForm.totalStok || 0) - 1)"
                class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
              >
                −
              </button>
              <button
                type="button"
                @click="editForm.totalStok = Number(editForm.totalStok || 0) + 1"
                class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
              >
                +
              </button>
            </div>
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Tanggal Update
            </label>
            <input v-model="editForm.tanggalUpdate" type="text" class="appsheet-input font-mono" placeholder="dd/MM/yyyy HH:mm:ss" />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Total Opname
            </label>
            <div class="flex items-center gap-2">
              <input v-model.number="editForm.totalOpname" type="number" class="appsheet-input font-mono flex-1" />
              <button
                type="button"
                @click="editForm.totalOpname = Math.max(0, Number(editForm.totalOpname || 0) - 1)"
                class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
              >
                −
              </button>
              <button
                type="button"
                @click="editForm.totalOpname = Number(editForm.totalOpname || 0) + 1"
                class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
              >
                +
              </button>
            </div>
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Tanggal Opname
            </label>
            <input v-model="editForm.tanggalOpname" type="text" class="appsheet-input font-mono" placeholder="dd/MM/yyyy HH:mm:ss" />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-tertiary)' }">
              Selisih
            </label>
            <input
              :value="Number(editForm.totalOpname || 0) - Number(editForm.totalStok || 0)"
              type="text"
              disabled
              class="appsheet-input font-mono opacity-75 cursor-not-allowed"
            />
          </div>

          <div class="space-y-1">
            <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
              Operator
            </label>
            <select v-model="editForm.operator" class="appsheet-input">
              <option v-if="editForm.operator && !operatorNames.includes(editForm.operator)" :value="editForm.operator">
                {{ editForm.operator }}
              </option>
              <option v-for="op in operatorNames" :key="op" :value="op">{{ op }}</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- MODERN DELETE OPNAME CONFIRMATION MODAL -->
    <ConfirmDeleteModal
      :open="showDeleteOpnameModal"
      title="Hapus Data Stock Opname?"
      message="Baris data opname ini akan dihapus dari daftar Stock Opname di database Neon."
      :item-title="selectedRow ? `${selectedRow.sku} • GD ${selectedRow.gudang} Blok ${selectedRow.blok}` : ''"
      :item-subtitle="selectedRow ? `Total Stok: ${selectedRow.totalStok} | Total Opname: ${selectedRow.totalOpname ?? '-'}` : ''"
      confirm-label="Ya, Hapus Opname"
      :loading="isDeletingOpname"
      @cancel="showDeleteOpnameModal = false"
      @confirm="confirmDeleteOpname"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import { ALL_BLOKS, computeNewSloc } from '~/composables/useMasterData'
import { useToast } from '~/composables/useToast'
import { parseSikutaTimestamp, matchesSmartSearch } from '~/utils/dateSort'
import { downloadCsv, formatExportDateStamp } from '~/utils/exportCsv'

interface OpnameRow {
  id: string
  itemId?: string
  gudang: string
  blok: string
  sku: string
  sloc?: string
  jenis?: string
  diameter?: string
  kelas?: string
  totalStok: number
  tanggalUpdate: string
  totalOpname: number | null
  tanggalOpname: string
  operator: string
}

const { items, opnames, initStore, scheduleSilentSync, updateItem, addTransaction } = useWarehouse()
const { activeOperator, operators } = useOperator()
const { showSuccess, showError } = useToast()

const operatorNames = computed(() => operators.map(o => o.name).filter(Boolean))

const searchQuery = ref('')
const selectedGudangFilter = ref('All')
const opnameStatusFilter = ref('ALL')
const isCorrectionView = ref(false)
const mobileShowOpnameList = ref(false)
const selectedRowId = ref<string | null>(null)
const toastMessage = ref('')

const selectMobileGudang = (g: string) => {
  selectedGudangFilter.value = g
  mobileShowOpnameList.value = true
}

const opnameRows = ref<OpnameRow[]>([])

watch(
  () => opnames.value,
  (val) => {
    if (Array.isArray(val) && val.length > 0) {
      opnameRows.value = val as unknown as OpnameRow[]
    }
  },
  { immediate: true }
)

const filteredRows = computed(() => {
  const list = opnameRows.value.filter(r => {
    const matchGd = selectedGudangFilter.value === 'All' || r.gudang === selectedGudangFilter.value
    if (!matchGd) return false

    // Mode Correction Stock Opname (Gambar 2): sembunyikan item yang selisihnya sudah 0 (sesuai)
    if (isCorrectionView.value) {
      if (r.totalOpname !== null && Number(r.totalOpname) === Number(r.totalStok)) return false
    }

    if (opnameStatusFilter.value === 'DIFF') {
      if (r.totalOpname === null || r.totalOpname === r.totalStok) return false
    } else if (opnameStatusFilter.value === 'MATCH') {
      if (r.totalOpname === null || r.totalOpname !== r.totalStok) return false
    } else if (opnameStatusFilter.value === 'PENDING') {
      if (r.totalOpname !== null) return false
    }

    return matchesSmartSearch(searchQuery.value, [
      r.sku,
      `gudang ${r.gudang}`,
      `blok ${r.blok}`,
      r.operator,
      r.tanggalOpname,
      r.tanggalUpdate
    ])
  })

  return [...list].sort((a, b) => {
    const tb = parseSikutaTimestamp(b.tanggalOpname) || parseSikutaTimestamp(b.tanggalUpdate)
    const ta = parseSikutaTimestamp(a.tanggalOpname) || parseSikutaTimestamp(a.tanggalUpdate)
    return tb - ta
  })
})

const groupedByBlok = computed(() => {
  const map = new Map<string, OpnameRow[]>()
  for (const row of filteredRows.value) {
    const list = map.get(row.blok) || []
    list.push(row)
    map.set(row.blok, list)
  }
  return Array.from(map.entries()).map(([blok, rows]) => ({ blok, rows }))
})

const diffCount = computed(() => {
  return opnameRows.value.filter(r => r.totalOpname !== null && r.totalOpname !== r.totalStok).length
})

const selectedRow = computed(() => {
  if (!selectedRowId.value) return null
  return opnameRows.value.find(r => r.id === selectedRowId.value) || null
})

// FORM STATE (GAMBAR 2)
const formTotalOpname = ref(0)
const formTanggalOpname = ref('')
const formOperator = ref('')

const liveSelisih = computed(() => {
  if (!selectedRow.value) return 0
  return Number(formTotalOpname.value || 0) - selectedRow.value.totalStok
})

const toLocalDatetimeInput = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

const openRowDetail = (row: OpnameRow) => {
  selectedRowId.value = row.id
  formTotalOpname.value = row.totalOpname !== null ? row.totalOpname : row.totalStok
  formTanggalOpname.value = toLocalDatetimeInput()
  formOperator.value = row.operator || activeOperator.value || 'Dendi Setiawan'
}

const resetRowForm = () => {
  if (!selectedRow.value) return
  formTotalOpname.value = selectedRow.value.totalStok
  formTanggalOpname.value = toLocalDatetimeInput()
}

const showToast = (msg: string) => {
  toastMessage.value = msg
  setTimeout(() => {
    if (toastMessage.value === msg) toastMessage.value = ''
  }, 3500)
}

const saveSelectedOpname = async () => {
  if (!selectedRow.value) return
  const formattedDate = formTanggalOpname.value
    ? new Date(formTanggalOpname.value).toLocaleString('id-ID')
    : new Date().toLocaleString('id-ID')

  selectedRow.value.totalOpname = Number(formTotalOpname.value || 0)
  selectedRow.value.tanggalOpname = formattedDate
  selectedRow.value.operator = activeOperator.value || formOperator.value || 'Dendi Setiawan'

  try {
    await $fetch('/api/opname/save', {
      method: 'POST',
      body: {
        id: selectedRow.value.id,
        totalStok: selectedRow.value.totalStok,
        totalOpname: selectedRow.value.totalOpname,
        tanggalOpname: selectedRow.value.tanggalOpname,
        operator: selectedRow.value.operator
      }
    })
    showSuccess(`Data opname ${selectedRow.value.sku} sudah tersimpan ke Neon! (Selisih: ${liveSelisih.value})`)
    scheduleSilentSync()
  } catch (err: any) {
    showError(`Gagal menyimpan opname: ${err?.data?.statusMessage || err?.message || 'Error server'}`)
  }

  selectedRowId.value = null
}

const isCorrecting = ref(false)
const showCorrectionModal = ref(false)
const correctionProgress = ref(0)
const singleCorrectionTarget = ref<OpnameRow | null>(null)

// EDIT FULL DRAWER & DELETE MODAL STATE (GAMBAR 2, 3, 4)
const showEditDrawer = ref(false)
const isSavingEdit = ref(false)
const showDeleteOpnameModal = ref(false)
const isDeletingOpname = ref(false)

const editForm = ref({
  id: '',
  sku: '',
  gudang: 'A',
  blok: 'A1',
  sloc: '',
  jenis: '',
  diameter: '',
  kelas: '',
  totalStok: 0,
  tanggalUpdate: '',
  totalOpname: 0,
  tanggalOpname: '',
  operator: ''
})

const openEditDrawer = () => {
  if (!selectedRow.value) return
  const r = selectedRow.value
  const matched = items.value.find(i =>
    i.sku.toUpperCase() === r.sku.toUpperCase() &&
    (i.gudang || '').toUpperCase() === r.gudang.toUpperCase() &&
    (i.blok || '').toUpperCase() === r.blok.toUpperCase()
  )
  editForm.value = {
    id: r.id,
    sku: r.sku,
    gudang: r.gudang || 'A',
    blok: r.blok || 'A1',
    sloc: r.sloc || matched?.sloc || computeNewSloc(r.gudang || 'A', r.blok || 'A1'),
    jenis: r.jenis || matched?.jenis_pipa || '',
    diameter: r.diameter || matched?.ukuran || '',
    kelas: r.kelas || matched?.kelas || '',
    totalStok: Number(r.totalStok ?? 0),
    tanggalUpdate: r.tanggalUpdate || '',
    totalOpname: Number(r.totalOpname ?? formTotalOpname.value ?? r.totalStok ?? 0),
    tanggalOpname: r.tanggalOpname || new Date().toLocaleString('id-ID'),
    operator: r.operator || activeOperator.value || 'Dendi Setiawan'
  }
  showEditDrawer.value = true
}

const saveEditDrawer = async () => {
  if (!selectedRow.value || isSavingEdit.value) return
  isSavingEdit.value = true
  try {
    await $fetch('/api/opname/save', {
      method: 'POST',
      body: {
        fullEdit: true,
        ...editForm.value
      }
    })
    Object.assign(selectedRow.value, {
      sku: editForm.value.sku,
      gudang: editForm.value.gudang,
      blok: editForm.value.blok,
      sloc: editForm.value.sloc,
      jenis: editForm.value.jenis,
      diameter: editForm.value.diameter,
      kelas: editForm.value.kelas,
      totalStok: Number(editForm.value.totalStok || 0),
      tanggalUpdate: editForm.value.tanggalUpdate,
      totalOpname: Number(editForm.value.totalOpname || 0),
      tanggalOpname: editForm.value.tanggalOpname,
      operator: editForm.value.operator
    })
    formTotalOpname.value = Number(editForm.value.totalOpname || 0)
    formOperator.value = editForm.value.operator
    showEditDrawer.value = false
    showSuccess(`Data opname ${editForm.value.sku} berhasil diperbarui!`)
    scheduleSilentSync(400)
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menyimpan perubahan opname.')
  } finally {
    isSavingEdit.value = false
  }
}

const confirmDeleteOpname = async () => {
  if (!selectedRow.value || isDeletingOpname.value) return
  isDeletingOpname.value = true
  try {
    const idDel = selectedRow.value.id
    await $fetch(`/api/opname/${encodeURIComponent(idDel)}`, { method: 'DELETE' })
    opnameRows.value = opnameRows.value.filter(r => r.id !== idDel)
    showDeleteOpnameModal.value = false
    selectedRowId.value = null
    showSuccess('Data Stock Opname berhasil dihapus!')
    scheduleSilentSync(400)
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menghapus data opname.')
  } finally {
    isDeletingOpname.value = false
  }
}

const exportSingleOpnameCsv = () => {
  if (!selectedRow.value) return
  const r = selectedRow.value
  const headers = ['ID', 'Gudang', 'Blok', 'Kode Material', 'Total Stok', 'Tanggal Update', 'Total Opname', 'Tanggal Opname', 'Selisih', 'Operator']
  const rows = [[
    r.id, r.gudang, r.blok, r.sku, r.totalStok, r.tanggalUpdate || '-',
    r.totalOpname ?? '', r.tanggalOpname || '-',
    r.totalOpname !== null ? r.totalOpname - r.totalStok : '',
    r.operator || '-'
  ]]
  downloadCsv(`SIKUTA-Opname-${r.sku}-${r.gudang}-${r.blok}.csv`, headers, rows)
  showSuccess(`Data opname ${r.sku} berhasil di-export!`)
}

const pendingCorrectionRows = computed(() => {
  if (singleCorrectionTarget.value) {
    return [singleCorrectionTarget.value]
  }
  return filteredRows.value.filter(r => r.totalOpname !== null && Number(r.totalOpname) !== Number(r.totalStok))
})

const openCorrectionConfirm = () => {
  if (isCorrecting.value) return
  singleCorrectionTarget.value = null
  if (pendingCorrectionRows.value.length === 0) {
    showToast('Tidak ada selisih opname yang perlu dikoreksi.')
    return
  }
  showCorrectionModal.value = true
}

const openSingleCorrectionConfirm = () => {
  if (!selectedRow.value || isCorrecting.value) return
  if (selectedRow.value.totalOpname === null || Number(selectedRow.value.totalOpname) === Number(selectedRow.value.totalStok)) {
    showToast('Tidak ada selisih pada item ini.')
    return
  }
  singleCorrectionTarget.value = selectedRow.value
  showCorrectionModal.value = true
}

const applyCorrectionAll = async () => {
  if (isCorrecting.value) return
  const toAdjust = [...pendingCorrectionRows.value]
  if (toAdjust.length === 0) {
    showCorrectionModal.value = false
    showToast('Tidak ada selisih opname yang perlu dikoreksi.')
    return
  }

  isCorrecting.value = true
  correctionProgress.value = 0

  try {
    const nowStr = new Date().toLocaleString('id-ID')
    let successCount = 0

    for (const row of toAdjust) {
      const targetQty = Number(row.totalOpname ?? 0)
      const prevStok = Number(row.totalStok ?? 0)
      const delta = targetQty - prevStok
      if (delta === 0) continue

      const matchedItem = items.value.find(i =>
        i.sku.toUpperCase() === row.sku.toUpperCase() &&
        (i.gudang || '').toUpperCase() === row.gudang.toUpperCase() &&
        (i.blok || '').toUpperCase() === row.blok.toUpperCase()
      )

      const trxType = delta > 0 ? 'IN' : 'OUT'
      const absQty = Math.abs(delta)

      await addTransaction({
        transaction_type: trxType,
        source_warehouse_id: matchedItem?.warehouse_id || row.gudang,
        transaction_date: new Date().toISOString().slice(0, 10),
        status: 'completed',
        notes: `Correction Stock Opname (${prevStok} -> ${targetQty})`,
        created_by: activeOperator.value || row.operator || 'Operator',
        kode_material: row.sku,
        gudang: row.gudang,
        blok: row.blok,
        sloc: matchedItem?.sloc || '',
        items: [{ item_id: matchedItem?.id || `${row.sku}:${row.gudang}:${row.blok}`, quantity: absQty, unit_cost: matchedItem?.unit_cost || 0 }]
      })

      // Simpan juga totalStok terbaru ke rekap_opname di Neon agar selisih = 0 permanen & tidak terulang lagi
      await $fetch('/api/opname/save', {
        method: 'POST',
        body: {
          id: row.id,
          sku: row.sku,
          gudang: row.gudang,
          blok: row.blok,
          totalStok: targetQty,
          totalOpname: targetQty,
          tanggalOpname: row.tanggalOpname || nowStr,
          operator: activeOperator.value || row.operator || 'Operator',
          updateTotalStok: true
        }
      })

      row.totalStok = targetQty
      row.tanggalUpdate = nowStr
      successCount++
      correctionProgress.value = successCount
    }

    if (import.meta.client) {
      localStorage.setItem('sikuta_opname_rows', JSON.stringify(opnameRows.value))
    }

    showCorrectionModal.value = false
    showSuccess(`Berhasil melakukan Correction pada ${successCount} item!`)
    scheduleSilentSync(500)
  } catch (err: any) {
    showError(`Gagal melakukan Correction: ${err?.data?.statusMessage || err?.message || 'Error server'}`)
  } finally {
    isCorrecting.value = false
    correctionProgress.value = 0
  }
}

const exportOpnameCsv = () => {
  if (filteredRows.value.length === 0) {
    showError('Tidak ada data opname untuk di-export.')
    return
  }
  const headers = ['Gudang', 'Blok', 'Kode Material', 'Total Stok Sistem', 'Tanggal Update', 'Total Opname Fisik', 'Tanggal Opname', 'Selisih', 'Operator']
  const rows = filteredRows.value.map(r => [
    r.gudang,
    r.blok,
    r.sku,
    r.totalStok,
    r.tanggalUpdate || '-',
    r.totalOpname !== null ? r.totalOpname : '',
    r.tanggalOpname || '-',
    r.totalOpname !== null ? r.totalOpname - r.totalStok : '',
    r.operator || '-'
  ])
  downloadCsv(`SIKUTA-Stock-Opname-${formatExportDateStamp()}.csv`, headers, rows)
  showSuccess(`${rows.length} baris Stock Opname berhasil di-export ke CSV/Excel!`)
}

onMounted(async () => {
  await initStore()
})
</script>
