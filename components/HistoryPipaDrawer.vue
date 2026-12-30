<template>
  <div
    class="fixed inset-0 z-[100] flex justify-end backdrop-blur-xs"
    :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
    @click.self="$emit('close')"
  >
    <div
      class="w-full h-full border-l flex flex-col shadow-2xl overflow-hidden transition-all"
      :class="selectedTrx ? 'max-w-5xl' : 'max-w-2xl'"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
    >
      <!-- TOP HEADER -->
      <div
        class="px-4 sm:px-5 pb-3 border-b flex items-center justify-between gap-3 flex-shrink-0"
        :style="{
          borderColor: 'var(--color-border-primary)',
          backgroundColor: 'var(--color-surface-elevated)',
          paddingTop: 'calc(0.75rem + env(safe-area-inset-top, 0px))'
        }"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <button
            @click="$emit('close')"
            type="button"
            class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            ✕
          </button>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h3 class="text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                History Pipa
              </h3>
              <span
                class="text-[11px] font-mono px-2 py-0.5 rounded-full flex-shrink-0"
                :style="{ backgroundColor: 'var(--color-badge-bg)', color: 'var(--color-badge-text)' }"
              >
                {{ displayedHistory.length }} transaksi
              </span>
            </div>
            <p class="text-[11px] font-mono truncate uppercase mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ item.name }} {{ item.sku }} (Gudang {{ item.gudang || 'A' }} Blok {{ item.blok || 'A1' }})
            </p>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-shrink-0">
          <NuxtLink
            :to="{
              path: '/cetak-kartu-stok',
              query: {
                sku: item.sku,
                gudang: item.gudang || 'A',
                blok: item.blok || 'A1',
                sloc: item.sloc || ''
              }
            }"
            @click="$emit('close')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer transition-all hover:opacity-95 active:scale-95"
            style="background: linear-gradient(135deg, #0f172a 0%, #334155 100%);"
            title="Cetak Kartu Stok Fisik untuk pipa ini"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span class="hidden sm:inline">Cetak Kartu Stok</span>
          </NuxtLink>
          <button type="button" @click="$emit('close')" class="btn-appsheet-cancel">Tutup</button>
        </div>
      </div>

      <!-- SPLIT VIEW BODY: LEFT LIST + RIGHT DETAIL / EDIT FORM -->
      <div class="flex-1 min-h-0 flex overflow-hidden">
        <!-- LEFT PANE: HISTORY LIST -->
        <div
          class="flex flex-col min-h-0 border-r"
          :class="selectedTrx ? 'hidden md:flex md:w-[46%] lg:w-[45%] flex-shrink-0' : 'flex-1'"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <!-- QUICK SEARCH -->
          <div
            class="px-4 py-2.5 border-b flex items-center gap-2 flex-shrink-0"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
          >
            <div class="relative flex-1">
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
                v-model="drawerSearch"
                type="text"
                placeholder="Cari keterangan, PT, dokumen, petugas..."
                class="w-full pl-8 pr-7 py-1.5 border rounded-full text-xs outline-none"
                :style="{
                  backgroundColor: 'var(--color-surface-elevated)',
                  borderColor: 'var(--color-border-primary)',
                  color: 'var(--color-text-primary)'
                }"
              />
              <button
                v-if="drawerSearch"
                type="button"
                @click="drawerSearch = ''"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs cursor-pointer"
                :style="{ color: 'var(--color-text-tertiary)' }"
              >
                ✕
              </button>
            </div>

            <!-- SORT BY TIME TOGGLE (TERBARU / TERLAMA) -->
            <button
              type="button"
              @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'"
              class="px-3 py-1.5 rounded-full border text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer transition-colors hover:border-red-400/70 flex-shrink-0"
              :style="{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border-primary)',
                color: 'var(--color-text-primary)'
              }"
              :title="sortOrder === 'desc' ? 'Urutan: Terbaru di atas (klik untuk Terlama dulu)' : 'Urutan: Terlama di atas seperti Kartu Stok (klik untuk Terbaru dulu)'"
            >
              <span>{{ sortOrder === 'desc' ? 'Terbaru ↓' : 'Terlama ↑' }}</span>
            </button>

            <span
              v-if="isLoadingFull"
              class="text-[11px] flex items-center gap-1.5 flex-shrink-0"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              <span class="w-3 h-3 rounded-full border-2 border-red-500 border-t-transparent animate-spin"></span>
              <span class="hidden sm:inline">Memuat...</span>
            </span>
          </div>

          <!-- CURRENT MONTH STOCK SUMMARY STRIP -->
          <div
            class="px-4 py-2.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
            :style="{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-secondary)'
            }"
          >
            <div class="min-w-0">
              <div class="text-[10px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                Stok Bulan Ini ({{ currentMonthSummary.label }})
              </div>
              <div class="text-[11px] mt-0.5 flex items-center gap-2 flex-wrap" :style="{ color: 'var(--color-text-secondary)' }">
                <span class="text-emerald-600 dark:text-emerald-400 font-semibold">+{{ currentMonthSummary.masuk.toLocaleString('id-ID') }}</span>
                <span>•</span>
                <span class="text-rose-600 dark:text-rose-400 font-semibold">-{{ currentMonthSummary.keluar.toLocaleString('id-ID') }}</span>
                <span class="text-[10px]" :style="{ color: 'var(--color-text-tertiary)' }">({{ currentMonthSummary.count }} trx bulan ini)</span>
              </div>
            </div>
            <div class="text-right flex-shrink-0">
              <div class="text-sm sm:text-base font-extrabold font-mono tabular-nums" :style="{ color: 'var(--color-text-primary)' }">
                {{ currentMonthSummary.totalStock.toLocaleString('id-ID') }} {{ item.unit || 'PC' }}
              </div>
              <div class="text-[10px]" :style="{ color: 'var(--color-text-tertiary)' }">
                Total Stok Saat Ini
              </div>
            </div>
          </div>

          <!-- LIST ITEMS (GROUPED BY MONTH WITH MONTHLY TOTAL HEADER AT TOP) -->
          <div class="flex-1 overflow-y-auto p-3.5 space-y-4 text-xs">
            <div
              v-if="isLoadingFull && displayedHistory.length === 0"
              class="border rounded-xl p-10 text-center space-y-2"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
            >
              <div class="w-5 h-5 mx-auto rounded-full border-2 border-red-500 border-t-transparent animate-spin"></div>
              <div>Mengambil seluruh riwayat transaksi dari database...</div>
            </div>

            <div
              v-else-if="groupedMonthlyHistory.length === 0"
              class="border rounded-xl p-10 text-center"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
            >
              Belum ada riwayat transaksi untuk material ini.
            </div>

            <div
              v-for="group in groupedMonthlyHistory"
              :key="group.key"
              class="space-y-2.5"
            >
              <!-- MONTHLY TOTAL STOCK SUMMARY HEADER (AT TOP OF EACH MONTH) -->
              <div
                class="px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3"
                style="background: linear-gradient(135deg, rgba(229,57,53,0.08) 0%, rgba(15,23,42,0.04) 100%); border-color: rgba(229,57,53,0.32);"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 font-bold text-xs" :style="{ color: 'var(--color-text-primary)' }">
                    <span>📅</span>
                    <span>Total Bulan {{ group.label }}</span>
                  </div>
                  <div class="text-[11px] mt-0.5 flex items-center gap-1.5 flex-wrap" :style="{ color: 'var(--color-text-tertiary)' }">
                    <span>{{ group.totalTrxCount }} trx</span>
                    <span>•</span>
                    <span class="text-emerald-600 dark:text-emerald-400 font-semibold">Masuk +{{ group.masuk.toLocaleString('id-ID') }}</span>
                    <span>•</span>
                    <span class="text-rose-600 dark:text-rose-400 font-semibold">Keluar -{{ group.keluar.toLocaleString('id-ID') }}</span>
                  </div>
                </div>
                <div class="text-right flex-shrink-0">
                  <div class="text-sm font-extrabold font-mono tabular-nums" style="color: #E53935;">
                    {{ group.endingStock.toLocaleString('id-ID') }} {{ item.unit || 'PC' }}
                  </div>
                  <div class="text-[10px] font-medium" :style="{ color: 'var(--color-text-tertiary)' }">
                    Stok Akhir {{ group.shortLabel }}
                  </div>
                </div>
              </div>

              <!-- TRANSACTION CARDS IN THIS MONTH -->
              <div
                v-for="trx in group.items"
                :key="trx.id"
                @click="selectTransaction(trx)"
                class="p-3.5 rounded-xl border space-y-2 cursor-pointer transition-all"
                :style="selectedTrx?.id === trx.id
                  ? {
                      borderColor: '#E53935',
                      backgroundColor: 'var(--color-accent-light)',
                      boxShadow: '0 0 0 1px rgba(229,57,53,0.35)'
                    }
                  : {
                      borderColor: 'var(--color-border-primary)',
                      backgroundColor: 'var(--color-surface-secondary)'
                    }"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                      {{ trx.notes || '-' }}
                    </div>
                    <div class="text-[11px] font-mono mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
                      {{ formatDate(trx.transaction_date || trx.created_at) }}
                    </div>
                  </div>
                  <StockDeltaBadge
                    :type="trx.transaction_type"
                    :value="getQty(trx)"
                    :unit="item.unit"
                    class="flex-shrink-0"
                  />
                </div>

                <div class="flex items-center justify-between gap-2 pt-2 border-t text-[11px]" :style="{ borderColor: 'var(--color-border-secondary)' }">
                  <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span class="truncate" :style="{ color: 'var(--color-text-tertiary)' }">
                      {{ trx.created_by || '-' }}
                    </span>
                    <span
                      v-if="trx.verifikasi_kasie"
                      class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                      :class="trx.verifikasi_kasie === 'SESUAI' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'"
                    >
                      Kasie: {{ trx.verifikasi_kasie }}
                    </span>
                    <span
                      v-if="trx.verifikasi_kadep"
                      class="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                      :class="trx.verifikasi_kadep === 'SESUAI' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'"
                    >
                      Kadep: {{ trx.verifikasi_kadep }}
                    </span>
                  </div>

                  <button
                    type="button"
                    @click.stop="openEditFromRow(trx)"
                    class="p-1 rounded-md hover:bg-black/10 transition-colors cursor-pointer flex-shrink-0"
                    :style="{ color: 'var(--color-text-secondary)' }"
                    title="Edit Full Transaksi"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT PANE: DETAIL VIEW / EDIT FULL / VERIFIKASI KASIE / VERIFIKASI KADEP -->
        <div
          v-if="selectedTrx"
          class="flex-1 min-w-0 flex flex-col min-h-0"
          :style="{ backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <!-- ====== MODE 1: DETAIL VIEW (GAMBAR 1) ====== -->
          <template v-if="panelMode === 'DETAIL'">
            <!-- DETAIL HEADER -->
            <div
              class="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2 flex-shrink-0"
              :style="{ borderColor: 'var(--color-border-primary)' }"
            >
              <div class="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  @click="selectedTrx = null"
                  class="md:hidden px-2 py-1 rounded-lg border text-xs cursor-pointer flex-shrink-0"
                  :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
                >
                  ← List
                </button>
                <span class="font-mono text-xs sm:text-sm font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                  {{ selectedTrx.transaction_date || selectedTrx.created_at || selectedTrx.id }}
                </span>
              </div>

              <div class="flex items-center gap-2 flex-shrink-0">
                <button
                  v-if="!isGuest"
                  type="button"
                  @click="handleDeleteTransaction"
                  :disabled="isSaving"
                  class="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors hover:bg-rose-500/10"
                  style="border-color: rgba(229,57,53,0.45); color: #E53935;"
                  title="Hapus Transaksi"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>

                <button
                  v-if="!isGuest"
                  type="button"
                  @click="startEditFull"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                  style="background-color: #E53935;"
                >
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>Edit Full</span>
                </button>

                <button
                  type="button"
                  @click="selectedTrx = null"
                  class="hidden md:flex w-7 h-7 rounded-lg items-center justify-center cursor-pointer hover:bg-black/5"
                  :style="{ color: 'var(--color-text-tertiary)' }"
                  title="Tutup detail"
                >
                  ✕
                </button>
              </div>
            </div>

            <!-- DETAIL BODY -->
            <div class="flex-1 overflow-y-auto p-5 space-y-5">
              <!-- ACTION CIRCLES: EDIT VERIFIKASI KASIE & KADEP (HIDDEN FOR GUEST) -->
              <div v-if="!isGuest" class="flex items-start gap-6 pb-4 border-b" :style="{ borderColor: 'var(--color-border-secondary)' }">
                <button
                  type="button"
                  @click="startEditKasie"
                  class="flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  <span
                    class="w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform"
                    style="background-color: #E53935;"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  <span class="text-[11px] font-medium text-center leading-tight" :style="{ color: 'var(--color-text-secondary)' }">
                    Edit Verifikasi<br>Kasie
                  </span>
                </button>

                <button
                  type="button"
                  @click="startEditKadep"
                  class="flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  <span
                    class="w-10 h-10 rounded-full text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform"
                    style="background-color: #E53935;"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </span>
                  <span class="text-[11px] font-medium text-center leading-tight" :style="{ color: 'var(--color-text-secondary)' }">
                    Edit Verifikasi<br>Kadep
                  </span>
                </button>
              </div>

              <!-- DETAIL FIELDS -->
              <div class="space-y-3.5 text-sm">
                <div>
                  <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Tanggal</div>
                  <div class="font-medium mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                    {{ formatDate(selectedTrx.transaction_date || selectedTrx.created_at) }}
                  </div>
                </div>

                <div>
                  <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Keterangan</div>
                  <div class="font-medium mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                    {{ selectedTrx.notes || '-' }}
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Masuk</div>
                    <div class="font-mono font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                      {{ getMasukVal(selectedTrx) }}
                    </div>
                  </div>
                  <div>
                    <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Keluar</div>
                    <div class="font-mono font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                      {{ getKeluarVal(selectedTrx) }}
                    </div>
                  </div>
                </div>

                <div>
                  <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Petugas</div>
                  <div class="font-medium mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                    {{ selectedTrx.created_by || '-' }}
                  </div>
                </div>

                <div>
                  <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Kode Material</div>
                  <div class="font-mono text-xs sm:text-sm font-semibold mt-0.5 uppercase" :style="{ color: 'var(--color-text-primary)' }">
                    {{ item.name }} {{ selectedTrx.kode_material || item.sku }}
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-4">
                  <div>
                    <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Gudang</div>
                    <div class="font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                      {{ selectedTrx.gudang || item.gudang || '-' }}
                    </div>
                  </div>
                  <div>
                    <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Blok</div>
                    <div class="font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                      {{ selectedTrx.blok || item.blok || '-' }}
                    </div>
                  </div>
                  <div>
                    <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">SLOC</div>
                    <div class="font-mono font-semibold mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                      {{ selectedTrx.sloc || item.sloc || '-' }}
                    </div>
                  </div>
                </div>

                <div>
                  <div class="text-xs mb-1" :style="{ color: 'var(--color-text-tertiary)' }">Perubahan Stok</div>
                  <StockDeltaBadge
                    :type="selectedTrx.transaction_type"
                    :value="getQty(selectedTrx)"
                    :unit="item.unit"
                    size="md"
                  />
                </div>

                <div>
                  <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Nomor Dokumen</div>
                  <div class="font-mono font-medium mt-0.5" :style="{ color: 'var(--color-text-primary)' }">
                    {{ selectedTrx.reference_number || '-' }}
                  </div>
                </div>

                <div v-if="selectedTrx.gambar">
                  <div class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">Gambar (Link Drive)</div>
                  <a
                    :href="selectedTrx.gambar"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline break-all"
                  >
                    {{ selectedTrx.gambar }}
                  </a>
                </div>

                <!-- VERIFIKASI KASIE & KADEP SUMMARY -->
                <div class="pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3" :style="{ borderColor: 'var(--color-border-secondary)' }">
                  <div class="p-3 rounded-xl border space-y-1" :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }">
                    <div class="text-[11px] font-semibold uppercase tracking-wider" :style="{ color: 'var(--color-text-tertiary)' }">
                      Verifikasi Kasie
                    </div>
                    <div>
                      <span
                        v-if="selectedTrx.verifikasi_kasie"
                        class="inline-block px-2 py-0.5 rounded-full text-xs font-semibold"
                        :class="selectedTrx.verifikasi_kasie === 'SESUAI'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'"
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
                        :class="selectedTrx.verifikasi_kadep === 'SESUAI'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'"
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
              </div>
            </div>
          </template>

          <!-- ====== MODE 2: EDIT FULL FORM (GAMBAR 2) ====== -->
          <template v-else-if="panelMode === 'EDIT_FULL'">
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
                  {{ fullForm.tanggal || selectedTrx.id }}
                </span>
              </div>
              <div class="flex items-center gap-2 flex-shrink-0">
                <button type="button" @click="panelMode = 'DETAIL'" class="btn-appsheet-cancel">Cancel</button>
                <button
                  type="button"
                  @click="submitEditFull"
                  :disabled="isSaving"
                  class="btn-appsheet-save disabled:opacity-60"
                >
                  {{ isSaving ? 'Menyimpan...' : 'Save' }}
                </button>
              </div>
            </div>

            <div class="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
              <!-- Tanggal -->
              <div class="space-y-1">
                <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                  Tanggal &amp; Jam <span class="text-red-500">*</span>
                </label>
                <input v-model="fullForm.tanggal" type="datetime-local" class="appsheet-input font-mono" />
              </div>

              <!-- Keterangan -->
              <div class="space-y-1">
                <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                  Keterangan <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="fullForm.keterangan"
                  type="text"
                  list="history-customer-datalist"
                  class="appsheet-input"
                  placeholder="Pilih PT / Customer atau tulis keterangan..."
                />
                <datalist id="history-customer-datalist">
                  <option v-for="c in customerNames" :key="c" :value="c" />
                </datalist>
              </div>

              <!-- Masuk -->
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

              <!-- Keluar -->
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

              <!-- Nomor Dokumen -->
              <div class="space-y-1">
                <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                  Nomor Dokumen <span class="text-red-500">*</span>
                </label>
                <input v-model="fullForm.nomor_dokumen" type="text" class="appsheet-input font-mono" placeholder="Contoh: 918/SJAG" />
              </div>

              <!-- Petugas -->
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

              <!-- Gambar (Kamera / Galeri) -->
              <div class="space-y-1.5">
                <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                  Gambar
                </label>

                <input
                  ref="editFullFileInput"
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="onEditFullImagePicked"
                />

                <div
                  v-if="editFullImagePreview"
                  class="relative border rounded-xl overflow-hidden p-2 flex items-center justify-between gap-3"
                  :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <img :src="editFullImagePreview" alt="Preview Gambar" class="w-16 h-16 rounded-lg object-cover border flex-shrink-0" :style="{ borderColor: 'var(--color-border-primary)' }" />
                    <div class="min-w-0">
                      <div class="text-xs font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                        {{ editFullFileName || 'Foto terpilih' }}
                      </div>
                      <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                        Ketuk Ganti untuk ambil foto / pilih galeri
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
                  <span class="text-[11px] font-medium px-3 truncate max-w-full">
                    {{ fullForm.gambar ? 'Foto tersimpan • Ketuk untuk ganti' : 'Ambil Foto / Pilih dari Galeri' }}
                  </span>
                </button>
              </div>

              <!-- Kode Material -->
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

              <!-- Gudang -->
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

              <!-- Blok -->
              <div class="space-y-1">
                <label class="block text-xs font-semibold" :style="{ color: 'var(--color-text-secondary)' }">
                  Blok <span class="text-red-500">*</span>
                </label>
                <select v-model="fullForm.blok" class="appsheet-input font-mono">
                  <option v-for="b in ALL_BLOKS" :key="b" :value="b">{{ b }}</option>
                </select>
              </div>
            </div>
          </template>

          <!-- ====== MODE 3: EDIT VERIFIKASI KASIE (GAMBAR 3) ====== -->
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
                <p v-if="verifError" class="text-xs text-red-500 flex items-center gap-1">
                  <span>!</span>
                  <span>{{ verifError }}</span>
                </p>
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

          <!-- ====== MODE 4: EDIT VERIFIKASI KADEP (GAMBAR 4) ====== -->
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
                <p v-if="verifError" class="text-xs text-red-500 flex items-center gap-1">
                  <span>!</span>
                  <span>{{ verifError }}</span>
                </p>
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
    </div>

    <!-- MODERN DELETE CONFIRMATION MODAL -->
    <ConfirmDeleteModal
      :open="showDeleteConfirm"
      title="Hapus Transaksi Ini?"
      message="Transaksi yang dihapus akan dibatalkan dari riwayat pipa dan saldo stok gudang akan otomatis disesuaikan."
      :item-title="selectedTrx ? `${selectedTrx.kode_material || item.sku} • GD ${selectedTrx.gudang || item.gudang} Blok ${selectedTrx.blok || item.blok}` : ''"
      :item-subtitle="selectedTrx ? `${selectedTrx.notes || '-'} (${formatDate(selectedTrx.transaction_date || selectedTrx.created_at)})` : ''"
      note="Perubahan ini juga otomatis disinkronkan ke Rekap Muatan & Kartu Stok."
      confirm-label="Ya, Hapus Transaksi"
      :loading="isSaving"
      @cancel="showDeleteConfirm = false"
      @confirm="confirmDeleteTransaction"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { InventoryItem, StockTransaction } from '~/types/inventory'
