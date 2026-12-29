<template>
  <div class="h-dvh w-full flex flex-col overflow-hidden font-sans surface-primary">
    <!-- ==================== WELCOME LOGIN TRANSITION OVERLAY ==================== -->
    <transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-all duration-500 ease-in-out"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-105"
    >
      <div
        v-if="showWelcomeOverlay"
        class="fixed inset-0 z-[10000] flex flex-col items-center justify-center p-6 select-none"
        :style="{ backgroundColor: 'var(--color-surface-primary)' }"
      >
        <div class="relative mb-5">
          <div
            class="w-24 h-24 rounded-3xl bg-white p-3 flex items-center justify-center shadow-2xl border animate-welcome-pop"
            style="border-color: rgba(229,57,53,0.18);"
          >
            <img src="/icon-192.png" alt="SPINDO" class="w-full h-full object-contain" />
          </div>
          <div
            class="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg border-2 border-white animate-welcome-check"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <div class="text-center space-y-1.5 animate-welcome-text">
          <div class="text-xs font-semibold uppercase tracking-widest text-emerald-600">
            Login Berhasil
          </div>
          <h2 class="text-lg sm:text-xl font-bold tracking-tight" :style="{ color: 'var(--color-text-primary)' }">
            Selamat Datang Di Aplikasi SIKUTA Gen 1
          </h2>
          <p class="text-xs font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
            {{ authUser?.email || 'spindounit7gresik@gmail.com' }}
          </p>
        </div>

        <div class="mt-7 w-44 h-1.5 rounded-full overflow-hidden" :style="{ backgroundColor: 'var(--color-surface-tertiary)' }">
          <div class="h-full rounded-full animate-welcome-bar" style="background: linear-gradient(90deg, #E53935, #B71C1C);" />
        </div>
      </div>
    </transition>

    <!-- ==================== MOBILE TOP BAR (< md, SAFE-AREA FOR IPHONE & ANDROID) ==================== -->
    <header
      class="md:hidden min-h-14 px-3 flex items-center justify-between flex-shrink-0 z-30 select-none border-b backdrop-blur-md transition-colors"
      :style="{
        backgroundColor: 'var(--color-header-bg)',
        borderColor: 'var(--color-header-border)',
        paddingTop: 'env(safe-area-inset-top, 0px)'
      }"
    >
      <!-- LEFT: STAGGERED HAMBURGER + CURRENT PAGE TITLE -->
      <div class="flex items-center gap-2.5 min-w-0">
        <button
          @click="isMobileDrawerOpen = true"
          type="button"
          class="p-2 -ml-1 rounded-xl active:bg-black/10 transition-colors cursor-pointer flex-shrink-0"
          :style="{ color: 'var(--color-text-primary)' }"
          aria-label="Buka Menu"
        >
          <!-- Staggered menu icon -->
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h11M4 18h6" />
          </svg>
        </button>

        <div class="flex items-center gap-2 min-w-0">
          <h1 class="text-[17px] font-bold tracking-tight truncate" :style="{ color: 'var(--color-text-primary)' }">
            {{ currentPageTitle }}
          </h1>
          <span
            class="px-1.5 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wider flex-shrink-0"
            style="background: linear-gradient(135deg, #E53935 0%, #B71C1C 100%); color: #ffffff;"
          >
            GEN 1
          </span>
        </div>
      </div>

      <!-- RIGHT: QUICK SEARCH + THEME TOGGLE + REFRESH/SYNC + MORE MENU -->
      <div class="flex items-center gap-0.5 flex-shrink-0 relative">
        <button
          @click="showQuickSearch = true"
          type="button"
          class="p-2 rounded-full active:bg-black/10 transition-colors cursor-pointer"
          :style="{ color: 'var(--color-text-primary)' }"
          title="Cari Cepat"
          aria-label="Cari Cepat"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </button>

        <button
          @click="cycleTheme"
          type="button"
          class="p-2 rounded-full active:bg-black/10 transition-colors cursor-pointer"
          :style="{ color: 'var(--color-text-primary)' }"
          :title="themeMode === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'"
          aria-label="Ganti Tema"
        >
          <svg v-if="themeMode === 'light'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg v-else class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>

        <button
          @click="showMobileMoreMenu = !showMobileMoreMenu"
          type="button"
          class="p-2 rounded-full active:bg-black/10 transition-colors cursor-pointer"
          :style="{ color: 'var(--color-text-primary)' }"
          aria-label="Menu Lainnya"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="12" cy="5" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="12" cy="19" r="1.8" />
          </svg>
        </button>

        <button
          @click="triggerSync"
          type="button"
          class="p-2 rounded-full active:bg-black/10 transition-colors cursor-pointer"
          :style="{ color: 'var(--color-text-primary)' }"
          :title="isSyncing ? 'Sedang sinkronisasi...' : 'Sinkronisasi Data'"
          aria-label="Sinkronisasi Data"
        >
          <svg
            class="w-5 h-5 transition-transform duration-700"
            :class="{ 'animate-spin': isSyncing }"
            :style="isSyncing ? { color: 'var(--color-accent)' } : {}"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-2.64-6.36L21 8m0-5v5h-5" />
          </svg>
        </button>

        <!-- MOBILE MORE POPUP -->
        <div
          v-if="showMobileMoreMenu"
          class="absolute right-0 top-12 w-72 border rounded-xl shadow-xl py-2 text-xs z-50"
          :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
        >
          <div class="px-3.5 py-2 border-b space-y-1.5" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <div class="flex items-center justify-between">
              <p class="font-bold" :style="{ color: 'var(--color-text-primary)' }">Database Utama: Neon</p>
              <span class="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-600">1 Arah</span>
            </div>
            <div
              class="p-2 rounded-lg border space-y-1"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                  <span
                    class="w-2 h-2 rounded-full flex-shrink-0"
                    :class="outboxStatus.errorCount > 0 ? 'bg-rose-500' : outboxStatus.pendingCount > 0 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'"
                  />
                  <span v-if="outboxStatus.pendingCount === 0 && outboxStatus.errorCount === 0">
                    Google Sheets: Semua Terkirim
                  </span>
                  <span v-else-if="outboxStatus.pendingCount > 0">
                    Menunggu ke Sheets: {{ outboxStatus.pendingCount }} data
                  </span>
                  <span v-else>
                    Tertunda ke Sheets: {{ outboxStatus.errorCount }} data
                  </span>
                </div>
                <button
                  type="button"
                  :disabled="isCheckingStatus"
                  @click.stop="handleCheckOutbox"
                  class="px-2 py-0.5 rounded-md border text-[10px] font-semibold cursor-pointer active:scale-95 disabled:opacity-60 flex-shrink-0"
                  :style="{
                    borderColor: 'var(--color-border-primary)',
                    backgroundColor: 'var(--color-surface-elevated)',
                    color: 'var(--color-text-primary)'
                  }"
                >
                  {{ isCheckingStatus ? 'Cek...' : 'Cek' }}
                </button>
              </div>
              <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                <template v-if="outboxStatus.pendingCount > 0">Otomatis diproses server &le; 1 menit</template>
                <template v-else-if="outboxStatus.lastProcessedWib">Update terakhir: {{ outboxStatus.lastProcessedWib }}</template>
                <template v-else>Backup otomatis ke Sheets &amp; Kartu Stok aktif</template>
              </p>
              <button
                v-if="outboxStatus.errorCount > 0 && !isGuest"
                type="button"
                @click="retryServerOutboxErrors"
                class="mt-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white cursor-pointer"
                style="background-color: #E53935;"
              >
                Kirim Ulang yang Tertunda
              </button>
            </div>
          </div>
          <button
            @click="cycleTheme(); showMobileMoreMenu = false"
            type="button"
            class="w-full text-left px-3.5 py-2.5 flex items-center justify-between active:bg-black/5 cursor-pointer"
            :style="{ color: 'var(--color-text-primary)' }"
          >
            <span>Tampilan Tema</span>
            <span class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
              {{ themeMode === 'dark' ? 'Gelap' : 'Terang' }}
            </span>
          </button>
          <button
            v-if="!isGuest"
            @click="confirmInitialCutoff"
            type="button"
            class="w-full text-left px-3.5 py-2 border-t text-[11px] font-medium active:bg-black/5 cursor-pointer"
            :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-secondary)' }"
          >
            Samakan Awal dari Google Sheets (1x)
          </button>
        </div>
      </div>
    </header>

    <!-- ==================== DESKTOP TOP BAR (>= md) ==================== -->
    <header
      class="hidden md:flex h-14 px-4 items-center justify-between flex-shrink-0 z-30 select-none border-b transition-all duration-300"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <!-- LEFT: TOGGLE MENU, SPINDO LOGO & TITLE -->
      <div class="flex items-center gap-3">
        <button
          @click="toggleSidebar"
          type="button"
          class="p-2 -ml-1 rounded-xl transition-colors cursor-pointer hover:bg-black/5"
          :style="{ color: 'var(--color-text-secondary)' }"
          title="Toggle Menu"
          aria-label="Toggle Menu"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-white p-1 border shadow-xs flex items-center justify-center" style="border-color: rgba(229,57,53,0.22);">
            <img src="/icon-192.png" alt="SPINDO" class="w-full h-full object-contain" />
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <h1 class="text-sm sm:text-[15px] font-extrabold tracking-tight leading-none" :style="{ color: 'var(--color-text-primary)' }">
                SIKUTA
              </h1>
              <span
                class="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider leading-none text-white"
                style="background: linear-gradient(135deg, #E53935 0%, #B71C1C 100%);"
              >
                GEN 1
              </span>
            </div>
            <p class="text-[11px] mt-0.5 leading-none" :style="{ color: 'var(--color-text-tertiary)' }">
              Plant 7 Gresik • Smart Warehouse
            </p>
          </div>
        </div>
      </div>

      <!-- RIGHT: QUICK SEARCH, THEME TOGGLE, SYNC & PROFILE AVATAR -->
      <div class="flex items-center gap-2.5">
        <button
          @click="showQuickSearch = true"
          type="button"
          class="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition-colors cursor-pointer hover:border-red-400/60"
          :style="{
            backgroundColor: 'var(--color-surface-secondary)',
            borderColor: 'var(--color-border-primary)',
            color: 'var(--color-text-secondary)'
          }"
          title="Cari cepat material, PT, SLOC, atau transaksi (Ctrl+K)"
        >
          <svg class="w-3.5 h-3.5" :style="{ color: 'var(--color-text-tertiary)' }" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span>Cari cepat...</span>
          <kbd
            class="ml-2 px-1.5 py-0.5 text-[10px] font-mono rounded border"
            :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)', color: 'var(--color-text-tertiary)' }"
          >
            Ctrl K
          </kbd>
        </button>

        <button
          @click="cycleTheme"
          class="theme-toggle-btn"
          :title="`Mode: ${themeMode === 'dark' ? 'Gelap' : 'Terang'}`"
        >
          <svg v-if="themeMode === 'light'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          <svg v-else fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        </button>

        <div class="flex items-center gap-2">
          <span
            class="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full border"
            :style="isConnected
              ? { backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderColor: 'var(--color-success-border)' }
              : { backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-tertiary)', borderColor: 'var(--color-border-primary)' }"
          >
            <span class="w-1.5 h-1.5 rounded-full" :class="isSyncing ? 'bg-amber-500 animate-ping' : isConnected ? 'bg-emerald-500' : 'bg-gray-400'" />
            <span>{{ isSyncing ? 'Menyinkronkan...' : isConnected ? (lastSyncedAt ? `Auto-Sync • ${lastSyncedAt}` : 'Auto-Sync • Neon') : 'Mode Lokal' }}</span>
          </span>

          <div
            class="flex items-center border rounded-md overflow-hidden transition-colors"
            :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-elevated)' }"
          >
            <button
              @click="triggerSync"
              class="px-2 py-1.5 transition-colors flex items-center cursor-pointer hover:bg-black/5"
              :style="{ color: 'var(--color-text-secondary)' }"
              :title="isSyncing ? 'Sedang menyinkronkan website & database...' : 'Sinkron Website & Database'"
            >
              <svg
                class="w-3.5 h-3.5 transition-transform duration-700"
                :class="{ 'animate-spin': isSyncing }"
                :style="isSyncing ? { color: 'var(--color-accent)' } : {}"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <div class="w-px h-5" :style="{ backgroundColor: 'var(--color-border-primary)' }"></div>
            <button
              @click="showSyncMenu = !showSyncMenu"
              class="px-1.5 py-1.5 cursor-pointer transition-colors hover:bg-black/5"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        <!-- SYNC POPUP DROPDOWN (ADMIN MONITOR FOR SERVER-SIDE SHEETS OUTBOX) -->
        <div
          v-if="showSyncMenu"
          class="absolute right-12 top-12 mt-1 w-80 border rounded-xl shadow-xl py-2 text-xs z-50"
          :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
        >
          <div class="px-3.5 py-2 border-b space-y-2" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <div class="flex items-center justify-between">
              <p class="font-bold" :style="{ color: 'var(--color-text-primary)' }">Pusat Data: Neon Cloud</p>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600">
                1 Arah &bull; Anti-Bentrok
              </span>
            </div>

            <div
              class="p-2.5 rounded-lg border space-y-1"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
            >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 font-semibold" :style="{ color: 'var(--color-text-primary)' }">
                    <span
                      class="w-2 h-2 rounded-full flex-shrink-0"
                      :class="outboxStatus.errorCount > 0 ? 'bg-rose-500' : outboxStatus.pendingCount > 0 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'"
                    />
                    <span v-if="outboxStatus.pendingCount === 0 && outboxStatus.errorCount === 0">
                      Google Sheets: Semua Terkirim (0 antrean)
                    </span>
                    <span v-else-if="outboxStatus.pendingCount > 0">
                      Menunggu dikirim: {{ outboxStatus.pendingCount }} data
                    </span>
                    <span v-else>
                      Tertunda: {{ outboxStatus.errorCount }} data
                    </span>
                  </div>
                  <button
                    type="button"
                    :disabled="isCheckingStatus"
                    @click.stop="handleCheckOutbox"
                    class="px-2 py-0.5 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors hover:bg-black/5 active:scale-95 disabled:opacity-60 flex-shrink-0"
                    :style="{
                      borderColor: 'var(--color-border-primary)',
                      backgroundColor: 'var(--color-surface-elevated)',
                      color: 'var(--color-text-primary)'
                    }"
                    title="Cek status terbaru ke Google Sheets"
                  >
                    {{ isCheckingStatus ? 'Cek...' : 'Cek' }}
                  </button>
                </div>

              <p class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">
                <template v-if="outboxStatus.pendingCount > 0">
                  Otomatis ditulis ke Sheets &amp; Kartu Stok &le; 1 menit
                </template>
                <template v-else-if="outboxStatus.lastProcessedWib">
                  Terakhir masuk Sheets: {{ outboxStatus.lastProcessedWib }}
                </template>
                <template v-else>
                  Semua transaksi otomatis di-backup ke Sheets &amp; Kartu Stok
                </template>
              </p>

              <p v-if="outboxStatus.errorCount > 0 && outboxStatus.lastError" class="text-[10px] text-rose-500 truncate" :title="outboxStatus.lastError">
                Info: {{ outboxStatus.lastError }}
              </p>

              <button
                v-if="outboxStatus.errorCount > 0 && !isGuest"
                type="button"
                @click="retryServerOutboxErrors"
                class="mt-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white cursor-pointer hover:opacity-90"
                style="background-color: #E53935;"
              >
                Kirim Ulang ke Sheets
              </button>
            </div>
          </div>

          <div class="py-1">
            <a
              href="https://docs.google.com/spreadsheets/d/1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8/edit"
              target="_blank"
              rel="noopener noreferrer"
              class="block px-3.5 py-1.5 hover:bg-black/5 transition-colors"
              :style="{ color: 'var(--color-text-primary)' }"
            >
              Buka Google Sheets (Rekap Muatan) &rarr;
            </a>
            <a
              href="https://drive.google.com/drive/folders/1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e"
              target="_blank"
              rel="noopener noreferrer"
              class="block px-3.5 py-1.5 hover:bg-black/5 transition-colors"
              :style="{ color: 'var(--color-text-primary)' }"
            >
              Buka Folder Kartu Stok (Drive) &rarr;
            </a>
          </div>

          <div v-if="!isGuest" class="pt-1 mt-1 border-t" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <button
              type="button"
              @click="confirmInitialCutoff"
              class="w-full text-left px-3.5 py-1.5 text-[11px] hover:bg-black/5 transition-colors cursor-pointer"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              Samakan Awal dari Google Sheets (1x Cut-Off)
            </button>
          </div>
        </div>

        <!-- DESKTOP AVATAR 'S' WITH LOGOUT DROPDOWN -->
        <div class="relative">
          <button
            @click="showDesktopAccountMenu = !showDesktopAccountMenu"
            type="button"
            class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-xs select-none cursor-pointer text-white flex-shrink-0"
            :style="{ backgroundColor: 'var(--color-accent)' }"
            :title="`Akun: ${authUser?.email || 'spindounit7gresik@gmail.com'}`"
          >
            S
          </button>

          <div
            v-if="showDesktopAccountMenu"
            class="absolute right-0 top-10 w-60 border rounded-lg shadow-xl py-1.5 text-xs z-50"
            :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
          >
            <div class="px-3.5 py-2 border-b" :style="{ borderColor: 'var(--color-border-secondary)' }">
              <p class="font-semibold truncate" :style="{ color: 'var(--color-text-primary)' }">
                {{ isGuest ? 'Guest (Terkunci)' : activeOperator }}
              </p>
              <p class="text-[11px] truncate mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">
                {{ authUser?.email || 'spindounit7gresik@gmail.com' }}
              </p>
            </div>
            <button
              @click="handleLogout"
              type="button"
              class="w-full text-left px-3.5 py-2 font-medium transition-colors hover:bg-red-50/60 cursor-pointer flex items-center gap-2"
              style="color: #dc2626;"
            >
              <span>Keluar (Logout)</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- ==================== MOBILE SLIDE-OUT SIDEBAR DRAWER (< md) ==================== -->
    <transition
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobileDrawerOpen"
        @click="isMobileDrawerOpen = false"
        class="md:hidden fixed inset-0 bg-black/50 z-40"
      />
    </transition>

    <transition
      enter-active-class="transition-transform duration-250 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <aside
        v-if="isMobileDrawerOpen"
        class="md:hidden fixed inset-y-0 left-0 w-[82%] max-w-[310px] z-50 flex flex-col shadow-2xl select-none"
        :style="{ backgroundColor: 'var(--color-sidebar-bg)' }"
      >
        <!-- DRAWER HEADER (MODERN DARK SLATE-CRIMSON BANNER + SAFE AREA TOP) -->
        <div
          class="px-5 pb-6 flex items-center gap-3.5 relative overflow-hidden"
          style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #7f1d1d 100%); padding-top: calc(1.5rem + env(safe-area-inset-top, 0px));"
        >
          <div class="w-11 h-11 flex-shrink-0 rounded-xl bg-white p-1.5 shadow-md flex items-center justify-center">
            <img src="/icon-192.png" alt="SIKUTA Spindo" class="w-full h-full object-contain" />
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <h2 class="text-base font-extrabold tracking-tight leading-snug text-white">
                SIKUTA GEN 1
              </h2>
              <span class="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-red-500/90 text-white">
                NEW
              </span>
            </div>
            <p class="text-[11px] leading-tight mt-0.5 text-slate-300">
              Plant 7 Gresik • Smart Warehouse
            </p>
          </div>
        </div>

        <!-- DRAWER MENU ITEMS -->
        <div class="flex-1 overflow-y-auto py-2">
          <NuxtLink
            v-if="isGuest"
            to="/pengaturan-operator"
            @click="isMobileDrawerOpen = false"
            class="mx-4 my-2 p-3 rounded-xl border text-xs leading-relaxed block"
            :style="{ backgroundColor: 'var(--color-warning-bg)', borderColor: 'var(--color-warning-border)', color: 'var(--color-warning-text)' }"
          >
            <strong>Mode Guest (Hanya Lihat):</strong> Ketuk di sini untuk login akun Operator agar bisa mengoperasikan aplikasi.
          </NuxtLink>

          <!-- Group 1: Master & Pengaturan -->
          <NuxtLink
            to="/data-kode-material"
            @click="isMobileDrawerOpen = false"
            class="flex items-center gap-5 px-5 py-3.5 text-[15px] transition-colors active:bg-black/5"
            :style="isActiveRoute('/data-kode-material')
              ? { backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
              : { color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: isActiveRoute('/data-kode-material') ? 'var(--color-accent-text)' : 'var(--color-sidebar-icon)' }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
            </svg>
            <span>Data Kode Material</span>
          </NuxtLink>

          <NuxtLink
            to="/cetak-kartu-stok"
            @click="isMobileDrawerOpen = false"
            class="flex items-center gap-5 px-5 py-3.5 text-[15px] transition-colors active:bg-black/5"
            :style="isActiveRoute('/cetak-kartu-stok')
              ? { backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
              : { color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: isActiveRoute('/cetak-kartu-stok') ? 'var(--color-accent-text)' : 'var(--color-sidebar-icon)' }" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Cetak Kartu Stok</span>
          </NuxtLink>

          <NuxtLink
            to="/pengaturan-operator"
            @click="isMobileDrawerOpen = false"
            class="flex items-center gap-5 px-5 py-3.5 text-[15px] transition-colors active:bg-black/5"
            :style="isActiveRoute('/pengaturan-operator')
              ? { backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
              : { color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: isActiveRoute('/pengaturan-operator') ? 'var(--color-accent-text)' : 'var(--color-sidebar-icon)' }" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
            </svg>
            <span>Pengaturan Operator</span>
          </NuxtLink>

          <div class="my-1.5 mx-5 border-t" :style="{ borderColor: 'var(--color-border-primary)' }" />

          <!-- Group 2: About, Feedback, Share -->
          <NuxtLink
            to="/about"
            @click="isMobileDrawerOpen = false"
            class="flex items-center gap-5 px-5 py-3.5 text-[15px] transition-colors active:bg-black/5"
            :style="isActiveRoute('/about')
              ? { backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
              : { color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: isActiveRoute('/about') ? 'var(--color-accent-text)' : 'var(--color-sidebar-icon)' }" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
            </svg>
            <span>About</span>
          </NuxtLink>

          <NuxtLink
            to="/feedback"
            @click="isMobileDrawerOpen = false"
            class="flex items-center gap-5 px-5 py-3.5 text-[15px] transition-colors active:bg-black/5"
            :style="isActiveRoute('/feedback')
              ? { backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
              : { color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: isActiveRoute('/feedback') ? 'var(--color-accent-text)' : 'var(--color-sidebar-icon)' }" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM9 6h2v4H9V6zm0 5h2v2H9v-2z" clip-rule="evenodd" />
            </svg>
            <span>Feedback</span>
          </NuxtLink>

          <button
            @click="handleShareApp"
            type="button"
            class="w-full flex items-center gap-5 px-5 py-3.5 text-[15px] text-left transition-colors active:bg-black/5 cursor-pointer"
            :style="{ color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: 'var(--color-sidebar-icon)' }" fill="currentColor" viewBox="0 0 20 20">
              <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
            </svg>
            <span>Share</span>
          </button>

          <div class="my-1.5 mx-5 border-t" :style="{ borderColor: 'var(--color-border-primary)' }" />

          <!-- Group 3: App Gallery & Add Shortcut (PWA Install) -->
          <NuxtLink
            to="/app-gallery"
            @click="isMobileDrawerOpen = false"
            class="flex items-center gap-5 px-5 py-3.5 text-[15px] transition-colors active:bg-black/5"
            :style="isActiveRoute('/app-gallery')
              ? { backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent-text)', fontWeight: '600' }
              : { color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: isActiveRoute('/app-gallery') ? 'var(--color-accent-text)' : 'var(--color-sidebar-icon)' }" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span>App Gallery</span>
          </NuxtLink>

          <button
            @click="handleAddShortcut"
            type="button"
            class="w-full flex items-center gap-5 px-5 py-3.5 text-[15px] text-left transition-colors active:bg-black/5 cursor-pointer"
            :style="{ color: 'var(--color-text-primary)' }"
          >
            <svg class="w-5 h-5 flex-shrink-0" :style="{ color: 'var(--color-sidebar-icon)' }" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
            </svg>
            <span>Add Shortcut</span>
          </button>
        </div>

        <!-- DRAWER FOOTER (AVATAR 'S' + EMAIL + DROPDOWN + VERSI) -->
        <div
          class="border-t px-4 pt-3.5 relative"
          :style="{
            borderColor: 'var(--color-border-primary)',
            paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))'
          }"
        >
          <div
            v-if="showAccountMenu"
            class="mb-2 p-2.5 rounded-lg border text-xs space-y-1.5"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
          >
            <div class="px-1.5 py-1">
              <div class="text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Operator Aktif</div>
              <div class="font-semibold" :style="{ color: 'var(--color-text-primary)' }">{{ isGuest ? 'Guest (Terkunci)' : activeOperator }}</div>
            </div>
            <button
              @click="handleLogout"
              type="button"
              class="w-full text-left px-2 py-1.5 rounded font-medium active:bg-red-50 cursor-pointer"
              style="color: #dc2626;"
            >
              Keluar (Logout)
            </button>
          </div>

          <button
            @click="showAccountMenu = !showAccountMenu"
            type="button"
            class="w-full flex items-center justify-between gap-3 cursor-pointer"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-base text-white flex-shrink-0"
                style="background-color: #D32F2F;"
              >
                S
              </div>
              <span class="text-sm truncate" :style="{ color: 'var(--color-text-secondary)' }">
                spindounit7gresik@gmail.com
              </span>
            </div>
            <svg
              class="w-4 h-4 flex-shrink-0 transition-transform"
              :class="{ 'rotate-180': showAccountMenu }"
              :style="{ color: 'var(--color-text-secondary)' }"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>

          <div
            class="mt-2.5 pt-2 border-t flex items-center justify-between text-[11px]"
            :style="{ borderColor: 'var(--color-border-secondary)', color: 'var(--color-text-tertiary)' }"
          >
            <span>SIKUTA GEN 1</span>
            <span class="font-mono font-medium">Versi 1.3.0</span>
          </div>
        </div>
      </aside>
    </transition>

    <!-- ==================== BODY WRAPPER: DESKTOP SIDEBAR + CONTENT ==================== -->
    <div class="flex-1 flex overflow-hidden min-h-0">
      <!-- DESKTOP SIDEBAR (MODERN DARK INDUSTRIAL RAIL, >= md) -->
      <aside
        class="hidden md:flex h-full flex-col flex-shrink-0 transition-all duration-200 ease-in-out select-none border-r"
        :class="isSidebarExpanded ? 'w-56 sm:w-60' : 'w-16'"
        :style="{ backgroundColor: 'var(--color-desktop-sidebar-bg)', borderColor: 'var(--color-desktop-sidebar-border)' }"
      >
        <div class="flex-1 py-3 overflow-y-auto overflow-x-hidden space-y-1">
          <div
            v-if="isSidebarExpanded"
            class="px-4 pb-1 text-[10px] font-bold uppercase tracking-widest"
            :style="{ color: 'var(--color-text-tertiary)' }"
          >
            Navigasi Gudang
          </div>
          <template v-for="(item, index) in menuItems" :key="item.route">
            <div v-if="index === 9" class="my-2.5 mx-3 border-t" :style="{ borderColor: 'var(--color-desktop-sidebar-border)' }"></div>
            <div
              v-if="index === 9 && isSidebarExpanded"
              class="px-4 pt-0.5 pb-1 text-[10px] font-bold uppercase tracking-widest"
              :style="{ color: 'var(--color-text-tertiary)' }"
            >
              Sistem
            </div>

            <NuxtLink
              :to="item.route"
              class="flex items-center text-xs transition-all relative group h-10 mx-2.5 px-2.5 rounded-xl"
              :class="[
                isActiveRoute(item.route)
                  ? 'font-semibold shadow-xs'
                  : 'hover:opacity-90'
              ]"
              :style="isActiveRoute(item.route)
                ? {
                    background: 'var(--color-desktop-sidebar-active-bg)',
                    color: 'var(--color-desktop-sidebar-active-text)',
                    boxShadow: 'inset 0 0 0 1px var(--color-desktop-sidebar-active-border)'
                  }
                : { color: 'var(--color-desktop-sidebar-text)' }"
              :title="!isSidebarExpanded ? item.label : undefined"
            >
              <span
                v-if="isActiveRoute(item.route)"
                class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-red-500"
              />
              <div class="w-8 h-8 flex-shrink-0 flex items-center justify-center mr-2">
                <div
                  class="flex items-center justify-center transition-colors"
                  :style="isActiveRoute(item.route)
                    ? { color: 'var(--color-desktop-sidebar-active-icon)' }
                    : { color: 'var(--color-desktop-sidebar-icon)' }"
                >
                  <svg v-if="item.icon === 'warehouse'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M3 10h18M5 10v11M19 10v11M9 21v-6a2 2 0 012-2h2a2 2 0 012 2v6M4 10l8-7 8 7" />
                  </svg>
                  <svg v-else-if="item.icon === 'table-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 4h18M3 8h18M3 4v16a1 1 0 001 1h16a1 1 0 001-1V4M8 8v13m8-13v13" />
                  </svg>
                  <svg v-else-if="item.icon === 'grid-rack'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                  </svg>
                  <svg v-else-if="item.icon === 'history-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  <svg v-else-if="item.icon === 'total-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  <svg v-else-if="item.icon === 'stock-opname'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <svg v-else-if="item.icon === 'database-card'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                  </svg>
                  <svg v-else-if="item.icon === 'printer'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  <svg v-else-if="item.icon === 'settings'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <svg v-else-if="item.icon === 'info'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <svg v-else-if="item.icon === 'chat'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>
                  <svg v-else-if="item.icon === 'gallery'" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </div>
              </div>

              <span
                v-if="isSidebarExpanded"
                class="truncate whitespace-nowrap text-[13px] tracking-normal"
              >
                {{ item.label }}
              </span>
            </NuxtLink>
          </template>
        </div>

        <div
          v-if="isSidebarExpanded"
          class="px-3 py-3 border-t space-y-2"
          :style="{ borderColor: 'var(--color-desktop-sidebar-border)' }"
        >
          <button
            @click="cycleTheme"
            class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer border hover:opacity-90"
            :style="{
              backgroundColor: 'var(--color-surface-secondary)',
              borderColor: 'var(--color-border-primary)',
              color: 'var(--color-text-primary)'
            }"
          >
            <span class="flex items-center gap-2">
              <svg v-if="themeMode === 'light'" class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <svg v-else class="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <span>{{ themeMode === 'dark' ? 'Mode Gelap' : 'Mode Terang' }}</span>
            </span>
            <span class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">v1.3.0</span>
          </button>
        </div>
      </aside>

      <!-- MAIN CONTENT VIEW (adds bottom padding on mobile for fixed bottom nav + pull-to-refresh) -->
      <main
        ref="mainScrollRef"
        @touchstart.passive="onPtrTouchStart"
        @touchmove.passive="onPtrTouchMove"
        @touchend="onPtrTouchEnd"
        class="relative flex-1 flex flex-col min-w-0 min-h-0 overflow-y-auto transition-colors duration-300 pb-[64px] md:pb-0"
        :style="{ backgroundColor: 'var(--color-surface-primary)' }"
      >
        <!-- PULL-TO-REFRESH INDICATOR (MOBILE / ANDROID APP) -->
        <div
          v-if="ptrDistance > 8 || ptrRefreshing"
          class="md:hidden pointer-events-none flex items-center justify-center overflow-hidden transition-all duration-150 flex-shrink-0"
          :style="{ height: `${ptrRefreshing ? 52 : Math.min(ptrDistance, 76)}px` }"
        >
          <div
            class="flex items-center gap-2 px-3.5 py-1.5 rounded-full shadow-md border text-xs font-medium"
            :style="{
              backgroundColor: 'var(--color-surface-elevated)',
              borderColor: 'var(--color-border-primary)',
              color: ptrDistance >= PTR_THRESHOLD || ptrRefreshing ? '#E53935' : 'var(--color-text-secondary)'
            }"
          >
            <svg
              class="w-4 h-4 transition-transform"
              :class="{ 'animate-spin': ptrRefreshing }"
              :style="!ptrRefreshing ? { transform: `rotate(${Math.min(ptrDistance * 3.5, 360)}deg)` } : undefined"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-2.64-6.36L21 8m0-5v5h-5" />
            </svg>
            <span>
              {{ ptrRefreshing ? 'Memperbarui data...' : ptrDistance >= PTR_THRESHOLD ? 'Lepaskan untuk refresh' : 'Tarik untuk refresh' }}
            </span>
          </div>
        </div>

        <!-- READ-ONLY GUEST BANNER (VISIBLE WHEN GUEST, EXCEPT ON PENGATURAN OPERATOR) -->
        <div
          v-if="isGuest && route.path !== '/pengaturan-operator'"
          class="px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-xs flex-shrink-0"
          :style="{
            backgroundColor: 'var(--color-warning-bg)',
            borderColor: 'var(--color-warning-border)',
            color: 'var(--color-warning-text)'
          }"
        >
          <div class="flex items-center gap-2 min-w-0">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <span class="truncate">
              <strong>Mode Guest (Hanya Lihat)</strong> — Login akun Operator untuk input, edit, atau hapus data.
            </span>
          </div>
          <NuxtLink
            to="/pengaturan-operator"
            class="px-3 py-1 rounded-full font-bold text-[11px] text-white flex-shrink-0 transition-opacity hover:opacity-90"
            style="background-color: #d97706;"
          >
            Login Operator →
          </NuxtLink>
        </div>

        <slot />
      </main>
    </div>

    <!-- ==================== MOBILE BOTTOM NAVIGATION BAR (< md) ==================== -->
    <nav
      class="md:hidden fixed bottom-0 inset-x-0 z-30 border-t select-none shadow-[0_-6px_24px_rgba(15,23,42,0.08)] rounded-t-2xl"
      :style="{
        backgroundColor: 'var(--color-header-bg)',
        borderColor: 'var(--color-header-border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)'
      }"
      aria-label="Navigasi Utama"
    >
      <div class="grid grid-cols-6 h-16 px-1">
        <NuxtLink
          v-for="tab in mobileBottomTabs"
          :key="tab.route"
          :to="tab.route"
          class="relative flex flex-col items-center justify-center px-0.5 pt-1.5 pb-1 transition-all active:scale-95"
          :style="isActiveRoute(tab.route)
            ? { color: '#E53935' }
            : { color: 'var(--color-text-tertiary)' }"
        >
          <!-- MODERN PILL ICON -->
          <div
            class="mb-0.5 flex items-center justify-center rounded-full px-3 py-1 transition-all duration-200"
            :style="isActiveRoute(tab.route)
              ? { background: 'linear-gradient(135deg, #E53935 0%, #C62828 100%)', color: '#ffffff', boxShadow: '0 4px 10px rgba(229,57,53,0.32)' }
              : undefined"
          >
            <!-- Inventaris Gudang -->
            <svg v-if="tab.icon === 'warehouse'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M4 10h16M5 10v11M19 10v11M9 21v-6a2 2 0 012-2h2a2 2 0 012 2v6M3 10l9-6 9 6" />
            </svg>
            <!-- List Pipa -->
            <svg v-else-if="tab.icon === 'table-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 9h8M8 13h8M8 17h5" />
            </svg>
            <!-- Inventaris Pergudang -->
            <svg v-else-if="tab.icon === 'grid-rack'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <rect x="4" y="4" width="16" height="16" rx="1.5" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16M4 12h16" />
            </svg>
            <!-- History Stok -->
            <svg v-else-if="tab.icon === 'history-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
            </svg>
            <!-- Total Stok -->
            <svg v-else-if="tab.icon === 'total-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1" />
            </svg>
            <!-- Stock Opname -->
            <svg v-else-if="tab.icon === 'stock-opname'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M4 10h16M5 10v11M19 10v11M8 14h8v7H8v-7zM3 10l9-6 9 6" />
            </svg>
          </div>

          <!-- LABEL -->
          <span
            class="text-[9.5px] leading-[1.15] text-center line-clamp-1 tracking-tight"
            :class="isActiveRoute(tab.route) ? 'font-bold' : 'font-medium'"
          >
            {{ tab.label }}
          </span>
        </NuxtLink>
      </div>
    </nav>

    <!-- ==================== GLOBAL SAVE / ERROR TOAST STACK (WEB & ANDROID) ==================== -->
    <div class="fixed top-16 left-3 right-3 md:left-auto md:right-5 md:w-96 z-[9999] flex flex-col gap-2 pointer-events-none">
      <transition-group
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2 scale-95"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0 scale-100"
        leave-to-class="opacity-0 -translate-y-2 scale-95"
      >
        <div
          v-for="t in toasts"
          :key="t.id"
          class="pointer-events-auto px-4 py-3 rounded-xl shadow-xl border text-xs sm:text-sm font-medium flex items-start justify-between gap-3"
          :style="t.type === 'success'
            ? { backgroundColor: '#15803d', borderColor: '#166534', color: '#ffffff' }
            : t.type === 'error'
              ? { backgroundColor: '#dc2626', borderColor: '#991b1b', color: '#ffffff' }
              : { backgroundColor: '#1f2937', borderColor: '#374151', color: '#ffffff' }"
        >
          <div class="flex items-start gap-2.5 min-w-0">
            <span class="font-bold flex-shrink-0 mt-0.5">
              {{ t.type === 'success' ? '✓' : t.type === 'error' ? '⚠' : 'ℹ' }}
            </span>
            <span class="break-words leading-snug">{{ t.message }}</span>
          </div>
          <button
            @click="removeToast(t.id)"
            type="button"
            class="text-white/80 hover:text-white flex-shrink-0 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            ✕
          </button>
        </div>
      </transition-group>
    </div>

    <!-- ==================== MOBILE TOAST NOTIFICATION ==================== -->
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 translate-y-2"
    >
      <div
        v-if="layoutToast"
        class="fixed bottom-20 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:w-80 z-50 px-4 py-3 rounded-lg shadow-xl text-xs font-medium text-white flex items-center justify-between"
        style="background-color: #1f2937;"
      >
        <span>{{ layoutToast }}</span>
        <button @click="layoutToast = ''" class="ml-3 text-gray-300 cursor-pointer">✕</button>
      </div>
    </transition>

    <!-- ==================== ADD SHORTCUT / INSTALL PWA MODAL ==================== -->
    <div
      v-if="showShortcutModal"
      @click.self="showShortcutModal = false"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <div
        class="w-full max-w-sm rounded-xl border p-5 shadow-2xl space-y-4"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'var(--color-border-primary)' }"
      >
        <div class="flex items-center gap-3">
          <img src="/icon-192.png" alt="SIKUTA Spindo" class="w-10 h-10 rounded-lg object-contain bg-white border border-gray-100" />
          <div>
            <h3 class="text-sm font-semibold" :style="{ color: 'var(--color-text-primary)' }">
              Pasang SIKUTA di Layar Utama
            </h3>
            <p class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">
              Buka seperti aplikasi native tanpa address bar
            </p>
          </div>
        </div>

        <div class="text-xs space-y-2.5 leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
          <p><strong>Android (Chrome):</strong> Tekan ikon titik tiga (⋮) di pojok kanan atas browser, lalu pilih <em>"Tambahkan ke layar utama"</em> / <em>"Install app"</em>.</p>
          <p><strong>iPhone (Safari):</strong> Tekan tombol <em>Share</em> (kotak panah ke atas) di bawah layar, lalu pilih <em>"Add to Home Screen"</em>.</p>
        </div>

        <div class="flex justify-end">
          <button
            @click="showShortcutModal = false"
            type="button"
            class="px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer"
            style="background-color: #E53935;"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>

    <!-- POP-UP PERINGATAN GAGAL KIRIM KE GOOGLE SHEETS -->
    <div
      v-if="showFailedPopup && outboxStatus.errorCount > 0"
      @click.self="dismissFailedPopup"
      class="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div
        class="w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden"
        :style="{ backgroundColor: 'var(--color-surface-elevated)', borderColor: 'rgba(229, 57, 53, 0.4)' }"
      >
        <div
          class="px-5 py-4 border-b flex items-center justify-between gap-3"
          style="background: linear-gradient(135deg, rgba(229,57,53,0.12) 0%, rgba(183,28,28,0.06) 100%); border-color: rgba(229,57,53,0.25);"
        >
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-9 h-9 rounded-xl flex items-center justify-center text-white text-base flex-shrink-0" style="background-color: #E53935;">
              ⚠️
            </span>
            <div class="min-w-0">
              <h3 class="text-sm font-bold" :style="{ color: 'var(--color-text-primary)' }">
                Gagal Kirim ke Google Sheets
              </h3>
              <p class="text-[11px]" :style="{ color: 'var(--color-text-secondary)' }">
                {{ outboxStatus.errorCount }} data belum berhasil ditulis ke Sheets / Kartu Stok
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="dismissFailedPopup"
            class="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer hover:bg-black/10"
            :style="{ color: 'var(--color-text-secondary)' }"
          >
            ✕
          </button>
        </div>

        <div class="p-4 space-y-3 max-h-80 overflow-y-auto text-xs">
          <p class="leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
            Data transaksi Bapak <strong>tetap 100% aman di Database Neon (SIKUTA GEN 1)</strong>, namun pengiriman backup ke Google Sheets mengalami kendala berikut:
          </p>

          <div
            v-if="outboxStatus.failedItems && outboxStatus.failedItems.length > 0"
            class="space-y-2"
          >
            <div
              v-for="fi in outboxStatus.failedItems"
              :key="fi.id"
              class="p-2.5 rounded-xl border space-y-1"
              :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="font-bold font-mono text-[11px]" :style="{ color: 'var(--color-text-primary)' }">
                  #{{ fi.id }} • {{ fi.sku }}
                </span>
                <span class="text-[10px] font-mono" :style="{ color: 'var(--color-text-tertiary)' }">
                  GD {{ fi.gudang }} {{ fi.blok }}
                </span>
              </div>
              <div v-if="fi.notes && fi.notes !== '-'" class="text-[11px] truncate" :style="{ color: 'var(--color-text-secondary)' }">
                {{ fi.notes }}
              </div>
              <div class="text-[10px] text-rose-500 break-words">
                Error: {{ fi.lastError }}
              </div>
            </div>
          </div>
          <div
            v-else-if="outboxStatus.lastError"
            class="p-3 rounded-xl border text-[11px] text-rose-500 break-words"
            style="background-color: rgba(229,57,53,0.08); border-color: rgba(229,57,53,0.3);"
          >
            {{ outboxStatus.lastError }}
          </div>
        </div>

        <div
          class="px-5 py-3.5 border-t flex items-center justify-end gap-2.5"
          :style="{ borderColor: 'var(--color-border-primary)', backgroundColor: 'var(--color-surface-secondary)' }"
        >
          <button
            type="button"
            @click="dismissFailedPopup"
            class="btn-appsheet-cancel"
          >
            Tutup
          </button>
          <button
            v-if="!isGuest"
            type="button"
            :disabled="isRetryingOutbox"
            @click="retryServerOutboxErrors"
            class="btn-appsheet-save disabled:opacity-60"
          >
            {{ isRetryingOutbox ? 'Mengirim Ulang...' : 'Kirim Ulang Sekarang' }}
          </button>
        </div>
      </div>
    </div>

    <!-- GLOBAL QUICK SEARCH MODAL (CTRL+K) -->
    <QuickSearchModal :open="showQuickSearch" @close="showQuickSearch = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOperator } from '~/composables/useOperator'
