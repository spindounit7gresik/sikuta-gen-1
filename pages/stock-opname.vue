<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER: GAMBAR 1 (LIST OPNAME) -->
    <div
      v-if="!selectedRow && !isSelectMode"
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
          <h2 class="hidden md:block text-base font-bold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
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

    <!-- SUB-HEADER: SELECT ITEMS MODE (GAMBAR 3) -->
    <div
      v-else-if="!selectedRow && isSelectMode"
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
          {{ selectedOpnameIds.length }} Selected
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
          v-if="selectedOpnameIds.length > 0"
          type="button"
          @click="exportSelectedOpnameCsv"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:border-emerald-500/60"
          :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
        >
          <span>Export</span>
        </button>
        <button
          type="button"
          :disabled="selectedOpnameIds.length === 0"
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
        <!-- HAPUS OPNAME (TRASH - HIDDEN FOR GUEST) -->
        <button
          v-if="!isGuest"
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

        <!-- BUKA HALAMAN CORRECTION STOCK OPNAME -->
        <button
          @click="selectedRowId = null; isCorrectionView = true"
          type="button"
          class="w-8 h-8 rounded border flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10"
          style="border-color: rgba(229,57,53,0.45); color: #E53935; background-color: var(--color-surface-elevated);"
          title="Buka Correction Stock Opname"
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

        <!-- RESET NILAI (HIDDEN FOR GUEST) -->
        <button
          v-if="!isGuest"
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

        <!-- EDIT FULL DRAWER (HIDDEN FOR GUEST) -->
        <button
          v-if="!isGuest"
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

    <!-- FILTER CHIPS: STATUS SELISIH OPNAME (toggleable via funnel icon) -->
    <div
      v-if="!selectedRow && !isSelectMode && showFilters"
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
      <!-- MOBILE GUDANG CARDS (GEN-1 MODERN MOBILE UI) -->
      <div
        v-if="!mobileShowOpnameList && !searchQuery.trim()"
        class="md:hidden flex-1 overflow-y-auto p-4 space-y-3"
        :style="{ backgroundColor: 'var(--color-surface-primary)' }"
      >
        <div
          class="rounded-2xl p-4 text-white flex items-center justify-between gap-3 shadow-md"
          style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 65%, #7f1d1d 100%);"
        >
          <div>
            <div class="text-[10px] font-bold uppercase tracking-widest text-red-200">Audit &amp; Opname</div>
            <div class="text-base font-extrabold mt-0.5">Pilih Zona Gudang</div>
          </div>
          <button
            v-if="!isCorrectionView"
            type="button"
            @click="isCorrectionView = true; mobileShowOpnameList = true"
            class="px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-sm active:scale-95 cursor-pointer"
            style="background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
          >
            Correction
          </button>
        </div>

        <div class="space-y-2.5">
          <button
            v-for="g in ['All', 'A', 'B', 'C', 'D']"
            :key="g"
            type="button"
            @click="selectMobileGudang(g)"
            class="w-full px-4 py-3.5 rounded-2xl border surface-card flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer"
            :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm text-white shadow-xs"
                :style="{
                  background: g === 'All'
                    ? 'linear-gradient(135deg, #0f172a 0%, #334155 100%)'
                    : g === 'A'
                      ? 'linear-gradient(135deg, #E53935 0%, #B71C1C 100%)'
                      : g === 'B'
                        ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)'
                        : g === 'C'
                          ? 'linear-gradient(135deg, #10B981 0%, #047857 100%)'
                          : 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
                }"
              >
                {{ g === 'All' ? 'ALL' : g }}
              </div>
              <div class="text-left">
                <div class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">
                  {{ g === 'All' ? 'Semua Gudang' : `Gudang ${g}` }}
                </div>
                <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                  Ketuk untuk lihat daftar stock opname
                </div>
              </div>
            </div>
            <svg class="w-4 h-4" :style="{ color: 'var(--color-text-tertiary)' }" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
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

      <!-- RIGHT TABLE (UNIFIED DESKTOP + MOBILE HORIZONTAL SCROLLABLE TABLE) -->
      <div
        class="flex-1 min-w-0 min-h-0 flex-col p-0 md:p-5"
        :class="mobileShowOpnameList || searchQuery.trim() ? 'flex' : 'hidden md:flex'"
      >
        <!-- MOBILE BACK TO GUDANG HEADER -->
        <div
          class="md:hidden px-4 py-2.5 border-b flex items-center justify-between flex-shrink-0"
          :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
        >
          <button
            type="button"
            @click="mobileShowOpnameList = false"
            class="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
            :style="{ color: '#E53935' }"
          >
            <span>← Pilih Gudang ({{ selectedGudangFilter }})</span>
          </button>
          <span class="text-[11px] font-medium" :style="{ color: 'var(--color-text-tertiary)' }">
            {{ filteredRows.length }} item • Geser ↔
          </span>
        </div>

        <!-- UNIFIED SCROLLABLE TABLE (WEB & MOBILE) -->
        <div class="flex-1 min-h-0 md:border md:rounded-2xl overflow-hidden surface-card flex flex-col">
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
                      title="Pilih semua"
                    />
                  </th>
                  <th class="py-3 px-4">Gudang</th>
                  <th class="py-3 px-4">Blok</th>
                  <th class="py-3 px-4">Kode Material</th>
                  <th class="py-3 px-4 text-right">Total Stok</th>
                  <th class="py-3 px-4">Tanggal Update</th>
                  <th class="py-3 px-4 text-right">Total Opname</th>
                  <th class="py-3 px-4">Tanggal Opname</th>
                  <th class="py-3 px-4">Selisih</th>
                  <th class="py-3 px-4">Operator</th>
                  <th class="py-3 px-3"></th>
                </tr>
              </thead>
              <tbody :style="{ color: 'var(--color-text-secondary)' }">
                <template v-for="group in groupedByBlok" :key="group.blok">
                  <!-- BLOK GROUP HEADER -->
                  <tr
                    class="border-b"
                    :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
                  >
                    <td :colspan="isSelectMode && !isGuest ? 11 : 10" class="py-2 px-4 font-bold text-xs" :style="{ color: 'var(--color-text-primary)' }">
                      <label class="inline-flex items-center gap-2" :class="isSelectMode ? 'cursor-pointer' : ''">
                        <input
                          v-if="isSelectMode && !isGuest"
                          type="checkbox"
                          :checked="isGroupAllSelected(group.rows)"
                          @change="toggleSelectGroup(group.rows)"
                          class="w-3.5 h-3.5 accent-red-600 cursor-pointer"
                        />
                        <span>{{ group.blok }}</span>
                        <span class="text-[11px] font-normal" :style="{ color: 'var(--color-text-tertiary)' }">({{ group.rows.length }})</span>
                      </label>
                    </td>
                  </tr>

                  <!-- OPNAME ROWS -->
                  <tr
                    v-for="row in group.rows"
                    :key="row.id"
                    @click="isSelectMode ? toggleSelectRow(row.id) : openRowDetail(row)"
                    class="transition-colors border-b cursor-pointer"
                    :style="selectedOpnameIds.includes(row.id)
                      ? { backgroundColor: 'rgba(229, 57, 53, 0.10)', borderColor: 'var(--color-table-divider)' }
                      : { borderColor: 'var(--color-table-divider)' }"
                    @mouseenter="!selectedOpnameIds.includes(row.id) ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-table-row-hover)') : null"
                    @mouseleave="!selectedOpnameIds.includes(row.id) ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'transparent') : null"
                  >
                    <td v-if="isSelectMode && !isGuest" class="py-2.5 pl-4 pr-2" @click.stop>
                      <input
                        type="checkbox"
                        :checked="selectedOpnameIds.includes(row.id)"
                        @change="toggleSelectRow(row.id)"
                        class="w-4 h-4 accent-red-600 cursor-pointer align-middle"
                      />
                    </td>
                    <td class="py-2.5 px-4 font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ row.gudang }}</td>
                    <td class="py-2.5 px-4" :style="{ color: 'var(--color-text-primary)' }">{{ row.blok }}</td>
                    <td class="py-2.5 px-4 font-medium max-w-[280px] truncate" :style="{ color: 'var(--color-text-primary)' }" :title="getOpnameMaterialTitle(row)">
                      {{ getOpnameMaterialTitle(row) }}
                    </td>
                    <td class="py-2.5 px-4 text-right tabular-nums">{{ row.totalStok }}</td>
                    <td class="py-2.5 px-4 tabular-nums" :style="{ color: 'var(--color-text-tertiary)' }">{{ row.tanggalUpdate }}</td>
                    <td class="py-2.5 px-4 text-right font-semibold tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
                      {{ row.totalOpname !== null ? row.totalOpname : '' }}
                    </td>
                    <td class="py-2.5 px-4 tabular-nums" :style="{ color: 'var(--color-text-tertiary)' }">{{ row.tanggalOpname || '' }}</td>
                    <td class="py-2.5 px-4">
                      <StockDeltaBadge
                        v-if="row.totalOpname !== null"
                        type="AUTO"
                        :value="row.totalOpname - row.totalStok"
                      />
                    </td>
                    <td class="py-2.5 px-4 font-medium" :style="{ color: 'var(--color-text-primary)' }">{{ row.operator || '' }}</td>
                    <td class="py-2.5 px-3 text-right" :style="{ color: 'var(--color-text-tertiary)' }">&gt;</td>
                  </tr>
                </template>
                <tr v-if="groupedByBlok.length === 0">
                  <td :colspan="isSelectMode && !isGuest ? 11 : 10" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Belum ada data Stock Opname.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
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
      class="md:hidden fixed right-4 z-30 w-13 h-13 rounded-full text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
      style="bottom: calc(5.5rem + env(safe-area-inset-bottom, 0px)); background: linear-gradient(135deg, #E53935 0%, #C62828 100%);"
      aria-label="Buka Correction Stock Opname"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
      </svg>
    </button>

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
            <input v-model="editForm.tanggalUpdate" type="datetime-local" class="appsheet-input font-mono" />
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
            <input v-model="editForm.tanggalOpname" type="datetime-local" class="appsheet-input font-mono" />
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

    <!-- BULK DELETE OPNAME MODAL -->
    <ConfirmDeleteModal
      :open="showBulkDeleteModal"
      :title="`Hapus ${selectedOpnameIds.length} Data Stock Opname?`"
      message="Seluruh baris opname yang dipilih akan dihapus dari database Neon."
      :item-title="`${selectedOpnameIds.length} item opname dipilih`"
      confirm-label="Ya, Hapus Semua"
      :loading="isBulkDeleting"
      @cancel="showBulkDeleteModal = false"
      @confirm="confirmBulkDeleteOpname"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useWarehouse } from '~/composables/useWarehouse'
