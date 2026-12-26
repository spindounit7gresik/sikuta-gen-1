<template>
  <div class="h-screen w-full flex flex-col bg-white overflow-hidden text-gray-800 font-sans">
    <!-- TOP BAR -->
    <header class="h-14 px-4 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0 z-30 select-none">
      <!-- LEFT: TOGGLE MENU & TITLE -->
      <div class="flex items-center gap-4">
        <!-- HAMBURGER BUTTON -->
        <button 
          @click="toggleSidebar"
          type="button"
          class="p-2 -ml-1 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
          title="Toggle Menu"
          aria-label="Toggle Menu"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <!-- APP TITLE -->
        <h1 class="text-base sm:text-lg font-medium tracking-tight text-gray-800">
          SIKUTA Inventaris Tahap 1
        </h1>
      </div>

      <!-- RIGHT: SYNC & PROFILE AVATAR -->
      <div class="flex items-center gap-3">
        <!-- APPSHEET SYNC / REFRESH BUTTON -->
        <div class="flex items-center border border-gray-300 rounded overflow-hidden bg-white shadow-xs">
          <button 
            @click="triggerSync"
            class="px-2.5 py-1.5 text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors flex items-center cursor-pointer"
            :title="isSyncing ? 'Sedang sinkronisasi...' : 'Sinkronisasi Data'"
          >
            <svg 
              class="w-4 h-4 transition-transform duration-700" 
              :class="{ 'animate-spin text-red-600': isSyncing }"
              fill="none" 
              stroke="currentColor" 
              stroke-width="2" 
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <div class="w-px h-6 bg-gray-200"></div>
          <button 
            @click="showSyncMenu = !showSyncMenu"
            class="px-1.5 py-1.5 text-gray-500 hover:bg-gray-50 hover:text-gray-800 cursor-pointer"
          >
            <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>

        <!-- SYNC POPUP DROPDOWN -->
        <div 
          v-if="showSyncMenu" 
          class="absolute right-12 top-12 mt-1 w-56 bg-white border border-gray-200 rounded-md shadow-lg py-1.5 text-xs z-50"
        >
          <div class="px-3 py-2 border-b border-gray-100">
            <p class="font-semibold text-gray-700">Status Sinkronisasi</p>
            <p class="text-gray-500 text-[11px] mt-0.5">{{ isConfigured ? 'Terhubung Supabase (Cloud)' : 'Mode Lokal (Offline)' }}</p>
          </div>
          <NuxtLink 
            to="/settings" 
            @click="showSyncMenu = false" 
            class="block px-3 py-2 text-gray-700 hover:bg-gray-50 hover:text-red-600"
          >
            ⚙️ Pengaturan Supabase
          </NuxtLink>
        </div>

        <!-- RED AVATAR 'S' -->
        <div 
          class="w-8 h-8 rounded-full bg-[#E53935] text-white flex items-center justify-center font-bold text-sm shadow-xs select-none cursor-pointer"
          :title="`Operator Aktif: ${activeOperator}`"
        >
          S
        </div>
      </div>
    </header>

    <!-- BODY WRAPPER: SIDEBAR + CONTENT -->
    <div class="flex-1 flex overflow-hidden">
      <!-- SIDEBAR (COLLAPSIBLE LIKE APPSHEET) -->
      <aside 
        class="h-full bg-white border-r border-gray-200 flex flex-col flex-shrink-0 transition-all duration-200 ease-in-out select-none"
        :class="isSidebarExpanded ? 'w-56 sm:w-60' : 'w-14'"
      >
        <!-- NAV ITEMS SCROLLABLE -->
        <div class="flex-1 py-2 overflow-y-auto overflow-x-hidden space-y-0.5">
          <template v-for="(item, index) in menuItems" :key="item.route">
            <!-- DIVIDER BEFORE ABOUT -->
            <div v-if="index === 8" class="my-2 border-t border-gray-200"></div>

            <NuxtLink 
              :to="item.route"
              class="flex items-center text-xs font-normal transition-colors relative group h-10"
              :class="[
                isActiveRoute(item.route)
                  ? (isSidebarExpanded 
                      ? 'bg-red-50/90 text-[#E53935] font-medium rounded-r-full pr-3' 
                      : 'text-[#E53935]')
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
              ]"
              :title="!isSidebarExpanded ? item.label : undefined"
            >
              <!-- ICON CONTAINER (Centered in 56px slot) -->
              <div class="w-14 h-10 flex-shrink-0 flex items-center justify-center">
                <!-- If active and collapsed: highlight circle around icon -->
                <div 
                  class="flex items-center justify-center transition-colors"
                  :class="[
                    isActiveRoute(item.route) && !isSidebarExpanded 
                      ? 'w-8 h-8 rounded-full bg-red-50 text-[#E53935]' 
                      : (isActiveRoute(item.route) ? 'text-[#E53935]' : 'text-gray-500 group-hover:text-gray-700')
                  ]"
                >
                  <!-- 1. Inventaris Gudang (Warehouse/Building Icon) -->
                  <svg v-if="item.icon === 'warehouse'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 21h18M3 10h18M5 10v11M19 10v11M9 21v-6a2 2 0 012-2h2a2 2 0 012 2v6M4 10l8-7 8 7" />
                  </svg>

                  <!-- 2. List Pipa (List/Table with Header Icon) -->
                  <svg v-else-if="item.icon === 'table-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 4h18M3 8h18M3 4v16a1 1 0 001 1h16a1 1 0 001-1V4M8 8v13m8-13v13" />
                  </svg>

                  <!-- 3. Inventaris Pergudang (Grid 4-Square Icon) -->
                  <svg v-else-if="item.icon === 'grid-rack'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                  </svg>

                  <!-- 4. History Stok (Checklist / Bullet History Icon) -->
                  <svg v-else-if="item.icon === 'history-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>

                  <!-- 5. Total Stok (List with lines Icon) -->
                  <svg v-else-if="item.icon === 'total-list'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>

                  <!-- 6. Stock Opname (Audit / Clipboard Box Icon) -->
                  <svg v-else-if="item.icon === 'stock-opname'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>

                  <!-- 7. Data Kode Material (Database / Master Card Icon) -->
                  <svg v-else-if="item.icon === 'database-card'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                  </svg>

                  <!-- 8. Pengaturan Operator (Gear / Settings Red Active Icon) -->
                  <svg v-else-if="item.icon === 'settings'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>

                  <!-- 9. About (Info Icon) -->
                  <svg v-else-if="item.icon === 'info'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>

                  <!-- 10. Feedback (Speech Bubble Icon) -->
                  <svg v-else-if="item.icon === 'chat'" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                  </svg>

                  <!-- 11. App Gallery (3x3 Dots Grid Icon) -->
                  <svg v-else-if="item.icon === 'gallery'" class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </div>
              </div>

              <!-- LABEL (Visible only when expanded) -->
              <span 
                v-if="isSidebarExpanded" 
                class="truncate whitespace-nowrap text-[13px] tracking-normal"
              >
                {{ item.label }}
              </span>
            </NuxtLink>
          </template>
        </div>
      </aside>

      <!-- MAIN CONTENT VIEW -->
      <main class="flex-1 flex flex-col min-w-0 bg-white overflow-y-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useOperator } from '~/composables/useOperator'
