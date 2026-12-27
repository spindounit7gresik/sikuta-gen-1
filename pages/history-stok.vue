<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER (NORMAL MODE - hidden on mobile when viewing detail) -->
    <div
      v-if="!isSelectMode"
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :class="selectedTrx ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="hidden md:flex items-center gap-2.5">
        <h2 class="text-base font-bold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
          History Stok
        </h2>
        <span
          class="text-xs px-2.5 py-0.5 rounded-full font-mono font-semibold"
          style="background-color: rgba(229, 57, 53, 0.1); color: #dc2626;"
        >
          {{ new Intl.NumberFormat('id-ID').format(totalServerCount || filteredHistory.length) }} transaksi
        </span>
      </div>

      <div class="flex items-center gap-2 w-full sm:w-auto">
        <div class="relative flex-1 sm:w-72">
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
            placeholder="Cari material, PT, dokumen, petugas, blok..."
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
          @click="exportHistoryCsv"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors cursor-pointer hover:border-emerald-500/60 flex-shrink-0"
          :style="{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-primary)'
          }"
          title="Download data tabel ke Excel (CSV)"
        >
          <svg class="w-3.5 h-3.5 text-emerald-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span class="hidden sm:inline">Export Excel</span>
        </button>

        <!-- TOGGLE FILTER BUTTON -->
        <button
          type="button"
          @click="showFilters = !showFilters"
          class="relative w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors hover:border-red-400 flex-shrink-0"
          :style="showFilters || hasActiveFilters
            ? { backgroundColor: 'var(--color-accent-light)', borderColor: '#E53935', color: '#E53935' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
          :title="showFilters ? 'Sembunyikan Filter' : 'Tampilkan Filter'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          <span v-if="hasActiveFilters" class="w-2 h-2 rounded-full bg-red-600 absolute -top-0.5 -right-0.5" />
        </button>

        <!-- SELECT ITEMS ICON BUTTON (TOP RIGHT - GAMBAR 2) -->
        <button
          v-if="!isGuest"
          type="button"
          @click="enterSelectMode"
          class="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors hover:border-red-400 flex-shrink-0"
          :style="{
            backgroundColor: 'var(--color-surface-elevated)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-secondary)'
          }"
          title="Select Items"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12l3 3 5-6" />
          </svg>
        </button>
      </div>
    </div>

    <!-- SUB-HEADER (SELECT ITEMS MODE - GAMBAR 3) -->
    <div
      v-else
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex items-center justify-between flex-shrink-0 gap-3"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          @click="exitSelectMode"
          class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5"
          :style="{ color: 'var(--color-text-primary)' }"
          title="Tutup mode pilih"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <span class="text-sm sm:text-base font-semibold" :style="{ color: 'var(--color-text-primary)' }">
          {{ selectedTrxIds.length }} Selected
        </span>
        <button
          type="button"
          @click="toggleSelectAll"
          class="text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer hover:opacity-80"
          :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)', backgroundColor: 'var(--color-surface-secondary)' }"
        >
          {{ isAllSelected ? 'Batal Semua' : 'Pilih Semua' }}
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="selectedTrxIds.length > 0"
          type="button"
          @click="exportSelectedHistoryCsv"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:border-emerald-500/60"
          :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
        >
          <span>Export</span>
        </button>
        <button
          type="button"
          :disabled="selectedTrxIds.length === 0"
          @click="showBulkDeleteModal = true"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          style="background-color: #E53935;"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span>Delete</span>
        </button>
      </div>
    </div>

    <!-- FILTER CHIPS: TIPE + GUDANG (TOGGLEABLE VIA FUNNEL ICON) -->
    <div
      v-if="showFilters && !isSelectMode"
      class="px-4 sm:px-6 py-2.5 border-b flex-wrap items-center gap-2 flex-shrink-0"
      :class="selectedTrx ? 'hidden lg:flex' : 'flex'"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="opt in typeFilters"
          :key="opt.value"
          type="button"
          @click="selectedType = opt.value"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedType === opt.value
            ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          <span>{{ opt.label }}</span>
        </button>
      </div>

      <div class="h-4 w-px hidden sm:block" :style="{ backgroundColor: 'var(--color-border-primary)' }" />

      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="g in ['ALL', 'A', 'B', 'C', 'D']"
          :key="g"
          type="button"
          @click="selectedGudang = g"
          class="px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedGudang === g
            ? { backgroundColor: '#1D4ED8', borderColor: '#1D4ED8', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ g === 'ALL' ? 'Semua Gudang' : `GD ${g}` }}
        </button>
      </div>
    </div>

    <!-- MAIN SPLIT-VIEW BODY (LEFT TABLE + RIGHT DETAIL/EDIT PANEL) -->
    <div
      ref="splitContainerRef"
      class="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden p-0 md:p-5"
      :class="{ 'select-none': isResizing }"
    >
      <!-- LEFT PANE: TABLE -->
      <div
        class="min-h-0 min-w-0 flex flex-col overflow-hidden"
        :class="selectedTrx ? 'hidden lg:flex lg:flex-shrink-0' : 'flex-1'"
        :style="selectedTrx ? { width: `${leftPaneWidth}%` } : undefined"
      >
        <div class="flex-1 min-h-0 md:border md:rounded-2xl overflow-hidden surface-card flex flex-col">
          <!-- UNIFIED HORIZONTAL-SCROLLABLE TABLE (WEB & MOBILE) -->
          <div class="flex-1 overflow-auto">
            <table class="w-full text-left text-xs whitespace-nowrap">
              <thead class="sticky top-0 z-10">
                <tr
                  class="border-b font-semibold"
                  :style="{ backgroundColor: 'var(--color-table-header-bg)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                >
                  <th v-if="isSelectMode && !isGuest" class="py-3 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      :checked="isAllSelected"
                      :indeterminate.prop="isPartiallySelected"
                      @change="toggleSelectAll"
                      class="w-4 h-4 accent-red-600 cursor-pointer align-middle"
                      title="Pilih semua transaksi yang ditampilkan"
                    />
                  </th>
                  <th class="py-3 px-4">Kode Material</th>
                  <th class="py-3 px-4">Perubahan Stok</th>
                  <th class="py-3 px-4">Tanggal ↓</th>
                  <th class="py-3 px-4">Keterangan</th>
                  <th class="py-3 px-4 text-center">Gudang</th>
                  <th class="py-3 px-4 text-center">Blok</th>
                  <th class="py-3 px-4">SLOC</th>
                  <th class="py-3 px-4">Nomor Dokumen</th>
                  <th class="py-3 px-4">Petugas</th>
                  <th class="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody :style="{ color: 'var(--color-text-secondary)' }">
                <tr
                  v-for="trx in filteredHistory"
                  :key="trx.id"
                  @click="isSelectMode ? toggleSelectTrx(trx.id) : selectTransaction(trx)"
                  class="transition-colors border-b cursor-pointer"
                  :style="selectedTrx?.id === trx.id || selectedTrxIds.includes(trx.id)
                    ? { borderColor: 'var(--color-table-divider)', backgroundColor: 'var(--color-accent-light)' }
                    : { borderColor: 'var(--color-table-divider)' }"
                  @mouseenter="onRowHover($event, trx.id, true)"
                  @mouseleave="onRowHover($event, trx.id, false)"
                >
                  <td v-if="isSelectMode && !isGuest" class="py-3 pl-4 pr-2" @click.stop>
                    <input
                      type="checkbox"
                      :checked="selectedTrxIds.includes(trx.id)"
                      @change="toggleSelectTrx(trx.id)"
                      class="w-4 h-4 accent-red-600 cursor-pointer align-middle"
                    />
                  </td>
                  <td class="py-3 px-4 font-medium max-w-[260px] truncate" :style="{ color: 'var(--color-text-primary)' }" :title="getFullMaterialTitle(trx)">
                    {{ getFullMaterialTitle(trx) }}
                  </td>
                  <td class="py-3 px-4">
                    <StockDeltaBadge :type="trx.transaction_type" :value="getQtyValue(trx)" />
                  </td>
                  <td class="py-3 px-4" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ formatDateTime(trx.transaction_date || trx.created_at) }}
                  </td>
                  <td class="py-3 px-4 max-w-[200px] truncate" :style="{ color: 'var(--color-text-primary)' }">
                    {{ trx.notes || '-' }}
                  </td>
                  <td class="py-3 px-4 text-center font-medium" :style="{ color: 'var(--color-text-primary)' }">
                    {{ getGudang(trx) }}
                  </td>
                  <td class="py-3 px-4 text-center font-medium" :style="{ color: 'var(--color-text-primary)' }">
                    {{ getBlok(trx) }}
                  </td>
                  <td class="py-3 px-4 font-mono" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ getSloc(trx) }}
                  </td>
                  <td class="py-3 px-4 font-mono" :style="{ color: 'var(--color-text-secondary)' }">
                    {{ trx.reference_number || '-' }}
                  </td>
                  <td class="py-3 px-4" :style="{ color: 'var(--color-text-primary)' }">
                    {{ trx.created_by || 'Dendi Setiawan' }}
                  </td>
                  <td class="py-3 px-2 text-right" :style="{ color: 'var(--color-text-tertiary)' }">
                    &gt;
                  </td>
                </tr>

                <tr v-if="isLoadingHistory && filteredHistory.length === 0">
                  <td :colspan="isSelectMode && !isGuest ? 11 : 10" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Memuat seluruh riwayat transaksi dari Neon...
                  </td>
                </tr>
                <tr v-else-if="filteredHistory.length === 0">
                  <td :colspan="isSelectMode && !isGuest ? 11 : 10" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Tidak ada riwayat transaksi yang cocok.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- PAGINATION / LOAD MORE BAR -->
          <div
            v-if="totalServerCount > 0"
            class="px-4 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs flex-shrink-0"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
          >
            <span>
              Menampilkan <strong class="font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ new Intl.NumberFormat('id-ID').format(filteredHistory.length) }}</strong>
              dari <strong class="font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ new Intl.NumberFormat('id-ID').format(totalServerCount) }}</strong> total transaksi
            </span>

            <div class="flex items-center gap-2">
              <button
                v-if="hasMoreHistory"
                type="button"
                @click="loadMoreHistory"
                :disabled="isLoadingHistory"
                class="px-3 py-1 rounded-full font-semibold text-xs text-white transition-all cursor-pointer hover:opacity-90 disabled:opacity-50"
                style="background-color: #E53935;"
              >
                {{ isLoadingHistory ? 'Memuat...' : 'Muat +300 Lagi' }}
              </button>
              <span v-else class="text-[11px] font-medium text-emerald-600">
                ✓ Semua data ditampilkan
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- VERTICAL RESIZER (DESKTOP ONLY) -->
      <div
        v-if="selectedTrx"
        @mousedown.prevent="startResize"
        @touchstart.prevent="startResize"
        @dblclick="resetSplitWidth"
        class="hidden lg:flex w-3 mx-1 flex-shrink-0 items-center justify-center cursor-col-resize group select-none"
        title="Geser untuk mengatur lebar panel (klik 2x untuk reset)"
      >
        <div
          class="w-1 h-16 rounded-full transition-colors group-hover:bg-red-500"
          :style="{ backgroundColor: isResizing ? '#E53935' : 'var(--color-border-primary)' }"
        />
      </div>

      <!-- RIGHT PANE: DETAIL / EDIT FULL / VERIFIKASI KASIE / VERIFIKASI KADEP -->
      <div
        v-if="selectedTrx"
        class="flex-1 min-w-0 lg:min-w-[320px] min-h-0 md:border md:rounded-xl flex flex-col overflow-hidden surface-card shadow-sm"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <!-- ====== MODE 1: DETAIL VIEW (APPSHEET STYLE - GAMBAR 1) ====== -->
        <template v-if="panelMode === 'DETAIL'">
          <!-- HEADER: ← Details + Delete / Refresh / Prev-Next -->
          <div
            class="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2 flex-shrink-0"
            :style="{ borderColor: 'var(--color-border-primary)' }"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                @click="selectedTrxId = null"
                class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
                :style="{ color: 'var(--color-text-primary)' }"
                title="Kembali"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <span class="text-base font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                Details
              </span>
            </div>

            <div class="flex items-center gap-1.5 flex-shrink-0">
              <button
                v-if="!isGuest"
                type="button"
                @click="handleDeleteTransaction"
                :disabled="isSaving"
                class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10"
                :style="{ color: 'var(--color-text-primary)' }"
                title="Hapus Transaksi"
              >
                <svg class="w-4.5 h-4.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>

              <button
                v-if="!isGuest"
                type="button"
                @click="startEditFull"
                class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                style="background-color: #E53935;"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Full</span>
              </button>

              <button
                type="button"
                @click="stepSelected(-1)"
                :disabled="selectedIndex <= 0"
                class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed"
                :style="{ color: 'var(--color-text-secondary)' }"
                title="Transaksi sebelumnya"
              >
                ‹
              </button>
              <button
                type="button"
                @click="stepSelected(1)"
                :disabled="selectedIndex < 0 || selectedIndex >= filteredHistory.length - 1"
                class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed"
                :style="{ color: 'var(--color-text-secondary)' }"
                title="Transaksi berikutnya"
              >
                ›
              </button>
            </div>
          </div>

          <!-- DETAIL BODY (SINGLE-COLUMN CLEAN STACK LIKE GAMBAR 1) -->
          <div class="flex-1 overflow-y-auto px-5 py-4 pb-24 sm:pb-6 space-y-4 text-sm">
            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal</div>
              <div class="font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ formatDateTime(selectedTrx.transaction_date || selectedTrx.created_at) }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Keterangan</div>
              <div class="font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedTrx.notes || '-' }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Masuk</div>
              <div class="font-mono font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ getMasukVal(selectedTrx) }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Keluar</div>
              <div class="font-mono font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ getKeluarVal(selectedTrx) }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Petugas</div>
              <div class="font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedTrx.created_by || 'Dendi Setiawan' }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
              <div class="flex items-start justify-between gap-2 mt-0.5">
                <div class="text-[15px] font-medium uppercase leading-snug" :style="{ color: 'var(--color-text-primary)' }">
                  {{ getFullMaterialTitle(selectedTrx) }}
                </div>
                <button
                  type="button"
                  @click="copyVal(getMaterialLabel(selectedTrx), 'Kode material')"
                  class="px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer hover:opacity-80 flex-shrink-0"
                  :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                >
                  Salin
                </button>
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
              <div class="font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ getGudang(selectedTrx) }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
              <div class="font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ getBlok(selectedTrx) }}
              </div>
            </div>

            <div>
              <div class="text-xs mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Perubahan Stok</div>
              <StockDeltaBadge :type="selectedTrx.transaction_type" :value="getQtyValue(selectedTrx)" size="md" />
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Nomor Dokumen</div>
              <div class="font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedTrx.reference_number || '-' }}
              </div>
            </div>

            <div>
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">SLOC</div>
              <div class="font-mono font-medium text-[15px] mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ getSloc(selectedTrx) }}
              </div>
            </div>

            <div v-if="selectedTrx.gambar">
              <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Gambar</div>
              <a
                v-if="selectedTrx.gambar.startsWith('http')"
                :href="selectedTrx.gambar"
                target="_blank"
                rel="noopener noreferrer"
                class="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline break-all"
              >
                {{ selectedTrx.gambar }}
              </a>
              <div v-else class="text-xs font-medium mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedTrx.gambar }}
              </div>
            </div>

            <!-- VERIFIKASI KASIE & KADEP SUMMARY + ACTIONS -->
            <div class="pt-4 border-t space-y-3" :style="{ borderColor: 'var(--color-border-secondary)' }">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="p-3 rounded-xl border space-y-1" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
                  <div class="text-[11px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                    Verifikasi Kasie
                  </div>
                  <div>
                    <span
                      v-if="selectedTrx.verifikasi_kasie"
                      class="inline-block px-2 py-0.5 rounded-full text-xs font-semibold"
                      :style="selectedTrx.verifikasi_kasie === 'SESUAI'
                        ? { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)' }
                        : { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)' }"
                    >
                      {{ selectedTrx.verifikasi_kasie }}
                    </span>
                    <span v-else class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Belum diverifikasi</span>
                  </div>
                  <div v-if="selectedTrx.komentar_kasie" class="text-xs" :style="{ color: 'var(--color-text-primary)' }">
                    "{{ selectedTrx.komentar_kasie }}"
                  </div>
                  <div v-if="selectedTrx.tanggal_verifikasi_kasie" class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                    {{ selectedTrx.tanggal_verifikasi_kasie }}
                  </div>
                </div>

                <div class="p-3 rounded-xl border space-y-1" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
                  <div class="text-[11px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                    Verifikasi Kadep
                  </div>
                  <div>
                    <span
                      v-if="selectedTrx.verifikasi_kadep"
                      class="inline-block px-2 py-0.5 rounded-full text-xs font-semibold"
                      :style="selectedTrx.verifikasi_kadep === 'SESUAI'
                        ? { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)' }
                        : { backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger-text)' }"
                    >
                      {{ selectedTrx.verifikasi_kadep }}
                    </span>
                    <span v-else class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Belum diverifikasi</span>
                  </div>
                  <div v-if="selectedTrx.komentar_kadep" class="text-xs" :style="{ color: 'var(--color-text-primary)' }">
                    "{{ selectedTrx.komentar_kadep }}"
                  </div>
                  <div v-if="selectedTrx.tanggal_verifikasi_kadep" class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                    {{ selectedTrx.tanggal_verifikasi_kadep }}
                  </div>
                </div>
              </div>

              <div v-if="!isGuest" class="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  @click="startEditKasie"
                  class="flex-1 py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer hover:border-red-400 transition-colors"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)', color: 'var(--color-text-primary)' }"
                >
                  Edit Verifikasi Kasie
                </button>
                <button
                  type="button"
                  @click="startEditKadep"
                  class="flex-1 py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer hover:border-red-400 transition-colors"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)', color: 'var(--color-text-primary)' }"
                >
                  Edit Verifikasi Kadep
                </button>
              </div>
            </div>
          </div>

          <!-- MOBILE FLOATING RED EDIT BUTTON (GAMBAR 1) -->
          <button
            v-if="!isGuest"
            type="button"
            @click="startEditFull"
            class="sm:hidden fixed right-4 z-30 w-13 h-13 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
            style="bottom: calc(5.5rem + env(safe-area-inset-bottom, 0px)); background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
            title="Edit Full"
            aria-label="Edit Full"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        </template>

        <!-- ====== MODE 2: EDIT FULL ====== -->
        <template v-else-if="panelMode === 'EDIT_FULL'">
          <div
            class="px-4 sm:px-5 py-3 border-b flex items-center gap-2.5 flex-shrink-0"
            :style="{ borderColor: 'var(--color-border-primary)' }"
          >
            <button
              type="button"
              @click="panelMode = 'DETAIL'"
              class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
              :style="{ color: 'var(--color-text-primary)' }"
              title="Kembali"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <span class="text-sm sm:text-base font-semibold" :style="{ color: 'var(--color-text-primary)' }">
              Rekap Muatan Form Muat Full
            </span>
          </div>

          <div class="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Tanggal <span class="text-red-500">*</span>
              </label>
              <input v-model="fullForm.tanggal" type="text" class="appsheet-input font-mono" placeholder="DD/MM/YYYY HH:mm:ss" />
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Keterangan <span class="text-red-500">*</span>
              </label>
              <input
                v-model="fullForm.keterangan"
                type="text"
                list="history-stok-customer-list"
                class="appsheet-input"
                placeholder="Pilih PT / Customer atau tulis keterangan..."
              />
              <datalist id="history-stok-customer-list">
                <option v-for="c in customerNames" :key="c" :value="c" />
              </datalist>
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Masuk <span class="text-red-500">*</span>
              </label>
              <div class="flex items-center gap-2">
                <input v-model.number="fullForm.masuk" type="number" min="0" class="appsheet-input font-mono flex-1" />
                <button
                  type="button"
                  @click="fullForm.masuk = Math.max(0, Number(fullForm.masuk || 0) - 1)"
                  class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
                >
                  −
                </button>
                <button
                  type="button"
                  @click="fullForm.masuk = Number(fullForm.masuk || 0) + 1"
                  class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
                >
                  +
                </button>
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Keluar <span class="text-red-500">*</span>
              </label>
              <div class="flex items-center gap-2">
                <input v-model.number="fullForm.keluar" type="number" min="0" class="appsheet-input font-mono flex-1" />
                <button
                  type="button"
                  @click="fullForm.keluar = Math.max(0, Number(fullForm.keluar || 0) - 1)"
                  class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
                >
                  −
                </button>
                <button
                  type="button"
                  @click="fullForm.keluar = Number(fullForm.keluar || 0) + 1"
                  class="w-10 h-10 rounded-xl border font-bold text-base cursor-pointer flex-shrink-0"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }"
                >
                  +
                </button>
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Nomor Dokumen <span class="text-red-500">*</span>
              </label>
              <input v-model="fullForm.nomor_dokumen" type="text" class="appsheet-input font-mono" />
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Petugas <span class="text-red-500">*</span>
              </label>
              <select v-model="fullForm.petugas" class="appsheet-input">
                <option v-if="fullForm.petugas && !operatorNames.includes(fullForm.petugas)" :value="fullForm.petugas">
                  {{ fullForm.petugas }}
                </option>
                <option v-for="op in operatorNames" :key="op" :value="op">{{ op }}</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Gambar
              </label>

              <input
                ref="editFullFileInput"
                type="file"
                accept="image/*"
                capture="environment"
                class="hidden"
                @change="onEditFullImagePicked"
              />

              <!-- Preview jika ada foto dipilih -->
              <div
                v-if="editFullImagePreview"
                class="relative border rounded-xl overflow-hidden p-2 flex items-center justify-between gap-3"
                :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <img :src="editFullImagePreview" alt="Preview Gambar" class="w-16 h-16 rounded-lg object-cover border flex-shrink-0" :style="{ borderColor: 'var(--color-border-primary)' }" />
                  <div class="min-w-0">
                    <div class="text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                      {{ fullForm.gambar || 'Foto terpilih' }}
                    </div>
                    <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                      Ketuk ikon untuk ganti foto
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    @click="triggerEditFullCamera"
                    class="px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                    :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)', color: 'var(--color-text-primary)' }"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    @click="clearEditFullImage"
                    class="px-2 py-1.5 rounded-lg text-xs font-bold text-red-600 cursor-pointer hover:bg-red-500/10"
                    title="Hapus foto"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <!-- Kotak kamera ala AppSheet (Gambar 1) -->
              <button
                v-else
                type="button"
                @click="triggerEditFullCamera"
                class="w-full h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors hover:border-red-400 active:scale-[0.99]"
                :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)' }"
                title="Ambil foto atau pilih gambar dari galeri"
              >
                <svg class="w-8 h-8 opacity-75" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.65 0-3 1.35-3 3s1.35 3 3 3 3-1.35 3-3-1.35-3-3-3z" />
                </svg>
                <span v-if="fullForm.gambar" class="text-[11px] font-medium px-3 truncate max-w-full">
                  {{ fullForm.gambar }}
                </span>
              </button>
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Kode Material <span class="text-red-500">*</span>
              </label>
              <select v-model="fullForm.kode_material" class="appsheet-input font-mono text-xs">
                <option
                  v-if="fullForm.kode_material && !masterProducts.some(p => p.kodeProduk === fullForm.kode_material)"
                  :value="fullForm.kode_material"
                >
                  {{ fullForm.kode_material }}
                </option>
                <option v-for="p in masterProducts" :key="p.kodeProduk" :value="p.kodeProduk">
                  {{ p.namaMudah || p.kodeProduk }}
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Gudang <span class="text-red-500">*</span>
              </label>
              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="g in ['A', 'B', 'C', 'D']"
                  :key="g"
                  type="button"
                  @click="fullForm.gudang = g"
                  class="py-2.5 rounded-xl border text-sm font-bold cursor-pointer transition-all"
                  :style="fullForm.gudang === g
                    ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
                    : { backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
                >
                  {{ g }}
                </button>
              </div>
            </div>

            <div class="space-y-1">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Blok <span class="text-red-500">*</span>
              </label>
              <select v-model="fullForm.blok" class="appsheet-input font-mono">
                <option v-for="b in ALL_BLOKS" :key="b" :value="b">{{ b }}</option>
              </select>
            </div>
          </div>

          <!-- BOTTOM ACTION BAR -->
          <div
            class="px-5 py-3 border-t flex items-center gap-3 flex-shrink-0"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <button type="button" @click="panelMode = 'DETAIL'" class="btn-appsheet-cancel flex-1 !py-2.5">Cancel</button>
            <button
              type="button"
              @click="submitEditFull"
              :disabled="isSaving"
              class="btn-appsheet-save flex-1 !py-2.5 disabled:opacity-60"
            >
              {{ isSaving ? 'Menyimpan...' : 'Save' }}
            </button>
          </div>
        </template>

        <!-- ====== MODE 3: EDIT VERIFIKASI KASIE ====== -->
        <template v-else-if="panelMode === 'EDIT_KASIE'">
          <div
            class="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2 flex-shrink-0"
            :style="{ borderColor: 'var(--color-border-primary)' }"
          >
            <div class="flex items-center gap-2 min-w-0">
              <button
                type="button"
                @click="panelMode = 'DETAIL'"
                class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5"
                :style="{ color: 'var(--color-text-secondary)' }"
              >
                ✕
              </button>
              <span class="font-mono text-xs sm:text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedTrx.transaction_date || selectedTrx.created_at }}
              </span>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <button type="button" @click="panelMode = 'DETAIL'" class="btn-appsheet-cancel">Cancel</button>
              <button
                type="button"
                @click="submitVerifikasi('KASIE')"
                :disabled="isSaving"
                class="btn-appsheet-save disabled:opacity-60"
              >
                {{ isSaving ? 'Menyimpan...' : 'Save' }}
              </button>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Verifikasi Kasie <span class="text-red-500">*</span>
              </label>
              <select
                v-model="verifForm.status"
                class="appsheet-input"
                :style="verifError ? { borderColor: '#dc2626' } : {}"
              >
                <option value="">-- Pilih Status Verifikasi --</option>
                <option value="SESUAI">SESUAI</option>
                <option value="TIDAK SESUAI">TIDAK SESUAI</option>
              </select>
              <p v-if="verifError" class="text-xs text-red-500">{{ verifError }}</p>
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Komentar Kasie
              </label>
              <textarea
                v-model="verifForm.komentar"
                rows="3"
                class="appsheet-input resize-none"
                placeholder="Tulis catatan atau komentar Kasie (opsional)..."
              />
            </div>
          </div>
        </template>

        <!-- ====== MODE 4: EDIT VERIFIKASI KADEP ====== -->
        <template v-else-if="panelMode === 'EDIT_KADEP'">
          <div
            class="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2 flex-shrink-0"
            :style="{ borderColor: 'var(--color-border-primary)' }"
          >
            <div class="flex items-center gap-2 min-w-0">
              <button
                type="button"
                @click="panelMode = 'DETAIL'"
                class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5"
                :style="{ color: 'var(--color-text-secondary)' }"
              >
                ✕
              </button>
              <span class="font-mono text-xs sm:text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                {{ selectedTrx.transaction_date || selectedTrx.created_at }}
              </span>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <button type="button" @click="panelMode = 'DETAIL'" class="btn-appsheet-cancel">Cancel</button>
              <button
                type="button"
                @click="submitVerifikasi('KADEP')"
                :disabled="isSaving"
                class="btn-appsheet-save disabled:opacity-60"
              >
                {{ isSaving ? 'Menyimpan...' : 'Save' }}
              </button>
            </div>
          </div>

          <div class="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
            <div class="space-y-1.5">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Verifikasi Kadep <span class="text-red-500">*</span>
              </label>
              <select
                v-model="verifForm.status"
                class="appsheet-input"
                :style="verifError ? { borderColor: '#dc2626' } : {}"
              >
                <option value="">-- Pilih Status Verifikasi --</option>
                <option value="SESUAI">SESUAI</option>
                <option value="TIDAK SESUAI">TIDAK SESUAI</option>
              </select>
              <p v-if="verifError" class="text-xs text-red-500">{{ verifError }}</p>
            </div>

            <div class="space-y-1.5">
              <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                Komentar Kadep
              </label>
              <textarea
                v-model="verifForm.komentar"
                rows="3"
                class="appsheet-input resize-none"
                placeholder="Tulis catatan atau komentar Kadep (opsional)..."
              />
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- MODERN DELETE CONFIRMATION MODAL -->
    <ConfirmDeleteModal
      :open="showDeleteConfirm"
      title="Hapus Transaksi Ini?"
      message="Transaksi yang dihapus akan dibatalkan dari riwayat dan saldo stok gudang akan otomatis disesuaikan."
      :item-title="selectedTrx ? `${getMaterialLabel(selectedTrx)} • GD ${getGudang(selectedTrx)} Blok ${getBlok(selectedTrx)}` : ''"
      :item-subtitle="selectedTrx ? `${selectedTrx.notes || '-'} (${formatDateTime(selectedTrx.transaction_date || selectedTrx.created_at)})` : ''"
      note="Perubahan ini juga otomatis disinkronkan ke Rekap Muatan & Kartu Stok."
      confirm-label="Ya, Hapus Transaksi"
      :loading="isSaving"
      @cancel="showDeleteConfirm = false"
      @confirm="confirmDeleteTransaction"
    />

    <!-- BULK DELETE HISTORY MODAL -->
    <ConfirmDeleteModal
      :open="showBulkDeleteModal"
      :title="`Hapus ${selectedTrxIds.length} Transaksi?`"
      message="Semua transaksi yang dipilih akan dibatalkan dan saldo stok gudang otomatis dihitung ulang."
      :item-title="`${selectedTrxIds.length} transaksi dipilih`"
      note="Proses penghapusan berjalan berurutan agar saldo stok tetap akurat."
      confirm-label="Ya, Hapus Semua"
      :loading="isBulkDeleting"
      @cancel="showBulkDeleteModal = false"
      @confirm="confirmBulkDeleteTransactions"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { ALL_BLOKS, useMasterData } from '~/composables/useMasterData'
import { useOperator } from '~/composables/useOperator'
import { useToast } from '~/composables/useToast'
import type { StockTransaction } from '~/types/inventory'
import { parseSikutaTimestamp, matchesSmartSearch, formatSikutaDateTime } from '~/utils/dateSort'
import { downloadCsv, formatExportDateStamp } from '~/utils/exportCsv'

const { transactions, items, initStore, scheduleSilentSync } = useWarehouse()
const { masterProducts, masterCustomers, loadMasterData } = useMasterData()
const { operators, isGuest } = useOperator()
const { showSuccess, showError } = useToast()

const searchQuery = ref('')
const showFilters = ref(false)
const selectedType = ref('ALL')
const selectedGudang = ref('ALL')
const hasActiveFilters = computed(() =>
  selectedType.value !== 'ALL' || selectedGudang.value !== 'ALL'
)
const selectedTrxId = ref<string | null>(null)
const panelMode = ref<'DETAIL' | 'EDIT_FULL' | 'EDIT_KASIE' | 'EDIT_KADEP'>('DETAIL')
const isSaving = ref(false)
const verifError = ref('')

// FULL NEON HISTORY STATE (16,000+ rows searchable & paginated)
const serverHistory = ref<StockTransaction[]>([])
const serverLoaded = ref(false)
const totalServerCount = ref(0)
const currentPage = ref(1)
const hasMoreHistory = ref(false)
const isLoadingHistory = ref(false)
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

const fetchServerHistory = async (reset = true) => {
  if (reset) {
    currentPage.value = 1
  }
  isLoadingHistory.value = true
  try {
    const res = await $fetch<{
      total: number
      page: number
      limit: number
      hasMore: boolean
      transactions: StockTransaction[]
    }>('/api/transactions/history', {
      query: {
        page: currentPage.value,
        limit: 300,
        type: selectedType.value,
        gudang: selectedGudang.value,
        search: searchQuery.value.trim()
      }
    })
    if (reset) {
      serverHistory.value = res.transactions || []
    } else {
      const existingIds = new Set(serverHistory.value.map(t => t.id))
      const fresh = (res.transactions || []).filter(t => !existingIds.has(t.id))
      serverHistory.value = [...serverHistory.value, ...fresh]
    }
    totalServerCount.value = Number(res.total || 0)
    hasMoreHistory.value = Boolean(res.hasMore)
    serverLoaded.value = true
  } catch {
    // Fallback to in-memory transactions if offline
  } finally {
    isLoadingHistory.value = false
  }
}

const loadMoreHistory = async () => {
  if (!hasMoreHistory.value || isLoadingHistory.value) return
  currentPage.value += 1
  await fetchServerHistory(false)
}

watch([selectedType, selectedGudang], () => {
  fetchServerHistory(true)
})

watch(searchQuery, () => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    fetchServerHistory(true)
  }, 260)
})

