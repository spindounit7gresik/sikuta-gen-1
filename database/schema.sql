-- ==============================================================================
-- SIKUTA GEN 1 - EXACT APPSHEET / SPREADSHEET DATABASE SCHEMA (NEON POSTGRESQL)
-- PT Steel Pipe Industry of Indonesia Tbk (SPINDO) - Unit 7 Gresik
-- ==============================================================================

-- Bersihkan tabel lama (non-SIKUTA) jika masih ada
DROP TABLE IF EXISTS public.stock_transaction_items CASCADE;
DROP TABLE IF EXISTS public.stock_transactions CASCADE;
DROP TABLE IF EXISTS public.stock_opname CASCADE;
DROP TABLE IF EXISTS public.items CASCADE;
DROP TABLE IF EXISTS public.suppliers CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.warehouses CASCADE;

-- 1. DATA PRODUK (Gambar 1)
CREATE TABLE IF NOT EXISTS public.data_produk (
    kode_produk text PRIMARY KEY,
    jenis text,
    deskripsi text,
    ukuran text,
    class text,
    pengerjaan text DEFAULT 'FG',
    nama_mudah text,
    diameter text
);

-- 2. DATA BLOK (Gambar 2)
CREATE TABLE IF NOT EXISTS public.data_blok (
    id integer,
    blok text PRIMARY KEY,
    area text NOT NULL
);

-- 3. DATA GUDANG (Gambar 3)
CREATE TABLE IF NOT EXISTS public.data_gudang (
    id integer,
    gudang text PRIMARY KEY
);

-- 4. DATA CUSTOMER (Gambar 9)
CREATE TABLE IF NOT EXISTS public.data_customer (
    id text PRIMARY KEY,
    customer text NOT NULL
);

-- 5. DATA OPERATOR (Gambar 10)
CREATE TABLE IF NOT EXISTS public.data_operator (
    id text PRIMARY KEY,
    nama text NOT NULL,
    pass text
);

-- 6. REKAP MUATAN (Gambar 4 & 5)
CREATE TABLE IF NOT EXISTS public.rekap_muatan (
    id text PRIMARY KEY,
    tanggal text,
    timestamp_auto text,
    keterangan text,
    masuk numeric(14,2) DEFAULT 0 NOT NULL,
    keluar numeric(14,2) DEFAULT 0 NOT NULL,
    petugas text,
    kode_material text,
    gudang text,
    blok text,
    gambar text,
    tanggal_potong text,
    verifikasi_kasie text,
    tanggal_verifikasi_kasie text,
    komentar_kasie text,
    verifikasi_kadep text,
    tanggal_verifikasi_kadep text,
    komentar_kadep text,
    tanggal_formatted text,
    nomor_dokumen text,
    status text,
    perubahan_stok numeric(14,2) DEFAULT 0 NOT NULL,
    sloc text,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rekap_muatan_material ON public.rekap_muatan (kode_material);
CREATE INDEX IF NOT EXISTS idx_rekap_muatan_lokasi ON public.rekap_muatan (gudang, blok);
CREATE INDEX IF NOT EXISTS idx_rekap_muatan_created ON public.rekap_muatan (created_at DESC);

-- 7. REKAP STATUS STOK (Gambar 6, 7, 8)
CREATE TABLE IF NOT EXISTS public.rekap_status_stok (
    computed_key text PRIMARY KEY, -- Kode Material:Gudang:Blok
    kode_material text NOT NULL,
    gudang text NOT NULL,
    blok text NOT NULL,
    sloc_sap text,
    jenis_pipa text,
    ukuran text,
    kelas text,
    status text DEFAULT 'FG',
    deskripsi text,
    total_stok numeric(14,2) DEFAULT 0 NOT NULL,
    tonase_kg numeric(14,2) DEFAULT 0 NOT NULL,
    jumlah_bendel text,
    max_stock_pc numeric(14,2) DEFAULT 0 NOT NULL,
    max_stock_kg numeric(14,2) DEFAULT 0 NOT NULL,
    kekurangan_stock_pc numeric(14,2) DEFAULT 0 NOT NULL,
    kekurangan_stock_kg numeric(14,2) DEFAULT 0 NOT NULL,
    tanggal_masuk_tumpukan text,
    status_fifo text,
    hari_penyimpanan text,
    gambar_terakhir text,
    status_verifikasi_terakhir_kasie text,
    tanggal_verifikasi_terakhir_kasie text,
    komentar_terakhir_kasie text,
    status_verifikasi_terakhir_kadep text,
    tanggal_verifikasi_terakhir_kadep text,
    komentar_terakhir_kadep text,
    status_fifo_rinci text,
    gudangblok text,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rekap_stok_lokasi ON public.rekap_status_stok (gudang, blok);
CREATE INDEX IF NOT EXISTS idx_rekap_stok_material ON public.rekap_status_stok (kode_material);

-- 8. REKAP OPNAME (Gambar 11 & 12)
CREATE TABLE IF NOT EXISTS public.rekap_opname (
    id text PRIMARY KEY,
    kode_material text NOT NULL,
    gudang text NOT NULL,
    blok text NOT NULL,
    sloc text,
    jenis text,
    diameter text,
    class text,
    total_stok numeric(14,2) DEFAULT 0 NOT NULL,
    tanggal_update text,
    total_opname numeric(14,2),
    tanggal_opname text,
    selisih numeric(14,2),
    operator text
);

CREATE INDEX IF NOT EXISTS idx_rekap_opname_gudang ON public.rekap_opname (gudang, blok);

-- 9. HELPER GUDANGBLOK II (Gambar 13)
CREATE TABLE IF NOT EXISTS public.helper_gudangblok_ii (
    id serial PRIMARY KEY,
    nama text,
    pilih_gudang text,
    pilih_blok text,
    pilih_item text
);

-- 10. HELPER PINDAHBLOK (Gambar 14)
CREATE TABLE IF NOT EXISTS public.helper_pindahblok (
    id text PRIMARY KEY,
    tanggal text,
    timestamp_auto text,
    gudang_asal text,
    blok_asal text,
    gudang_penerima text,
    blok_penerima text,
    jumlah numeric(14,2) DEFAULT 0 NOT NULL,
    kode_material text,
    petugas text,
    gambar_blok_asal text,
    gambar_blok_penerima text,
    nomor_dokumen text
);

-- 11. USER SETTINGS (Gambar 13)
CREATE TABLE IF NOT EXISTS public.user_settings (
    id text PRIMARY KEY,
    pass text,
    nama text,
    operator text
);