import { useWarehouse } from '~/composables/useWarehouse'
import { useDatabase } from '~/composables/useDatabase'
import { useTheme } from '~/composables/useTheme'
import { usePwa } from '~/composables/usePwa'
import { useToast } from '~/composables/useToast'
import { useAuth } from '~/composables/useAuth'
import { useSheetsQueue } from '~/composables/useSheetsQueue'

const route = useRoute()
const router = useRouter()
const { activeOperator, isGuest } = useOperator()
const { isSyncing, lastSyncedAt, initStore, syncFromSheets, runInitialCutoffFromSheets, startAutoSync } = useWarehouse()
const { isConnected } = useDatabase()
const { themeMode, toggleTheme } = useTheme()
const { promptInstall } = usePwa()
const { toasts, removeToast } = useToast()
const { user: authUser, logout } = useAuth()
const {
  outboxStatus,
  isCheckingStatus,
  isRetryingOutbox,
  showFailedPopup,
  refreshOutboxStatus,
  retryServerOutboxErrors,
  dismissFailedPopup,
  resumeSheetsQueue
} = useSheetsQueue()

const handleCheckOutbox = async () => {
  await refreshOutboxStatus({ showFeedback: true, openPopupOnError: true })
}

// PULL-TO-REFRESH STATE (MOBILE & ANDROID APK)
const PTR_THRESHOLD = 68
const mainScrollRef = ref<HTMLElement | null>(null)
const ptrStartY = ref<number | null>(null)
const ptrDistance = ref(0)
const ptrRefreshing = ref(false)