import { useWarehouse } from '~/composables/useWarehouse'
import { useSupabase } from '~/composables/useSupabase'

const route = useRoute()
const { activeOperator } = useOperator()
const { isSyncing, initStore } = useWarehouse()
const { isConfigured } = useSupabase()

// SIDEBAR TOGGLE STATE (false = Gambar 1 Icon only, true = Gambar 2 Full menu)
const isSidebarExpanded = ref(false)
const showSyncMenu = ref(false)

const toggleSidebar = () => {
  isSidebarExpanded.value = !isSidebarExpanded.value
}

const triggerSync = async () => {
  await initStore()
}

// EXACT APPSHEET MENU ITEMS FROM SCREENSHOT
const menuItems = [
  { label: 'Inventaris Gudang', route: '/', icon: 'warehouse' },
  { label: 'List Pipa', route: '/list-pipa', icon: 'table-list' },
  { label: 'Inventaris Pergudang', route: '/inventaris-pergudang', icon: 'grid-rack' },
  { label: 'History Stok', route: '/history-stok', icon: 'history-list' },
  { label: 'Total Stok', route: '/total-stok', icon: 'total-list' },
  { label: 'Stock Opname', route: '/stock-opname', icon: 'stock-opname' },
  { label: 'Data Kode Material', route: '/data-kode-material', icon: 'database-card' },
  { label: 'Pengaturan Operator', route: '/pengaturan-operator', icon: 'settings' },
  // Divider here
  { label: 'About', route: '/about', icon: 'info' },
  { label: 'Feedback', route: '/feedback', icon: 'chat' },
  { label: 'App Gallery', route: '/app-gallery', icon: 'gallery' }
]

const isActiveRoute = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}
</script>