import { ALL_BLOKS, useMasterData } from '~/composables/useMasterData'
import { useOperator } from '~/composables/useOperator'
import { useWarehouse } from '~/composables/useWarehouse'
import { useToast } from '~/composables/useToast'
import { useSheetsQueue } from '~/composables/useSheetsQueue'
import { parseSikutaTimestamp, formatSikutaDateTime, matchesSmartSearch, sikutaDateToDatetimeLocal, formatDatetimeLocalToSikuta } from '~/utils/dateSort'

const props = defineProps<{
  item: InventoryItem
  history: StockTransaction[]
}>()

defineEmits<{
  (e: 'close'): void
}>()

const { masterProducts, masterCustomers, loadMasterData } = useMasterData()
const { operators, isGuest } = useOperator()
const { scheduleSilentSync } = useWarehouse()
const { showSuccess, showError } = useToast()
const { enqueueSheetsPush } = useSheetsQueue()

const fullHistory = ref<StockTransaction[]>([])
const isLoadingFull = ref(false)
const isSaving = ref(false)
const drawerSearch = ref('')
const sortOrder = ref<'desc' | 'asc'>('desc')

const selectedTrx = ref<StockTransaction | null>(null)
const panelMode = ref<'DETAIL' | 'EDIT_FULL' | 'EDIT_KASIE' | 'EDIT_KADEP'>('DETAIL')
const verifError = ref('')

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
const editFullFileName = ref('')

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
  editFullFileName.value = file.name
}

