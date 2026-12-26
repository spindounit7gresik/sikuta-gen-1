export type ItemStatus = 'active' | 'discontinued' | 'quarantine'

export type TransactionType = 'IN' | 'OUT' | 'ADJUSTMENT' | 'TRANSFER'

export interface Warehouse {
  id: string
  code: string
  name: string
  location: string
  capacity_sqm: number
  pic_name: string
  pic_phone: string
  is_active: boolean
  created_at?: string
}

export interface Category {
  id: string
  code: string
  name: string
  description?: string
  created_at?: string
}

export interface Supplier {
  id: string
  code: string
  name: string
  contact_person: string
  phone: string
  email: string
  address: string
  is_active: boolean
}

export interface InventoryItem {
  id: string
  sku: string
  barcode?: string
  name: string
  category_id?: string
  warehouse_id?: string
  rack_location?: string
  unit: string
  min_stock: number
  max_stock: number
  current_stock: number
  unit_cost: number
  status: ItemStatus
  image_url?: string
  // SIKUTA Unit 7 / Rekap Status Stok fields
  gudang?: string
  blok?: string
  sloc?: string
  tonase_kg?: number
  max_stock_kg?: number
  tanggal_masuk_tumpukan?: string
  jenis_pipa?: string
  ukuran?: string
  kelas?: string
  created_at?: string
  updated_at?: string
  // Populated fields
  category?: Category
  warehouse?: Warehouse
}

export interface StockTransactionItem {
  id?: string
  transaction_id?: string
  item_id: string
  item?: InventoryItem
  quantity: number
  unit_cost?: number
  notes?: string
}

export interface StockTransaction {
  id: string
  transaction_number: string
  transaction_type: TransactionType
  source_warehouse_id?: string
  target_warehouse_id?: string
  supplier_id?: string
  reference_number?: string
  transaction_date: string
  status: 'draft' | 'approved' | 'completed' | 'cancelled'
  notes?: string
  created_by?: string
  created_at?: string
  // SIKUTA Unit 7 Rekap Muatan fields
  kode_material?: string
  gudang?: string
  blok?: string
  sloc?: string
  masuk?: number
  keluar?: number
  gambar?: string
  verifikasi_kasie?: string
  tanggal_verifikasi_kasie?: string
  komentar_kasie?: string
  verifikasi_kadep?: string
  tanggal_verifikasi_kadep?: string
  komentar_kadep?: string
  items?: StockTransactionItem[]
  source_warehouse?: Warehouse
  target_warehouse?: Warehouse
  supplier?: Supplier
}

export interface StockOpnameItem {
  id?: string
  opname_id?: string
  item_id: string
  item?: InventoryItem
  system_stock: number
  physical_stock: number
  difference: number
  notes?: string
}

export interface StockOpname {
  id: string
  opname_number: string
  opname_date: string
  warehouse_id?: string
  status: 'in_progress' | 'completed' | 'cancelled'
  notes?: string
  conducted_by?: string
  created_at?: string
  items?: StockOpnameItem[]
  warehouse?: Warehouse
}