const isAtScrollTop = (target: EventTarget | null): boolean => {
  let el = target as HTMLElement | null
  while (el && el !== mainScrollRef.value) {
    if (el.scrollTop > 0) return false
    el = el.parentElement
  }
  return (mainScrollRef.value?.scrollTop || 0) <= 0
}

const onPtrTouchStart = (e: TouchEvent) => {
  if (ptrRefreshing.value || e.touches.length !== 1) return
  if (isAtScrollTop(e.target)) {
    ptrStartY.value = e.touches[0].clientY
    ptrDistance.value = 0
  } else {
    ptrStartY.value = null
  }
}

const onPtrTouchMove = (e: TouchEvent) => {
  if (ptrStartY.value === null || ptrRefreshing.value || e.touches.length !== 1) return
  const dy = e.touches[0].clientY - ptrStartY.value
  if (dy > 0) {
    ptrDistance.value = Math.min(90, Math.round(dy * 0.5))
  } else {
    ptrStartY.value = null
    ptrDistance.value = 0
  }
}

const onPtrTouchEnd = async () => {
  if (ptrStartY.value === null) return
  const shouldRefresh = ptrDistance.value >= PTR_THRESHOLD
  ptrStartY.value = null

  if (shouldRefresh && !ptrRefreshing.value) {
    ptrRefreshing.value = true
    try {
      await syncFromSheets(false)
    } finally {
      ptrRefreshing.value = false
      ptrDistance.value = 0
    }
  } else {
    ptrDistance.value = 0
  }
}