const clearEditFullImage = () => {
  if (editFullImagePreview.value) {
    URL.revokeObjectURL(editFullImagePreview.value)
    editFullImagePreview.value = null
  }
  editFullFileName.value = ''
  fullForm.value.gambar = ''
  if (editFullFileInput.value) editFullFileInput.value.value = ''
}

const verifForm = ref({
  status: '',
  komentar: ''
})

const customerNames = computed(() => masterCustomers.value.filter(Boolean))
const operatorNames = computed(() => operators.map(o => o.name).filter(Boolean))

const fetchCompletePipeHistory = async () => {
  if (!props.item?.sku) return
  isLoadingFull.value = true
  try {
    const res = await $fetch<{ transactions: StockTransaction[] }>('/api/transactions/by-item', {
      query: {
        sku: props.item.sku,
        gudang: props.item.gudang || '',
        blok: props.item.blok || ''
      }
    })
    if (Array.isArray(res?.transactions)) {
      fullHistory.value = res.transactions
      if (selectedTrx.value) {
        const refreshed = res.transactions.find(t => t.id === selectedTrx.value?.id)
        if (refreshed) selectedTrx.value = refreshed
      }
    }
  } catch {
    // Fallback to prop history if offline
  } finally {
    isLoadingFull.value = false
  }
}

