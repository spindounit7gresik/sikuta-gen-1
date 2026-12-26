<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
        About SIKUTA
      </h2>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="max-w-2xl mx-auto space-y-6">
        <div class="p-6 border border-gray-200 rounded-md bg-white shadow-2xs space-y-4">
          <div class="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div class="w-10 h-10 rounded-full bg-[#E53935] text-white flex items-center justify-center font-bold text-lg">
              S
            </div>
            <div>
              <h3 class="text-base font-bold text-gray-900">SIKUTA Inventaris Tahap 1</h3>
              <p class="text-xs text-gray-500">PT Steel Pipe Industry of Indonesia Tbk (Spindo)</p>
            </div>
          </div>

          <div class="space-y-3 text-xs text-gray-600 leading-relaxed">
            <p>
              <strong>SIKUTA</strong> (Sistem Informasi Pergudangan Spindo) Tahap 1 dirancang untuk membantu tim operasional dan logistik di lapangan dalam memantau persediaan pipa, plat coil baja, dan mutasi barang secara realtime dan akurat.
            </p>
            <div class="grid grid-cols-2 gap-3 pt-2">
              <div class="p-3 bg-gray-50 rounded border border-gray-200">
                <span class="font-semibold block text-gray-800">Versi Sistem</span>
                <span class="text-gray-500 font-mono">v1.2.0 (Nuxt 3 + Supabase)</span>
              </div>
              <div class="p-3 bg-gray-50 rounded border border-gray-200">
                <span class="font-semibold block text-gray-800">Hosting & Database</span>
                <span class="text-gray-500 font-mono">Vercel & Supabase Cloud</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