// SPLIT RESIZER STATE
const splitContainerRef = ref<HTMLElement | null>(null)
const leftPaneWidth = ref(60)
const isResizing = ref(false)

const onPointerMove = (e: MouseEvent | TouchEvent) => {
  if (!isResizing.value || !splitContainerRef.value) return
  const rect = splitContainerRef.value.getBoundingClientRect()
  const clientX = 'touches' in e ? e.touches[0]?.clientX : e.clientX
  if (typeof clientX === 'number' && rect.width > 0) {
    const pct = ((clientX - rect.left) / rect.width) * 100
    leftPaneWidth.value = Math.min(75, Math.max(35, Math.round(pct * 10) / 10))
  }
}

const stopResize = () => {
  if (!isResizing.value) return
  isResizing.value = false
  window.removeEventListener('mousemove', onPointerMove)
  window.removeEventListener('mouseup', stopResize)
  window.removeEventListener('touchmove', onPointerMove)
  window.removeEventListener('touchend', stopResize)
}

const startResize = () => {
  isResizing.value = true
  window.addEventListener('mousemove', onPointerMove)
  window.addEventListener('mouseup', stopResize)
  window.addEventListener('touchmove', onPointerMove, { passive: true })
  window.addEventListener('touchend', stopResize)
}

const resetSplitWidth = () => {
  leftPaneWidth.value = 60
}