import { useOperator } from '~/composables/useOperator'
import { ALL_BLOKS, computeNewSloc, useMasterData } from '~/composables/useMasterData'
import { useToast } from '~/composables/useToast'
import { useSheetsQueue } from '~/composables/useSheetsQueue'
import { parseSikutaTimestamp, matchesSmartSearch, sikutaDateToDatetimeLocal, formatDatetimeLocalToSikuta } from '~/utils/dateSort'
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

const { items, opnames, initStore, scheduleSilentSync } = useWarehouse()
const { masterProducts, loadMasterData } = useMasterData()
const { enqueueSheetsPush } = useSheetsQueue()
const { activeOperator, operators, isGuest } = useOperator()
const { showSuccess, showError } = useToast()

const getOpnameMaterialTitle = (row: OpnameRow) => {
  const skuUpper = (row.sku || '').toUpperCase()
  const prod = masterProducts.value.find(p => (p.kodeProduk || '').toUpperCase() === skuUpper)
  if (prod?.namaMudah) return prod.namaMudah
  const matched = items.value.find(i => (i.sku || '').toUpperCase() === skuUpper)
  if (matched?.name) return `${matched.name} ${row.sku}`
  const parts = [row.jenis, row.diameter, row.kelas, row.sku].filter(Boolean)
  return parts.length > 1 ? parts.join(' ') : row.sku
}

