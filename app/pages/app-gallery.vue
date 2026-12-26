<template>
  <div class="flex-1 flex flex-col bg-white">
    <!-- SUB-HEADER -->
    <div class="h-14 px-6 border-b border-gray-200 flex items-center justify-between bg-white flex-shrink-0">
      <h2 class="text-base font-normal text-gray-800">
        App Gallery
      </h2>
    </div>

    <!-- CONTENT -->
    <div class="flex-1 overflow-y-auto p-6 md:p-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <div class="border border-gray-200 rounded-md p-5 bg-white shadow-2xs space-y-3">
          <div class="w-10 h-10 rounded-md bg-red-100 text-[#E53935] flex items-center justify-center font-bold">
            SK
          </div>
          <div>
            <h3 class="font-bold text-gray-900 text-sm">SIKUTA Inventaris Tahap 1</h3>
            <p class="text-xs text-gray-500 mt-0.5">Sistem Pergudangan Pipa & Coil Baja Spindo</p>
          </div>
          <span class="inline-block px-2 py-0.5 bg-green-50 text-green-700 text-[10px] font-semibold rounded border border-green-200">
            Aplikasi Aktif
          </span>
        </div>

        <div class="border border-gray-200 rounded-md p-5 bg-white shadow-2xs space-y-3 opacity-75">
          <div class="w-10 h-10 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            QC
          </div>
          <div>
            <h3 class="font-bold text-gray-900 text-sm">SIKUTA QC & Lab Uji Pipa</h3>
            <p class="text-xs text-gray-500 mt-0.5">Pemeriksaan Uji Tarik, Hidrostatik, Dimensi</p>
          </div>
          <span class="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-semibold rounded border border-gray-200">
            Tahap 2 (Planned)
          </span>
        </div>

        <div class="border border-gray-200 rounded-md p-5 bg-white shadow-2xs space-y-3 opacity-75">
          <div class="w-10 h-10 rounded-md bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
            SJ
          </div>
          <div>
            <h3 class="font-bold text-gray-900 text-sm">SIKUTA E-Surat Jalan & Dispatch</h3>
            <p class="text-xs text-gray-500 mt-0.5">Tracking pengiriman ekspedisi armada truk</p>
          </div>
          <span class="inline-block px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-semibold rounded border border-gray-200">
            Tahap 3 (Planned)
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
