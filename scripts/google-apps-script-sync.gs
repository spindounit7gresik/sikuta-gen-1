/**
 * ============================================================================
 * SIKUTA GEN 1 - GOOGLE APPS SCRIPT BRIDGE
 * (Auto-Sync Rekap Muatan + Rekap Status Stok + Kartu Stok Drive + Customer)
 * ============================================================================
 * Spreadsheet Data Master / Transaksi:
 *   https://docs.google.com/spreadsheets/d/1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8/edit
 * Spreadsheet Master Produk & Customer:
 *   https://docs.google.com/spreadsheets/d/1OBb9aFpQz2cFvoI5D-yj5Mj92lFP0WBdVIgAAQ6QBiI/edit
 * Folder Kartu Stok Google Drive (SLOC AAAA - ADBL):
 *   https://drive.google.com/drive/folders/1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e
 *
 * CARA PASANG (3 MENIT):
 * 1. Buka Spreadsheet Data Master (1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8)
 *    -> klik menu Extensions -> Apps Script.
 * 2. Hapus kode lama (atau buat file baru), paste SELURUH kode ini, lalu Simpan (Ctrl+S).
 * 3. Jalankan fungsi `testIzinDanKoneksi` sekali dari tombol ▶ Run di atas
 *    -> pilih akun spindounit7gresik@gmail.com -> Allow izin Drive & Sheets.
 * 4. Klik Deploy -> New deployment -> pilih Type: Web app:
 *    - Description : SIKUTA Gen 1 Sync
 *    - Execute as  : Me (spindounit7gresik@gmail.com)
 *    - Who has access : Anyone
 *    -> Klik Deploy -> SALIN "Web app URL" (berakhiran /exec).
 * 5. Masuk ke Cloudflare Pages -> Project sikuta-gen-1 -> Settings -> Environment Variables:
 *    - Tambah variabel:
 *      - GSHEET_WEBHOOK_URL = <Web app URL /exec tadi>
 *      - BACKUP_API_KEY     = sikuta-backup-secret-2026
 *    -> Lalu Retry Deployment agar langsung aktif!
 * ============================================================================
 */

const CONFIG = {
  SIKUTA_APP_URL: 'https://sikuta-gen-1.pages.dev',
  BACKUP_API_KEY: 'sikuta-backup-secret-2026', // Samakan dengan BACKUP_API_KEY di Cloudflare Pages
  TX_SPREADSHEET_ID: '1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8',
  MASTER_SPREADSHEET_ID: '1OBb9aFpQz2cFvoI5D-yj5Mj92lFP0WBdVIgAAQ6QBiI',
  KARTU_STOK_FOLDER_ID: '1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e',

  SHEET_REKAP_MUATAN: 'Rekap Muatan',
  SHEET_STATUS_STOK: 'Rekap Status Stok',
  SHEET_REKAP_OPNAME: 'Rekap Opname',
  SHEET_DATA_CUSTOMER: 'DATA Customer',
  SHEET_DATA_PRODUK: 'DATA Produk',
  DEFAULT_MAX_STOCK_PC: 200
};

const BLOK_AREA_MAP = {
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
};

function computeSloc_(gudang, blok) {
  const g = String(gudang || 'A').trim().toUpperCase();
  const b = String(blok || 'A1').trim().toUpperCase();
  const area = BLOK_AREA_MAP[b] || 'AA';
  return 'A' + g + area;
}

function formatNowWib_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH:mm:ss');
}

function formatDateOnlyWib_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy');
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Cek cepat status Web App lewat browser (GET)
 */
function doGet() {
  return jsonOut_({
    ok: true,
    service: 'SIKUTA Gen 1 - Apps Script Bridge (Sheets + Kartu Stok)',
    timestamp: formatNowWib_()
  });
}