watch(
  () => [props.item?.sku, props.item?.gudang, props.item?.blok],
  () => {
    fullHistory.value = []
    selectedTrx.value = null
    panelMode.value = 'DETAIL'
    fetchCompletePipeHistory()
  }
)

onMounted(() => {
  loadMasterData()
  fetchCompletePipeHistory()
})

const mergedHistory = computed(() => {
  const byId = new Map<string, StockTransaction>()
  for (const t of props.history || []) {
    byId.set(t.id, t)
  }
  for (const t of fullHistory.value) {
    byId.set(t.id, t)
  }
  return Array.from(byId.values()).sort((a, b) => {
    const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
    const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
    const diff = sortOrder.value === 'desc' ? tb - ta : ta - tb
    if (diff !== 0) return diff
    return sortOrder.value === 'desc'
      ? String(b.id || '').localeCompare(String(a.id || ''))
      : String(a.id || '').localeCompare(String(b.id || ''))
  })
})

const displayedHistory = computed(() => {
  return mergedHistory.value.filter(t =>
    matchesSmartSearch(drawerSearch.value, [
      t.reference_number,
      t.transaction_number,
      t.notes,
      t.created_by,
      t.transaction_date,
      t.created_at,
      t.verifikasi_kasie,
      t.verifikasi_kadep
    ])
  )
})