const fullForm = ref({
  tanggal: '',
  keterangan: '',
  masuk: 0,
  keluar: 0,
  nomor_dokumen: '',
  petugas: '',
  gambar: '',
  kode_material: '',
  gudang: 'A',
  blok: 'A1'
})

const editFullFileInput = ref<HTMLInputElement | null>(null)
const editFullImagePreview = ref<string | null>(null)

const triggerEditFullCamera = () => {
  editFullFileInput.value?.click()
}

const onEditFullImagePicked = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (editFullImagePreview.value) {
    URL.revokeObjectURL(editFullImagePreview.value)
  }
  editFullImagePreview.value = URL.createObjectURL(file)
  // Simpan hanya nama file agar tidak membebani kuota Neon dengan base64 besar
  fullForm.value.gambar = file.name
}

const clearEditFullImage = () => {
  if (editFullImagePreview.value) {
    URL.revokeObjectURL(editFullImagePreview.value)
    editFullImagePreview.value = null
  }
  fullForm.value.gambar = ''
  if (editFullFileInput.value) editFullFileInput.value.value = ''
}

const verifForm = ref({
  status: '',
  komentar: ''
})

const customerNames = computed(() => masterCustomers.value.filter(Boolean))
const operatorNames = computed(() => operators.map(o => o.name).filter(Boolean))

