const MASTER_SHEET_ID = '1OBb9aFpQz2cFvoI5D-yj5Mj92lFP0WBdVIgAAQ6QBiI'
const TX_SHEET_ID = '1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8'

export const BLOK_AREA_MAP: Record<string, string> = {
  A1: 'AA', A2: 'AB', A3: 'AC',
  B1: 'AD', B2: 'AE', B3: 'AF',
  C1: 'AG', C2: 'AH', C3: 'AI',
  D1: 'AJ', D2: 'AK', D3: 'AL',
  E1: 'AM', E2: 'AN', E3: 'AO',
  F1: 'AP', F2: 'AQ', F3: 'AR',
  G1: 'AS', G2: 'AT', G3: 'AU',
  H1: 'AV', H2: 'AW', H3: 'AX',
  I1: 'BA', I2: 'BB', I3: 'BC',
  J1: 'BD', J2: 'BE', J3: 'BF',
  K1: 'BG', K2: 'BH', K3: 'BI',
  L1: 'BJ', L2: 'BK', L3: 'BL'
}

export function computeNewSlocServer(gudang: string, blok: string): string {
  const g = (gudang || 'A').trim().toUpperCase()
  const b = (blok || 'A1').trim().toUpperCase()
  const area = BLOK_AREA_MAP[b] || 'AA'
  return `A${g}${area}`
}

export function parseCsvText(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const next = text[i + 1]

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else {
      if (ch === '"') {
        inQuotes = true
      } else if (ch === ',') {
        row.push(field.trim())
        field = ''
      } else if (ch === '\n') {
        row.push(field.trim())
        if (row.some(cell => cell.length > 0)) {
          rows.push(row)
        }
        row = []
        field = ''
      } else if (ch !== '\r') {
        field += ch
      }
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim())
    if (row.some(cell => cell.length > 0)) {
      rows.push(row)
    }
  }

  return rows
}

