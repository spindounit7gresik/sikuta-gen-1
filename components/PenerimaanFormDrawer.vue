<template>
  <div class="fixed inset-0 z-[100] flex justify-end backdrop-blur-xs" :style="{ backgroundColor: 'var(--color-surface-overlay)' }">
    <div
      class="w-full max-w-xl h-full border-l flex flex-col shadow-2xl overflow-hidden"
      :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
    >
      <!-- HEADER (MATCHING SCREENSHOT 1) -->
      <div
        class="px-5 pb-3.5 border-b flex items-center gap-2.5 flex-shrink-0"
        :style="{
          borderColor: 'var(--color-border-primary)',
          backgroundColor: 'var(--color-surface-elevated)',
          paddingTop: 'calc(0.875rem + env(safe-area-inset-top, 0px))'
        }"
      >
        <button
          @click="$emit('close')"
          type="button"
          class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5 flex-shrink-0"
          :style="{ color: 'var(--color-text-secondary)' }"
        >
          ✕
        </button>
        <h3 class="text-sm sm:text-[15px] font-semibold" :style="{ color: 'var(--color-text-primary)' }">
          {{ item ? 'Rekap Muatan Form Penerimaan' : 'Rekap Muatan Form Penerimaan Baru' }}
        </h3>
      </div>

      <!-- FORM BODY (EXACT ORDER OF SCREENSHOTS 1 & 2) -->
      <form @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
        <!-- 1. TANGGAL* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Tanggal<span style="color: #E53935;">*</span>
          </label>
          <input
            v-model="form.tanggal"
            type="datetime-local"
            required
            class="appsheet-input"
          />
        </div>

        <!-- 2. KETERANGAN* (ADD OR SEARCH DROPDOWN - 976+ PT CUSTOMERS FROM SHEETS) -->
        <div class="relative">
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Keterangan<span style="color: #E53935;">*</span>
          </label>
          <div class="relative">
            <input
              v-model="ketQuery"
              type="text"
              placeholder="Add or search (contoh: SPINDO Unit I / nama PT...)"
              @focus="showKetDropdown = true"
              class="appsheet-input pr-9"
            />
            <button
              type="button"
              @click="showKetDropdown = !showKetDropdown"
              class="absolute inset-y-0 right-0 px-3 flex items-center cursor-pointer"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': showKetDropdown }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>

          <!-- DROPDOWN LIST -->
          <div
            v-if="showKetDropdown"
            class="mt-1 max-h-60 overflow-y-auto rounded-xl border shadow-xl z-30 divide-y"
            :style="{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-primary)'
            }"
          >
            <!-- Option to add new custom PT / Keterangan -->
            <button
              v-if="ketQuery.trim() && !exactKetMatch"
              type="button"
              @click="selectKeterangan(ketQuery.trim(), true)"
              class="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-red-50/50 cursor-pointer"
              style="color: #E53935;"
            >
              <span>＋</span>
              <span>Tambah baru: "{{ ketQuery.trim() }}"</span>
            </button>

            <button
              v-for="cust in filteredCustomers"
              :key="cust"
              type="button"
              @click="selectKeterangan(cust, false)"
              class="w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors hover:bg-black/5 cursor-pointer"
              :style="ketQuery === cust
                ? { backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', fontWeight: '600' }
                : { color: 'var(--color-text-primary)' }"
            >
              {{ cust }}
            </button>

            <div
              v-if="filteredCustomers.length === 0 && !ketQuery.trim()"
              class="px-4 py-3 text-xs"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              Memuat daftar PT / Customer...
            </div>
          </div>
        </div>

        <!-- 3. KODE MATERIAL* (SEARCHABLE DROPDOWN + "✏️ New" FROM 266+ MASTER PRODUK) -->
        <div v-if="item">
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Kode Material<span style="color: #E53935;">*</span>
          </label>
          <div
            class="inline-block px-4 py-2 rounded-xl border text-xs font-semibold uppercase"
            :style="{
              borderColor: 'var(--color-border-primary)',
              backgroundColor: 'var(--color-surface-secondary)',
              color: 'var(--color-text-primary)'
            }"
          >
            {{ item.name }} {{ item.sku }}
          </div>
        </div>

        <div v-else class="space-y-3">
          <div class="relative">
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Kode Material<span style="color: #E53935;">*</span>
            </label>

            <div class="relative">
              <input
                v-model="matQuery"
                type="text"
                placeholder='Pilih atau cari kode material (contoh: PIPA GALVA 8" / G1B03...)'
                @focus="showMatDropdown = true"
                class="appsheet-input pr-9"
              />
              <button
                type="button"
                @click="showMatDropdown = !showMatDropdown"
                class="absolute inset-y-0 right-0 px-3 flex items-center cursor-pointer"
                :style="{ color: 'var(--color-text-tertiary)' }"
              >
                <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': showMatDropdown }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            <!-- DROPDOWN KODE MATERIAL (SCREENSHOT 1: "✎ New" + LIST) -->
            <div
              v-if="showMatDropdown"
              class="mt-1 max-h-64 overflow-y-auto rounded-xl border shadow-xl z-30 divide-y"
              :style="{
                backgroundColor: 'var(--color-surface-elevated)',
                borderColor: 'var(--color-border-primary)'
              }"
            >
              <!-- ✎ New button opens DATA Produk Form (Gambar 2) -->
              <button
                type="button"
                @click="activateNewMaterialMode"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-red-50/50 cursor-pointer"
                style="color: #E53935;"
              >
                <span>✎</span>
                <span>New</span>
              </button>

              <button
                v-for="prod in filteredProducts"
                :key="prod.kodeProduk"
                type="button"
                @click="selectMasterProduct(prod)"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors hover:bg-black/5 cursor-pointer"
                :style="form.sku === prod.kodeProduk
                  ? { backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', fontWeight: '600' }
                  : { color: 'var(--color-text-primary)' }"
              >
                {{ prod.namaMudah }}
              </button>

              <div
                v-if="filteredProducts.length === 0"
                class="px-4 py-3 text-xs"
                :style="{ color: 'var(--color-text-tertiary)' }"
              >
                Tidak ditemukan. Klik "✎ New" di atas untuk menambah kode material baru.
              </div>
            </div>

          <!-- Selected pill summary -->
          <div
            v-if="form.sku"
            class="mt-2 px-3 py-1.5 rounded-lg border text-xs flex items-center justify-between gap-2"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
          >
            <span class="font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
              {{ form.name }} <span class="font-mono opacity-75">({{ form.sku }})</span>
            </span>
            <button
              type="button"
              @click="clearSelectedMaterial"
              class="text-xs font-bold px-1.5 cursor-pointer"
              style="color: #E53935;"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

        <!-- 4. MASUK* (STEPPER - / +) -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Masuk<span style="color: #E53935;">*</span>
          </label>
          <div
            class="flex items-center border-2 rounded-xl overflow-hidden"
            :style="{ borderColor: 'var(--color-input-border)', backgroundColor: 'var(--color-input-bg)' }"
          >
            <input
              v-model.number="form.masuk"
              type="number"
              min="0"
              required
              class="flex-1 px-3.5 py-2.5 text-sm outline-none bg-transparent font-semibold tabular-nums"
              :style="{ color: 'var(--color-text-primary)' }"
            />
            <button
              type="button"
              @click="form.masuk = Math.max(0, Number(form.masuk || 0) - 1)"
              class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              −
            </button>
            <button
              type="button"
              @click="form.masuk = Number(form.masuk || 0) + 1"
              class="px-4 py-2.5 border-l text-base font-bold cursor-pointer hover:bg-black/5"
              :style="{ borderColor: 'var(--color-border-primary)', color: 'var(--color-text-secondary)' }"
            >
              +
            </button>
          </div>
          <p v-if="item" class="text-[11px] mt-1" :style="{ color: 'var(--color-text-tertiary)' }">
            Stok saat ini: {{ item.current_stock }} {{ item.unit }}
          </p>
        </div>

        <!-- 5. NOMOR DOKUMEN* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Nomor Dokumen<span style="color: #E53935;">*</span>
          </label>
          <input
            v-model="form.nomorDokumen"
            type="text"
            required
            placeholder="Contoh: 034/SJAG/IV/2026 atau 291/s1/11/26"
            class="appsheet-input font-mono"
          />
        </div>

        <!-- 6. PETUGAS* -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Petugas<span style="color: #E53935;">*</span>
          </label>
          <div class="flex flex-wrap items-center gap-2">
            <span
              class="inline-flex items-center px-4 py-1.5 rounded-full border text-xs font-semibold"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-primary)'
              }"
            >
              {{ selectedOperator }}
            </span>
          </div>
        </div>

        <!-- 7. GAMBAR -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">Gambar</label>
          <label
            class="w-full py-4 px-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-black/5 transition-colors"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <img v-if="previewUrl" :src="previewUrl" alt="Preview" class="max-h-32 rounded-lg object-contain" />
            <svg v-else class="w-6 h-6" :style="{ color: 'var(--color-text-secondary)' }" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
              <circle cx="12" cy="12" r="3.2" />
            </svg>
            <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ previewUrl ? 'Ganti foto bukti penerimaan' : 'Ketuk ikon kamera untuk foto bukti (opsional)' }}
            </span>
            <input type="file" accept="image/*" capture="environment" class="hidden" @change="onFileChange" />
          </label>
        </div>

        <!-- 8. GUDANG* (FULL RED BAR / 4 GUDANG SELECTOR MATCHING SCREENSHOT 2) -->
        <div>
          <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
            Gudang<span style="color: #E53935;">*</span>
          </label>
          <div v-if="item" class="w-full py-2.5 rounded-lg text-center text-sm font-bold text-white" style="background-color: #E53935;">
            {{ form.gudang }}
          </div>
          <div v-else class="grid grid-cols-4 gap-2">
            <button
              v-for="g in gudangs"
              :key="g"
              type="button"
              @click="form.gudang = g"
              class="py-2.5 rounded-lg border text-sm font-bold transition-all cursor-pointer"
              :style="form.gudang === g
                ? { backgroundColor: '#E53935', borderColor: '#E53935', color: '#ffffff' }
                : { backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-primary)' }"
            >
              {{ g }}
            </button>
          </div>
        </div>

        <!-- 9. BLOK* & OTOMATIS SLOC TERBARU (AAAA..ADBL) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Blok<span style="color: #E53935;">*</span>
            </label>
            <span
              v-if="item"
              class="inline-block px-4 py-1.5 rounded-full border text-xs font-semibold"
              :style="{
                borderColor: 'var(--color-border-primary)',
                backgroundColor: 'var(--color-surface-secondary)',
                color: 'var(--color-text-primary)'
              }"
            >
              {{ form.blok }}
            </span>
            <select
              v-else
              v-model="form.blok"
              class="appsheet-input cursor-pointer font-semibold"
            >
              <option v-for="b in bloks" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              SLOC Kartu Stok (Otomatis)
            </label>
            <div
              class="px-3.5 py-2.5 rounded-xl border font-mono text-sm font-bold flex items-center justify-between"
              :style="{
                backgroundColor: 'var(--color-surface-secondary)',
                borderColor: 'var(--color-border-primary)',
                color: 'var(--color-text-primary)'
              }"
            >
              <span>{{ form.sloc }}</span>
              <span class="text-[10px] font-sans font-normal" :style="{ color: 'var(--color-text-tertiary)' }">
                GD {{ form.gudang }} • {{ form.blok }}
              </span>
            </div>
          </div>
        </div>
      </form>

      <!-- BOTTOM ACTION BAR -->
      <div
        class="px-5 pt-3 border-t flex items-center gap-3 flex-shrink-0"
        :style="{
          borderColor: 'var(--color-border-primary)',
          backgroundColor: 'var(--color-surface-elevated)',
          paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))'
        }"
      >
        <button type="button" @click="$emit('close')" class="btn-appsheet-cancel flex-1 !py-2.5">Cancel</button>
        <button type="button" @click="handleSubmit" class="btn-appsheet-save flex-1 !py-2.5">Save</button>
      </div>
    </div>

    <!-- DATA PRODUK FORM SLIDE-OVER (GAMBAR 2 - APPSHEET STYLE) -->
    <div
      v-if="isNewMaterialMode"
      class="fixed inset-0 z-[60] flex justify-end backdrop-blur-xs"
      :style="{ backgroundColor: 'var(--color-surface-overlay)' }"
      @click.self="!isSavingProduct && (isNewMaterialMode = false)"
    >
      <div
        class="w-full max-w-xl h-full border-l flex flex-col shadow-2xl overflow-hidden"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <div
          class="px-5 py-3.5 border-b flex items-center justify-between gap-3 flex-shrink-0"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              :disabled="isSavingProduct"
              @click="isNewMaterialMode = false"
              class="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-secondary)' }"
            >
              ✕
            </button>
            <h3 class="text-sm sm:text-[15px] font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
              DATA Produk Form
            </h3>
          </div>

          <div class="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              :disabled="isSavingProduct"
              @click="isNewMaterialMode = false"
              class="btn-appsheet-cancel disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              :disabled="isSavingProduct"
              @click="saveNewMasterProduct"
              class="btn-appsheet-save disabled:opacity-60"
            >
              {{ isSavingProduct ? 'Menyimpan...' : 'Save' }}
            </button>
          </div>
        </div>

        <form @submit.prevent="saveNewMasterProduct" class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
          <!-- 1. Kode Produk* -->
          <div>
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Kode Produk<span style="color: #E53935;">*</span>
            </label>
            <input
              v-model="newProdForm.kodeProduk"
              type="text"
              required
              placeholder="Contoh: G1B03NBC0600-06000"
              class="appsheet-input font-mono uppercase"
            />
          </div>

          <!-- 2. Jenis* (Add or search combobox) -->
          <div class="relative">
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Jenis<span style="color: #E53935;">*</span>
            </label>
            <div class="relative">
              <input
                v-model="newProdForm.jenis"
                type="text"
                required
                placeholder="Add or search"
                @focus="openProdDropdown('jenis')"
                @keydown.enter.prevent="confirmProdOption('jenis')"
                class="appsheet-input pr-9"
              />
              <button
                type="button"
                @click="toggleProdDropdown('jenis')"
                class="absolute inset-y-0 right-0 px-3 flex items-center cursor-pointer"
                :style="{ color: 'var(--color-text-tertiary)' }"
              >
                <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': activeProdDropdown === 'jenis' }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            <div
              v-if="activeProdDropdown === 'jenis'"
              class="mt-1 max-h-56 overflow-y-auto rounded-xl border shadow-xl z-40 divide-y"
              :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
            >
              <button
                v-if="newProdForm.jenis.trim() && !exactJenisMatch"
                type="button"
                @click="selectProdOption('jenis', newProdForm.jenis.trim())"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-red-50/50 cursor-pointer"
                style="color: #E53935;"
              >
                <span>＋</span>
                <span>Add '{{ newProdForm.jenis.trim() }}'</span>
              </button>
              <button
                v-for="j in filteredJenisOptions"
                :key="j"
                type="button"
                @click="selectProdOption('jenis', j)"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors hover:bg-black/5 cursor-pointer"
                :style="newProdForm.jenis.trim().toLowerCase() === j.toLowerCase()
                  ? { backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', fontWeight: '600' }
                  : { color: 'var(--color-text-primary)' }"
              >
                {{ j }}
              </button>
            </div>
          </div>

          <!-- 3. Deskripsi* -->
          <div>
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Deskripsi<span style="color: #E53935;">*</span>
            </label>
            <input
              v-model="newProdForm.deskripsi"
              type="text"
              required
              @focus="activeProdDropdown = null"
              placeholder='Contoh: PGB GLV EFB MP 8" 219,1x6,00x6000'
              class="appsheet-input"
            />
          </div>

          <!-- 4. Ukuran* -->
          <div>
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Ukuran<span style="color: #E53935;">*</span>
            </label>
            <input
              v-model="newProdForm.ukuran"
              type="text"
              required
              @focus="activeProdDropdown = null"
              placeholder='Contoh: 4" atau 2-1/2"'
              class="appsheet-input"
            />
          </div>

          <!-- 5. Class* (Add or search combobox) -->
          <div class="relative">
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Class<span style="color: #E53935;">*</span>
            </label>
            <div class="relative">
              <input
                v-model="newProdForm.kelas"
                type="text"
                required
                placeholder="Add or search"
                @focus="openProdDropdown('kelas')"
                @keydown.enter.prevent="confirmProdOption('kelas')"
                class="appsheet-input pr-9"
              />
              <button
                type="button"
                @click="toggleProdDropdown('kelas')"
                class="absolute inset-y-0 right-0 px-3 flex items-center cursor-pointer"
                :style="{ color: 'var(--color-text-tertiary)' }"
              >
                <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': activeProdDropdown === 'kelas' }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            <div
              v-if="activeProdDropdown === 'kelas'"
              class="mt-1 max-h-56 overflow-y-auto rounded-xl border shadow-xl z-40 divide-y"
              :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
            >
              <button
                v-if="newProdForm.kelas.trim() && !exactClassMatch"
                type="button"
                @click="selectProdOption('kelas', newProdForm.kelas.trim())"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-red-50/50 cursor-pointer"
                style="color: #E53935;"
              >
                <span>＋</span>
                <span>Add '{{ newProdForm.kelas.trim() }}'</span>
              </button>
              <button
                v-for="c in filteredClassOptions"
                :key="c"
                type="button"
                @click="selectProdOption('kelas', c)"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors hover:bg-black/5 cursor-pointer"
                :style="newProdForm.kelas.trim().toLowerCase() === c.toLowerCase()
                  ? { backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', fontWeight: '600' }
                  : { color: 'var(--color-text-primary)' }"
              >
                {{ c }}
              </button>
            </div>
          </div>

          <!-- 6. Pengerjaan* (Add or search combobox) -->
          <div class="relative pb-24">
            <label class="block text-xs font-medium mb-1.5" :style="{ color: 'var(--color-text-secondary)' }">
              Pengerjaan<span style="color: #E53935;">*</span>
            </label>
            <div class="relative">
              <input
                v-model="newProdForm.pengerjaan"
                type="text"
                required
                placeholder="Add or search"
                @focus="openProdDropdown('pengerjaan')"
                @keydown.enter.prevent="confirmProdOption('pengerjaan')"
                class="appsheet-input pr-9"
              />
              <button
                type="button"
                @click="toggleProdDropdown('pengerjaan')"
                class="absolute inset-y-0 right-0 px-3 flex items-center cursor-pointer"
                :style="{ color: 'var(--color-text-tertiary)' }"
              >
                <svg class="w-4 h-4 transition-transform" :class="{ 'rotate-180': activeProdDropdown === 'pengerjaan' }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
            <div
              v-if="activeProdDropdown === 'pengerjaan'"
              class="mt-1 max-h-56 overflow-y-auto rounded-xl border shadow-xl z-40 divide-y"
              :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
            >
              <button
                v-if="newProdForm.pengerjaan.trim() && !exactPengerjaanMatch"
                type="button"
                @click="selectProdOption('pengerjaan', newProdForm.pengerjaan.trim())"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 hover:bg-red-50/50 cursor-pointer"
                style="color: #E53935;"
              >
                <span>＋</span>
                <span>Add '{{ newProdForm.pengerjaan.trim() }}'</span>
              </button>
              <button
                v-for="p in filteredPengerjaanOptions"
                :key="p"
                type="button"
                @click="selectProdOption('pengerjaan', p)"
                class="w-full text-left px-4 py-2.5 text-xs sm:text-sm transition-colors hover:bg-black/5 cursor-pointer"
                :style="newProdForm.pengerjaan.trim().toLowerCase() === p.toLowerCase()
                  ? { backgroundColor: 'var(--color-accent-light)', color: 'var(--color-accent-text)', fontWeight: '600' }
                  : { color: 'var(--color-text-primary)' }"
              >
                {{ p }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import type { InventoryItem } from '~/types/inventory'
import { useMasterData, type MasterProduct } from '~/composables/useMasterData'
import { useToast } from '~/composables/useToast'

const props = defineProps<{
  item: InventoryItem | null
  operatorName: string
  defaultGudang?: string
  defaultBlok?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: {
    sku: string
    name: string
    quantity: number
    docNumber: string
    notes: string
    gudang: string
    blok: string
    sloc: string
    tanggal: string
  }): void
}>()

const {
  masterProducts,
  masterCustomers,
  bloks,
  gudangs,
  computeNewSloc,
  loadMasterData,
  addCustomCustomer,
  addCustomProduct
} = useMasterData()
const { showSuccess, showError } = useToast()

onMounted(() => {
  loadMasterData()
})

const toLocalDatetimeInput = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

const initGudang = props.item?.gudang || props.defaultGudang || 'A'
const initBlok = props.item?.blok || props.defaultBlok || 'A1'

const form = ref({
  tanggal: toLocalDatetimeInput(),
  sku: props.item?.sku || '',
  name: props.item?.name || '',
  masuk: 0,
  nomorDokumen: '',
  gudang: initGudang,
  blok: initBlok,
  sloc: props.item?.sloc || computeNewSloc(initGudang, initBlok)
})

const selectedOperator = computed(() => props.operatorName || 'Dendi Setiawan')

// Auto-update 4-letter SLOC whenever Gudang or Blok changes
watch(() => [form.value.gudang, form.value.blok], ([g, b]) => {
  if (!props.item) {
    form.value.sloc = computeNewSloc(g, b)
  }
})

// KETERANGAN (CUSTOMER / PT) COMBOBOX STATE
const ketQuery = ref('')
const showKetDropdown = ref(false)

const filteredCustomers = computed(() => {
  const q = ketQuery.value.trim().toLowerCase()
  if (!q) return masterCustomers.value.slice(0, 80)
  return masterCustomers.value.filter(c => c.toLowerCase().includes(q)).slice(0, 80)
})

const exactKetMatch = computed(() => {
  const q = ketQuery.value.trim().toLowerCase()
  if (!q) return false
  return masterCustomers.value.some(c => c.toLowerCase() === q)
})

const selectKeterangan = (val: string, isNew: boolean) => {
  ketQuery.value = val
  showKetDropdown.value = false
  if (isNew) {
    addCustomCustomer(val)
  }
}

// KODE MATERIAL COMBOBOX STATE
const matQuery = ref('')
const showMatDropdown = ref(false)
const isNewMaterialMode = ref(false)
const isSavingProduct = ref(false)

const newProdForm = ref({
  kodeProduk: '',
  jenis: '',
  deskripsi: '',
  ukuran: '',
  kelas: '',
  pengerjaan: ''
})

const activeProdDropdown = ref<'jenis' | 'kelas' | 'pengerjaan' | null>(null)
const customJenisList = ref<string[]>([])
const customClassList = ref<string[]>([])
const customPengerjaanList = ref<string[]>([])

const openProdDropdown = (field: 'jenis' | 'kelas' | 'pengerjaan') => {
  activeProdDropdown.value = field
}

const toggleProdDropdown = (field: 'jenis' | 'kelas' | 'pengerjaan') => {
  activeProdDropdown.value = activeProdDropdown.value === field ? null : field
}

const selectProdOption = (field: 'jenis' | 'kelas' | 'pengerjaan', val: string) => {
  const clean = val.trim()
  if (!clean) return
  newProdForm.value[field] = clean
  if (field === 'jenis' && !jenisOptions.value.some(x => x.toLowerCase() === clean.toLowerCase())) {
    customJenisList.value.push(clean)
  } else if (field === 'kelas' && !classOptions.value.some(x => x.toLowerCase() === clean.toLowerCase())) {
    customClassList.value.push(clean)
  } else if (field === 'pengerjaan' && !pengerjaanOptions.value.some(x => x.toLowerCase() === clean.toLowerCase())) {
    customPengerjaanList.value.push(clean)
  }
  activeProdDropdown.value = null
}

const confirmProdOption = (field: 'jenis' | 'kelas' | 'pengerjaan') => {
  const clean = newProdForm.value[field].trim()
  if (clean) selectProdOption(field, clean)
}

const jenisOptions = computed(() => {
  const base = ['PIPA HITAM', 'PIPA HITAM GRADE B', 'PIPA HITAM BAHAN', 'PIPA GALVA NON-DRAT', 'PIPA GALVA DRAT', 'PIPA SPIRAL VARNISH', 'PIPA SPIRAL GALVA', 'PIPA KOTAK GI S', 'TIANG LISTRIK']
  const map = new Map<string, string>()
  for (const item of [...base, ...customJenisList.value]) {
    if (item.trim()) map.set(item.trim().toLowerCase(), item.trim())
  }
  for (const p of masterProducts.value) {
    if (p.jenis && p.jenis.trim()) map.set(p.jenis.trim().toLowerCase(), p.jenis.trim())
  }
  return Array.from(map.values()).sort()
})

const classOptions = computed(() => {
  const base = ['MEDIUM', 'SCH-40', 'LGH', 'TEBAL', 'GI S', 'TIPIS', 'PANJANG KHUSUS', 'KHUSUS', 'BSA', 'SCH-40 GRB', 'SCH 10', 'SCH-80', 'Reducer']
  const map = new Map<string, string>()
  for (const item of [...base, ...customClassList.value]) {
    if (item.trim()) map.set(item.trim().toLowerCase(), item.trim())
  }
  for (const p of masterProducts.value) {
    if (p.kelas && p.kelas.trim()) map.set(p.kelas.trim().toLowerCase(), p.kelas.trim())
  }
  return Array.from(map.values())
})

const pengerjaanOptions = computed(() => {
  const base = ['FG', 'WIP', 'BAHAN', 'NON-DRAT', 'DRAT', 'VARNISH', 'GALVA']
  const map = new Map<string, string>()
  for (const item of [...base, ...customPengerjaanList.value]) {
    if (item.trim()) map.set(item.trim().toLowerCase(), item.trim())
  }
  for (const p of masterProducts.value) {
    if (p.pengerjaan && p.pengerjaan.trim()) map.set(p.pengerjaan.trim().toLowerCase(), p.pengerjaan.trim())
  }
  return Array.from(map.values())
})

const filteredJenisOptions = computed(() => {
  const q = newProdForm.value.jenis.trim().toLowerCase()
  if (!q) return jenisOptions.value
  return jenisOptions.value.filter(x => x.toLowerCase().includes(q))
})

const filteredClassOptions = computed(() => {
  const q = newProdForm.value.kelas.trim().toLowerCase()
  if (!q) return classOptions.value
  return classOptions.value.filter(x => x.toLowerCase().includes(q))
})

const filteredPengerjaanOptions = computed(() => {
  const q = newProdForm.value.pengerjaan.trim().toLowerCase()
  if (!q) return pengerjaanOptions.value
  return pengerjaanOptions.value.filter(x => x.toLowerCase().includes(q))
})

const exactJenisMatch = computed(() => {
  const q = newProdForm.value.jenis.trim().toLowerCase()
  return !!q && jenisOptions.value.some(x => x.toLowerCase() === q)
})

const exactClassMatch = computed(() => {
  const q = newProdForm.value.kelas.trim().toLowerCase()
  return !!q && classOptions.value.some(x => x.toLowerCase() === q)
})

const exactPengerjaanMatch = computed(() => {
  const q = newProdForm.value.pengerjaan.trim().toLowerCase()
  return !!q && pengerjaanOptions.value.some(x => x.toLowerCase() === q)
})

const filteredProducts = computed(() => {
  const q = matQuery.value.trim().toLowerCase()
  if (!q) return masterProducts.value.slice(0, 100)
  return masterProducts.value.filter(p =>
    p.namaMudah.toLowerCase().includes(q) ||
    p.kodeProduk.toLowerCase().includes(q) ||
    p.deskripsi.toLowerCase().includes(q)
  ).slice(0, 100)
})

const selectMasterProduct = (prod: MasterProduct) => {
  form.value.sku = prod.kodeProduk
  form.value.name = `${prod.jenis} ${prod.ukuran} ${prod.kelas}`.trim() || prod.namaMudah
  matQuery.value = prod.namaMudah
  showMatDropdown.value = false
}

const clearSelectedMaterial = () => {
  form.value.sku = ''
  form.value.name = ''
  matQuery.value = ''
  showMatDropdown.value = true
}

const activateNewMaterialMode = () => {
  newProdForm.value = {
    kodeProduk: '',
    jenis: '',
    deskripsi: '',
    ukuran: '',
    kelas: '',
    pengerjaan: ''
  }
  activeProdDropdown.value = null
  showMatDropdown.value = false
  isNewMaterialMode.value = true
}

const saveNewMasterProduct = async () => {
  const f = newProdForm.value
  if (!f.kodeProduk.trim() || !f.jenis.trim() || !f.deskripsi.trim() || !f.ukuran.trim() || !f.kelas.trim() || !f.pengerjaan.trim()) {
    showError('Semua kolom bertanda * pada DATA Produk Form wajib diisi!')
    return
  }
  isSavingProduct.value = true
  try {
    const res = await $fetch<{ ok: boolean; product: MasterProduct }>('/api/master/product', {
      method: 'POST',
      body: {
        kodeProduk: f.kodeProduk.trim().toUpperCase(),
        jenis: f.jenis.trim(),
        deskripsi: f.deskripsi.trim(),
        ukuran: f.ukuran.trim(),
        kelas: f.kelas.trim(),
        pengerjaan: f.pengerjaan.trim()
      }
    })
    const created = res.product
    addCustomProduct(created)
    selectMasterProduct(created)
    isNewMaterialMode.value = false
    showSuccess(`Kode Produk ${created.kodeProduk} berhasil ditambahkan!`)
  } catch (err: any) {
    showError(err?.data?.statusMessage || err?.message || 'Gagal menyimpan DATA Produk baru.')
  } finally {
    isSavingProduct.value = false
  }
}

const previewUrl = ref<string | null>(null)

const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    previewUrl.value = URL.createObjectURL(file)
  }
}

const handleSubmit = () => {
  const qty = Number(form.value.masuk || 0)
  if (qty <= 0) {
    showError('Jumlah Masuk harus lebih dari 0!')
    return
  }
  const finalNotes = ketQuery.value.trim()
  if (!finalNotes) {
    showError('Keterangan (Asal / PT / Unit) wajib dipilih atau diisi!')
    return
  }
  if (!props.item && (!form.value.sku.trim() || !form.value.name.trim())) {
    showError('Kode Material wajib dipilih dari dropdown atau ditambahkan baru!')
    return
  }
  if (!form.value.nomorDokumen.trim()) {
    showError('Nomor Dokumen wajib diisi!')
    return
  }

  addCustomCustomer(finalNotes)

  emit('submit', {
    sku: props.item ? props.item.sku : form.value.sku.trim(),
    name: props.item ? props.item.name : form.value.name.trim(),
    quantity: qty,
    docNumber: form.value.nomorDokumen.trim(),
    notes: finalNotes,
    gudang: form.value.gudang,
    blok: form.value.blok.trim() || 'A1',
    sloc: form.value.sloc.trim() || computeNewSloc(form.value.gudang, form.value.blok),
    tanggal: form.value.tanggal
  })
}
</script>