const typeFilters = [
  { label: 'Semua', value: 'ALL' },
  { label: 'Masuk', value: 'IN' },
  { label: 'Keluar / Muat', value: 'OUT' },
  { label: 'Transfer / Adjustment', value: 'TRANSFER' }
]

const findRelatedItem = (trx: StockTransaction) => {
  const firstId = trx.items?.[0]?.item_id
  if (firstId) {
    const byId = items.value.find(i => i.id === firstId)
    if (byId) return byId
  }
  if (trx.kode_material) {
    return items.value.find(i => i.sku.toUpperCase() === trx.kode_material?.toUpperCase())
  }
  return undefined
}

const getMaterialLabel = (trx: StockTransaction) => {
  if (trx.kode_material) return trx.kode_material
  const item = findRelatedItem(trx)
  return item ? item.sku : trx.transaction_number
}

const getFullMaterialTitle = (trx: StockTransaction) => {
  const sku = trx.kode_material || ''
  const prod = masterProducts.value.find(p => p.kodeProduk.toUpperCase() === sku.toUpperCase())
  if (prod?.namaMudah) return prod.namaMudah
  const item = findRelatedItem(trx)
  if (item) return `${item.name} ${item.sku}`
  return sku || trx.transaction_number
}

const getGudang = (trx: StockTransaction) => {
  return trx.gudang || findRelatedItem(trx)?.gudang || '-'
}

