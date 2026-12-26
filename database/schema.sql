-- ==============================================================================
-- SIKUTA GEN 1 (Sistem Informasi Pergudangan & Supply Chain Spindo - Generasi 1)
-- Database Schema for Neon PostgreSQL (https://neon.tech)
-- ==============================================================================

-- 1. WAREHOUSES (Daftar Gudang / Area Penyimpanan Spindo)
create table if not exists public.warehouses (
    id text primary key,
    code text unique not null,
    name text not null,
    location text not null,
    capacity_sqm numeric(10,2) default 0,
    pic_name text,
    pic_phone text,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. CATEGORIES (Kategori Barang / Material)
create table if not exists public.categories (
    id text primary key,
    code text unique not null,
    name text not null,
    description text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. SUPPLIERS (Pemasok / Vendor)
create table if not exists public.suppliers (
    id text primary key,
    code text unique not null,
    name text not null,
    contact_person text,
    phone text,
    email text,
    address text,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. ITEMS (Master Data Barang / Material Gudang)
create table if not exists public.items (
    id text primary key,
    sku text unique not null,
    barcode text unique,
    name text not null,
    category_id text references public.categories(id) on delete set null,
    warehouse_id text references public.warehouses(id) on delete set null,
    rack_location text,
    unit text not null default 'BATANG',
    min_stock integer default 5 not null,
    max_stock integer default 500 not null,
    current_stock integer default 0 not null,
    unit_cost numeric(14,2) default 0 not null,
    status text check (status in ('active', 'discontinued', 'quarantine')) default 'active',
    image_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. STOCK TRANSACTIONS (Mutasi Masuk / Keluar / Transfer)
create table if not exists public.stock_transactions (
    id text primary key,
    transaction_number text unique not null,
    transaction_type text check (transaction_type in ('IN', 'OUT', 'ADJUSTMENT', 'TRANSFER')) not null,
    source_warehouse_id text references public.warehouses(id) on delete set null,
    target_warehouse_id text references public.warehouses(id) on delete set null,
    supplier_id text references public.suppliers(id) on delete set null,
    reference_number text,
    transaction_date date default current_date not null,
    status text check (status in ('draft', 'approved', 'completed', 'cancelled')) default 'completed',
    notes text,
    created_by text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. STOCK TRANSACTION ITEMS (Detail Item Transaksi)
create table if not exists public.stock_transaction_items (
    id text primary key,
    transaction_id text references public.stock_transactions(id) on delete cascade not null,
    item_id text references public.items(id) on delete restrict not null,
    quantity integer not null check (quantity > 0),
    unit_cost numeric(14,2) default 0,
    notes text
);

-- 7. STOCK OPNAME (Pemeriksaan Fisik Stok Berkala)
create table if not exists public.stock_opname (
    id text primary key,
    opname_number text unique not null,
    opname_date date default current_date not null,
    warehouse_id text references public.warehouses(id) on delete set null,
    status text check (status in ('in_progress', 'completed', 'cancelled')) default 'in_progress',
    notes text,
    conducted_by text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. STOCK OPNAME ITEMS (Detail Selisih Fisik vs Sistem)
create table if not exists public.stock_opname_items (
    id text primary key,
    opname_id text references public.stock_opname(id) on delete cascade not null,
    item_id text references public.items(id) on delete cascade not null,
    system_stock integer not null,
    physical_stock integer not null,
    difference integer generated always as (physical_stock - system_stock) stored,
    notes text
);

-- ==============================================================================
-- INDEXES FOR FAST QUERIES
-- ==============================================================================
create index if not exists idx_items_warehouse_id on public.items(warehouse_id);
create index if not exists idx_items_category_id on public.items(category_id);
create index if not exists idx_items_rack_location on public.items(rack_location);
create index if not exists idx_stock_transactions_date on public.stock_transactions(transaction_date desc);
