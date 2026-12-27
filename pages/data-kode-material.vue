<template>
  <div class="flex-1 flex flex-col min-h-0" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER (NORMAL MODE) -->
    <div
      v-if="!isSelectMode"
      class="min-h-14 px-4 sm:px-6 py-2 border-b flex flex-wrap items-center justify-between flex-shrink-0 gap-3"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <div class="flex items-center gap-2.5">
        <h2 class="text-base font-bold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
          Data Kode Material
        </h2>
        <span
          class="text-xs px-2.5 py-0.5 rounded-full font-semibold"
          style="background-color: rgba(229, 57, 53, 0.1); color: #dc2626;"
        >
          {{ filteredMaterials.length }} kode
        </span>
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
            placeholder="Cari kode produk, jenis, ukuran, class, deskripsi..."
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

        <!-- SELECT ITEMS ICON BUTTON (TOP RIGHT) -->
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
          {{ selectedCodes.length }} Selected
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
          v-if="selectedCodes.length > 0"
          type="button"
          @click="exportSelectedMaterialsCsv"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer hover:border-emerald-500/60"
          :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
        >
          <span>Export</span>
        </button>
        <button
          type="button"
          :disabled="selectedCodes.length === 0"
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

    <!-- FILTER BAR: JENIS PIPA + CLASS (toggleable via funnel icon) -->
    <div
      v-if="showFilters && !isSelectMode"
      class="px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center gap-2 flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-secondary)' }"
    >
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          v-for="j in jenisFilterOptions"
          :key="j"
          type="button"
          @click="selectedJenis = j"
          class="px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer"
          :style="selectedJenis === j
            ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
            : { backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
        >
          {{ j }}
        </button>
      </div>

      <select
        v-model="selectedClass"
        class="px-3 py-1 rounded-full text-xs font-medium border outline-none cursor-pointer"
        :style="{
          backgroundColor: 'var(--color-surface-elevated)',
          borderColor: 'var(--color-border-primary)',
          color: 'var(--color-text-primary)'
        }"
      >
        <option value="Semua">Semua Class</option>
        <option v-for="c in classFilterOptions" :key="c" :value="c">{{ c }}</option>
      </select>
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

    <!-- MAIN CONTENT: TABLE (GAMBAR 1) + SPLIT VIEW DETAIL (GAMBAR 2) -->
    <div
      ref="splitContainerRef"
      class="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden p-4 sm:p-6"
      :class="{ 'select-none': isResizing, 'gap-5': !selectedMaterial }"
    >
      <!-- LEFT: TABLE -->
      <div
        class="flex flex-col min-h-0 min-w-0"
        :class="selectedMaterial
          ? 'hidden lg:flex lg:flex-shrink-0 pr-1'
          : 'flex-1'"
        :style="selectedMaterial ? { width: `${leftPaneWidth}%` } : undefined"
      >
        <!-- DESKTOP TABLE -->
        <div class="hidden md:flex flex-col flex-1 min-h-0 border rounded-2xl overflow-hidden surface-card">
          <div class="flex-1 min-h-0 overflow-auto">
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
                  <th class="py-3 px-4">Kode Produk</th>
                  <th class="py-3 px-4">Nama Mudah</th>
                  <th class="py-3 px-4">Jenis</th>
                  <th class="py-3 px-4">Deskripsi</th>
                  <th class="py-3 px-4">Ukuran</th>
                  <th class="py-3 px-4">Class</th>
                  <th class="py-3 px-4">Diameter</th>
                  <th class="py-3 px-2"></th>
                </tr>
              </thead>
              <tbody :style="{ color: 'var(--color-text-secondary)' }">
                <tr
                  v-for="mat in filteredMaterials"
                  :key="mat.kodeProduk"
                  @click="isSelectMode ? toggleSelectCode(mat.kodeProduk) : (selectedKode = mat.kodeProduk)"
                  class="transition-colors border-b cursor-pointer"
                  :style="selectedMaterial?.kodeProduk === mat.kodeProduk || selectedCodes.includes(mat.kodeProduk)
                    ? { backgroundColor: 'rgba(229, 57, 53, 0.12)', borderColor: 'var(--color-table-divider)' }
                    : { borderColor: 'var(--color-table-divider)' }"
                  @mouseenter="selectedMaterial?.kodeProduk !== mat.kodeProduk && !selectedCodes.includes(mat.kodeProduk) ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'var(--color-table-row-hover)') : null"
                  @mouseleave="selectedMaterial?.kodeProduk !== mat.kodeProduk && !selectedCodes.includes(mat.kodeProduk) ? (($event.currentTarget as HTMLElement).style.backgroundColor = 'transparent') : null"
                >
                  <td v-if="isSelectMode && !isGuest" class="py-2.5 pl-4 pr-2" @click.stop>
                    <input
                      type="checkbox"
                      :checked="selectedCodes.includes(mat.kodeProduk)"
                      @change="toggleSelectCode(mat.kodeProduk)"
                      class="w-4 h-4 accent-red-600 cursor-pointer align-middle"
                    />
                  </td>
                  <td class="py-2.5 px-4 font-mono font-bold text-[12px]" :style="{ color: 'var(--color-text-primary)' }">
                    {{ mat.kodeProduk }}
                  </td>
                  <td class="py-2.5 px-4 font-semibold max-w-[260px] truncate" :style="{ color: 'var(--color-text-primary)' }" :title="mat.namaMudah">
                    {{ mat.namaMudah }}
                  </td>
                  <td class="py-2.5 px-4">
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold" :style="{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' }">
                      {{ mat.jenis }}
                    </span>
                  </td>
                  <td class="py-2.5 px-4 max-w-[220px] truncate" :title="mat.deskripsi">{{ mat.deskripsi }}</td>
                  <td class="py-2.5 px-4 font-mono font-semibold">{{ mat.ukuran }}</td>
                  <td class="py-2.5 px-4">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide" style="background-color: rgba(37, 99, 235, 0.1); color: #2563eb;">
                      {{ mat.kelas }}
                    </span>
                  </td>
                  <td class="py-2.5 px-4 font-mono">{{ mat.diameter }}</td>
                  <td class="py-2.5 px-2 text-right" :style="{ color: 'var(--color-text-tertiary)' }">&gt;</td>
                </tr>

                <tr v-if="filteredMaterials.length === 0">
                  <td :colspan="isSelectMode && !isGuest ? 9 : 8" class="py-10 text-center text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
                    Tidak ada kode material yang cocok.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- MOBILE CARD LIST -->
        <div class="md:hidden flex-1 min-h-0 overflow-y-auto space-y-3 pb-20">
          <div
            v-if="isSelectMode && !isGuest && filteredMaterials.length > 0"
            class="flex items-center justify-between px-3 py-2 rounded-xl border text-xs"
            :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
          >
            <label class="inline-flex items-center gap-2 font-semibold cursor-pointer" :style="{ color: 'var(--color-text-primary)' }">
              <input
                type="checkbox"
                :checked="isAllSelected"
                :indeterminate.prop="isPartiallySelected"
                @change="toggleSelectAll"
                class="w-4 h-4 accent-red-600 cursor-pointer"
              />
              <span>Pilih Semua ({{ filteredMaterials.length }})</span>
            </label>
            <span v-if="selectedCodes.length > 0" class="font-bold text-red-600">{{ selectedCodes.length }} dipilih</span>
          </div>

          <button
            v-for="mat in filteredMaterials"
            :key="mat.kodeProduk"
            type="button"
            @click="isSelectMode ? toggleSelectCode(mat.kodeProduk) : (selectedKode = mat.kodeProduk)"
            class="w-full text-left border rounded-2xl p-4 space-y-2 surface-card cursor-pointer active:scale-[0.99] transition-all"
            :style="{
              borderColor: selectedCodes.includes(mat.kodeProduk) ? '#E53935' : 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-elevated)'
            }"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <input
                  v-if="isSelectMode && !isGuest"
                  type="checkbox"
                  :checked="selectedCodes.includes(mat.kodeProduk)"
                  @click.stop
                  @change="toggleSelectCode(mat.kodeProduk)"
                  class="w-4 h-4 accent-red-600 cursor-pointer flex-shrink-0"
                />
                <span class="font-mono text-xs font-bold truncate" :style="{ color: 'var(--color-text-primary)' }">{{ mat.kodeProduk }}</span>
              </div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex-shrink-0" style="background-color: rgba(37, 99, 235, 0.1); color: #2563eb;">{{ mat.kelas }}</span>
            </div>
            <div class="text-xs font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ mat.namaMudah }}</div>
            <div class="flex items-center gap-1.5 text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
              <span class="px-2 py-0.5 rounded-md font-medium" :style="{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)' }">{{ mat.jenis }}</span>
              <span>•</span>
              <span class="font-mono font-semibold">{{ mat.ukuran }}</span>
            </div>
          </button>
        </div>
      </div>

      <!-- VERTICAL RESIZER -->
      <div
        v-if="selectedMaterial"
        @mousedown.prevent="startResize"
        @touchstart.prevent="startResize"
        @dblclick="resetSplitWidth"
        class="hidden lg:flex w-4 flex-shrink-0 cursor-col-resize items-center justify-center group select-none"
        title="Geser kiri/kanan untuk ubah ukuran (klik 2x untuk reset)"
      >
        <div
          class="w-1 h-14 rounded-full transition-all group-hover:h-20"
          :style="{ backgroundColor: isResizing ? '#E53935' : 'var(--color-border-primary)' }"
        ></div>
      </div>

      <!-- RIGHT: DETAIL PANEL (GAMBAR 2) -->
      <div
        v-if="selectedMaterial"
        class="flex-1 min-w-0 lg:min-w-[300px] min-h-0 border rounded-lg flex flex-col overflow-hidden surface-card shadow-xs"
        :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
      >
        <!-- HEADER WITH DELETE, EDIT, PREV/NEXT, CLOSE -->
        <div
          class="px-4 sm:px-5 py-3 border-b flex items-center justify-between gap-2 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center gap-2 min-w-0">
            <button
              @click="selectedKode = null"
              type="button"
              class="lg:hidden px-2 py-1 rounded border text-xs cursor-pointer"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              ← Kembali
            </button>
            <h3 class="text-xs sm:text-sm font-semibold truncate uppercase" :style="{ color: 'var(--color-text-primary)' }">
              {{ selectedMaterial.namaMudah }}
            </h3>
          </div>

          <div class="flex items-center gap-1.5 flex-shrink-0">
            <button
              v-if="!isGuest"
              @click="deleteMaterial(selectedMaterial.kodeProduk)"
              type="button"
              class="w-8 h-8 rounded border flex items-center justify-center cursor-pointer hover:bg-red-50/40"
              :style="{ borderColor: '#fca5a5', color: '#E53935' }"
              title="Hapus Material"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>

            <button
              v-if="!isGuest"
              @click="openEditForm(selectedMaterial)"
              type="button"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded font-medium text-xs text-white cursor-pointer hover:opacity-90"
              style="background-color: #E53935;"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Edit</span>
            </button>

            <button
              @click="navigateMaterial(-1)"
              type="button"
              class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-secondary)' }"
              title="Sebelumnya"
            >
              ‹
            </button>
            <button
              @click="navigateMaterial(1)"
              type="button"
              class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-secondary)' }"
              title="Berikutnya"
            >
              ›
            </button>
            <button
              @click="selectedKode = null"
              type="button"
              class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-tertiary)' }"
              title="Tutup"
            >
              ✕
            </button>
          </div>
        </div>

        <!-- DETAIL FIELDS (GAMBAR 2) -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs sm:text-sm">
          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Nama Mudah</div>
            <div class="font-medium uppercase" :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.namaMudah }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Kode Produk</div>
            <div class="font-mono" :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.kodeProduk }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Jenis</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.jenis }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Deskripsi</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.deskripsi }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Ukuran</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.ukuran }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Class</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.kelas }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Diameter</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.diameter }}</div>
          </div>

          <div>
            <div class="text-xs mb-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Pengerjaan</div>
            <div :style="{ color: 'var(--color-text-primary)' }">{{ selectedMaterial.pengerjaan }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- SLIDE-OVER EDIT / CREATE FORM DRAWER (GAMBAR 3) -->
    <div v-if="showEditDrawer" class="fixed inset-0 z-50 flex justify-end backdrop-blur-xs" :style="{ backgroundColor: 'var(--color-surface-overlay)' }">
      <div
        class="w-full max-w-xl h-full border-l flex flex-col shadow-2xl overflow-hidden"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <!-- DRAWER HEADER -->
        <div
          class="px-5 py-3.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <button
              @click="showEditDrawer = false"
              type="button"
              class="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-secondary)' }"
            >
              ✕
            </button>
            <h3 class="text-sm font-semibold truncate uppercase" :style="{ color: 'var(--color-text-primary)' }">
              {{ isCreating ? 'Tambah Kode Material Baru' : formState.namaMudah }}
            </h3>
          </div>

          <div class="flex items-center gap-2 flex-shrink-0">
            <button type="button" @click="showEditDrawer = false" class="btn-appsheet-cancel">Cancel</button>
            <button type="button" @click="saveForm" class="btn-appsheet-save">Save</button>
          </div>
        </div>

        <!-- DRAWER FORM BODY -->
        <form @submit.prevent="saveForm" class="flex-1 overflow-y-auto p-6 space-y-5 text-xs sm:text-sm">
          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Kode Produk<span style="color: #E53935;">*</span>
            </label>
            <input
              v-model="formState.kodeProduk"
              type="text"
              required
              :disabled="!isCreating"
              placeholder="Contoh: G1B03NBC0600-06000"
              class="w-full px-3.5 py-2.5 border rounded font-mono text-sm outline-none disabled:opacity-60"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            />
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Jenis<span style="color: #E53935;">*</span>
            </label>
            <select
              v-model="formState.jenis"
              required
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none cursor-pointer"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            >
              <option value="PIPA GALVA NON-DRAT">PIPA GALVA NON-DRAT</option>
              <option value="PIPA GALVA DRAT">PIPA GALVA DRAT</option>
              <option value="PIPA HITAM">PIPA HITAM</option>
              <option value="PIPA SPIRAL">PIPA SPIRAL</option>
              <option value="TIANG LISTRIK">TIANG LISTRIK</option>
            </select>
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Deskripsi<span style="color: #E53935;">*</span>
            </label>
            <input
              v-model="formState.deskripsi"
              type="text"
              required
              placeholder='Contoh: PGB GLV EFB MP 8" 219,1x6,00x6000'
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            />
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Ukuran<span style="color: #E53935;">*</span>
            </label>
            <input
              v-model="formState.ukuran"
              type="text"
              required
              placeholder='Contoh: 8"'
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            />
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Class<span style="color: #E53935;">*</span>
            </label>
            <select
              v-model="formState.kelas"
              required
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none cursor-pointer"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            >
              <option value="MEDIUM">MEDIUM</option>
              <option value="SCH-40">SCH-40</option>
              <option value="SCH-80">SCH-80</option>
              <option value="LGH">LGH</option>
              <option value="TEBAL">TEBAL</option>
            </select>
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">
              Pengerjaan<span style="color: #E53935;">*</span>
            </label>
            <select
              v-model="formState.pengerjaan"
              required
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none cursor-pointer"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            >
              <option value="FG">FG</option>
              <option value="WIP">WIP</option>
              <option value="RM">RM</option>
            </select>
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Diameter</label>
            <input
              v-model="formState.diameter"
              type="text"
              placeholder='Contoh: 8"'
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            />
          </div>

          <div>
            <label class="block text-xs mb-1.5" :style="{ color: 'var(--color-text-tertiary)' }">Nama Mudah</label>
            <input
              v-model="formState.namaMudah"
              type="text"
              placeholder="Otomatis jika dikosongkan"
              class="w-full px-3.5 py-2.5 border rounded text-sm outline-none"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-elevated)',
                color: 'var(--color-text-primary)'
              }"
            />
          </div>
        </form>
      </div>
    </div>

    <!-- MODERN DELETE CONFIRMATION MODAL -->
    <ConfirmDeleteModal
      :open="Boolean(pendingDeleteKode)"
      title="Hapus Kode Material?"
      message="Kode material ini akan dihapus dari daftar lokal Anda."
      :item-title="pendingDeleteKode || ''"
      confirm-label="Ya, Hapus"
      @cancel="pendingDeleteKode = null"
      @confirm="confirmDeleteMaterial"
    />

    <!-- BULK DELETE CONFIRMATION MODAL -->
    <ConfirmDeleteModal
      :open="showBulkDeleteModal"
      :title="`Hapus ${selectedCodes.length} Kode Material?`"
      message="Seluruh kode material yang dipilih akan dihapus dari daftar lokal Anda."
      :item-title="`${selectedCodes.length} kode material dipilih`"
      confirm-label="Ya, Hapus Semua"
      @cancel="showBulkDeleteModal = false"
      @confirm="confirmBulkDeleteMaterials"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMasterData, type MasterProduct } from '~/composables/useMasterData'
