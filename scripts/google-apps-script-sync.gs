/**
 * ============================================================================
 * SIKUTA GEN 1 - GOOGLE APPS SCRIPT DUAL-WRITE & MIGRASI DATA LAMA
 * ============================================================================
 * Pasang script ini di Google Sheets transaksi lama Anda:
 * https://docs.google.com/spreadsheets/d/1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8/edit
 *
 * Cara Pakai:
 * 1. Buka Google Sheets tersebut -> klik Extensions -> Apps Script.
 * 2. Paste seluruh kode ini dan sesuaikan `SIKUTA_APP_URL` + `BACKUP_API_KEY`.
 * 3. Untuk MENERIMA transaksi baru otomatis dari SIKUTA GEN 1:
 *    - Klik Deploy -> New deployment -> Type: Web app.
 *    - Execute as: Me | Who has access: Anyone.
 *    - Salin Web app URL-nya, lalu masukkan ke Environment Variable
 *      `GSHEET_WEBHOOK_URL` di Cloudflare Pages / file `.env`.
 * 4. Untuk MENDUPLIKAT data lama dari Sheets ke Neon PostgreSQL:
 *    - Jalankan fungsi `kirimDataLamaKeSikuta()` sekali dari editor Apps Script.
 * ============================================================================
 */

const SIKUTA_APP_URL = 'https://sikuta-gen-1.pages.dev'; // URL Cloudflare Pages Anda
const BACKUP_API_KEY = 'sikuta-backup-secret-2026';      // Samakan dengan BACKUP_API_KEY di Cloudflare Pages
const MASTER_SPREADSHEET_ID = '1OBb9aFpQz2cFvoI5D-yj5Mj92lFP0WBdVIgAAQ6QBiI'; // Spreadsheet DATA Produk & DATA Customer
const NAMA_SHEET_REKAP_MUATAN = 'Rekap Muatan';
const NAMA_SHEET_STATUS_STOK = 'Rekap Status Stok';
const NAMA_SHEET_CUSTOMER = 'DATA Customer';

function backupCustomerBaruJikaBelumAda(namaCustomer) {
  if (!namaCustomer || !MASTER_SPREADSHEET_ID) return;
  try {
    const masterSs = SpreadsheetApp.openById(MASTER_SPREADSHEET_ID);
    const custSheet = masterSs.getSheetByName(NAMA_SHEET_CUSTOMER);
    if (!custSheet) return;
    const vals = custSheet.getDataRange().getValues();
    const target = String(namaCustomer).trim().toUpperCase();
    for (let i = 1; i < vals.length; i++) {
      if (String(vals[i][1] || '').trim().toUpperCase() === target) {
        return; // Sudah ada
      }
    }
    const newId = Utilities.getUuid().slice(0, 8);
    custSheet.appendRow([newId, String(namaCustomer).trim()]);
  } catch (err) {
    Logger.log('Backup customer notice: ' + err);
  }
}

/**
 * Menerima transaksi baru dari SIKUTA GEN 1 (Muat / Penerimaan / Transfer Blok / Opname)
 * dan menambahkannya ke baris paling bawah di Google Sheets lama.
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    if (BACKUP_API_KEY && data.key !== BACKUP_API_KEY) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(NAMA_SHEET_REKAP_MUATAN) || ss.getSheets()[0];

    const qty = Number(data.quantity || 0);
    const isMasuk = data.transaction_type === 'IN';
    const isKeluar = data.transaction_type === 'OUT';
    const perubahan = isKeluar ? -qty : qty;

    // Urutan kolom disesuaikan dengan REKAP MUATAN AppSheet
    sheet.appendRow([
      data.id || ('TRX-' + Date.now()),
      data.transaction_date || new Date(),
      new Date(),
      data.notes || '',
      isMasuk ? qty : 0,
      isKeluar ? qty : 0,
      data.created_by || 'Operator',
      data.kode_material || '',
      data.gudang || '',
      data.blok || '',
      '', // Gambar
      '', // Tanggal Potong
      '', '', '', '', '', '', // Verifikasi Kasie & Kadep
      '', // Tanggal Formated
      data.reference_number || data.transaction_number || '',
      'completed',
      perubahan,
      data.sloc || ''
    ]);

    // Otomatis backup nama PT / Customer baru ke spreadsheet DATA Customer
    backupCustomerBaruJikaBelumAda(data.notes);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Sekali klik: menduplikat data stok dari Google Sheets ke Neon PostgreSQL via /api/import/sheets
 */
function kirimDataLamaKeSikuta() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const stockSheet = ss.getSheetByName(NAMA_SHEET_STATUS_STOK);
  const items = [];

  if (stockSheet) {
    const values = stockSheet.getDataRange().getValues();
    // Baris 1 dianggap header, mulai dari baris 2 (index 1)
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const kode = String(row[0] || '').trim();
      if (!kode) continue;
      items.push({
        sku: kode,
        name: String(row[8] || kode).trim(),
        rack_location: 'RAK-' + String(row[1] || 'A') + String(row[2] || 'A1'),
        unit: 'PC',
        current_stock: Number(row[9] || 0),
        max_stock: Number(row[12] || 0)
      });
    }
  }

  const endpoint = SIKUTA_APP_URL.replace(/\/$/, '') + '/api/import/sheets';
  const res = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-backup-key': BACKUP_API_KEY },
    payload: JSON.stringify({ items: items }),
    muteHttpExceptions: true
  });

  Logger.log('Hasil migrasi ke SIKUTA GEN 1: HTTP ' + res.getResponseCode() + ' - ' + res.getContentText());
}