export function parseIndoNumber(raw: string | number | null | undefined): number {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0
  if (!raw) return 0
  const s = String(raw).trim()
  if (!s) return 0
  // Handle Indonesian format like "1.438,00" or "20.053,9"
  if (s.includes(',')) {
    const normalized = s.replace(/\./g, '').replace(',', '.')
    const n = Number(normalized)
    return Number.isFinite(n) ? n : 0
  }
  const n = Number(s.replace(/[^\d.-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

async function fetchGvizCsv(sheetId: string, sheetName: string, tq?: string): Promise<string[][]> {
  const tqParam = tq ? `&tq=${encodeURIComponent(tq)}` : ''
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}${tqParam}&_ts=${Date.now()}`
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'Cache-Control': 'no-cache, no-store' }
  })
  if (!res.ok) {
    throw new Error(`Gagal membaca sheet "${sheetName}" (HTTP ${res.status})`)
  }
  return parseCsvText(await res.text())
}

/**
 * Ensure all 11 SIKUTA tables exist in Neon (non-destructive).
 */
export async function ensureSikutaSchema(sql: any) {
  await sql.transaction([
    sql`CREATE TABLE IF NOT EXISTS public.data_produk (
      kode_produk text PRIMARY KEY,
      jenis text,
      deskripsi text,
      ukuran text,
      class text,
      pengerjaan text DEFAULT 'FG',
      nama_mudah text,
      diameter text
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.data_blok (
      id integer,
      blok text PRIMARY KEY,
      area text NOT NULL
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.data_gudang (
      id integer,
      gudang text PRIMARY KEY
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.data_customer (
      id text PRIMARY KEY,
      customer text NOT NULL
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.data_operator (
      id text PRIMARY KEY,
      nama text NOT NULL,
      pass text
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.rekap_muatan (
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
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.rekap_status_stok (
      computed_key text PRIMARY KEY,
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
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.rekap_opname (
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
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.helper_gudangblok_ii (
      id serial PRIMARY KEY,
      nama text,
      pilih_gudang text,
      pilih_blok text,
      pilih_item text
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.helper_pindahblok (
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
    )`,
    sql`CREATE TABLE IF NOT EXISTS public.user_settings (
      id text PRIMARY KEY,
      pass text,
      nama text,
      operator text
    )`
  ])
}

/**
 * Wipe old non-SIKUTA / test data and populate all SIKUTA tables directly from the 2 live Google Spreadsheets.
 * Uses jsonb_to_recordset batching (~12 total subrequests) to stay well within Cloudflare Pages Edge limits.
 */
export async function fullResetAndSyncFromSikutaSheets(sql: any) {
  // 1. Fetch live CSVs from both Google Spreadsheets in parallel (6 fetch subrequests)
  const [produkCsv, customerCsv, operatorCsv, stokCsv, opnameCsv, muatanCsv] = await Promise.all([
    fetchGvizCsv(MASTER_SHEET_ID, 'DATA Produk'),
    fetchGvizCsv(MASTER_SHEET_ID, 'DATA Customer'),
    fetchGvizCsv(MASTER_SHEET_ID, 'DATA Operator'),
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Status Stok'),
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Opname'),
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Muatan')
  ])

  // Prepare Master rows
  const gudangJson = JSON.stringify([
    { id: 1, gudang: 'A' },
    { id: 2, gudang: 'B' },
    { id: 3, gudang: 'C' },
    { id: 4, gudang: 'D' }
  ])

  const blokJson = JSON.stringify(
    Object.entries(BLOK_AREA_MAP).map(([blok, area], idx) => ({ id: idx + 1, blok, area }))
  )

  const seenProduk = new Set<string>()
  const produkList = []
  for (const r of produkCsv.slice(1)) {
    const kode_produk = (r[0] || '').trim()
    if (!kode_produk || seenProduk.has(kode_produk)) continue
    seenProduk.add(kode_produk)
    const jenis = (r[1] || '').trim()
    const deskripsi = (r[2] || '').trim()
    const ukuran = (r[3] || '').trim()
    const kls = (r[4] || '').trim()
    const pengerjaan = (r[5] || 'FG').trim()
    produkList.push({
      kode_produk,
      jenis,
      deskripsi,
      ukuran,
      class: kls,
      pengerjaan,
      nama_mudah: [jenis, ukuran, kls, kode_produk].filter(Boolean).join(' '),
      diameter: ukuran
    })
  }

  const seenCust = new Set<string>()
  const customerList = []
  for (let i = 1; i < customerCsv.length; i++) {
    const r = customerCsv[i]
    const id = (r[0] || `cust-${i}`).trim()
    const customer = (r[1] || '').trim()
    if (!customer || seenCust.has(id)) continue
    seenCust.add(id)
    customerList.push({ id, customer })
  }

  const seenOp = new Set<string>()
  const operatorList = []
  for (let i = 1; i < operatorCsv.length; i++) {
    const r = operatorCsv[i]
    const id = (r[0] || `op-${i}`).trim()
    const nama = (r[1] || '').trim()
    const pass = (r[2] || '').trim()
    if (!nama || seenOp.has(id)) continue
    seenOp.add(id)
    operatorList.push({ id, nama, pass })
  }

  // Prepare Rekap Status Stok rows
  const seenStok = new Set<string>()
  const stokList = []
  for (const r of stokCsv.slice(1)) {
    const kode_material = (r[0] || '').trim()
    const gudang = (r[1] || '').trim().toUpperCase()
    const blok = (r[2] || '').trim().toUpperCase()
    if (!kode_material || !gudang || !blok) continue
    const computed_key = `${kode_material}:${gudang}:${blok}`
    if (seenStok.has(computed_key)) continue
    seenStok.add(computed_key)

    const rawImg = (r[19] || '').trim()
    const totalStok = parseIndoNumber(r[9])
    const tonaseKg = parseIndoNumber(r[10])
    const rawMaxPc = parseIndoNumber(r[12])
    const effectiveMaxPc = rawMaxPc > 0 ? rawMaxPc : 200
    const rawMaxKg = parseIndoNumber(r[13])
    const effectiveMaxKg = rawMaxKg > 0
      ? rawMaxKg
      : (totalStok > 0 && tonaseKg > 0 ? Number(((tonaseKg / totalStok) * effectiveMaxPc).toFixed(1)) : 0)

    stokList.push({
      computed_key,
      kode_material,
      gudang,
      blok,
      sloc_sap: (r[3] || '').trim() || computeNewSlocServer(gudang, blok),
      jenis_pipa: (r[4] || '').trim(),
      ukuran: (r[5] || '').trim(),
      kelas: (r[6] || '').trim(),
      status: (r[7] || 'FG').trim(),
      deskripsi: (r[8] || '').trim(),
      total_stok: totalStok,
      tonase_kg: tonaseKg,
      jumlah_bendel: (r[11] || '').trim(),
      max_stock_pc: effectiveMaxPc,
      max_stock_kg: effectiveMaxKg,
      kekurangan_stock_pc: Math.max(0, effectiveMaxPc - totalStok),
      kekurangan_stock_kg: Math.max(0, Number((effectiveMaxKg - tonaseKg).toFixed(1))),
      tanggal_masuk_tumpukan: (r[16] || '').trim(),
      status_fifo: (r[17] || '').trim(),
      hari_penyimpanan: (r[18] || '').trim(),
      gambar_terakhir: /^https?:\/\//i.test(rawImg) ? rawImg : null,
      status_verifikasi_terakhir_kasie: (r[20] || '').trim(),
      tanggal_verifikasi_terakhir_kasie: (r[21] || '').trim(),
      komentar_terakhir_kasie: (r[22] || '').trim(),
      status_verifikasi_terakhir_kadep: (r[23] || '').trim(),
      tanggal_verifikasi_terakhir_kadep: (r[24] || '').trim(),
      komentar_terakhir_kadep: (r[25] || '').trim(),
      status_fifo_rinci: '',
      gudangblok: `${gudang}-${blok}`
    })
  }

  // Prepare Rekap Opname rows
  const seenOpname = new Set<string>()
  const opnameList = []
  for (let i = 1; i < opnameCsv.length; i++) {
    const r = opnameCsv[i]
    const kode_material = (r[1] || '').trim()
    const gudang = (r[2] || '').trim().toUpperCase()
    const blok = (r[3] || '').trim().toUpperCase()
    const id = (r[0] || `${kode_material}-${gudang}-${blok}-${i}`).trim()
    if (!kode_material || seenOpname.has(id)) continue
    seenOpname.add(id)

    const hasOpnameVal = (r[10] || '').trim() !== ''
    const totalStok = parseIndoNumber(r[8])
    const totalOpname = hasOpnameVal ? parseIndoNumber(r[10]) : null
    opnameList.push({
      id,
      kode_material,
      gudang: gudang || 'A',
      blok: blok || 'A1',
      sloc: (r[4] || '').trim() || computeNewSlocServer(gudang || 'A', blok || 'A1'),
      jenis: (r[5] || '').trim(),
      diameter: (r[6] || '').trim(),
      class: (r[7] || '').trim(),
      total_stok: totalStok,
      tanggal_update: (r[9] || '').trim(),
      total_opname: totalOpname,
      tanggal_opname: (r[11] || '').trim(),
      selisih: totalOpname !== null ? totalOpname - totalStok : null,
      operator: (r[13] || '').trim()
    })
  }

  // 2. Drop legacy tables, ensure 11 SIKUTA tables, clear existing data, and insert Master + Stok + Opname in ONE transaction
  await ensureSikutaSchema(sql)

  await sql.transaction([
    sql`DROP TABLE IF EXISTS public.stock_transaction_items CASCADE`,
    sql`DROP TABLE IF EXISTS public.stock_transactions CASCADE`,
    sql`DROP TABLE IF EXISTS public.stock_opname CASCADE`,
    sql`DROP TABLE IF EXISTS public.items CASCADE`,
    sql`DROP TABLE IF EXISTS public.suppliers CASCADE`,
    sql`DROP TABLE IF EXISTS public.categories CASCADE`,
    sql`DROP TABLE IF EXISTS public.warehouses CASCADE`,
    sql`TRUNCATE TABLE
      public.data_produk,
      public.data_blok,
      public.data_gudang,
      public.data_customer,
      public.data_operator,
      public.rekap_muatan,
      public.rekap_status_stok,
      public.rekap_opname,
      public.helper_gudangblok_ii,
      public.helper_pindahblok,
      public.user_settings
      RESTART IDENTITY CASCADE`,
    sql`INSERT INTO public.data_gudang (id, gudang)
      SELECT id, gudang FROM jsonb_to_recordset(${gudangJson}::jsonb) AS x(id int, gudang text)`,
    sql`INSERT INTO public.data_blok (id, blok, area)
      SELECT id, blok, area FROM jsonb_to_recordset(${blokJson}::jsonb) AS x(id int, blok text, area text)`,
    sql`INSERT INTO public.data_produk (kode_produk, jenis, deskripsi, ukuran, class, pengerjaan, nama_mudah, diameter)
      SELECT kode_produk, jenis, deskripsi, ukuran, class, pengerjaan, nama_mudah, diameter
      FROM jsonb_to_recordset(${JSON.stringify(produkList)}::jsonb)
      AS x(kode_produk text, jenis text, deskripsi text, ukuran text, class text, pengerjaan text, nama_mudah text, diameter text)`,
    sql`INSERT INTO public.data_customer (id, customer)
      SELECT id, customer FROM jsonb_to_recordset(${JSON.stringify(customerList)}::jsonb) AS x(id text, customer text)`,
    sql`INSERT INTO public.data_operator (id, nama, pass)
      SELECT id, nama, pass FROM jsonb_to_recordset(${JSON.stringify(operatorList)}::jsonb) AS x(id text, nama text, pass text)`,
    sql`INSERT INTO public.rekap_status_stok (
        computed_key, kode_material, gudang, blok, sloc_sap, jenis_pipa, ukuran, kelas, status, deskripsi,
        total_stok, tonase_kg, jumlah_bendel, max_stock_pc, max_stock_kg, kekurangan_stock_pc, kekurangan_stock_kg,
        tanggal_masuk_tumpukan, status_fifo, hari_penyimpanan, gambar_terakhir,
        status_verifikasi_terakhir_kasie, tanggal_verifikasi_terakhir_kasie, komentar_terakhir_kasie,
        status_verifikasi_terakhir_kadep, tanggal_verifikasi_terakhir_kadep, komentar_terakhir_kadep,
        status_fifo_rinci, gudangblok
      )
      SELECT
        computed_key, kode_material, gudang, blok, sloc_sap, jenis_pipa, ukuran, kelas, status, deskripsi,
        total_stok, tonase_kg, jumlah_bendel, max_stock_pc, max_stock_kg, kekurangan_stock_pc, kekurangan_stock_kg,
        tanggal_masuk_tumpukan, status_fifo, hari_penyimpanan, gambar_terakhir,
        status_verifikasi_terakhir_kasie, tanggal_verifikasi_terakhir_kasie, komentar_terakhir_kasie,
        status_verifikasi_terakhir_kadep, tanggal_verifikasi_terakhir_kadep, komentar_terakhir_kadep,
        status_fifo_rinci, gudangblok
      FROM jsonb_to_recordset(${JSON.stringify(stokList)}::jsonb) AS x(
        computed_key text, kode_material text, gudang text, blok text, sloc_sap text, jenis_pipa text, ukuran text, kelas text, status text, deskripsi text,
        total_stok numeric, tonase_kg numeric, jumlah_bendel text, max_stock_pc numeric, max_stock_kg numeric, kekurangan_stock_pc numeric, kekurangan_stock_kg numeric,
        tanggal_masuk_tumpukan text, status_fifo text, hari_penyimpanan text, gambar_terakhir text,
        status_verifikasi_terakhir_kasie text, tanggal_verifikasi_terakhir_kasie text, komentar_terakhir_kasie text,
        status_verifikasi_terakhir_kadep text, tanggal_verifikasi_terakhir_kadep text, komentar_terakhir_kadep text,
        status_fifo_rinci text, gudangblok text
      )`,
    sql`INSERT INTO public.rekap_opname (
        id, kode_material, gudang, blok, sloc, jenis, diameter, class,
        total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
      )
      SELECT
        id, kode_material, gudang, blok, sloc, jenis, diameter, class,
        total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
      FROM jsonb_to_recordset(${JSON.stringify(opnameList)}::jsonb) AS x(
        id text, kode_material text, gudang text, blok text, sloc text, jenis text, diameter text, class text,
        total_stok numeric, tanggal_update text, total_opname numeric, tanggal_opname text, selisih numeric, operator text
      )`
  ])

  // 3. Batch-insert Rekap Muatan (16,288+ rows) in chunks of 4,000 rows (~4 subrequests total)
  const seenMuat = new Set<string>()
  const muatanList = []
  for (let i = 1; i < muatanCsv.length; i++) {
    const r = muatanCsv[i]
    const id = (r[0] || `muat-${i}`).trim()
    if (!id || seenMuat.has(id)) continue
    seenMuat.add(id)

    const masuk = parseIndoNumber(r[4])
    const keluar = parseIndoNumber(r[5])
    const gudang = (r[8] || '').trim().toUpperCase()
    const blok = (r[9] || '').trim().toUpperCase()
    const rawImg = (r[10] || '').trim()

    muatanList.push({
      id,
      tanggal: (r[1] || '').trim(),
      timestamp_auto: (r[2] || '').trim(),
      keterangan: (r[3] || '').trim(),
      masuk,
      keluar,
      petugas: (r[6] || '').trim(),
      kode_material: (r[7] || '').trim(),
      gudang,
      blok,
      gambar: /^https?:\/\//i.test(rawImg) ? rawImg : null,
      tanggal_potong: (r[11] || '').trim(),
      verifikasi_kasie: (r[12] || '').trim(),
      tanggal_verifikasi_kasie: (r[13] || '').trim(),
      komentar_kasie: (r[14] || '').trim(),
      verifikasi_kadep: (r[15] || '').trim(),
      tanggal_verifikasi_kadep: (r[16] || '').trim(),
      komentar_kadep: (r[17] || '').trim(),
      tanggal_formatted: (r[18] || '').trim(),
      nomor_dokumen: (r[19] || '').trim(),
      status: (r[20] || 'completed').trim(),
      perubahan_stok: masuk - keluar,
      sloc: gudang && blok ? computeNewSlocServer(gudang, blok) : ''
    })
  }

  const CHUNK_SIZE = 4000
  for (let offset = 0; offset < muatanList.length; offset += CHUNK_SIZE) {
    const chunk = muatanList.slice(offset, offset + CHUNK_SIZE)
    await sql`
      INSERT INTO public.rekap_muatan (
        id, tanggal, timestamp_auto, keterangan, masuk, keluar, petugas, kode_material,
        gudang, blok, gambar, tanggal_potong, verifikasi_kasie, tanggal_verifikasi_kasie,
        komentar_kasie, verifikasi_kadep, tanggal_verifikasi_kadep, komentar_kadep,
        tanggal_formatted, nomor_dokumen, status, perubahan_stok, sloc
      )
      SELECT
        id, tanggal, timestamp_auto, keterangan, masuk, keluar, petugas, kode_material,
        gudang, blok, gambar, tanggal_potong, verifikasi_kasie, tanggal_verifikasi_kasie,
        komentar_kasie, verifikasi_kadep, tanggal_verifikasi_kadep, komentar_kadep,
        tanggal_formatted, nomor_dokumen, status, perubahan_stok, sloc
      FROM jsonb_to_recordset(${JSON.stringify(chunk)}::jsonb) AS x(
        id text, tanggal text, timestamp_auto text, keterangan text, masuk numeric, keluar numeric, petugas text, kode_material text,
        gudang text, blok text, gambar text, tanggal_potong text, verifikasi_kasie text, tanggal_verifikasi_kasie text,
        komentar_kasie text, verifikasi_kadep text, tanggal_verifikasi_kadep text, komentar_kadep text,
        tanggal_formatted text, nomor_dokumen text, status text, perubahan_stok numeric, sloc text
      )
      ON CONFLICT (id) DO NOTHING
    `
  }

  return {
    produk: produkList.length,
    customer: customerList.length,
    operator: operatorList.length,
    status_stok: stokList.length,
    opname: opnameList.length,
    muatan: muatanList.length
  }
}

/**
 * Ultra-fast incremental 2-way sync (Google Sheets -> Neon PostgreSQL):
 * Uses Google gviz `select * order by A desc limit 250` on Rekap Muatan (~25 KB instead of 2.8 MB)
 * so Cloudflare Pages Worker CPU stays < 5ms and never hits Error 1102 CPU limits.
 */
export async function syncDeltaFromSikutaSheets(sql: any, options: { forceStok?: boolean } = {}) {
  const forceStok = Boolean(options?.forceStok)
  // Fetch latest 40 by ID (new inserts & deletes) AND latest 25 by Tanggal (edited rows from AppSheet/Sheets)
  const [muatanByIdCsv, muatanByDateCsv] = await Promise.all([
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Muatan', 'select * order by A desc limit 40'),
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Muatan', 'select * order by B desc limit 25')
  ])

  const parseMuatanRow = (r: string[]) => {
    const id = (r[0] || '').trim()
    if (!id) return null
    const masuk = parseIndoNumber(r[4])
    const keluar = parseIndoNumber(r[5])
    const gudang = (r[8] || '').trim().toUpperCase()
    const blok = (r[9] || '').trim().toUpperCase()
    const rawImg = (r[10] || '').trim()
    return {
      id,
      tanggal: (r[1] || '').trim(),
      timestamp_auto: (r[2] || '').trim(),
      keterangan: (r[3] || '').trim(),
      masuk,
      keluar,
      petugas: (r[6] || '').trim(),
      kode_material: (r[7] || '').trim(),
      gudang,
      blok,
      gambar: /^https?:\/\//i.test(rawImg) ? rawImg : null,
      tanggal_potong: (r[11] || '').trim(),
      verifikasi_kasie: (r[12] || '').trim(),
      tanggal_verifikasi_kasie: (r[13] || '').trim(),
      komentar_kasie: (r[14] || '').trim(),
      verifikasi_kadep: (r[15] || '').trim(),
      tanggal_verifikasi_kadep: (r[16] || '').trim(),
      komentar_kadep: (r[17] || '').trim(),
      tanggal_formatted: (r[18] || '').trim(),
      nomor_dokumen: (r[19] || '').trim(),
      status: (r[20] || 'completed').trim(),
      perubahan_stok: masuk - keluar,
      sloc: gudang && blok ? computeNewSlocServer(gudang, blok) : ''
    }
  }

  // 1. Parse latest 40 by ID (used for deletion detection window) + merge latest 25 by Tanggal (for edits)
  const seenById = new Set<string>()
  const sheetMuatanById: any[] = []
  for (let i = 1; i < muatanByIdCsv.length; i++) {
    const parsed = parseMuatanRow(muatanByIdCsv[i])
    if (!parsed || seenById.has(parsed.id)) continue
    seenById.add(parsed.id)
    sheetMuatanById.push(parsed)
  }

  const seenMuat = new Set<string>(seenById)
  const sheetMuatan: any[] = [...sheetMuatanById]
  for (let i = 1; i < muatanByDateCsv.length; i++) {
    const parsed = parseMuatanRow(muatanByDateCsv[i])
    if (!parsed || seenMuat.has(parsed.id)) continue
    seenMuat.add(parsed.id)
    sheetMuatan.push(parsed)
  }

  let addedMuatan = 0
  let updatedMuatan = 0
  if (sheetMuatan.length > 0) {
    const batchIds = sheetMuatan.map((r) => r.id)
    const existing = await sql`
      SELECT id, tanggal, keterangan, masuk, keluar, petugas, kode_material, gudang, blok, nomor_dokumen
      FROM public.rekap_muatan
      WHERE id = ANY(${batchIds}::text[])
    `
    const existingMap = new Map<string, any>(existing.map((r: any) => [String(r.id), r]))
    const toUpsert: any[] = []

    for (const row of sheetMuatan) {
      const prev = existingMap.get(row.id)
      if (!prev) {
        addedMuatan++
        toUpsert.push(row)
      } else {
        const changed =
          Number(prev.masuk || 0) !== Number(row.masuk || 0) ||
          Number(prev.keluar || 0) !== Number(row.keluar || 0) ||
          String(prev.keterangan || '').trim() !== row.keterangan ||
          String(prev.tanggal || '').trim() !== row.tanggal ||
          String(prev.gudang || '').trim().toUpperCase() !== row.gudang ||
          String(prev.blok || '').trim().toUpperCase() !== row.blok ||
          String(prev.kode_material || '').trim() !== row.kode_material ||
          String(prev.nomor_dokumen || '').trim() !== row.nomor_dokumen ||
          String(prev.petugas || '').trim() !== row.petugas
        if (changed) {
          updatedMuatan++
          toUpsert.push(row)
        }
      }
    }

    // ONLY write to Neon if there are actually NEW or EDITED rows from AppSheet/Sheets (0 bytes wasted on self-callbacks!)
    if (toUpsert.length > 0) {
      await sql`
        INSERT INTO public.rekap_muatan (
          id, tanggal, timestamp_auto, keterangan, masuk, keluar, petugas, kode_material,
          gudang, blok, gambar, tanggal_potong, verifikasi_kasie, tanggal_verifikasi_kasie,
          komentar_kasie, verifikasi_kadep, tanggal_verifikasi_kadep, komentar_kadep,
          tanggal_formatted, nomor_dokumen, status, perubahan_stok, sloc
        )
        SELECT
          id, tanggal, timestamp_auto, keterangan, masuk, keluar, petugas, kode_material,
          gudang, blok, gambar, tanggal_potong, verifikasi_kasie, tanggal_verifikasi_kasie,
          komentar_kasie, verifikasi_kadep, tanggal_verifikasi_kadep, komentar_kadep,
          tanggal_formatted, nomor_dokumen, status, perubahan_stok, sloc
        FROM jsonb_to_recordset(${JSON.stringify(toUpsert)}::jsonb) AS x(
          id text, tanggal text, timestamp_auto text, keterangan text, masuk numeric, keluar numeric, petugas text, kode_material text,
          gudang text, blok text, gambar text, tanggal_potong text, verifikasi_kasie text, tanggal_verifikasi_kasie text,
          komentar_kasie text, verifikasi_kadep text, tanggal_verifikasi_kadep text, komentar_kadep text,
          tanggal_formatted text, nomor_dokumen text, status text, perubahan_stok numeric, sloc text
        )
        ON CONFLICT (id) DO UPDATE SET
          tanggal = EXCLUDED.tanggal,
          keterangan = EXCLUDED.keterangan,
          masuk = EXCLUDED.masuk,
          keluar = EXCLUDED.keluar,
          perubahan_stok = EXCLUDED.perubahan_stok,
          petugas = EXCLUDED.petugas,
          kode_material = EXCLUDED.kode_material,
          gudang = EXCLUDED.gudang,
          blok = EXCLUDED.blok,
          nomor_dokumen = EXCLUDED.nomor_dokumen,
          sloc = EXCLUDED.sloc
      `
    }
  }

  // Detect deletions in the recent 40-row ID window (e.g. rows deleted in SIKUTA lama / Google Sheets)
  // Uses PK index on `id` (~1.5 KB transfer) with a 45s grace period for background Sheets queue & gviz cache lag.
  let deletedMuatan = 0
  if (seenById.size >= 10) {
    let minSheetId = sheetMuatanById[0].id
    for (let i = 1; i < sheetMuatanById.length; i++) {
      if (sheetMuatanById[i].id < minSheetId) minSheetId = sheetMuatanById[i].id
    }

    const neonRecent = await sql`
      SELECT id FROM public.rekap_muatan
      WHERE id >= ${minSheetId}
        AND created_at < NOW() - INTERVAL '45 seconds'
      ORDER BY id DESC
      LIMIT 80
    `
    const deletedIds = neonRecent
      .map((r: any) => String(r.id))
      .filter((id: string) => !seenById.has(id))

    if (deletedIds.length > 0 && deletedIds.length <= 50) {
      const delRes = await sql`
        DELETE FROM public.rekap_muatan
        WHERE id = ANY(${deletedIds}::text[])
        RETURNING id
      `
      deletedMuatan = delRes.length
    }
  }

  // Short-circuit: if not forced and no new, edited, or deleted rows came from AppSheet/Sheets, skip heavy Status Stok & Opname upserts!
  if (!forceStok && addedMuatan === 0 && updatedMuatan === 0 && deletedMuatan === 0) {
    return {
      addedMuatan: 0,
      updatedMuatan: 0,
      deletedMuatan: 0,
      totalMuatan: sheetMuatan.length,
      updatedStok: 0,
      updatedOpname: 0
    }
  }

  // Only fetch & upsert Status Stok + Opname when new AppSheet/Sheets rows were detected
  const [stokCsv, opnameCsv] = await Promise.all([
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Status Stok'),
    fetchGvizCsv(TX_SHEET_ID, 'Rekap Opname')
  ])

  // 2. Upsert Rekap Status Stok so current stock matches Sheets 100%
  const seenStok = new Set<string>()
  const stokList: any[] = []
  for (const r of stokCsv.slice(1)) {
    const kode_material = (r[0] || '').trim()
    const gudang = (r[1] || '').trim().toUpperCase()
    const blok = (r[2] || '').trim().toUpperCase()
    if (!kode_material || !gudang || !blok) continue
    const computed_key = `${kode_material}:${gudang}:${blok}`
    if (seenStok.has(computed_key)) continue
    seenStok.add(computed_key)

    const rawImg = (r[19] || '').trim()
    const totalStok = parseIndoNumber(r[9])
    const tonaseKg = parseIndoNumber(r[10])
    const rawMaxPc = parseIndoNumber(r[12])
    const effectiveMaxPc = rawMaxPc > 0 ? rawMaxPc : 200
    const rawMaxKg = parseIndoNumber(r[13])
    const effectiveMaxKg = rawMaxKg > 0
      ? rawMaxKg
      : (totalStok > 0 && tonaseKg > 0 ? Number(((tonaseKg / totalStok) * effectiveMaxPc).toFixed(1)) : 0)

    stokList.push({
      computed_key,
      kode_material,
      gudang,
      blok,
      sloc_sap: (r[3] || '').trim() || computeNewSlocServer(gudang, blok),
      jenis_pipa: (r[4] || '').trim(),
      ukuran: (r[5] || '').trim(),
      kelas: (r[6] || '').trim(),
      status: (r[7] || 'FG').trim(),
      deskripsi: (r[8] || '').trim(),
      total_stok: totalStok,
      tonase_kg: tonaseKg,
      jumlah_bendel: (r[11] || '').trim(),
      max_stock_pc: effectiveMaxPc,
      max_stock_kg: effectiveMaxKg,
      kekurangan_stock_pc: Math.max(0, effectiveMaxPc - totalStok),
      kekurangan_stock_kg: Math.max(0, Number((effectiveMaxKg - tonaseKg).toFixed(1))),
      tanggal_masuk_tumpukan: (r[16] || '').trim(),
      status_fifo: (r[17] || '').trim(),
      hari_penyimpanan: (r[18] || '').trim(),
      gambar_terakhir: /^https?:\/\//i.test(rawImg) ? rawImg : null,
      status_verifikasi_terakhir_kasie: (r[20] || '').trim(),
      tanggal_verifikasi_terakhir_kasie: (r[21] || '').trim(),
      komentar_terakhir_kasie: (r[22] || '').trim(),
      status_verifikasi_terakhir_kadep: (r[23] || '').trim(),
      tanggal_verifikasi_terakhir_kadep: (r[24] || '').trim(),
      komentar_terakhir_kadep: (r[25] || '').trim(),
      status_fifo_rinci: '',
      gudangblok: `${gudang}-${blok}`
    })
  }

  if (stokList.length > 0) {
    await sql`
      INSERT INTO public.rekap_status_stok (
        computed_key, kode_material, gudang, blok, sloc_sap, jenis_pipa, ukuran, kelas, status, deskripsi,
        total_stok, tonase_kg, jumlah_bendel, max_stock_pc, max_stock_kg, kekurangan_stock_pc, kekurangan_stock_kg,
        tanggal_masuk_tumpukan, status_fifo, hari_penyimpanan, gambar_terakhir,
        status_verifikasi_terakhir_kasie, tanggal_verifikasi_terakhir_kasie, komentar_terakhir_kasie,
        status_verifikasi_terakhir_kadep, tanggal_verifikasi_terakhir_kadep, komentar_terakhir_kadep,
        status_fifo_rinci, gudangblok
      )
      SELECT
        computed_key, kode_material, gudang, blok, sloc_sap, jenis_pipa, ukuran, kelas, status, deskripsi,
        total_stok, tonase_kg, jumlah_bendel, max_stock_pc, max_stock_kg, kekurangan_stock_pc, kekurangan_stock_kg,
        tanggal_masuk_tumpukan, status_fifo, hari_penyimpanan, gambar_terakhir,
        status_verifikasi_terakhir_kasie, tanggal_verifikasi_terakhir_kasie, komentar_terakhir_kasie,
        status_verifikasi_terakhir_kadep, tanggal_verifikasi_terakhir_kadep, komentar_terakhir_kadep,
        status_fifo_rinci, gudangblok
      FROM jsonb_to_recordset(${JSON.stringify(stokList)}::jsonb) AS x(
        computed_key text, kode_material text, gudang text, blok text, sloc_sap text, jenis_pipa text, ukuran text, kelas text, status text, deskripsi text,
        total_stok numeric, tonase_kg numeric, jumlah_bendel text, max_stock_pc numeric, max_stock_kg numeric, kekurangan_stock_pc numeric, kekurangan_stock_kg numeric,
        tanggal_masuk_tumpukan text, status_fifo text, hari_penyimpanan text, gambar_terakhir text,
        status_verifikasi_terakhir_kasie text, tanggal_verifikasi_terakhir_kasie text, komentar_terakhir_kasie text,
        status_verifikasi_terakhir_kadep text, tanggal_verifikasi_terakhir_kadep text, komentar_terakhir_kadep text,
        status_fifo_rinci text, gudangblok text
      )
      ON CONFLICT (computed_key) DO UPDATE SET
        sloc_sap = EXCLUDED.sloc_sap,
        total_stok = EXCLUDED.total_stok,
        tonase_kg = EXCLUDED.tonase_kg,
        jumlah_bendel = EXCLUDED.jumlah_bendel,
        max_stock_pc = EXCLUDED.max_stock_pc,
        max_stock_kg = EXCLUDED.max_stock_kg,
        kekurangan_stock_pc = EXCLUDED.kekurangan_stock_pc,
        kekurangan_stock_kg = EXCLUDED.kekurangan_stock_kg,
        tanggal_masuk_tumpukan = EXCLUDED.tanggal_masuk_tumpukan,
        updated_at = NOW()
    `
  }

  // 3. Upsert Rekap Opname
  const seenOpname = new Set<string>()
  const opnameList: any[] = []
  for (let i = 1; i < opnameCsv.length; i++) {
    const r = opnameCsv[i]
    const kode_material = (r[1] || '').trim()
    const gudang = (r[2] || '').trim().toUpperCase()
    const blok = (r[3] || '').trim().toUpperCase()
    const id = (r[0] || `${kode_material}-${gudang}-${blok}-${i}`).trim()
    if (!kode_material || seenOpname.has(id)) continue
    seenOpname.add(id)

    const hasOpnameVal = (r[10] || '').trim() !== ''
    const totalStok = parseIndoNumber(r[8])
    const totalOpname = hasOpnameVal ? parseIndoNumber(r[10]) : null
    opnameList.push({
      id,
      kode_material,
      gudang: gudang || 'A',
      blok: blok || 'A1',
      sloc: (r[4] || '').trim() || computeNewSlocServer(gudang || 'A', blok || 'A1'),
      jenis: (r[5] || '').trim(),
      diameter: (r[6] || '').trim(),
      class: (r[7] || '').trim(),
      total_stok: totalStok,
      tanggal_update: (r[9] || '').trim(),
      total_opname: totalOpname,
      tanggal_opname: (r[11] || '').trim(),
      selisih: totalOpname !== null ? totalOpname - totalStok : null,
      operator: (r[13] || '').trim()
    })
  }

  if (opnameList.length > 0) {
    await sql`
      INSERT INTO public.rekap_opname (
        id, kode_material, gudang, blok, sloc, jenis, diameter, class,
        total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
      )
      SELECT
        id, kode_material, gudang, blok, sloc, jenis, diameter, class,
        total_stok, tanggal_update, total_opname, tanggal_opname, selisih, operator
      FROM jsonb_to_recordset(${JSON.stringify(opnameList)}::jsonb) AS x(
        id text, kode_material text, gudang text, blok text, sloc text, jenis text, diameter text, class text,
        total_stok numeric, tanggal_update text, total_opname numeric, tanggal_opname text, selisih numeric, operator text
      )
      ON CONFLICT (id) DO UPDATE SET
        total_stok = EXCLUDED.total_stok,
        tanggal_update = EXCLUDED.tanggal_update,
        total_opname = EXCLUDED.total_opname,
        tanggal_opname = EXCLUDED.tanggal_opname,
        selisih = EXCLUDED.selisih,
        operator = EXCLUDED.operator
    `
  }

  return {
    addedMuatan,
    updatedMuatan,
    deletedMuatan,
    totalMuatan: sheetMuatan.length,
    updatedStok: stokList.length,
    updatedOpname: opnameList.length
  }
}