import { useOperator } from '~/composables/useOperator'
import { matchesSmartSearch } from '~/utils/dateSort'
import { downloadCsv, formatExportDateStamp } from '~/utils/exportCsv'

type MaterialMaster = MasterProduct

const { masterProducts, loadMasterData, addCustomProduct } = useMasterData()
const { isGuest } = useOperator()

const searchQuery = ref('')
const showFilters = ref(false)
const selectedJenis = ref('Semua')
const selectedClass = ref('Semua')
const hasActiveFilters = computed(() =>
  selectedJenis.value !== 'Semua' || selectedClass.value !== 'Semua'
)
const selectedKode = ref<string | null>(null)
const showEditDrawer = ref(false)
const isCreating = ref(false)
const toastMessage = ref('')

const materials = masterProducts

const jenisFilterOptions = computed(() => {
  const set = new Set<string>(['Semua'])
  for (const m of materials.value) {
    if (m.jenis) set.add(m.jenis.trim().toUpperCase())
  }
  return Array.from(set).slice(0, 8)
})

const classFilterOptions = computed(() => {
  const set = new Set<string>()
  for (const m of materials.value) {
    if (m.kelas) set.add(m.kelas.trim().toUpperCase())
  }
  return Array.from(set).sort()
})

const filteredMaterials = computed(() => {
  return materials.value.filter(m => {
    if (selectedJenis.value !== 'Semua' && (m.jenis || '').trim().toUpperCase() !== selectedJenis.value) {
      return false
    }
    if (selectedClass.value !== 'Semua' && (m.kelas || '').trim().toUpperCase() !== selectedClass.value) {
      return false
    }
    return matchesSmartSearch(searchQuery.value, [
      m.kodeProduk,
      m.namaMudah,
      m.jenis,
      m.deskripsi,
      m.ukuran,
      m.kelas,
      m.diameter
    ])
  })
})

