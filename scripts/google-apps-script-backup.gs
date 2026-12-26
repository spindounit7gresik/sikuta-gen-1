/**
 * ============================================================================
 * SIKUTA GEN 1 - GOOGLE APPS SCRIPT AUTO-BACKUP KE GOOGLE SHEETS
 * ============================================================================
 * Cara Pakai:
 * 1. Buat file Google Sheets baru di Google Drive kantor.
 * 2. Klik menu: Extensions -> Apps Script.
 * 3. Hapus kode bawaan, lalu tempel (paste) seluruh kode ini.
 * 4. Ubah `CLOUDFLARE_APP_URL` dan `BACKUP_API_KEY` sesuai Environment Variables Anda.
 * 5. Klik Run -> `backupSikutaKeSheets` sekali untuk memberi izin akses.
 * 6. Buka menu Triggers (ikon jam di kiri) -> Add Trigger:
 *    - Function: `backupSikutaKeSheets`
 *    - Event source: Time-driven
 *    - Type: Day timer (misal: 11pm to midnight / setiap malam jam 23:00).
 * ============================================================================
 */

const CLOUDFLARE_APP_URL = 'https://sikuta-gen-1.pages.dev'; // Ganti dengan URL Cloudflare Pages Anda
const BACKUP_API_KEY = 'sikuta-backup-secret-2026';          // Samakan dengan BACKUP_API_KEY di Cloudflare Pages

function backupSikutaKeSheets() {
  const endpoint = CLOUDFLARE_APP_URL.replace(/\/$/, '') + '/api/backup/export';
  const response = UrlFetchApp.fetch(endpoint, {
    method: 'get',
    headers: {
      'x-backup-key': BACKUP_API_KEY
    },
    muteHttpExceptions: true
  });

  const code = response.getResponseCode();
  if (code !== 200) {
    throw new Error('Gagal mengambil data backup SIKUTA. HTTP ' + code + ': ' + response.getContentText());
  }

  const payload = JSON.parse(response.getContentText());
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Sheet Stok Material
  tulisTabelKeSheet_(ss, 'Stok_Material', [
    'SKU', 'Nama Material', 'Kategori', 'Gudang', 'Lokasi Rak',
    'Stok Saat Ini', 'Min Stok', 'Satuan', 'Harga Satuan', 'Status', 'Update Terakhir'
  ], (payload.items || []).map(function(item) {
    return [
      item.sku || '',
      item.name || '',
      item.category_name || '-',
      item.warehouse_name || '-',
      item.rack_location || '-',
      Number(item.current_stock || 0),
      Number(item.min_stock || 0),
      item.unit || '',
      Number(item.unit_cost || 0),
      item.status || '',
      item.updated_at || ''
    ];
  }));

  // 2. Sheet Riwayat Mutasi
  tulisTabelKeSheet_(ss, 'Riwayat_Mutasi', [
    'No Transaksi', 'Tipe', 'Referensi (PO/SJ)', 'Tanggal', 'Status', 'Operator', 'Catatan', 'Dibuat Pada'
  ], (payload.transactions || []).map(function(trx) {
    return [
      trx.transaction_number || '',
      trx.transaction_type || '',
      trx.reference_number || '-',
      trx.transaction_date || '',
      trx.status || '',
      trx.created_by || '-',
      trx.notes || '',
      trx.created_at || ''
    ];
  }));

  // 3. Sheet Info Backup
  tulisTabelKeSheet_(ss, 'Info_Backup', [
    'Waktu Backup', 'Database Provider', 'Total Material', 'Total Gudang', 'Total Mutasi'
  ], [[
    payload.exported_at || new Date().toISOString(),
    payload.provider || 'neon-postgresql',
    (payload.counts && payload.counts.items) || 0,
    (payload.counts && payload.counts.warehouses) || 0,
    (payload.counts && payload.counts.transactions) || 0
  ]]);
}

function tulisTabelKeSheet_(ss, sheetName, headers, rows) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
  sheet.autoResizeColumns(1, headers.length);
}
