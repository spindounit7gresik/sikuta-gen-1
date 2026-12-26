<template>
  <div class="space-y-6 max-w-4xl">
    <!-- PAGE HEADER -->
    <div>
      <h1 class="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
        <span>Koneksi Supabase & Panduan Vercel</span>
      </h1>
      <p class="text-xs text-slate-400 mt-1">
        Kelola integrasi database cloud gratis Supabase (PostgreSQL) dan petunjuk deployment ke Vercel.
      </p>
    </div>

    <!-- CONNECTION STATUS BADGE -->
    <div 
      class="p-5 rounded-2xl border flex items-center justify-between"
      :class="isConfigured 
        ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-300' 
        : 'bg-amber-950/30 border-amber-800/60 text-amber-300'"
    >
      <div class="flex items-center gap-3">
        <div 
          class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg"
          :class="isConfigured ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'"
        >
          {{ isConfigured ? '✓' : '!' }}
        </div>
        <div>
          <h2 class="text-sm font-bold text-white">
            {{ isConfigured ? 'Supabase Terhubung (Live Mode)' : 'Mode Demo / Offline Aktif' }}
          </h2>
          <p class="text-xs text-slate-400 mt-0.5">
            {{ isConfigured 
              ? 'Aplikasi terhubung ke database cloud PostgreSQL Supabase.' 
              : 'Data saat ini tersimpan aman di browser (LocalStorage). Masukkan kredensial Supabase untuk mengaktifkan sinkronisasi database cloud online.' }}
          </p>
        </div>
      </div>

      <button 
        v-if="isConfigured"
        @click="handleDisconnect" 
        class="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
      >
        Putuskan Koneksi
      </button>
    </div>

    <!-- SUPABASE CONFIGURATION FORM -->
    <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-5">
      <h3 class="text-sm font-bold text-white flex items-center gap-2">
        <span>Pengaturan Kredensial Supabase</span>
        <span class="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400">100% Gratis</span>
      </h3>

      <div class="space-y-4 text-xs">
        <div>
          <label class="block text-slate-400 mb-1 font-semibold">Supabase Project URL</label>
          <input 
            v-model="inputUrl" 
            type="text" 
            placeholder="https://xyzabcdefghijkl.supabase.co" 
            class="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-amber-500 outline-none"
          />
          <p class="text-[11px] text-slate-500 mt-1">Dapatkan di dashboard Supabase: Project Settings ➔ API ➔ Project URL</p>
        </div>

        <div>
          <label class="block text-slate-400 mb-1 font-semibold">Supabase Anon Public API Key</label>
          <input 
            v-model="inputKey" 
            type="password" 
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
            class="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-amber-500 outline-none"
          />
          <p class="text-[11px] text-slate-500 mt-1">Dapatkan di dashboard Supabase: Project Settings ➔ API ➔ anon public key</p>
        </div>

        <div class="pt-2 flex items-center gap-3">
          <button 
            @click="handleSave"
            class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 cursor-pointer transition-all"
          >
            Simpan & Sambungkan Supabase
          </button>
        </div>
      </div>
    </div>

    <!-- STEP-BY-STEP PANDUAN SUPABASE & VERCEL -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
      <!-- SUPABASE SETUP -->
      <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-3">
        <div class="flex items-center gap-2 text-white font-bold text-sm">
          <span class="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">1</span>
          Setup Supabase Gratis
        </div>
        <ol class="list-decimal list-inside space-y-2 text-slate-400 leading-relaxed">
          <li>Daftar akun gratis di <a href="https://supabase.com" target="_blank" class="text-amber-400 underline">supabase.com</a>.</li>
          <li>Klik <strong class="text-white">"New Project"</strong>, beri nama misalnya <code class="text-amber-400">spindo-wms</code>.</li>
          <li>Buka menu <strong class="text-white">SQL Editor</strong> di sidebar kiri Supabase.</li>
          <li>Salin dan jalankan skrip SQL skema dari file:
            <div class="mt-1 p-2 rounded bg-slate-950 font-mono text-[11px] text-slate-300 border border-slate-800">
              sikuta-gen-1/supabase/schema.sql
            </div>
          </li>
          <li>Salin <strong class="text-white">Project URL</strong> dan <strong class="text-white">anon key</strong> lalu tempel pada form di atas.</li>
        </ol>
      </div>

      <!-- VERCEL DEPLOY -->
      <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-3">
        <div class="flex items-center gap-2 text-white font-bold text-sm">
          <span class="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs">2</span>
          Deploy ke Vercel Gratis
        </div>
        <ol class="list-decimal list-inside space-y-2 text-slate-400 leading-relaxed">
          <li>Push folder project ini ke akun GitHub Anda.</li>
          <li>Buka <a href="https://vercel.com" target="_blank" class="text-amber-400 underline">vercel.com</a> dan login via GitHub.</li>
          <li>Klik <strong class="text-white">"Add New" ➔ "Project"</strong>, lalu import repository Anda.</li>
          <li>Pilih root directory ke <code class="text-amber-400">sikuta-gen-1</code>.</li>
          <li>Pada bagian <strong class="text-white">Environment Variables</strong>, tambahkan:
            <ul class="list-disc list-inside mt-1 space-y-1 pl-2 text-slate-300 font-mono text-[10px]">
              <li>SUPABASE_URL = (url supabase Anda)</li>
              <li>SUPABASE_KEY = (anon key supabase Anda)</li>
            </ul>
          </li>
          <li>Klik <strong class="text-white">"Deploy"</strong>. Selesai! Web langsung online dengan HTTPS gratis.</li>
        </ol>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useSupabase } from '~/composables/useSupabase'

const { url, key, isConfigured, saveCredentials, clearCredentials } = useSupabase()

const inputUrl = ref(url || '')
const inputKey = ref(key || '')

const handleSave = () => {
  if (!inputUrl.value || !inputKey.value) {
    alert('Harap isi URL dan Anon Key Supabase terlebih dahulu!')
    return
  }
  saveCredentials(inputUrl.value.trim(), inputKey.value.trim())
}

const handleDisconnect = () => {
  if (confirm('Apakah Anda yakin ingin memutuskan sambungan Supabase? Sistem akan kembali ke mode demo lokal.')) {
    clearCredentials()
  }
}
</script>