const getBlok = (trx: StockTransaction) => {
  return trx.blok || findRelatedItem(trx)?.blok || '-'
}

const getSloc = (trx: StockTransaction) => {
  return trx.sloc || findRelatedItem(trx)?.sloc || '-'
}

const getQtyValue = (trx: StockTransaction) => {
  return trx.items?.reduce((sum, l) => sum + Number(l.quantity || 0), 0) || 0
}

const getMasukVal = (trx: StockTransaction) => {
  if (trx.masuk !== undefined && trx.masuk !== null) return Number(trx.masuk)
  return trx.transaction_type === 'IN' ? getQtyValue(trx) : 0
}

const getKeluarVal = (trx: StockTransaction) => {
  if (trx.keluar !== undefined && trx.keluar !== null) return Number(trx.keluar)
  return trx.transaction_type === 'OUT' ? getQtyValue(trx) : 0
}

const formatDateTime = (val?: string) => {
  return formatSikutaDateTime(val, true)
}

const filteredHistory = computed(() => {
  if (serverLoaded.value) {
    return serverHistory.value
  }
  const list = transactions.value.filter(t => {
    if (selectedType.value !== 'ALL') {
      if (selectedType.value === 'TRANSFER') {
        if (t.transaction_type !== 'TRANSFER' && t.transaction_type !== 'ADJUSTMENT') return false
      } else if (t.transaction_type !== selectedType.value) {
        return false
      }
    }

    if (selectedGudang.value !== 'ALL') {
      if (getGudang(t).toUpperCase() !== selectedGudang.value) return false
    }

    return matchesSmartSearch(searchQuery.value, [
      getMaterialLabel(t),
      getFullMaterialTitle(t),
      t.transaction_number,
      t.reference_number,
      t.notes,
      t.created_by,
      `gudang ${getGudang(t)}`,
      `blok ${getBlok(t)}`,
      getSloc(t),
      t.transaction_date,
      t.created_at
    ])
  })

  return [...list].sort((a, b) => {
    const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
    const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
    return tb - ta
  })
})