/**
 * Endpoint utama penerima webhook dari SIKUTA Gen 1 (POST)
 * Mendukung:
 * - action: "TRANSACTION" (Penerimaan / Pengiriman Muat / Transfer Blok)
 * - action: "EDIT_TRANSACTION" (Edit Full / Verifikasi Kasie / Verifikasi Kadep)
 * - action: "DELETE_TRANSACTION" (Hapus Transaksi)
 * - action: "OPNAME" (Simpan Stock Opname)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);

    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (CONFIG.BACKUP_API_KEY && data.key && data.key !== CONFIG.BACKUP_API_KEY) {
      return jsonOut_({ ok: false, error: 'Unauthorized: BACKUP_API_KEY tidak cocok' });
    }

    const action = String(data.action || 'TRANSACTION').toUpperCase();

    if (action === 'EDIT_TRANSACTION') {
      const res = handleEditTransaction_(data);
      return jsonOut_({ ok: true, action: action, result: res });
    }

    if (action === 'DELETE_TRANSACTION') {
      const res = handleDeleteTransaction_(data);
      return jsonOut_({ ok: true, action: action, result: res });
    }

    if (action === 'OPNAME') {
      const res = handleOpname_(data);
      return jsonOut_({ ok: true, action: action, result: res });
    }

    // Default: TRANSACTION (IN = Penerimaan, OUT = Pengiriman/Muat, TRANSFER = Transfer Blok)
    const res = handleTransaction_(data);
    return jsonOut_({ ok: true, action: action, result: res });
  } catch (err) {
    Logger.log('SIKUTA doPost error: ' + err + '\n' + (err.stack || ''));
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/**
 * ============================================================================
 * 1. HANDLE PENERIMAAN (IN), PENGIRIMAN/MUAT (OUT), & TRANSFER BLOK (TRANSFER)
 * ============================================================================
 */
function handleTransaction_(data) {
  const txSs = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  const type = String(data.transaction_type || 'IN').toUpperCase();
  const qty = Math.abs(Number(data.quantity || 0));
  const sku = String(data.kode_material || '').trim();
  const gudang = String(data.gudang || 'A').trim().toUpperCase();
  const blok = String(data.blok || 'A1').trim().toUpperCase();
  const sloc = String(data.sloc || '').trim().toUpperCase() || computeSloc_(gudang, blok);
  const tanggal = String(data.transaction_date || '').trim() || formatNowWib_();
  const petugas = String(data.created_by || 'Operator').trim();
  const nomorDokumen = String(data.reference_number || data.transaction_number || '-').trim();
  const notes = String(data.notes || '').trim();
  const gambar = String(data.gambar || '').trim();
  const baseId = String(data.id || ('TRX-' + Date.now())).trim();

  // Jika TRANSFER membawa gudang_asal & blok_asal berbeda dari tujuan -> catat 2 sisi (Keluar Asal + Masuk Tujuan)
  const gudangAsal = String(data.gudang_asal || '').trim().toUpperCase();
  const blokAsal = String(data.blok_asal || '').trim().toUpperCase();

  if (type === 'TRANSFER' && gudangAsal && blokAsal && (gudangAsal !== gudang || blokAsal !== blok)) {
    const slocAsal = computeSloc_(gudangAsal, blokAsal);

    // 1) Keluar dari blok asal
    const outPayload = {
      id: baseId + '-OUT',
      tanggal: tanggal,
      keterangan: notes || ('Ke gudang ' + gudang + ' blok ' + blok),
      masuk: 0,
      keluar: qty,
      petugas: petugas,
      kode_material: sku,
      gudang: gudangAsal,
      blok: blokAsal,
      sloc: slocAsal,
      nomor_dokumen: nomorDokumen,
      gambar: gambar
    };
    appendRekapMuatan_(txSs, outPayload);
    const saldoAsal = updateRekapStatusStok_(txSs, outPayload);
    const ksAsal = updateKartuStokDrive_(outPayload, saldoAsal);

    // 2) Masuk ke blok tujuan
    const inPayload = {
      id: baseId + '-IN',
      tanggal: tanggal,
      keterangan: notes || ('Dari gudang ' + gudangAsal + ' blok ' + blokAsal),
      masuk: qty,
      keluar: 0,
      petugas: petugas,
      kode_material: sku,
      gudang: gudang,
      blok: blok,
      sloc: sloc,
      nomor_dokumen: nomorDokumen,
      gambar: gambar
    };
    appendRekapMuatan_(txSs, inPayload);
    const saldoTujuan = updateRekapStatusStok_(txSs, inPayload);
    const ksTujuan = updateKartuStokDrive_(inPayload, saldoTujuan);

    return {
      mode: 'TRANSFER_DUAL',
      asal: { sloc: slocAsal, saldo: saldoAsal, kartuStok: ksAsal },
      tujuan: { sloc: sloc, saldo: saldoTujuan, kartuStok: ksTujuan }
    };
  }

  // Single-side: Penerimaan (IN), Pengiriman/Muat (OUT), atau Adjustment
  const isMasuk = type === 'IN';
  const isKeluar = type === 'OUT' || type === 'TRANSFER';
  const rowObj = {
    id: baseId,
    tanggal: tanggal,
    keterangan: notes,
    masuk: isMasuk ? qty : 0,
    keluar: isKeluar ? qty : 0,
    petugas: petugas,
    kode_material: sku,
    gudang: gudang,
    blok: blok,
    sloc: sloc,
    nomor_dokumen: nomorDokumen,
    gambar: gambar
  };

  appendRekapMuatan_(txSs, rowObj);
  const saldoBaru = updateRekapStatusStok_(txSs, rowObj);
  const kartuStokStatus = updateKartuStokDrive_(rowObj, saldoBaru);

  // Backup customer/PT baru jika bukan keterangan transfer blok
  if (notes && !/^(Dari|Ke)\s+gudang\s+/i.test(notes)) {
    backupCustomerBaruJikaBelumAda_(notes);
  }

  return {
    mode: type,
    sloc: sloc,
    saldoBaru: saldoBaru,
    kartuStok: kartuStokStatus
  };
}