const selectedMaterial = computed(() => {
  if (!selectedKode.value) return null
  return materials.value.find(m => m.kodeProduk === selectedKode.value) || null
})

const formState = ref<MaterialMaster>({
  kodeProduk: '',
  namaMudah: '',
  jenis: 'PIPA GALVA NON-DRAT',
  deskripsi: '',
  ukuran: '',
  kelas: 'MEDIUM',
  pengerjaan: 'FG',
  diameter: ''
})

const showToast = (msg: string) => {
  toastMessage.value = msg
  setTimeout(() => {
    if (toastMessage.value === msg) toastMessage.value = ''
  }, 3500)
}

const openCreateForm = () => {
  isCreating.value = true
  formState.value = {
    kodeProduk: '',
    namaMudah: '',
    jenis: 'PIPA GALVA NON-DRAT',
    deskripsi: '',
    ukuran: '',
    kelas: 'MEDIUM',
    pengerjaan: 'FG',
    diameter: ''
  }
  showEditDrawer.value = true
}

const openEditForm = (mat: MaterialMaster) => {
  isCreating.value = false
  formState.value = { ...mat }
  showEditDrawer.value = true
}

const saveForm = () => {
  if (!formState.value.kodeProduk.trim() || !formState.value.deskripsi.trim() || !formState.value.ukuran.trim()) {
    return
  }

  const autoNama = `${formState.value.jenis} ${formState.value.ukuran} ${formState.value.kelas} ${formState.value.kodeProduk}`.trim()
  const payload: MaterialMaster = {
    ...formState.value,
    kodeProduk: formState.value.kodeProduk.trim(),
    namaMudah: formState.value.namaMudah.trim() || autoNama,
    diameter: formState.value.diameter.trim() || formState.value.ukuran.trim()
  }

  if (isCreating.value) {
    materials.value.unshift(payload)
    selectedKode.value = payload.kodeProduk
    showToast(`Kode Material ${payload.kodeProduk} berhasil ditambahkan!`)
  } else {
    const idx = materials.value.findIndex(m => m.kodeProduk === payload.kodeProduk)
    if (idx !== -1) {
      materials.value[idx] = payload
      showToast(`Kode Material ${payload.kodeProduk} berhasil diperbarui!`)
    }
  }

  if (import.meta.client) {
    localStorage.setItem('sikuta_kode_materials', JSON.stringify(materials.value))
  }
  showEditDrawer.value = false
}