const selectedIndex = computed(() => {
  if (!selectedTrxId.value) return -1
  return filteredHistory.value.findIndex(t => t.id === selectedTrxId.value)
})

const selectedTrx = computed(() => {
  if (selectedIndex.value < 0) return null
  return filteredHistory.value[selectedIndex.value] || null
})

const selectTransaction = (trx: StockTransaction) => {
  selectedTrxId.value = trx.id
  panelMode.value = 'DETAIL'
  verifError.value = ''
}

const onRowHover = (e: MouseEvent, id: string, entering: boolean) => {
  if (selectedTrx.value?.id === id) return
  const el = e.currentTarget as HTMLElement | null
  if (el) {
    el.style.backgroundColor = entering ? 'var(--color-table-row-hover)' : 'transparent'
  }
}

const stepSelected = (dir: -1 | 1) => {
  const nextIdx = selectedIndex.value + dir
  if (nextIdx >= 0 && nextIdx < filteredHistory.value.length) {
    selectTransaction(filteredHistory.value[nextIdx])
  }
}

const startEditFull = () => {
  if (!selectedTrx.value) return
  if (editFullImagePreview.value) {
    URL.revokeObjectURL(editFullImagePreview.value)
    editFullImagePreview.value = null
  }
  const t = selectedTrx.value
  fullForm.value = {
    tanggal: t.transaction_date || t.created_at || '',
    keterangan: t.notes || '',
    masuk: getMasukVal(t),
    keluar: getKeluarVal(t),
    nomor_dokumen: t.reference_number && t.reference_number !== '-' ? t.reference_number : '',
    petugas: t.created_by || '',
    gambar: t.gambar || '',
    kode_material: getMaterialLabel(t),
    gudang: getGudang(t).toUpperCase() === '-' ? 'A' : getGudang(t).toUpperCase(),
    blok: getBlok(t).toUpperCase() === '-' ? 'A1' : getBlok(t).toUpperCase()
  }
  panelMode.value = 'EDIT_FULL'
}