/**
 * Tambah 1 baris ke sheet "Rekap Muatan" sesuai urutan 23 kolom AppSheet SIKUTA
 */
function appendRekapMuatan_(txSs, rowObj) {
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN) || txSs.getSheets()[0];
  const perubahan = Number(rowObj.masuk || 0) - Number(rowObj.keluar || 0);
  const nowStr = formatNowWib_();

  sheet.appendRow([
    rowObj.id,
    rowObj.tanggal,
    nowStr,
    rowObj.keterangan,
    Number(rowObj.masuk || 0),
    Number(rowObj.keluar || 0),
    rowObj.petugas,
    rowObj.kode_material,
    rowObj.gudang,
    rowObj.blok,
    rowObj.gambar || '',
    '', // Tanggal Potong
    '', '', '', // Verifikasi Kasie, Tanggal, Komentar
    '', '', '', // Verifikasi Kadep, Tanggal, Komentar
    '', // Tanggal Formatted
    rowObj.nomor_dokumen || '-',
    'completed',
    perubahan,
    rowObj.sloc || ''
  ]);
}

/**
 * Update saldo di "Rekap Status Stok" (atau buat baris baru jika belum ada)
 * Mengembalikan Total Stok terbaru (number)
 */
function updateRekapStatusStok_(txSs, rowObj) {
  const sheet = txSs.getSheetByName(CONFIG.SHEET_STATUS_STOK);
  if (!sheet) return 0;

  const delta = Number(rowObj.masuk || 0) - Number(rowObj.keluar || 0);
  const skuTarget = String(rowObj.kode_material || '').trim().toUpperCase();
  const gudangTarget = String(rowObj.gudang || '').trim().toUpperCase();
  const blokTarget = String(rowObj.blok || '').trim().toUpperCase();

  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const data = sheet.getRange(2, 1, lastRow - 1, 16).getValues();
    for (let i = 0; i < data.length; i++) {
      const rSku = String(data[i][0] || '').trim().toUpperCase();
      const rGd = String(data[i][1] || '').trim().toUpperCase();
      const rBlok = String(data[i][2] || '').trim().toUpperCase();

      if (rSku === skuTarget && rGd === gudangTarget && rBlok === blokTarget) {
        const sheetRow = i + 2;
        const prevStok = Number(data[i][9] || 0);
        const prevTonase = Number(data[i][10] || 0);
        const rawMaxPc = Number(data[i][12] || 0);
        const maxPc = rawMaxPc > 0 ? rawMaxPc : CONFIG.DEFAULT_MAX_STOCK_PC;
        const unitWeight = prevStok > 0 && prevTonase > 0 ? (prevTonase / prevStok) : 0;

        const newStok = Math.max(0, prevStok + delta);
        const newTonase = unitWeight > 0 ? Number((newStok * unitWeight).toFixed(2)) : prevTonase;
        const maxKg = Number(data[i][13] || 0) || (unitWeight > 0 ? Number((maxPc * unitWeight).toFixed(2)) : 0);
        const kurangPc = Math.max(0, maxPc - newStok);
        const kurangKg = Math.max(0, Number((maxKg - newTonase).toFixed(2)));

        // Kolom J (10) = Total Stok, K (11) = TONASE, M (13) = Max Stock PC, O (15) = Kekurangan PC, P (16) = Kekurangan KG
        sheet.getRange(sheetRow, 10).setValue(newStok);
        if (unitWeight > 0) sheet.getRange(sheetRow, 11).setValue(newTonase);
        if (rawMaxPc <= 0) sheet.getRange(sheetRow, 13).setValue(maxPc);
        sheet.getRange(sheetRow, 15).setValue(kurangPc);
        sheet.getRange(sheetRow, 16).setValue(kurangKg);
        return newStok;
      }
    }
  }

  // Jika kombinasi Kode Material + Gudang + Blok belum ada dan ada barang masuk -> tambah baris baru
  if (delta > 0) {
    const prod = lookupMasterProduk_(rowObj.kode_material);
    const maxPc = CONFIG.DEFAULT_MAX_STOCK_PC;
    const kurangPc = Math.max(0, maxPc - delta);
    sheet.appendRow([
      rowObj.kode_material,
      gudangTarget,
      blokTarget,
      rowObj.sloc || computeSloc_(gudangTarget, blokTarget),
      prod.jenis || '',
      prod.ukuran || '',
      prod.kelas || '',
      'FG',
      prod.deskripsi || rowObj.kode_material,
      delta,
      0, // TONASE
      '', // Jumlah Bendel
      maxPc,
      0, // Max Stock KG
      kurangPc,
      0, // Kekurangan KG
      formatDateOnlyWib_(),
      'IN',
      0
    ]);
    return delta;
  }

  return 0;
}