const getQty = (trx: StockTransaction) => {
  return trx.items?.reduce((sum, l) => sum + Number(l.quantity || 0), 0) || 0
}

const getMasukVal = (trx: StockTransaction) => {
  if (trx.masuk !== undefined && trx.masuk !== null) return Number(trx.masuk)
  return trx.transaction_type === 'IN' ? getQty(trx) : 0
}

const getKeluarVal = (trx: StockTransaction) => {
  if (trx.keluar !== undefined && trx.keluar !== null) return Number(trx.keluar)
  return trx.transaction_type === 'OUT' ? getQty(trx) : 0
}

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]
const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
]

const getMonthMeta = (trx: StockTransaction) => {
  const ts = parseSikutaTimestamp(trx.transaction_date) || parseSikutaTimestamp(trx.created_at)
  if (!ts) {
    return { key: 'unknown', label: 'Tanpa Tanggal', shortLabel: '-' }
  }
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = d.getMonth()
  return {
    key: `${y}-${String(m + 1).padStart(2, '0')}`,
    label: `${MONTH_NAMES_ID[m]} ${y}`,
    shortLabel: `${MONTH_SHORT_ID[m]} ${y}`
  }
}

// Hitung stok akhir tiap bulan secara kronologis dari transaksi paling awal -> terbaru
const monthlyStatsMap = computed(() => {
  const asc = [...mergedHistory.value].sort((a, b) => {
    const ta = parseSikutaTimestamp(a.transaction_date) || parseSikutaTimestamp(a.created_at)
    const tb = parseSikutaTimestamp(b.transaction_date) || parseSikutaTimestamp(b.created_at)
    if (ta !== tb) return ta - tb
    return String(a.id || '').localeCompare(String(b.id || ''))
  })

  const map = new Map<string, {
    key: string
    label: string
    shortLabel: string
    masuk: number
    keluar: number
    count: number
    endingStock: number
  }>()

  let runningStock = 0
  for (const t of asc) {
    const meta = getMonthMeta(t)
    const masuk = getMasukVal(t)
    const keluar = getKeluarVal(t)
    runningStock += masuk - keluar

    const existing = map.get(meta.key)
    if (existing) {
      existing.masuk += masuk
      existing.keluar += keluar
      existing.count += 1
      existing.endingStock = runningStock
    } else {
      map.set(meta.key, {
        key: meta.key,
        label: meta.label,
        shortLabel: meta.shortLabel,
        masuk,
        keluar,
        count: 1,
        endingStock: runningStock
      })
    }
  }
  return map
})