const operatorNames = computed(() => operators.map(o => o.name).filter(Boolean))

const searchQuery = ref('')
const showFilters = ref(false)
const selectedGudangFilter = ref('All')
const opnameStatusFilter = ref('ALL')
const hasActiveFilters = computed(() => opnameStatusFilter.value !== 'ALL')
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
  const formattedDate = formatDatetimeLocalToSikuta(formTanggalOpname.value)

  selectedRow.value.totalOpname = Number(formTotalOpname.value || 0)
  selectedRow.value.tanggalOpname = formattedDate
  selectedRow.value.operator = activeOperator.value || formOperator.value || 'Dendi Setiawan'

  try {
    const res = await $fetch<{ sheetsPayload?: Record<string, any> }>('/api/opname/save', {
      method: 'POST',
      body: {
        id: selectedRow.value.id,
        sku: selectedRow.value.sku,
        gudang: selectedRow.value.gudang,
        blok: selectedRow.value.blok,
        totalStok: selectedRow.value.totalStok,
        totalOpname: selectedRow.value.totalOpname,
        tanggalOpname: selectedRow.value.tanggalOpname,
        operator: selectedRow.value.operator
      }
    })
    if (res?.sheetsPayload) {
      enqueueSheetsPush(res.sheetsPayload, `Opname ${selectedRow.value.sku}`)
    }
    showSuccess(`Data opname ${selectedRow.value.sku} tersimpan! Sinkron Sheets berjalan di latar belakang. (Selisih: ${liveSelisih.value})`)
    scheduleSilentSync()
  } catch (err: any) {
    showError(`Gagal menyimpan opname: ${err?.data?.statusMessage || err?.message || 'Error server'}`)
  }

  selectedRowId.value = null
}