/**
 * ============================================================================
 * 2. AUTO-UPDATE KARTU STOK DI GOOGLE DRIVE FOLDER (1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e)
 * ============================================================================
 * Mencari file Spreadsheet yang namanya diawali kode SLOC 4-huruf (mis. "AAAE (BLOK B2)")
 * lalu menulis baris mutasi ke dalam format resmi Kartu Stok SPINDO (WHS / S-I,II / 06):
 *   - Jika tab material sudah ada -> langsung tulis ke baris kosong pertama di tabel (mulai baris 19)
 *     tanpa merusak border, merge cell, maupun rumus kolom SISA!
 *   - Jika tab material belum ada -> duplikat dari tab template SPINDO yang sudah ada di file tersebut,
 *     isi header (JENIS PRODUCT, KODE MATERIAL, DESCRIPTION, UKURAN, GUDANG NO, BLOK, CLASS),
 *     kosongkan isi baris lama, lalu masukkan transaksi baru!
 */
function formatTanggalKartuStok_(rawVal) {
  const s = String(rawVal || '').trim();
  // Jika format YYYY-MM-DD -> ubah ke DD/MM/YYYY
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    return ('0' + iso[3]).slice(-2) + '/' + ('0' + iso[2]).slice(-2) + '/' + iso[1];
  }
  // Jika format DD/MM/YYYY ... -> ambil bagian tanggal saja
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dmy) {
    return ('0' + dmy[1]).slice(-2) + '/' + ('0' + dmy[2]).slice(-2) + '/' + dmy[3];
  }
  return formatDateOnlyWib_();
}

function detectKartuStokLayout_(sheet) {
  const maxScanRows = Math.min(25, Math.max(20, sheet.getLastRow()));
  const maxScanCols = Math.min(30, Math.max(26, sheet.getLastColumn()));
  const grid = sheet.getRange(1, 1, maxScanRows, maxScanCols).getDisplayValues();

  let colTanggal = -1;
  let colKeterangan = -1;
  let colMasuk = -1;
  let colKeluar = -1;
  let colSisa = -1;
  let colPetugas = -1;
  let dataStartRow = 19;

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const txt = String(grid[r][c] || '').replace(/\s+/g, ' ').trim().toUpperCase();
      if (txt === 'TANGGAL' && colTanggal === -1) {
        colTanggal = c + 1;
        dataStartRow = Math.max(dataStartRow, r + 3); // lompati baris sub-header MASUK/KELUAR/SISA
      } else if (txt === 'KETERANGAN' && colKeterangan === -1) {
        colKeterangan = c + 1;
      } else if (txt === 'MASUK' && colMasuk === -1) {
        colMasuk = c + 1;
        dataStartRow = Math.max(dataStartRow, r + 2);
      } else if (txt === 'KELUAR' && colKeluar === -1) {
        colKeluar = c + 1;
      } else if (txt === 'SISA' && colSisa === -1) {
        colSisa = c + 1;
      } else if (txt === 'PETUGAS' && colPetugas === -1) {
        colPetugas = c + 1;
      }
    }
  }

  return {
    isSpindoTemplate: colTanggal > 0 && colKeterangan > 0 && colMasuk > 0 && colKeluar > 0,
    colTanggal: colTanggal > 0 ? colTanggal : 2,
    colKeterangan: colKeterangan > 0 ? colKeterangan : 5,
    colMasuk: colMasuk > 0 ? colMasuk : 15,
    colKeluar: colKeluar > 0 ? colKeluar : 18,
    colSisa: colSisa > 0 ? colSisa : 21,
    colPetugas: colPetugas > 0 ? colPetugas : 24,
    dataStartRow: dataStartRow
  };
}