// WELCOME TRANSITION OVERLAY AFTER GOOGLE LOGIN (initialized synchronously so dashboard never flashes first)
const showWelcomeOverlay = ref(route.query.welcome === '1')
const showQuickSearch = ref(false)

const handleGlobalKeydown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    showQuickSearch.value = !showQuickSearch.value
  }
}

onMounted(() => {
  // Aktifkan sinkronisasi hemat kuota & lanjutkan antrean Sheets jika ada yang tertunda
  startAutoSync()
  resumeSheetsQueue()
  window.addEventListener('keydown', handleGlobalKeydown)

  if (showWelcomeOverlay.value) {
    const cleanQuery = { ...route.query }
    delete cleanQuery.welcome
    router.replace({ path: route.path, query: cleanQuery })

    setTimeout(() => {
      showWelcomeOverlay.value = false
    }, 1450)
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
})

// DESKTOP SIDEBAR STATE
const isSidebarExpanded = ref(true)
const showSyncMenu = ref(false)
const showDesktopAccountMenu = ref(false)

const handleLogout = async () => {
  showDesktopAccountMenu.value = false
  showAccountMenu.value = false
  isMobileDrawerOpen.value = false
  await logout()
}

// MOBILE DRAWER & POPUPS STATE
const isMobileDrawerOpen = ref(false)
const showMobileMoreMenu = ref(false)
const showAccountMenu = ref(false)
const showShortcutModal = ref(false)
const layoutToast = ref('')

const showToast = (msg: string) => {
  layoutToast.value = msg
  setTimeout(() => {
    if (layoutToast.value === msg) layoutToast.value = ''
  }, 3000)
}

watch(() => route.fullPath, () => {
  isMobileDrawerOpen.value = false
  showMobileMoreMenu.value = false
  showSyncMenu.value = false
})

const toggleSidebar = () => {
  isSidebarExpanded.value = !isSidebarExpanded.value
}

const cycleTheme = () => {
  toggleTheme()
}

const triggerSync = async () => {
  await syncFromSheets(false)
}

watch(showSyncMenu, (open) => {
  if (open) void refreshOutboxStatus()
})

watch(showMobileMoreMenu, (open) => {
  if (open) void refreshOutboxStatus()
})

const confirmInitialCutoff = async () => {
  showSyncMenu.value = false
  showMobileMoreMenu.value = false
  if (typeof window !== 'undefined') {
    const ok = window.confirm(
      'Samakan data awal dari Google Sheets ke Neon sekarang?\n\nGunakan fitur ini hanya 1 kali untuk menyamakan data awal sebelum seluruh operator menggunakan SIKUTA GEN 1.'
    )
    if (!ok) return
  }
  await runInitialCutoffFromSheets()
}

const handleShareApp = async () => {
  isMobileDrawerOpen.value = false
  const shareUrl = window.location.href
  const shareData = {
    title: 'SIKUTA GEN 1',
    text: 'Aplikasi Inventaris Gudang SIKUTA GEN 1 - PT SPINDO Unit 7',
    url: shareUrl
  }
  try {
    if (navigator.share) {
      await navigator.share(shareData)
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl)
      showToast('Link aplikasi berhasil disalin!')
    }
  } catch {
    // User cancelled native share sheet
  }
}