// EDIT FULL DRAWER & DELETE MODAL STATE (GAMBAR 2, 3, 4)
const showEditDrawer = ref(false)
const isSavingEdit = ref(false)
const showDeleteOpnameModal = ref(false)
const isDeletingOpname = ref(false)
const isSelectMode = ref(false)
const selectedOpnameIds = ref<string[]>([])
const showBulkDeleteModal = ref(false)
const isBulkDeleting = ref(false)

const enterSelectMode = () => {
  isSelectMode.value = true
  mobileShowOpnameList.value = true
}

const exitSelectMode = () => {
  isSelectMode.value = false
  selectedOpnameIds.value = []
}

const isAllSelected = computed(() =>
  filteredRows.value.length > 0 &&
  filteredRows.value.every(r => selectedOpnameIds.value.includes(r.id))
)

const isPartiallySelected = computed(() =>
  selectedOpnameIds.value.length > 0 && !isAllSelected.value
)

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedOpnameIds.value = []
  } else {
    selectedOpnameIds.value = filteredRows.value.map(r => r.id)
  }
}

const toggleSelectRow = (id: string) => {
  const idx = selectedOpnameIds.value.indexOf(id)
  if (idx === -1) selectedOpnameIds.value.push(id)
  else selectedOpnameIds.value.splice(idx, 1)
}

const isGroupAllSelected = (rows: any[]) =>
  rows.length > 0 && rows.every(r => selectedOpnameIds.value.includes(r.id))

const toggleSelectGroup = (rows: any[]) => {
  const ids = rows.map(r => r.id)
  if (isGroupAllSelected(rows)) {
    const rm = new Set(ids)
    selectedOpnameIds.value = selectedOpnameIds.value.filter(id => !rm.has(id))
  } else {
    const set = new Set([...selectedOpnameIds.value, ...ids])
    selectedOpnameIds.value = Array.from(set)
  }
}

