# 🏭 SIKUTA GEN 1 (Sistem Informasi Pergudangan Spindo - Generasi 1)

Aplikasi **Warehouse Management System (WMS)** modern dan terintegrasi untuk **PT Steel Pipe Industry of Indonesia Tbk (Spindo)**. Dibangun menggunakan **Nuxt 3 (Vue 3)**, **Tailwind CSS v4**, **Neon PostgreSQL (Serverless)**, **Cloudflare Pages**, dan **Google Apps Script** untuk *auto-backup* harian ke Google Sheets.

---

## 🌟 Fitur Utama

1. **Dashboard KPI Pergudangan**:
   - Total SKU barang / material aktif & estimasi valuasi aset stok gudang.
   - Peringatan dini stok menipis (*Under Min-Stock*) & riwayat mutasi terbaru.
2. **Master Data Barang & Material**:
   - Manajemen katalog material pipa baja, lokasi gudang/blok/rak, serta mode *hybrid* offline (`LocalStorage`) + cloud (`Neon PostgreSQL`).
3. **Mutasi & Transaksi Pergudangan**:
   - Barang Masuk (Inbound), Barang Keluar (Outbound), Penyesuaian (Adjustment), dan Transfer Antar Gudang.
4. **Stock Opname & Rekonsiliasi Fisik**:
   - Pencocokan stok fisik lapangan dengan data sistem secara cepat.
5. **Auto-Backup Harian ke Google Sheets**:
   - Endpoint `/api/backup/export` terhubung dengan Google Apps Script untuk mencadangkan data stok dan mutasi ke Google Sheets kantor setiap malam.

---

## 🚀 Panduan Menjalankan di Lokal (Development)

1. Masuk ke folder project:
   ```bash
   cd sikuta-gen-1
   ```
2. Salin `.env.example` menjadi `.env`, lalu isi `DATABASE_URL` dari Neon jika ingin mengetes koneksi live.
3. Jalankan development server:
   ```bash
   npm run dev
   ```
   *Atau klik dua kali:* `JALANKAN-SIKUTA.bat`
4. Buka browser di [http://localhost:3000](http://localhost:3000).

---

## 🗄️ Setup Database Neon PostgreSQL (100% Gratis & Anti-Pause)

1. Buka [https://neon.tech](https://neon.tech) dan buat akun gratis.
2. Buat project baru (contoh: `sikuta-spindo`), pilih region terdekat (misal Singapore).
3. Buka menu **SQL Editor** pada dashboard Neon.
4. Salin seluruh isi file [`database/schema.sql`](./database/schema.sql), lalu jalankan (**Run**).
5. Salin **Connection String** (`postgresql://...`) untuk disimpan sebagai `DATABASE_URL`.

---

## ☁️ Panduan Deploy ke Cloudflare Pages (100% Gratis & Boleh Komersial)

1. Push repository ini ke GitHub Anda.
2. Buka [https://dash.cloudflare.com](https://dash.cloudflare.com) ➔ **Workers & Pages** ➔ **Create** ➔ **Pages** ➔ **Connect to Git**.
3. Atur konfigurasi build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Masuk ke **Settings ➔ Environment Variables** dan tambahkan:
   - `DATABASE_URL` = *(Connection string Neon PostgreSQL Anda)*
   - `BACKUP_API_KEY` = *(Kode rahasia bebas untuk endpoint backup)*
   - `NITRO_PRESET` = `cloudflare-pages`
5. Klik **Save and Deploy**.

---

## 📊 Setup Auto-Backup Google Apps Script ke Google Sheets

1. Buat Google Sheets baru di Google Drive kantor.
2. Buka menu **Extensions ➔ Apps Script**.
3. Salin seluruh kode dari [`scripts/google-apps-script-backup.gs`](./scripts/google-apps-script-backup.gs).
4. Sesuaikan `CLOUDFLARE_APP_URL` dan `BACKUP_API_KEY`, lalu pasang **Trigger** harian (misal jam 23:00 WIB).
