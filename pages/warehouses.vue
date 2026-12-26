<template>
  <div class="space-y-6">
    <!-- PAGE HEADER -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>Gudang & Plant Produksi Spindo</span>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 font-normal">
            {{ warehouses.length }} lokasi aktif
          </span>
        </h1>
        <p class="text-xs text-slate-400 mt-1">
          Pusat distribusi, penyimpanan bahan baku baja, dan gudang pipa siap kirim PT Steel Pipe Industry of Indonesia Tbk.
        </p>
      </div>
    </div>

    <!-- WAREHOUSE CARDS GRID -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div 
        v-for="wh in warehouses" 
        :key="wh.id"
        class="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 flex flex-col justify-between hover:border-amber-500/30 transition-all shadow-xl relative overflow-hidden group"
      >
        <div>
          <!-- Header Card -->
          <div class="flex items-start justify-between mb-4">
            <span class="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {{ wh.code }}
            </span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Operasional
            </span>
          </div>

          <h3 class="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
            {{ wh.name }}
          </h3>
          <p class="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
            <svg class="w-3.5 h-3.5 text-slate-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
            {{ wh.location }}
          </p>

          <!-- Metrics inside warehouse -->
          <div class="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-3 text-xs">
            <div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span class="text-slate-500 block text-[10px] uppercase font-semibold">SKU Tersimpan</span>
              <span class="text-base font-bold text-white">{{ getWarehouseItemCount(wh.id) }} Jenis</span>
            </div>
            <div class="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <span class="text-slate-500 block text-[10px] uppercase font-semibold">Luas Area</span>
              <span class="text-base font-bold text-amber-400">{{ wh.capacity_sqm.toLocaleString('id-ID') }} m²</span>
            </div>
          </div>

          <!-- PIC Info -->
          <div class="mt-4 p-3 rounded-xl bg-slate-800/30 border border-slate-800/60 text-xs">
            <div class="text-[10px] text-slate-500 uppercase font-semibold">Person In Charge (PIC)</div>
            <div class="font-bold text-white mt-0.5">{{ wh.pic_name }}</div>
            <div class="text-slate-400 text-[11px] font-mono mt-0.5">{{ wh.pic_phone }}</div>
          </div>
        </div>

        <!-- Footer Action -->
        <div class="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <NuxtLink 
            :to="`/inventory`" 
            class="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            Buka Inventaris Gudang Ini →
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useWarehouse } from '~/composables/useWarehouse'

const { warehouses, items } = useWarehouse()

const getWarehouseItemCount = (whId: string) => {
  return items.value.filter(i => i.warehouse_id === whId).length
}
</script>