function fillSpindoHeader_(sheet, rowObj, prod) {
  const maxRows = Math.min(18, sheet.getLastRow());
  const maxCols = Math.min(30, sheet.getLastColumn());
  const grid = sheet.getRange(1, 1, maxRows, maxCols).getDisplayValues();

  const sloc = String(rowObj.sloc || computeSloc_(rowObj.gudang, rowObj.blok)).trim().toUpperCase();

  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const txt = String(grid[r][c] || '').replace(/\s+/g, ' ').trim().toUpperCase();
      // Cari titik dua ":" di sebelah kanan label pada baris yang sama, lalu isi sel tepat di kanan ":"
      const findValueCol = function(startColIdx) {
        for (let k = startColIdx + 1; k < grid[r].length; k++) {
          if (String(grid[r][k] || '').trim() === ':') {
            return k + 2; // 1-based column right after ":"
          }
        }
        return -1;
      };

      if (txt === 'JENIS PRODUCT') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(prod.jenis || '');
      } else if (txt === 'KODE MATERIAL') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(rowObj.kode_material || '');
      } else if (txt === 'DESCRIPTION') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(prod.deskripsi || rowObj.kode_material || '');
      } else if (txt === 'UKURAN') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(prod.ukuran || '');
      } else if (txt === 'GUDANG NO.' || txt === 'GUDANG NO') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(sloc);
      } else if (txt === 'BLOK') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(String(rowObj.blok || '').toUpperCase());
      } else if (txt === 'CLASS') {
        const vc = findValueCol(c);
        if (vc > 0) sheet.getRange(r + 1, vc).setValue(prod.kelas || '');
      }
    }
  }
}