const handleAddShortcut = async () => {
  isMobileDrawerOpen.value = false
  const result = await promptInstall()
  if (result === 'installed') {
    showToast('SIKUTA berhasil ditambahkan ke layar utama!')
  } else if (result === 'manual') {
    showShortcutModal.value = true
  }
}

// EXACT APPSHEET MENU ITEMS
const menuItems = [
  { label: 'Inventaris Gudang', route: '/', icon: 'warehouse' },
  { label: 'List Pipa', route: '/list-pipa', icon: 'table-list' },
  { label: 'Inventaris Pergudang', route: '/inventaris-pergudang', icon: 'grid-rack' },
  { label: 'History Stok', route: '/history-stok', icon: 'history-list' },
  { label: 'Total Stok', route: '/total-stok', icon: 'total-list' },
  { label: 'Stock Opname', route: '/stock-opname', icon: 'stock-opname' },
  { label: 'Data Kode Material', route: '/data-kode-material', icon: 'database-card' },
  { label: 'Cetak Kartu Stok', route: '/cetak-kartu-stok', icon: 'printer' },
  { label: 'Pengaturan Operator', route: '/pengaturan-operator', icon: 'settings' },
  { label: 'About', route: '/about', icon: 'info' },
  { label: 'Feedback', route: '/feedback', icon: 'chat' },
  { label: 'App Gallery', route: '/app-gallery', icon: 'gallery' }
]

