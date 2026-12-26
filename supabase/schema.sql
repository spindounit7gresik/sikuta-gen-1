-- ==============================================================================
-- SIKUTA GEN 1 (Sistem Informasi Pergudangan & Supply Chain Spindo - Generasi 1)
-- Database Schema for Supabase (PostgreSQL)
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (Karyawan / Pengguna Sistem Gudang)
create table if not exists public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text unique not null,
    full_name text not null,
    role text check (role in ('admin_gudang', 'operator', 'supervisor', 'manager')) default 'operator',
    department text default 'Warehouse & Logistics',
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. WAREHOUSES (Daftar Gudang / Area Penyimpanan Spindo)
create table if not exists public.warehouses (
    id uuid default uuid_generate_v4() primary key,
    code text unique not null,
    name text not null,
    location text not null,
    capacity_sqm numeric(10,2) default 0,
    pic_name text,
    pic_phone text,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CATEGORIES (Kategori Barang / Material)
create table if not exists public.categories (
    id uuid default uuid_generate_v4() primary key,
    code text unique not null,
    name text not null,
    description text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. SUPPLIERS (Pemasok / Vendor)
create table if not exists public.suppliers (
    id uuid default uuid_generate_v4() primary key,
    code text unique not null,
    name text not null,
    contact_person text,
    phone text,
    email text,
    address text,
    is_active boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. ITEMS (Master Data Barang / Material Gudang)
create table if not exists public.items (
    id uuid default uuid_generate_v4() primary key,
    sku text unique not null,
    barcode text unique,
    name text not null,
    category_id uuid references public.categories(id) on delete set null,
    warehouse_id uuid references public.warehouses(id) on delete set null,
    rack_location text, -- e.g. RAK-A1-02
    unit text not null default 'PCS', -- PCS, BATANG, TON, ROLL, METER, BOX
    min_stock integer default 5 not null,
    max_stock integer default 500 not null,
    current_stock integer default 0 not null,
    unit_cost numeric(14,2) default 0 not null,
    status text check (status in ('active', 'discontinued', 'quarantine')) default 'active',
    image_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. STOCK TRANSACTIONS (Mutasi Masuk / Keluar / Transfer)
create table if not exists public.stock_transactions (
    id uuid default uuid_generate_v4() primary key,
    transaction_number text unique not null,
    transaction_type text check (transaction_type in ('IN', 'OUT', 'ADJUSTMENT', 'TRANSFER')) not null,
    source_warehouse_id uuid references public.warehouses(id) on delete set null,
    target_warehouse_id uuid references public.warehouses(id) on delete set null,
    supplier_id uuid references public.suppliers(id) on delete set null,
    reference_number text, -- No PO / Surat Jalan / No SPK
    transaction_date date default current_date not null,
    status text check (status in ('draft', 'approved', 'completed', 'cancelled')) default 'completed',
    notes text,
    created_by text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. STOCK TRANSACTION ITEMS (Detail Item Transaksi)
create table if not exists public.stock_transaction_items (
    id uuid default uuid_generate_v4() primary key,
    transaction_id uuid references public.stock_transactions(id) on delete cascade not null,
    item_id uuid references public.items(id) on delete restrict not null,
    quantity integer not null check (quantity > 0),
    unit_cost numeric(14,2) default 0,
    notes text
);

-- 8. STOCK OPNAME (Pemeriksaan Fisik Stok Berkala)
create table if not exists public.stock_opname (
    id uuid default uuid_generate_v4() primary key,
    opname_number text unique not null,
    opname_date date default current_date not null,
    warehouse_id uuid references public.warehouses(id) on delete set null,
    status text check (status in ('in_progress', 'completed', 'cancelled')) default 'in_progress',
    notes text,
    conducted_by text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. STOCK OPNAME ITEMS (Detail Selisih Fisik vs Sistem)
create table if not exists public.stock_opname_items (
    id uuid default uuid_generate_v4() primary key,
    opname_id uuid references public.stock_opname(id) on delete cascade not null,
    item_id uuid references public.items(id) on delete cascade not null,
    system_stock integer not null,
    physical_stock integer not null,
    difference integer generated always as (physical_stock - system_stock) stored,
    notes text
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
alter table public.profiles enable row level security;
alter table public.warehouses enable row level security;
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.items enable row level security;
alter table public.stock_transactions enable row level security;
alter table public.stock_transaction_items enable row level security;
alter table public.stock_opname enable row level security;
alter table public.stock_opname_items enable row level security;

-- Public read & authenticated CRUD for warehouse operations
create policy "Allow all authenticated users full access to profiles" on public.profiles for all to authenticated using (true) with check (true);
create policy "Allow all users read warehouses" on public.warehouses for select using (true);
create policy "Allow authenticated insert/update warehouses" on public.warehouses for all to authenticated using (true) with check (true);

create policy "Allow all users read categories" on public.categories for select using (true);
create policy "Allow authenticated manage categories" on public.categories for all to authenticated using (true) with check (true);

create policy "Allow all users read suppliers" on public.suppliers for select using (true);
create policy "Allow authenticated manage suppliers" on public.suppliers for all to authenticated using (true) with check (true);

create policy "Allow all users read items" on public.items for select using (true);
create policy "Allow authenticated manage items" on public.items for all to authenticated using (true) with check (true);

create policy "Allow all users read transactions" on public.stock_transactions for select using (true);
create policy "Allow authenticated manage transactions" on public.stock_transactions for all to authenticated using (true) with check (true);

create policy "Allow all users read transaction items" on public.stock_transaction_items for select using (true);
create policy "Allow authenticated manage transaction items" on public.stock_transaction_items for all to authenticated using (true) with check (true);

create policy "Allow all users read stock opname" on public.stock_opname for select using (true);
create policy "Allow authenticated manage stock opname" on public.stock_opname for all to authenticated using (true) with check (true);

create policy "Allow all users read stock opname items" on public.stock_opname_items for select using (true);
create policy "Allow authenticated manage stock opname items" on public.stock_opname_items for all to authenticated using (true) with check (true);

-- Anonymous read for development demo mode (optional, enables test without immediate login)
create policy "Allow anon read items" on public.items for select to anon using (true);
create policy "Allow anon read categories" on public.categories for select to anon using (true);
create policy "Allow anon read warehouses" on public.warehouses for select to anon using (true);
create policy "Allow anon read transactions" on public.stock_transactions for select to anon using (true);

-- ==============================================================================
-- INITIAL SEED DATA (SPINDO INDUSTRIAL SAMPLE)
-- ==============================================================================
insert into public.warehouses (code, name, location, capacity_sqm, pic_name, pic_phone)
values 
('GDG-01', 'Gudang Utama Raw Material', 'Unit Surabaya Plant 1', 3500, 'Bambang Sudiro', '081234567890'),
('GDG-02', 'Gudang Finished Goods (Pipa)', 'Unit Surabaya Plant 2', 5000, 'Agus Prasetyo', '081234567891'),
('GDG-03', 'Gudang Sparepart & Consumable', 'Unit Karawang Plant', 1800, 'Dedi Suhendar', '081234567892')
on conflict (code) do nothing;

insert into public.categories (code, name, description)
values
('CAT-RAW', 'Raw Material Steel', 'Coil plat baja, strip plat, billet besi'),
('CAT-PIPE-BLK', 'Pipa Baja Hitam (Black Steel)', 'Pipa spiral, pipa welded, schedule 40/80'),
('CAT-PIPE-GI', 'Pipa Galvanis (GI Pipe)', 'Pipa galvanis anti karat untuk konstruksi & plumbing'),
('CAT-ACC', 'Fitting & Flange', 'Elbow, tee, reducer, flange standar JIS/ANSI'),
('CAT-TOOL', 'Tools & Consumables', 'Kawat las, sarung tangan safety, mata gerinda')
on conflict (code) do nothing;

insert into public.suppliers (code, name, contact_person, phone, email, address)
values
('SUP-001', 'PT Krakatau Steel Tbk', 'Budi Santoso', '021-3849102', 'marketing@krakatausteel.com', 'Cilegon, Banten'),
('SUP-002', 'PT Posco IJPC', 'Kim Sung-min', '0267-849201', 'sales@posco-ijpc.co.id', 'KIIC Karawang, Jawa Barat'),
('SUP-003', 'PT Spindo Perkasa Internal', 'Rina Handayani', '031-7489201', 'logistics@spindo.com', 'Surabaya, Jawa Timur')
on conflict (code) do nothing;