function updateKartuStokDrive_(rowObj, saldoAkhir) {
  if (!CONFIG.KARTU_STOK_FOLDER_ID) return 'SKIPPED_NO_FOLDER';

  const sloc = String(rowObj.sloc || computeSloc_(rowObj.gudang, rowObj.blok)).trim().toUpperCase();
  const sku = String(rowObj.kode_material || '').trim();
  const skuUpper = sku.toUpperCase();

  try {
    const folder = DriveApp.getFolderById(CONFIG.KARTU_STOK_FOLDER_ID);
    const files = folder.getFilesByType(MimeType.GOOGLE_SHEETS);
    let targetFile = null;

    while (files.hasNext()) {
      const f = files.next();
      const nameUpper = f.getName().toUpperCase();
      if (nameUpper === sloc || nameUpper.indexOf(sloc + ' ') === 0 || nameUpper.indexOf(sloc + '(') === 0 || nameUpper.indexOf(sloc + '-') === 0) {
        targetFile = f;
        break;
      }
    }

    if (!targetFile) {
      return 'SLOC_FILE_NOT_FOUND:' + sloc;
    }

    const ksSs = SpreadsheetApp.openById(targetFile.getId());
    const sheets = ksSs.getSheets();
    let targetSheet = null;
    let templateSheet = null;

    // 1. Cari tab yang cocok dengan kode material (dan simpan tab template SPINDO yang valid)
    for (let i = 0; i < sheets.length; i++) {
      const sh = sheets[i];
      const sName = sh.getName().trim().toUpperCase();
      const layoutCheck = detectKartuStokLayout_(sh);
      if (!templateSheet && layoutCheck.isSpindoTemplate) {
        templateSheet = sh;
      }
      if (!targetSheet && (sName === skuUpper || sName.indexOf(skuUpper) !== -1)) {
        // Jika tab cocok TAPI bukan format SPINDO (tab lama yang sempat terbuat), abaikan & buat ulang dari template jika ada
        if (layoutCheck.isSpindoTemplate) {
          targetSheet = sh;
        }
      }
    }

    // 2. Jika belum ada tab format SPINDO untuk kode material ini -> duplikat dari template SPINDO
    if (!targetSheet) {
      const prod = lookupMasterProduk_(sku);
      const tabPrefix = ((prod.ukuran || '') + (prod.kelas || '')).replace(/\s+/g, '');
      const desiredTabName = (tabPrefix ? (tabPrefix + ' ' + sku) : sku).slice(0, 95);

      // Hapus tab polos lama jika ada nama sama persis
      const oldPlain = ksSs.getSheetByName(sku);
      if (oldPlain && templateSheet && oldPlain.getSheetId() !== templateSheet.getSheetId()) {
        const oldCheck = detectKartuStokLayout_(oldPlain);
        if (!oldCheck.isSpindoTemplate) {
          ksSs.deleteSheet(oldPlain);
        }
      }

      if (templateSheet) {
        targetSheet = templateSheet.copyTo(ksSs);
        try {
          targetSheet.setName(desiredTabName);
        } catch (_) {
          targetSheet.setName(sku + ' ' + Date.now().toString().slice(-4));
        }

        const tplLayout = detectKartuStokLayout_(targetSheet);
        // Bersihkan data transaksi lama dari baris dataStartRow ke bawah (JANGAN hapus rumus kolom SISA!)
        const lastR = targetSheet.getLastRow();
        if (lastR >= tplLayout.dataStartRow) {
          const numRows = lastR - tplLayout.dataStartRow + 1;
          targetSheet.getRange(tplLayout.dataStartRow, tplLayout.colTanggal, numRows, 1).clearContent();
          targetSheet.getRange(tplLayout.dataStartRow, tplLayout.colKeterangan, numRows, 1).clearContent();
          targetSheet.getRange(tplLayout.dataStartRow, tplLayout.colMasuk, numRows, 1).clearContent();
          targetSheet.getRange(tplLayout.dataStartRow, tplLayout.colKeluar, numRows, 1).clearContent();
          targetSheet.getRange(tplLayout.dataStartRow, tplLayout.colPetugas, numRows, 1).clearContent();
        }
        fillSpindoHeader_(targetSheet, rowObj, prod);
      } else {
        // Fallback jika file SLOC benar-benar kosong tanpa template sama sekali
        targetSheet = ksSs.insertSheet(desiredTabName);
        targetSheet.appendRow(['TANGGAL', 'KETERANGAN', 'MASUK', 'KELUAR', 'SISA', 'PETUGAS']);
        targetSheet.getRange(1, 1, 1, 6).setFontWeight('bold');
      }
    }

    const layout = detectKartuStokLayout_(targetSheet);
    const tglStr = formatTanggalKartuStok_(rowObj.tanggal);
    const dok = String(rowObj.nomor_dokumen || '').trim();
    const ketBase = String(rowObj.keterangan || '-').trim();
    const ketFormatted = (dok && dok !== '-' && ketBase.indexOf(dok) === -1)
      ? (ketBase + ' (' + dok + ')')
      : ketBase;

    if (layout.isSpindoTemplate) {
      // Cari baris kosong pertama mulai dari dataStartRow (mis. baris 19)
      const lastR = Math.max(layout.dataStartRow, targetSheet.getLastRow());
      const checkCount = Math.max(1, lastR - layout.dataStartRow + 1);
      const tglVals = targetSheet.getRange(layout.dataStartRow, layout.colTanggal, checkCount, 1).getDisplayValues();
      const ketVals = targetSheet.getRange(layout.dataStartRow, layout.colKeterangan, checkCount, 1).getDisplayValues();

      let targetRow = lastR + 1;
      for (let i = 0; i < checkCount; i++) {
        if (!String(tglVals[i][0] || '').trim() && !String(ketVals[i][0] || '').trim()) {
          targetRow = layout.dataStartRow + i;
          break;
        }
      }

      targetSheet.getRange(targetRow, layout.colTanggal).setValue(tglStr);
      targetSheet.getRange(targetRow, layout.colKeterangan).setValue(ketFormatted);
      targetSheet.getRange(targetRow, layout.colMasuk).setValue(Number(rowObj.masuk || 0));
      targetSheet.getRange(targetRow, layout.colKeluar).setValue(Number(rowObj.keluar || 0));
      targetSheet.getRange(targetRow, layout.colPetugas).setValue(rowObj.petugas || '-');

      // Hanya isi SISA jika sel tersebut TIDAK punya rumus bawaan template
      const sisaCell = targetSheet.getRange(targetRow, layout.colSisa);
      if (!sisaCell.getFormula()) {
        sisaCell.setValue(Number(saldoAkhir || 0));
      }

      return 'UPDATED_SPINDO_TPL:' + targetFile.getName() + ' -> ' + targetSheet.getName() + ' (row ' + targetRow + ')';
    }

    // Fallback untuk sheet polos
    targetSheet.appendRow([
      tglStr,
      ketFormatted,
      Number(rowObj.masuk || 0),
      Number(rowObj.keluar || 0),
      Number(saldoAkhir || 0),
      rowObj.petugas || '-'
    ]);
    return 'UPDATED_PLAIN:' + targetFile.getName() + ' -> ' + targetSheet.getName();
  } catch (err) {
    Logger.log('updateKartuStokDrive_ error (' + sloc + '): ' + err);
    return 'ERROR:' + String(err);
  }
}

