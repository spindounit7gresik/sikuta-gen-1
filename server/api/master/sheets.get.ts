const MASTER_SHEET_ID = '1OBb9aFpQz2cFvoI5D-yj5Mj92lFP0WBdVIgAAQ6QBiI'
const GID_PRODUK = '1653058050'
const GID_CUSTOMER = '2117434454'
const GID_OPERATOR = '958770114'

function parseCsv(text: string): string[][] {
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

async function fetchSheetCsv(gid: string): Promise<string[][]> {
  const url = `https://docs.google.com/spreadsheets/d/${MASTER_SHEET_ID}/export?format=csv&gid=${gid}`
  const res = await fetch(url, { redirect: 'follow' })
  if (!res.ok) {
    throw new Error(`Failed to fetch sheet gid=${gid}: HTTP ${res.status}`)
  }
  const csvText = await res.text()
  return parseCsv(csvText)
}

export default defineEventHandler(async () => {
  const [produkRows, customerRows, operatorRows] = await Promise.all([
    fetchSheetCsv(GID_PRODUK).catch(() => []),
    fetchSheetCsv(GID_CUSTOMER).catch(() => []),
    fetchSheetCsv(GID_OPERATOR).catch(() => [])
  ])

  // 1. Parse DATA Produk: Kode Produk, Jenis, Deskripsi, Ukuran, Class, Pengerjaan
  const products = produkRows.slice(1).map((r) => {
    const kodeProduk = (r[0] || '').trim()
    const jenis = (r[1] || '').trim()
    const deskripsi = (r[2] || '').trim()
    const ukuran = (r[3] || '').trim()
    const kelas = (r[4] || '').trim()
    const pengerjaan = (r[5] || 'FG').trim()
    const namaMudah = [jenis, ukuran, kelas, kodeProduk].filter(Boolean).join(' ')
    return {
      kodeProduk,
      namaMudah,
      jenis,
      deskripsi,
      ukuran,
      kelas,
      pengerjaan,
      diameter: ukuran
    }
  }).filter(p => Boolean(p.kodeProduk))

  // 2. Parse DATA Customer: ID, Customer
  const customerSet = new Set<string>()
  const customers: string[] = []
  for (const r of customerRows.slice(1)) {
    const name = (r[1] || r[0] || '').trim()
    if (name && !customerSet.has(name.toUpperCase())) {
      customerSet.add(name.toUpperCase())
      customers.push(name)
    }
  }

  // 3. Parse DATA Operator: ID, Nama, Pass
  const operators = operatorRows.slice(1).map((r) => ({
    id: (r[0] || '').trim(),
    nama: (r[1] || '').trim()
  })).filter(o => Boolean(o.nama))

  return {
    products,
    customers,
    operators
  }
})
