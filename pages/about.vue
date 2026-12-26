<template>
  <div class="flex-1 flex flex-col" :style="{ backgroundColor: 'var(--color-surface-primary)' }">
    <!-- SUB-HEADER -->
    <div 
      class="h-14 px-6 border-b flex items-center justify-between flex-shrink-0"
      :style="{ backgroundColor: 'var(--color-header-bg)', borderColor: 'var(--color-header-border)' }"
    >
      <h2 class="text-base font-normal" :style="{ color: 'var(--color-text-primary)' }">
        About SIKUTA
      </h2>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="max-w-2xl mx-auto space-y-6">
        <div 
          class="p-6 border rounded-lg surface-card shadow-2xs space-y-4"
          :style="{ borderColor: 'var(--color-border-primary)' }"
        >
          <div class="flex items-center gap-3 pb-4 border-b" :style="{ borderColor: 'var(--color-border-secondary)' }">
            <div 
              class="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold text-lg"
              :style="{ backgroundColor: 'var(--color-accent)' }"
            >
              S
            </div>
            <div>
              <h3 class="text-base font-bold" :style="{ color: 'var(--color-text-primary)' }">SIKUTA Inventaris Tahap 1</h3>
              <p class="text-xs" :style="{ color: 'var(--color-text-tertiary)' }">PT Steel Pipe Industry of Indonesia Tbk (Spindo)</p>
            </div>
          </div>

          <div class="space-y-3 text-xs leading-relaxed" :style="{ color: 'var(--color-text-secondary)' }">
            <p>
              <strong :style="{ color: 'var(--color-text-primary)' }">SIKUTA</strong> (Sistem Informasi Pergudangan Spindo) Tahap 1 dirancang untuk membantu tim operasional dan logistik di lapangan dalam memantau persediaan pipa, plat coil baja, dan mutasi barang secara realtime dan akurat.
            </p>
            <div class="grid grid-cols-2 gap-3 pt-2">
              <div 
                class="p-3 rounded border"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="font-semibold block" :style="{ color: 'var(--color-text-primary)' }">Versi Sistem</span>
                <span class="font-mono text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">v1.3.0 (Nuxt 3 + Neon)</span>
              </div>
              <div 
                class="p-3 rounded border"
                :style="{ backgroundColor: 'var(--color-surface-secondary)', borderColor: 'var(--color-border-primary)' }"
              >
                <span class="font-semibold block" :style="{ color: 'var(--color-text-primary)' }">Hosting &amp; Database</span>
                <span class="font-mono text-[11px]" :style="{ color: 'var(--color-text-tertiary)' }">Cloudflare Pages + Neon PostgreSQL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