// 6 PRIMARY TABS FOR MOBILE BOTTOM NAVBAR (MATCHING SCREENSHOTS 2-7)
const visibleMenuItems = computed(() => {
  if (isGuest.value) {
    return menuItems.filter(m => m.route === '/pengaturan-operator')
  }
  return menuItems
})

const mobileBottomTabs = menuItems.slice(0, 6)

const currentPageTitle = computed(() => {
  const matched = menuItems.find(item => isActiveRoute(item.route))
  if (matched) return matched.label
  return 'SIKUTA Inventaris'
})

const isActiveRoute = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}
</script>

<style scoped>
@keyframes welcomePop {
  0% { opacity: 0; transform: scale(0.75) translateY(10px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes welcomeCheck {
  0% { opacity: 0; transform: scale(0); }
  60% { opacity: 1; transform: scale(1.18); }
  100% { opacity: 1; transform: scale(1); }
}

@keyframes welcomeText {
  0% { opacity: 0; transform: translateY(12px); }
  100% { opacity: 1; transform: translateY(0); }
}

@keyframes welcomeBar {
  0% { width: 0%; }
  100% { width: 100%; }
}

.animate-welcome-pop {
  animation: welcomePop 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.animate-welcome-check {
  animation: welcomeCheck 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.25s both;
}

.animate-welcome-text {
  animation: welcomeText 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
}

.animate-welcome-bar {
  animation: welcomeBar 1.35s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
</style>