/**
 * ============================================================================
 * 3. HANDLE EDIT FULL, VERIFIKASI KASIE / KADEP, & HAPUS TRANSAKSI
 * ============================================================================
 */
function handleEditTransaction_(data) {
  const txSs = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
  if (!sheet) return 'SHEET_NOT_FOUND';

  const targetId = String(data.id || '').trim();
  const mode = String(data.mode || 'FULL').toUpperCase();
  const lastRow = sheet.getLastRow();
  if (!targetId || lastRow < 2) return 'NOT_FOUND';

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === targetId) {
      const r = i + 2;
      if (mode === 'KASIE') {
        sheet.getRange(r, 13).setValue(data.verifikasi_kasie || '');
        sheet.getRange(r, 14).setValue(data.tanggal_verifikasi_kasie || formatNowWib_());
        sheet.getRange(r, 15).setValue(data.komentar_kasie || '');
        return 'UPDATED_KASIE_ROW_' + r;
      }
      if (mode === 'KADEP') {
        sheet.getRange(r, 16).setValue(data.verifikasi_kadep || '');
        sheet.getRange(r, 17).setValue(data.tanggal_verifikasi_kadep || formatNowWib_());
        sheet.getRange(r, 18).setValue(data.komentar_kadep || '');
        return 'UPDATED_KADEP_ROW_' + r;
      }

      // FULL EDIT
      const prevRow = sheet.getRange(r, 1, 1, 23).getValues()[0];
      const prevDelta = Number(prevRow[4] || 0) - Number(prevRow[5] || 0);
      const newMasuk = Number(data.masuk || 0);
      const newKeluar = Number(data.keluar || 0);
      const newDelta = newMasuk - newKeluar;

      sheet.getRange(r, 2).setValue(data.tanggal || prevRow[1]);
      sheet.getRange(r, 4).setValue(data.keterangan || '');
      sheet.getRange(r, 5).setValue(newMasuk);
      sheet.getRange(r, 6).setValue(newKeluar);
      sheet.getRange(r, 7).setValue(data.petugas || '');
      sheet.getRange(r, 8).setValue(data.kode_material || prevRow[7]);
      sheet.getRange(r, 9).setValue(data.gudang || prevRow[8]);
      sheet.getRange(r, 10).setValue(data.blok || prevRow[9]);
      sheet.getRange(r, 11).setValue(data.gambar || '');
      sheet.getRange(r, 20).setValue(data.nomor_dokumen || '-');
      sheet.getRange(r, 22).setValue(newDelta);
      sheet.getRange(r, 23).setValue(data.sloc || prevRow[22]);

      const diff = newDelta - prevDelta;
      if (diff !== 0) {
        updateRekapStatusStok_(txSs, {
          kode_material: data.kode_material || prevRow[7],
          gudang: data.gudang || prevRow[8],
          blok: data.blok || prevRow[9],
          masuk: diff > 0 ? diff : 0,
          keluar: diff < 0 ? Math.abs(diff) : 0
        });
      }
      return 'UPDATED_FULL_ROW_' + r;
    }
  }
  return 'ID_NOT_FOUND';
}

function handleDeleteTransaction_(data) {
  const txSs = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
  if (!sheet) return 'SHEET_NOT_FOUND';

  const targetId = String(data.id || '').trim();
  const lastRow = sheet.getLastRow();
  if (!targetId || lastRow < 2) return 'NOT_FOUND';

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim() === targetId) {
      const r = i + 2;
      const prevRow = sheet.getRange(r, 1, 1, 10).getValues()[0];
      const prevDelta = Number(prevRow[4] || 0) - Number(prevRow[5] || 0);
      sheet.deleteRow(r);

      if (prevDelta !== 0) {
        updateRekapStatusStok_(txSs, {
          kode_material: prevRow[7],
          gudang: prevRow[8],
          blok: prevRow[9],
          masuk: prevDelta < 0 ? Math.abs(prevDelta) : 0,
          keluar: prevDelta > 0 ? prevDelta : 0
        });
      }
      return 'DELETED_ROW_' + r;
    }
  }
  return 'ID_NOT_FOUND';
}