const confirmBulkDeleteOpname = async () => {
  if (selectedOpnameIds.value.length === 0 || isBulkDeleting.value) return
  isBulkDeleting.value = true
  const idsToDelete = [...selectedOpnameIds.value]
  let okCount = 0
  let failCount = 0
  try {
    for (const idDel of idsToDelete) {
      try {
        await $fetch(`/api/opname/${encodeURIComponent(idDel)}`, { method: 'DELETE' })
        opnameRows.value = opnameRows.value.filter(r => r.id !== idDel)
        okCount++
      } catch {
        failCount++
      }
    }
    selectedOpnameIds.value = []
    isSelectMode.value = false
    showBulkDeleteModal.value = false
    if (okCount > 0) {
      showSuccess(`${okCount} data Stock Opname berhasil dihapus!${failCount ? ` (${failCount} gagal)` : ''}`)
      scheduleSilentSync(400)
    } else {
      showError('Gagal menghapus data opname yang dipilih.')
    }
  } finally {
    isBulkDeleting.value = false
  }
}

const exportSelectedOpnameCsv = () => {
  const picked = filteredRows.value.filter(r => selectedOpnameIds.value.includes(r.id))
  if (picked.length === 0) return
  const headers = ['Gudang', 'Blok', 'Kode Material', 'Total Stok Sistem', 'Tanggal Update', 'Total Opname Fisik', 'Tanggal Opname', 'Selisih', 'Operator']
  const rows = picked.map(r => [
    r.gudang, r.blok, r.sku, r.totalStok, r.tanggalUpdate || '-',
    r.totalOpname !== null ? r.totalOpname : '', r.tanggalOpname || '-',
    r.totalOpname !== null ? r.totalOpname - r.totalStok : '', r.operator || '-'
  ])
  downloadCsv(`SIKUTA-Stock-Opname-Terpilih-${formatExportDateStamp()}.csv`, headers, rows)
  showSuccess(`${rows.length} baris Stock Opname berhasil di-export!`)
}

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
    tanggalUpdate: sikutaDateToDatetimeLocal(r.tanggalUpdate),
    totalOpname: Number(r.totalOpname ?? formTotalOpname.value ?? r.totalStok ?? 0),
    tanggalOpname: sikutaDateToDatetimeLocal(r.tanggalOpname),
    operator: r.operator || activeOperator.value || 'Dendi Setiawan'
  }
  showEditDrawer.value = true
}

const saveEditDrawer = async () => {
  if (!selectedRow.value || isSavingEdit.value) return
  isSavingEdit.value = true
  try {
    const formattedTanggalUpdate = formatDatetimeLocalToSikuta(editForm.value.tanggalUpdate)
    const formattedTanggalOpname = formatDatetimeLocalToSikuta(editForm.value.tanggalOpname)
    const res = await $fetch<{ sheetsPayload?: Record<string, any> }>('/api/opname/save', {
      method: 'POST',
      body: {
        fullEdit: true,
        ...editForm.value,
        tanggalUpdate: formattedTanggalUpdate,
        tanggalOpname: formattedTanggalOpname
      }
    })
    if (res?.sheetsPayload) {
      enqueueSheetsPush(res.sheetsPayload, `Edit Opname ${editForm.value.sku}`)
    }
    Object.assign(selectedRow.value, {
      sku: editForm.value.sku,
      gudang: editForm.value.gudang,
      blok: editForm.value.blok,
      sloc: editForm.value.sloc,
      jenis: editForm.value.jenis,
      diameter: editForm.value.diameter,
      kelas: editForm.value.kelas,
      totalStok: Number(editForm.value.totalStok || 0),
      tanggalUpdate: formattedTanggalUpdate,
      totalOpname: Number(editForm.value.totalOpname || 0),
      tanggalOpname: formattedTanggalOpname,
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
  await Promise.all([initStore(), loadMasterData()])
})
</script>