const startEditKasie = () => {
  if (!selectedTrx.value) return
  verifError.value = ''
  verifForm.value = {
    status: selectedTrx.value.verifikasi_kasie || '',
    komentar: selectedTrx.value.komentar_kasie || ''
  }
  panelMode.value = 'EDIT_KASIE'
}

const startEditKadep = () => {
  if (!selectedTrx.value) return
  verifError.value = ''
  verifForm.value = {
    status: selectedTrx.value.verifikasi_kadep || '',
    komentar: selectedTrx.value.komentar_kadep || ''
  }
  panelMode.value = 'EDIT_KADEP'
}

const submitEditFull = async () => {
  if (!selectedTrx.value) return
  isSaving.value = true
  try {
    await $fetch(`/api/transactions/${encodeURIComponent(selectedTrx.value.id)}`, {
      method: 'PATCH',
      body: {
        mode: 'FULL',
        ...fullForm.value
      }
    })
    showSuccess('Perubahan transaksi berhasil disimpan!')
    panelMode.value = 'DETAIL'
    await Promise.all([fetchServerHistory(true), initStore(true)])
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menyimpan perubahan transaksi.')
  } finally {
    isSaving.value = false
  }
}

const submitVerifikasi = async (role: 'KASIE' | 'KADEP') => {
  if (!selectedTrx.value) return
  if (!verifForm.value.status) {
    verifError.value = 'Status verifikasi wajib dipilih (SESUAI / TIDAK SESUAI).'
    return
  }
  verifError.value = ''
  isSaving.value = true
  try {
    await $fetch(`/api/transactions/${encodeURIComponent(selectedTrx.value.id)}`, {
      method: 'PATCH',
      body: role === 'KASIE'
        ? {
            mode: 'KASIE',
            verifikasi_kasie: verifForm.value.status,
            komentar_kasie: verifForm.value.komentar
          }
        : {
            mode: 'KADEP',
            verifikasi_kadep: verifForm.value.status,
            komentar_kadep: verifForm.value.komentar
          }
    })
    showSuccess(`Verifikasi ${role === 'KASIE' ? 'Kasie' : 'Kadep'} (${verifForm.value.status}) tersimpan!`)
    panelMode.value = 'DETAIL'
    await Promise.all([fetchServerHistory(true), initStore(true)])
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menyimpan verifikasi.')
  } finally {
    isSaving.value = false
  }
}