const pendingDeleteKode = ref<string | null>(null)
const isSelectMode = ref(false)
const selectedCodes = ref<string[]>([])
const showBulkDeleteModal = ref(false)

const enterSelectMode = () => {
  selectedKode.value = null
  isSelectMode.value = true
}

const exitSelectMode = () => {
  isSelectMode.value = false
  selectedCodes.value = []
}

const isAllSelected = computed(() =>
  filteredMaterials.value.length > 0 &&
  filteredMaterials.value.every(m => selectedCodes.value.includes(m.kodeProduk))
)

const isPartiallySelected = computed(() =>
  selectedCodes.value.length > 0 && !isAllSelected.value
)

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    selectedCodes.value = []
  } else {
    selectedCodes.value = filteredMaterials.value.map(m => m.kodeProduk)
  }
}

const toggleSelectCode = (kode: string) => {
  const idx = selectedCodes.value.indexOf(kode)
  if (idx === -1) selectedCodes.value.push(kode)
  else selectedCodes.value.splice(idx, 1)
}

const confirmBulkDeleteMaterials = () => {
  if (selectedCodes.value.length === 0) return
  const delSet = new Set(selectedCodes.value)
  materials.value = materials.value.filter(m => !delSet.has(m.kodeProduk))
  if (selectedKode.value && delSet.has(selectedKode.value)) selectedKode.value = null
  if (import.meta.client) {
    localStorage.setItem('sikuta_kode_materials', JSON.stringify(materials.value))
  }
  const count = delSet.size
  selectedCodes.value = []
  isSelectMode.value = false
  showBulkDeleteModal.value = false
  showToast(`${count} Kode Material berhasil dihapus.`)
}