function handleOpname_(data) {
  const txSs = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_OPNAME);
  if (!sheet) return 'SHEET_NOT_FOUND';

  const sku = String(data.sku || data.kode_material || '').trim().toUpperCase();
  const gudang = String(data.gudang || 'A').trim().toUpperCase();
  const blok = String(data.blok || 'A1').trim().toUpperCase();
  const totalOpname = Number(data.totalOpname || 0);
  const totalStok = Number(data.totalStok || 0);
  const selisih = totalOpname - totalStok;
  const tglOpname = String(data.tanggalOpname || formatNowWib_());
  const operator = String(data.operator || 'Operator');

  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const vals = sheet.getRange(2, 1, lastRow - 1, 4).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (
        String(vals[i][1] || '').trim().toUpperCase() === sku &&
        String(vals[i][2] || '').trim().toUpperCase() === gudang &&
        String(vals[i][3] || '').trim().toUpperCase() === blok
      ) {
        const r = i + 2;
        sheet.getRange(r, 11).setValue(totalOpname);
        sheet.getRange(r, 12).setValue(tglOpname);
        sheet.getRange(r, 13).setValue(selisih);
        sheet.getRange(r, 14).setValue(operator);
        return 'UPDATED_OPNAME_ROW_' + r;
      }
    }
  }

  sheet.appendRow([
    data.id || (sku + '-' + gudang + '-' + blok),
    sku,
    gudang,
    blok,
    computeSloc_(gudang, blok),
    '', '', '',
    totalStok,
    formatNowWib_(),
    totalOpname,
    tglOpname,
    selisih,
    operator
  ]);
  return 'APPENDED_OPNAME';
}

/**
 * ============================================================================
 * 4. HELPER MASTER DATA (PRODUK & CUSTOMER) + TEST IZIN
 * ============================================================================
 */
function lookupMasterProduk_(kodeMaterial) {
  try {
    const masterSs = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
    const sheet = masterSs.getSheetByName(CONFIG.SHEET_DATA_PRODUK);
    if (!sheet) return {};
    const target = String(kodeMaterial || '').trim().toUpperCase();
    const vals = sheet.getDataRange().getValues();
    for (let i = 1; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim().toUpperCase() === target) {
        return {
          jenis: String(vals[i][1] || '').trim(),
          deskripsi: String(vals[i][2] || '').trim(),
          ukuran: String(vals[i][3] || '').trim(),
          kelas: String(vals[i][4] || '').trim()
        };
      }
    }
  } catch (err) {
    Logger.log('lookupMasterProduk_ notice: ' + err);
  }
  return {};
}

function backupCustomerBaruJikaBelumAda_(namaCustomer) {
  if (!namaCustomer || !CONFIG.MASTER_SPREADSHEET_ID) return;
  try {
    const masterSs = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
    const custSheet = masterSs.getSheetByName(CONFIG.SHEET_DATA_CUSTOMER);
    if (!custSheet) return;
    const vals = custSheet.getDataRange().getValues();
    const target = String(namaCustomer).trim().toUpperCase();
    for (let i = 1; i < vals.length; i++) {
      if (String(vals[i][1] || '').trim().toUpperCase() === target) return;
    }
    custSheet.appendRow([Utilities.getUuid().slice(0, 8), String(namaCustomer).trim()]);
  } catch (err) {
    Logger.log('Backup customer notice: ' + err);
  }
}

/**
 * Jalankan fungsi ini SEKALI dari editor Apps Script untuk:
 * 1) Memberikan izin akses Google Sheets & Google Drive
 * 2) Memastikan koneksi ke Spreadsheet Data Master & Folder Kartu Stok berhasil
 */
function testIzinDanKoneksi() {
  const txSs = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  const masterSs = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
  const folder = DriveApp.getFolderById(CONFIG.KARTU_STOK_FOLDER_ID);

  let countSheets = 0;
  const files = folder.getFilesByType(MimeType.GOOGLE_SHEETS);
  while (files.hasNext()) {
    files.next();
    countSheets++;
  }

  Logger.log('✅ Spreadsheet Transaksi : ' + txSs.getName());
  Logger.log('✅ Spreadsheet Master    : ' + masterSs.getName());
  Logger.log('✅ Folder Kartu Stok     : ' + folder.getName() + ' (' + countSheets + ' file Kartu Stok ditemukan)');
}