const currentMonthSummary = computed(() => {
  const now = new Date()
  const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const label = `${MONTH_NAMES_ID[now.getMonth()]} ${now.getFullYear()}`
  const stat = monthlyStatsMap.value.get(key)

  // Ambil total stok saat ini (dari akumulasi kronologis terbaru, fallback ke item.current_stock)
  let latestStock = Number(props.item?.current_stock || 0)
  const keysAsc = Array.from(monthlyStatsMap.value.keys()).sort()
  if (keysAsc.length > 0) {
    const lastEntry = monthlyStatsMap.value.get(keysAsc[keysAsc.length - 1])
    if (lastEntry) latestStock = lastEntry.endingStock
  }

  return {
    label,
    masuk: stat?.masuk || 0,
    keluar: stat?.keluar || 0,
    count: stat?.count || 0,
    totalStock: stat ? stat.endingStock : latestStock
  }
})

const groupedMonthlyHistory = computed(() => {
  const groups: Array<{
    key: string
    label: string
    shortLabel: string
    items: StockTransaction[]
    masuk: number
    keluar: number
    totalTrxCount: number
    endingStock: number
  }> = []
  const byKey = new Map<string, typeof groups[number]>()

  for (const trx of displayedHistory.value) {
    const meta = getMonthMeta(trx)
    let grp = byKey.get(meta.key)
    if (!grp) {
      const stat = monthlyStatsMap.value.get(meta.key)
      grp = {
        key: meta.key,
        label: meta.label,
        shortLabel: meta.shortLabel,
        items: [],
        masuk: stat?.masuk || 0,
        keluar: stat?.keluar || 0,
        totalTrxCount: stat?.count || 0,
        endingStock: stat?.endingStock ?? Number(props.item?.current_stock || 0)
      }
      byKey.set(meta.key, grp)
      groups.push(grp)
    }
    grp.items.push(trx)
  }

  return groups
})