const exportSelectedMaterialsCsv = () => {
  const rowsData = materials.value.filter(m => selectedCodes.value.includes(m.kodeProduk))
  if (rowsData.length === 0) return
  const headers = ['Kode Produk', 'Nama Mudah', 'Jenis', 'Deskripsi', 'Ukuran', 'Class', 'Pengerjaan', 'Diameter']
  const rows = rowsData.map(m => [m.kodeProduk, m.namaMudah, m.jenis, m.deskripsi, m.ukuran, m.kelas, m.pengerjaan, m.diameter])
  downloadCsv(`SIKUTA-Kode-Material-Terpilih-${formatExportDateStamp()}.csv`, headers, rows)
  showToast(`${rows.length} Kode Material berhasil di-export!`)
}

const deleteMaterial = (kode: string) => {
  pendingDeleteKode.value = kode
}

const confirmDeleteMaterial = () => {
  const kode = pendingDeleteKode.value
  if (!kode) return
  materials.value = materials.value.filter(m => m.kodeProduk !== kode)
  if (selectedKode.value === kode) selectedKode.value = null
  if (import.meta.client) {
    localStorage.setItem('sikuta_kode_materials', JSON.stringify(materials.value))
  }
  pendingDeleteKode.value = null
  showToast(`Kode Material ${kode} dihapus.`)
}