const showDeleteConfirm = ref(false)
const isSelectMode = ref(false)
const selectedTrxIds = ref<string[]>([])
const showBulkDeleteModal = ref(false)
const isBulkDeleting = ref(false)

const enterSelectMode = () => {
  selectedTrxId.value = null
  panelMode.value = 'DETAIL'
  isSelectMode.value = true
}

const exitSelectMode = () => {
  isSelectMode.value = false
  selectedTrxIds.value = []
}

const isAllSelected = computed(() =>
  filteredHistory.value.length > 0 &&
  filteredHistory.value.every(t => selectedTrxIds.value.includes(t.id))
)

const isPartiallySelected = computed(() =>
  selectedTrxIds.value.length > 0 && !isAllSelected.value
)

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedTrxIds.value = []
  } else {
    selectedTrxIds.value = filteredHistory.value.map(t => t.id)
  }
}

const toggleSelectTrx = (id: string) => {
  const idx = selectedTrxIds.value.indexOf(id)
  if (idx === -1) selectedTrxIds.value.push(id)
  else selectedTrxIds.value.splice(idx, 1)
}

const confirmBulkDeleteTransactions = async () => {
  if (selectedTrxIds.value.length === 0 || isBulkDeleting.value) return
  isBulkDeleting.value = true
  const ids = [...selectedTrxIds.value]
  let okCount = 0
  let failCount = 0
  try {
    for (const idDel of ids) {
      try {
        await $fetch(`/api/transactions/${encodeURIComponent(idDel)}`, { method: 'DELETE' })
        okCount++
      } catch {
        failCount++
      }
    }
    if (selectedTrxId.value && ids.includes(selectedTrxId.value)) {
      selectedTrxId.value = null
      panelMode.value = 'DETAIL'
    }
    selectedTrxIds.value = []
    isSelectMode.value = false
    showBulkDeleteModal.value = false
    if (okCount > 0) {
      showSuccess(`${okCount} transaksi berhasil dihapus & stok disesuaikan!${failCount ? ` (${failCount} gagal)` : ''}`)
      await fetchServerHistory(true)
      scheduleSilentSync(200)
    } else {
      showError('Gagal menghapus transaksi yang dipilih.')
    }
  } finally {
    isBulkDeleting.value = false
  }
}

const exportSelectedHistoryCsv = () => {
  const picked = filteredHistory.value.filter(t => selectedTrxIds.value.includes(t.id))
  if (picked.length === 0) return
  const headers = ['Kode Material', 'Tipe', 'Perubahan Stok', 'Tanggal', 'Keterangan', 'Gudang', 'Blok', 'SLOC', 'Nomor Dokumen', 'Petugas']
  const rows = picked.map(t => {
    const qty = getQtyValue(t)
    const signed = t.transaction_type === 'OUT' ? -qty : qty
    return [
      getMaterialLabel(t), t.transaction_type, signed,
      formatDateTime(t.transaction_date || t.created_at), t.notes || '-',
      getGudang(t), getBlok(t), getSloc(t), t.reference_number || '-', t.created_by || 'Dendi Setiawan'
    ]
  })
  downloadCsv(`SIKUTA-History-Stok-Terpilih-${formatExportDateStamp()}.csv`, headers, rows)
  showSuccess(`${rows.length} transaksi berhasil di-export!`)
}

const handleDeleteTransaction = () => {
  if (!selectedTrx.value || isSaving.value) return
  showDeleteConfirm.value = true
}

const confirmDeleteTransaction = async () => {
  if (!selectedTrx.value) return
  isSaving.value = true
  try {
    const idToDelete = selectedTrx.value.id
    await $fetch(`/api/transactions/${encodeURIComponent(idToDelete)}`, {
      method: 'DELETE'
    })
    showDeleteConfirm.value = false
    selectedTrxId.value = null
    panelMode.value = 'DETAIL'
    showSuccess('Transaksi berhasil dihapus & stok disesuaikan!')
    await fetchServerHistory(true)
    scheduleSilentSync(200)
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menghapus transaksi.')
  } finally {
    isSaving.value = false
  }
}

const copyVal = async (val: string, label: string) => {
  if (!import.meta.client || !val) return
  try {
    await navigator.clipboard.writeText(val)
    showSuccess(`${label} "${val}" disalin!`)
  } catch {
    showError('Gagal menyalin ke clipboard')
  }
}

const exportHistoryCsv = () => {
  if (filteredHistory.value.length === 0) {
    showError('Tidak ada data untuk di-export.')
    return
  }
  const headers = ['Kode Material', 'Tipe', 'Perubahan Stok', 'Tanggal', 'Keterangan', 'Gudang', 'Blok', 'SLOC', 'Nomor Dokumen', 'Petugas']
  const rows = filteredHistory.value.map(t => {
    const qty = getQtyValue(t)
    const signed = t.transaction_type === 'OUT' ? -qty : qty
    return [
      getMaterialLabel(t),
      t.transaction_type,
      signed,
      formatDateTime(t.transaction_date || t.created_at),
      t.notes || '-',
      getGudang(t),
      getBlok(t),
      getSloc(t),
      t.reference_number || '-',
      t.created_by || 'Dendi Setiawan'
    ]
  })
  downloadCsv(`SIKUTA-History-Stok-${formatExportDateStamp()}.csv`, headers, rows)
  showSuccess(`${rows.length} baris History Stok berhasil di-export ke CSV/Excel!`)
}

onMounted(() => {
  loadMasterData()
  initStore()
  fetchServerHistory(true)
})

onUnmounted(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  stopResize()
})
</script>
