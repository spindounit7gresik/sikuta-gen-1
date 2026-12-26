<template>
  <div class="flex-1 flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div 
      class="h-14 px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
        App Gallery
      </h2>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <div 
          class="border rounded-lg p-5 surface-card shadow-2xs space-y-3"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div 
            class="w-10 h-10 rounded-md flex items-center justify-center font-bold"
            :style="{ backgroundColor: 'var(--color-sidebar-active-bg)', color: 'var(--color-accent)' }"
          >
            SK
          </div>
          <div>
            <h3 class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">SIKUTA Inventaris Tahap 1</h3>
            <p class="text-xs mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Sistem Pergudangan Pipa & Coil Baja Spindo</p>
          </div>
          <span 
            class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded border"
            :style="{ backgroundColor: 'var(--color-success-bg)', color: 'var(--color-success-text)', borderColor: 'var(--color-success-border)' }"
          >
            Aplikasi Aktif
          </span>
        </div>

        <div 
          class="border rounded-lg p-5 surface-card shadow-2xs space-y-3 opacity-75"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div 
            class="w-10 h-10 rounded-md flex items-center justify-center font-bold"
            :style="{ backgroundColor: 'var(--color-info-bg)', color: 'var(--color-info-text)' }"
          >
            QC
          </div>
          <div>
            <h3 class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">SIKUTA QC & Lab Uji Pipa</h3>
            <p class="text-xs mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Pemeriksaan Uji Tarik, Hidrostatik, Dimensi</p>
          </div>
          <span 
            class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded border"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', borderColor: 'var(--color-border-primary)' }"
          >
            Tahap 2 (Planned)
          </span>
        </div>

        <div 
          class="border rounded-lg p-5 surface-card shadow-2xs space-y-3 opacity-75"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div 
            class="w-10 h-10 rounded-md flex items-center justify-center font-bold"
            :style="{ backgroundColor: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' }"
          >
            SJ
          </div>
          <div>
            <h3 class="font-bold text-sm" :style="{ color: 'var(--color-text-primary)' }">SIKUTA E-Surat Jalan & Dispatch</h3>
            <p class="text-xs mt-0.5" :style="{ color: 'var(--color-text-tertiary)' }">Tracking pengiriman ekspedisi armada truk</p>
          </div>
          <span 
            class="inline-block px-2 py-0.5 text-[10px] font-semibold rounded border"
            :style="{ backgroundColor: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', borderColor: 'var(--color-border-primary)' }"
          >
            Tahap 3 (Planned)
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