const navigateMaterial = (dir: number) => {
  if (!selectedMaterial.value || filteredMaterials.value.length === 0) return
  const idx = filteredMaterials.value.findIndex(m => m.kodeProduk === selectedMaterial.value?.kodeProduk)
  if (idx === -1) return
  const nextIdx = (idx + dir + filteredMaterials.value.length) % filteredMaterials.value.length
  const nextItem = filteredMaterials.value[nextIdx]
  if (nextItem) selectedKode.value = nextItem.kodeProduk
}

// RESIZER STATE
const splitContainerRef = ref<HTMLElement | null>(null)
const leftPaneWidth = ref(58)
const isResizing = ref(false)

const onPointerMove = (e: MouseEvent | TouchEvent) => {
  if (!isResizing.value || !splitContainerRef.value) return
  const rect = splitContainerRef.value.getBoundingClientRect()
  const clientX = 'touches' in e ? e.touches[0]?.clientX : e.clientX
  if (typeof clientX === 'number' && rect.width > 0) {
    const pct = ((clientX - rect.left) / rect.width) * 100
    leftPaneWidth.value = Math.min(75, Math.max(30, Math.round(pct * 10) / 10))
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
  leftPaneWidth.value = 58
}

onMounted(async () => {
  await loadMasterData()
})

onUnmounted(() => {
  stopResize()
})
</script>