const formatDate = (val?: string) => {
  return formatSikutaDateTime(val, true)
}

const selectTransaction = (trx: StockTransaction) => {
  selectedTrx.value = trx
  panelMode.value = 'DETAIL'
  verifError.value = ''
}

const startEditFull = () => {
  if (!selectedTrx.value) return
  if (editFullImagePreview.value) {
    URL.revokeObjectURL(editFullImagePreview.value)
    editFullImagePreview.value = null
  }
  editFullFileName.value = ''
  const t = selectedTrx.value
  fullForm.value = {
    tanggal: sikutaDateToDatetimeLocal(t.transaction_date || t.created_at),
    keterangan: t.notes || '',
    masuk: getMasukVal(t),
    keluar: getKeluarVal(t),
    nomor_dokumen: t.reference_number && t.reference_number !== '-' ? t.reference_number : '',
    petugas: t.created_by || '',
    gambar: t.gambar || '',
    kode_material: t.kode_material || props.item.sku || '',
    gudang: (t.gudang || props.item.gudang || 'A').toUpperCase(),
    blok: (t.blok || props.item.blok || 'A1').toUpperCase()
  }
  panelMode.value = 'EDIT_FULL'
}

const openEditFromRow = (trx: StockTransaction) => {
  selectedTrx.value = trx
  startEditFull()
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
    const res = await $fetch<{ sheetsPayload?: Record<string, any> }>(`/api/transactions/${encodeURIComponent(selectedTrx.value.id)}`, {
      method: 'PATCH',
      body: {
        mode: 'FULL',
        ...fullForm.value,
        tanggal: formatDatetimeLocalToSikuta(fullForm.value.tanggal)
      }
    })
    if (res?.sheetsPayload) {
      enqueueSheetsPush(res.sheetsPayload, 'Edit transaksi')
    }
    showSuccess('Perubahan transaksi tersimpan! Sinkron Sheets berjalan di latar belakang.')
    panelMode.value = 'DETAIL'
    await fetchCompletePipeHistory()
    scheduleSilentSync(400)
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
    const res = await $fetch<{ sheetsPayload?: Record<string, any> }>(`/api/transactions/${encodeURIComponent(selectedTrx.value.id)}`, {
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
    if (res?.sheetsPayload) {
      enqueueSheetsPush(res.sheetsPayload, `Verifikasi ${role}`)
    }
    showSuccess(`Verifikasi ${role === 'KASIE' ? 'Kasie' : 'Kadep'} (${verifForm.value.status}) tersimpan!`)
    panelMode.value = 'DETAIL'
    await fetchCompletePipeHistory()
    scheduleSilentSync(400)
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menyimpan verifikasi.')
  } finally {
    isSaving.value = false
  }
}

const showDeleteConfirm = ref(false)

const handleDeleteTransaction = () => {
  if (!selectedTrx.value || isSaving.value) return
  showDeleteConfirm.value = true
}

const confirmDeleteTransaction = async () => {
  if (!selectedTrx.value) return
  isSaving.value = true
  try {
    const idToDelete = selectedTrx.value.id
    const res = await $fetch<{ sheetsPayload?: Record<string, any> }>(`/api/transactions/${encodeURIComponent(idToDelete)}`, {
      method: 'DELETE'
    })
    if (res?.sheetsPayload) {
      enqueueSheetsPush(res.sheetsPayload, 'Hapus transaksi')
    }
    showDeleteConfirm.value = false
    fullHistory.value = fullHistory.value.filter(t => t.id !== idToDelete)
    selectedTrx.value = null
    panelMode.value = 'DETAIL'
    showSuccess('Transaksi terhapus! Sinkron Sheets berjalan di latar belakang.')
    scheduleSilentSync(400)
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menghapus transaksi.')
  } finally {
    isSaving.value = false
  }
}
</script>
