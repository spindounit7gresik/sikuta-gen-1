/**
 * ============================================================================
 * SIKUTA GEN 1 - GOOGLE APPS SCRIPT BRIDGE (100% COMPATIBLE WITH SPINDO SCRIPTS)
 * ============================================================================
 * Menyatukan alur resmi SIKUTA SPINDO Unit 7 Gresik ke dalam 1 Web App otomatis:
 *   1. Rekap Muatan       : Insert tepat di bawah ID terakhir (A..K & T, native Date,
 *                           tanpa menimpa formula L/S & tanpa merusak Rekap Status Stok)
 *   2. Kartu Stok Drive   : 100% mengikuti "SIKUTA Inventaris Update Kartu Stok"
 *                           (Template ID 1PX8fsre0du0h_juZgtG9OhCVA2XM_xpa2KINJ9krGtM,
 *                           tab TEMPLATE, J12:J15, X13:X15, B19:R, X19:X, moveSheetToFirst)
 *   3. Rekap Opname       : 100% mengikuti "Stock Opname Unbound" (hanya update A..D & I..J)
 *   4. Rekap SJAG         : 100% mengikuti "Rekap SJAG" jika Nomor Dokumen mengandung 'sjag'
 *   5. DATA Customer      : Auto-backup nama PT/Customer baru ke Spreadsheet Master DATA
 *
 * CARA UPDATE (30 DETIK):
 * 1. Copy SELURUH kode ini -> paste ke Code.gs di Apps Script -> Simpan (Ctrl+S).
 * 2. Klik Deploy -> Manage deployments -> ikon pensil (Edit) -> Version: New version -> Deploy.
 * ============================================================================
 */

const CONFIG = {
  SIKUTA_APP_URL: 'https://sikuta-gen-1.pages.dev',
  BACKUP_API_KEY: 'sikuta-backup-secret-2026', // Samakan dengan BACKUP_API_KEY di Cloudflare Pages
  TX_SPREADSHEET_ID: '1I3qUfC0nUgFfQ9Timv6Q4BR5YvR2HDCCINsL5oeddp8',
  MASTER_SPREADSHEET_ID: '1OBb9aFpQz2cFvoI5D-yj5Mj92lFP0WBdVIgAAQ6QBiI',
  KARTU_STOK_FOLDER_ID: '1pdheFoTU5cmhc9eOkcDcP4FgTguJCU3e',
  TEMPLATE_KARTU_STOK_ID: '1PX8fsre0du0h_juZgtG9OhCVA2XM_xpa2KINJ9krGtM',

  SHEET_REKAP_MUATAN: 'Rekap Muatan',
  SHEET_REKAP_OPNAME: 'Rekap Opname',
  SHEET_REKAP_SJAG: 'Rekap SJAG',
  SHEET_DATA_CUSTOMER: 'DATA Customer',
  SHEET_DATA_PRODUK: 'DATA Produk'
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

function getAreaFromBlok_(blok) {
  const b = String(blok || 'A1').trim().toUpperCase();
  return BLOK_AREA_MAP[b] || 'AA';
}

function computeSloc_(gudang, blok) {
  const g = String(gudang || 'A').trim().toUpperCase();
  return 'A' + g + getAreaFromBlok_(blok);
}

function formatNowWib_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'dd/MM/yyyy HH.mm.ss');
}

// Per-execution in-memory caches (menghindari buka spreadsheet 16.650 baris berulang kali)
let _CACHED_TX_SS = null;
let _CACHED_MASTER_PRODUK = null;
let _CACHED_KEYS_HJ = null;
let _CACHED_KARTU_FOLDER = null;

function getTxSs_() {
  if (!_CACHED_TX_SS) {
    _CACHED_TX_SS = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  }
  return _CACHED_TX_SS;
}

function invalidateMuatanCache_() {
  _CACHED_KEYS_HJ = null;
}

function getKartuStokFolder_() {
  if (!_CACHED_KARTU_FOLDER) {
    _CACHED_KARTU_FOLDER = DriveApp.getFolderById(CONFIG.KARTU_STOK_FOLDER_ID);
  }
  return _CACHED_KARTU_FOLDER;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Cek status Web App lewat browser (GET)
 */
function doGet() {
  return jsonOut_({
    ok: true,
    service: 'SIKUTA Gen 1 - Official SPINDO Apps Script Bridge',
    timestamp: formatNowWib_()
  });
}

/**
 * Endpoint utama penerima webhook dari SIKUTA Gen 1 (POST)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  let hasLock = false;
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (CONFIG.BACKUP_API_KEY && data.key && data.key !== CONFIG.BACKUP_API_KEY) {
      return jsonOut_({ ok: false, error: 'Unauthorized: BACKUP_API_KEY tidak cocok' });
    }

    const action = String(data.action || 'TRANSACTION').toUpperCase();

    // EVENT-DRIVEN WAKEUP ("Colek Saat Ada Transaksi Saja"):
    // Jadwalkan 1x eksekusi cepat (1 detik lagi) tanpa menunggu trigger 30 menitan,
    // sehingga Google Sheets & Kartu Stok update dalam ~5-15 detik TAPI Neon tetap tidur saat idle!
    if (action === 'WAKEUP_OUTBOX') {
      hasLock = lock.tryLock(5000);
      const props = PropertiesService.getScriptProperties();
      props.setProperty('SIKUTA_FORCE_WAKEUP', '1');
      const existingWakeId = props.getProperty('SIKUTA_WAKEUP_TRIGGER_ID');
      let alreadyScheduled = false;
      if (existingWakeId) {
        const allTrigs = ScriptApp.getProjectTriggers();
        for (let i = 0; i < allTrigs.length; i++) {
          if (allTrigs[i].getUniqueId() === existingWakeId) {
            alreadyScheduled = true;
            break;
          }
        }
      }
      if (!alreadyScheduled) {
        const trig = ScriptApp.newTrigger('runWakeupOutbox')
          .timeBased()
          .after(1000)
          .create();
        props.setProperty('SIKUTA_WAKEUP_TRIGGER_ID', trig.getUniqueId());
      }
      if (hasLock) {
        try { lock.releaseLock(); } catch (_) {}
        hasLock = false;
      }
      return jsonOut_({ ok: true, mode: 'WAKEUP_SCHEDULED', alreadyScheduled: alreadyScheduled });
    }

    // Simpan langsung ke inbox PropertiesService (~0.15 detik!) tanpa membuka Spreadsheet 16.650 baris di doPost,
    // sehingga SIKUTA GEN 1 SELALU mendapat respon sukses instan & TIDAK PERNAH kena timeout / aborted!
    // Trigger 1-menitan `runDeferredDownstream` akan memproses inbox + Kartu Stok di server Google (batas 6 menit).
    hasLock = lock.tryLock(5000);
    const props = PropertiesService.getScriptProperties();
    const raw = props.getProperty('SIKUTA_INBOX_QUEUE');
    const inbox = raw ? JSON.parse(raw) : [];
    const cleanPayload = Object.assign({}, data);
    delete cleanPayload.key;
    inbox.push({
      action: action,
      data: cleanPayload,
      enqueuedAt: Date.now()
    });
    props.setProperty('SIKUTA_INBOX_QUEUE', JSON.stringify(inbox.slice(-50)));
    if (hasLock) {
      try { lock.releaseLock(); } catch (_) {}
      hasLock = false;
    }

    return jsonOut_({ ok: true, queued: true, action: action, inboxSize: inbox.length });
  } catch (err) {
    Logger.log('SIKUTA doPost error: ' + err + '\n' + (err.stack || ''));
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (_) {}
    }
  }
}

/**
 * ============================================================================
 * 1. HANDLE PENERIMAAN (IN), PENGIRIMAN/MUAT (OUT), & TRANSFER BLOK (TRANSFER)
 * ============================================================================
 */
function handleTransaction_(data, releaseNow_) {
  const txSs = getTxSs_();
  const type = String(data.transaction_type || 'IN').toUpperCase();
  const qty = Math.abs(Number(data.quantity || 0));
  const sku = String(data.kode_material || '').trim();
  const gudang = String(data.gudang || 'A').trim().toUpperCase();
  const blok = String(data.blok || 'A1').trim().toUpperCase();
  const tanggal = data.transaction_date || new Date();
  const petugas = String(data.created_by || 'Operator').trim();
  const nomorDokumen = String(data.reference_number || data.transaction_number || '').trim();
  const notes = String(data.notes || '').trim();
  const gambar = String(data.gambar || '').trim();
  const baseId = String(data.id || '').trim();

  const gudangAsal = String(data.gudang_asal || '').trim().toUpperCase();
  const blokAsal = String(data.blok_asal || '').trim().toUpperCase();

  // Jika TRANSFER membawa gudang_asal & blok_asal berbeda dari tujuan -> catat 2 baris (Keluar Asal + Masuk Tujuan)
  if (type === 'TRANSFER' && gudangAsal && blokAsal && (gudangAsal !== gudang || blokAsal !== blok)) {
    const outRow = appendRekapMuatan_(txSs, {
      id: baseId,
      tanggal: tanggal,
      keterangan: 'Ke gudang ' + gudang + ' blok ' + blok,
      masuk: 0,
      keluar: qty,
      petugas: petugas,
      kode_material: sku,
      gudang: gudangAsal,
      blok: blokAsal,
      nomor_dokumen: nomorDokumen,
      gambar: gambar
    });

    const inRow = appendRekapMuatan_(txSs, {
      id: String(data.id_in || '').trim(),
      tanggal: tanggal,
      keterangan: 'Dari gudang ' + gudangAsal + ' blok ' + blokAsal,
      masuk: qty,
      keluar: 0,
      petugas: petugas,
      kode_material: sku,
      gudang: gudang,
      blok: blok,
      nomor_dokumen: nomorDokumen,
      gambar: gambar
    });

    if (releaseNow_) releaseNow_();

    enqueueDeferredDownstream_('TRANSFER_OUT', outRow, sku, gudangAsal, blokAsal, nomorDokumen);
    enqueueDeferredDownstream_('TRANSFER_IN', inRow, sku, gudang, blok, nomorDokumen);
    return { mode: 'TRANSFER_DUAL', outRow: outRow, inRow: inRow, downstream: 'QUEUED' };
  }

  // Single-side: Penerimaan (IN) atau Pengiriman/Muat (OUT)
  const isMasuk = type === 'IN';
  const isKeluar = type === 'OUT' || type === 'TRANSFER';
  const insertedRow = appendRekapMuatan_(txSs, {
    id: baseId,
    tanggal: tanggal,
    keterangan: notes,
    masuk: isMasuk ? qty : 0,
    keluar: isKeluar ? qty : 0,
    petugas: petugas,
    kode_material: sku,
    gudang: gudang,
    blok: blok,
    nomor_dokumen: nomorDokumen,
    gambar: gambar
  });

  if (releaseNow_) releaseNow_();

  enqueueDeferredDownstream_(type, insertedRow, sku, gudang, blok, nomorDokumen, notes);
  return { mode: type, row: insertedRow, downstream: 'QUEUED' };
}

/**
 * Antrekan update Kartu Stok Drive, Rekap Opname, Rekap SJAG, & Customer Baru
 * ke `PropertiesService` (0.05 detik) agar diproses otomatis oleh trigger 1-menitan
 * `runDeferredDownstream` (batas waktu 6 menit penuh di server Google, anti-timeout!).
 */
function enqueueDeferredDownstream_(actionType, triggerRow, kodeMaterial, gudang, blok, nomorDokumen, notes) {
  try {
    const props = PropertiesService.getScriptProperties();
    const raw = props.getProperty('SIKUTA_DOWNSTREAM_QUEUE');
    const list = raw ? JSON.parse(raw) : [];
    list.push({
      actionType: actionType || 'EDIT',
      triggerRow: triggerRow || 0,
      kodeMaterial: String(kodeMaterial || '').trim(),
      gudang: String(gudang || 'A').trim().toUpperCase(),
      blok: String(blok || 'A1').trim().toUpperCase(),
      nomorDokumen: String(nomorDokumen || '').trim(),
      notes: String(notes || '').trim()
    });
    props.setProperty('SIKUTA_DOWNSTREAM_QUEUE', JSON.stringify(list.slice(-30)));
  } catch (err) {
    Logger.log('enqueueDeferredDownstream_ notice: ' + err);
  }
}

function pullAndExecuteNeonOutbox_() {
  const props = PropertiesService.getScriptProperties();
  const forceWakeup = props.getProperty('SIKUTA_FORCE_WAKEUP') === '1';
  if (forceWakeup) {
    props.deleteProperty('SIKUTA_FORCE_WAKEUP');
  } else {
    // MODE HEMAT NEON: Pada jadwal berkala, jam 22:00 - 05:59 WIB tidak menarik Neon agar Neon auto-suspend penuh 8 jam!
    // (Jika ada transaksi asli malam hari, WAKEUP_OUTBOX akan menyetel SIKUTA_FORCE_WAKEUP=1 sehingga tetap langsung diproses)
    const jamWib = Number(Utilities.formatDate(new Date(), 'Asia/Jakarta', 'H'));
    if (jamWib >= 22 || jamWib < 6) {
      Logger.log('🌙 Mode Hemat Neon aktif (jam ' + jamWib + ' WIB). Skip cek Neon sampai jam 06:00 WIB.');
      return 0;
    }
  }

  const pullUrl = CONFIG.SIKUTA_APP_URL + '/api/outbox/pull';
  const ackUrl = CONFIG.SIKUTA_APP_URL + '/api/outbox/ack';
  let resp;
  try {
    resp = UrlFetchApp.fetch(pullUrl, {
      method: 'get',
      headers: { 'x-api-key': CONFIG.BACKUP_API_KEY },
      muteHttpExceptions: true
    });
  } catch (err) {
    Logger.log('pullNeonOutbox network notice: ' + err);
    return 0;
  }

  if (resp.getResponseCode() !== 200) {
    Logger.log('pullNeonOutbox HTTP ' + resp.getResponseCode() + ': ' + resp.getContentText().slice(0, 200));
    return 0;
  }

  let body = {};
  try { body = JSON.parse(resp.getContentText() || '{}'); } catch (_) { return 0; }
  const jobs = Array.isArray(body.jobs) ? body.jobs : [];
  if (jobs.length === 0) return 0;

  Logger.log('▶ Menarik ' + jobs.length + ' antrean baru dari Neon sheets_outbox...');
  const doneIds = [];
  const failed = [];

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    if (!job || !job.id || !job.payload) continue;
    const action = String(job.action || job.payload.action || 'TRANSACTION').toUpperCase();
    try {
      let res;
      if (action === 'EDIT_TRANSACTION') {
        res = handleEditTransaction_(job.payload);
      } else if (action === 'DELETE_TRANSACTION') {
        res = handleDeleteTransaction_(job.payload);
      } else if (action === 'OPNAME') {
        res = handleOpnameDirect_(job.payload);
      } else if (action === 'ADD_PRODUCT') {
        res = handleAddProduct_(job.payload);
      } else {
        res = handleTransaction_(job.payload);
      }
      // Note: DELETE_TRANSACTION returning ID_NOT_FOUND means row is already gone -> treat as done!
      doneIds.push(job.id);
      Logger.log('✅ Outbox #' + job.id + ' [' + action + ']: ' + JSON.stringify(res));
    } catch (err) {
      Logger.log('❌ Outbox #' + job.id + ' [' + action + '] gagal: ' + err);
      failed.push({ id: job.id, error: String(err) });
    }
  }

  try {
    UrlFetchApp.fetch(ackUrl, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-api-key': CONFIG.BACKUP_API_KEY },
      payload: JSON.stringify({ doneIds: doneIds, failed: failed }),
      muteHttpExceptions: true
    });
  } catch (err) {
    Logger.log('ackNeonOutbox notice: ' + err);
  }

  return doneIds.length;
}

/**
 * Dipicu otomatis 1 detik setelah ada transaksi baru di SIKUTA GEN 1 (Event-Driven Wakeup).
 * Menghapus trigger one-shot dirinya sendiri lalu langsung memproses antrean ke Google Sheets & Kartu Stok.
 */
function runWakeupOutbox() {
  try {
    const props = PropertiesService.getScriptProperties();
    const wakeId = props.getProperty('SIKUTA_WAKEUP_TRIGGER_ID');
    props.deleteProperty('SIKUTA_WAKEUP_TRIGGER_ID');
    const allTrigs = ScriptApp.getProjectTriggers();
    for (let i = 0; i < allTrigs.length; i++) {
      if (allTrigs[i].getHandlerFunction() === 'runWakeupOutbox' || (wakeId && allTrigs[i].getUniqueId() === wakeId)) {
        ScriptApp.deleteTrigger(allTrigs[i]);
      }
    }
  } catch (_) {}
  runDeferredDownstream();
}

function runDeferredDownstream() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    Logger.log('⏭️ Sinkron sebelumnya masih berjalan — lewati putaran ini agar tidak bentrok.');
    return;
  }

  const startMs = Date.now();
  const TIME_BUDGET_MS = 240000; // 4 menit (aman di bawah batas 6 menit Google Apps Script)

  try {
    // 0. Tarik & eksekusi semua antrean baru dari tabel `sheets_outbox` di Neon (Mode 1 Arah Utama)
    const pulledCount = pullAndExecuteNeonOutbox_();

    const props = PropertiesService.getScriptProperties();

    // 1. Proses juga sisa inbox lama dari doPost jika ada
    const rawInbox = props.getProperty('SIKUTA_INBOX_QUEUE');
    if (rawInbox) {
      props.deleteProperty('SIKUTA_INBOX_QUEUE');
      let inbox = [];
      try { inbox = JSON.parse(rawInbox); } catch (_) { inbox = []; }
      if (Array.isArray(inbox) && inbox.length > 0) {
        Logger.log('▶ Memproses ' + inbox.length + ' antrean inbox legacy...');
        for (let i = 0; i < inbox.length; i++) {
          const item = inbox[i];
          if (!item || !item.data) continue;
          const action = String(item.action || 'TRANSACTION').toUpperCase();
          try {
            let res;
            if (action === 'EDIT_TRANSACTION') {
              res = handleEditTransaction_(item.data);
            } else if (action === 'DELETE_TRANSACTION') {
              res = handleDeleteTransaction_(item.data);
            } else if (action === 'OPNAME') {
              res = handleOpnameDirect_(item.data);
            } else if (action === 'ADD_PRODUCT') {
              res = handleAddProduct_(item.data);
            } else {
              res = handleTransaction_(item.data);
            }
            Logger.log('✅ Inbox [' + action + ']: ' + JSON.stringify(res));
          } catch (err) {
            Logger.log('❌ Inbox error [' + action + ']: ' + err);
          }
        }
      }
    }

    // Pastikan semua baris baru di Rekap Muatan sudah di-flush sebelum Kartu Stok membaca ulang!
    if (pulledCount > 0 || rawInbox) {
      SpreadsheetApp.flush();
      invalidateMuatanCache_();
    }

    // 2. Proses semua antrean Kartu Stok Drive, Rekap Opname, Rekap SJAG, & Customer Baru
    // PENTING: JANGAN hapus antrean sebelum item selesai — simpan sisa antrean setiap selesai 1 item
    // agar jika kena batas waktu 4 menit, antrean Kartu Stok TIDAK PERNAH hilang & langsung dilanjutkan 1 menit lagi!
    const raw = props.getProperty('SIKUTA_DOWNSTREAM_QUEUE');
    if (!raw) {
      if (!rawInbox && pulledCount === 0) {
        Logger.log('ℹ️ Antrean kosong (tidak ada transaksi tertunda).');
      }
      return;
    }

    let jobs = [];
    try { jobs = JSON.parse(raw); } catch (_) {
      props.deleteProperty('SIKUTA_DOWNSTREAM_QUEUE');
      return;
    }
    if (!Array.isArray(jobs) || jobs.length === 0) {
      props.deleteProperty('SIKUTA_DOWNSTREAM_QUEUE');
      return;
    }

    // Deduplikasi antrean berdasarkan (kodeMaterial|gudang|blok|nomorDokumen)
    const uniqueJobs = [];
    const seenKey = {};
    for (let i = 0; i < jobs.length; i++) {
      const j = jobs[i];
      if (!j || !j.kodeMaterial) continue;
      const dedupKey = j.kodeMaterial + '|' + j.gudang + '|' + j.blok + '|' + (j.nomorDokumen || '');
      if (seenKey[dedupKey]) continue;
      seenKey[dedupKey] = true;
      uniqueJobs.push(j);
    }

    Logger.log('▶ Memproses ' + uniqueJobs.length + ' antrean Kartu Stok / Opname...');
    const txSs = getTxSs_();
    let idx = 0;
    for (; idx < uniqueJobs.length; idx++) {
      if (idx > 0 && (Date.now() - startMs) > TIME_BUDGET_MS) {
        Logger.log('⏱️ Mendekati batas waktu 4 menit — menyimpan ' + (uniqueJobs.length - idx) + ' sisa antrean Kartu Stok untuk putaran 1 menit berikutnya.');
        break;
      }
      const j = uniqueJobs[idx];
      const dedupKey = j.kodeMaterial + '|' + j.gudang + '|' + j.blok + '|' + (j.nomorDokumen || '');
      if (j.notes && !/^(Dari|Ke)\s+gudang\s+/i.test(j.notes)) {
        backupCustomerBaruJikaBelumAda_(j.notes);
      }
      try {
        const res = syncAllDownstream_(txSs, j.actionType, j.triggerRow, j.kodeMaterial, j.gudang, j.blok, j.nomorDokumen);
        Logger.log('✅ Selesai [' + dedupKey + ']: ' + JSON.stringify(res));
      } catch (err) {
        Logger.log('❌ runDeferredDownstream item error [' + dedupKey + ']: ' + err);
      }
      // Simpan sisa antrean setelah tiap item selesai (anti-hilang jika eksekusi terhenti)
      const remainingNow = uniqueJobs.slice(idx + 1);
      if (remainingNow.length > 0) {
        props.setProperty('SIKUTA_DOWNSTREAM_QUEUE', JSON.stringify(remainingNow));
      } else {
        props.deleteProperty('SIKUTA_DOWNSTREAM_QUEUE');
      }
    }

    const leftover = uniqueJobs.slice(idx);
    if (leftover.length > 0) {
      props.setProperty('SIKUTA_DOWNSTREAM_QUEUE', JSON.stringify(leftover));
    } else {
      props.deleteProperty('SIKUTA_DOWNSTREAM_QUEUE');
    }
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/**
 * Helper manual 1-klik: langsung sinkronkan Kartu Stok & Opname untuk 2 baris paling bawah di Rekap Muatan
 * (otomatis mencakup pasangan Keluar + Masuk saat Transfer Antar Gudang/Blok).
 */
function sinkronKartuStokTerakhir() {
  const txSs = getTxSs_();
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
  const lastRow = findNextEmptyRowByColA_(sheet) - 1;
  if (lastRow < 2) {
    Logger.log('Rekap Muatan kosong.');
    return;
  }
  const startRow = Math.max(2, lastRow - 1);
  const seen = {};
  for (let r = startRow; r <= lastRow; r++) {
    const row = sheet.getRange(r, 1, 1, 20).getValues()[0];
    const sku = String(row[7] || '').trim();
    const gd = String(row[8] || '').trim().toUpperCase();
    const blok = String(row[9] || '').trim().toUpperCase();
    const dok = String(row[19] || '').trim();
    const k = sku + '|' + gd + '|' + blok;
    if (!sku || seen[k]) continue;
    seen[k] = true;
    Logger.log('▶ Sinkron baris ' + r + ': ' + sku + ' | GD ' + gd + ' Blok ' + blok);
    const res = syncAllDownstream_(txSs, 'MANUAL', r, sku, gd, blok, dok);
    Logger.log('✅ Hasil: ' + JSON.stringify(res));
  }
}

/**
 * Jalankan 3 sinkronisasi resmi SPINDO sekaligus setelah Rekap Muatan berubah:
 * 1) Update Kartu Stok Drive (template resmi SPINDO + moveSheetToFirst)
 * 2) Update Rekap Opname (A..D & I..J)
 * 3) Update Rekap SJAG (jika Nomor Dokumen mengandung 'sjag')
 */
function getMatchingMuatanRows_(txSs, kodeMaterial, gudang, blok) {
  const sheetMuatan = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
  if (!sheetMuatan) return [];
  if (!_CACHED_KEYS_HJ) {
    const lastMuatRow = Math.max(2, sheetMuatan.getLastRow());
    _CACHED_KEYS_HJ = sheetMuatan.getRange(2, 8, lastMuatRow - 1, 3).getValues();
  }
  const keysHJ = _CACHED_KEYS_HJ;
  const matchedRowNums = [];
  for (let i = 0; i < keysHJ.length; i++) {
    if (
      String(keysHJ[i][0] || '').trim() === kodeMaterial &&
      String(keysHJ[i][1] || '').trim().toUpperCase() === gudang &&
      String(keysHJ[i][2] || '').trim().toUpperCase() === blok
    ) {
      matchedRowNums.push(i + 2);
    }
  }
  const rows = [];
  for (let m = 0; m < matchedRowNums.length; m++) {
    rows.push(sheetMuatan.getRange(matchedRowNums[m], 1, 1, 20).getValues()[0]);
  }
  return rows;
}

function syncAllDownstream_(txSs, actionType, triggerRow, kodeMaterial, gudang, blok, nomorDokumen) {
  const prod = lookupMasterProduk_(kodeMaterial);
  const matchingRows = getMatchingMuatanRows_(txSs, kodeMaterial, gudang, blok);
  const kartuStok = updateKartuStokSpindo_(
    txSs,
    gudang,
    blok,
    getAreaFromBlok_(blok),
    prod.jenis || '',
    kodeMaterial,
    prod.deskripsi || kodeMaterial,
    prod.ukuran || '',
    prod.kelas || '',
    matchingRows
  );
  const opname = updateRekapOpnameFromMuatan_(txSs, actionType, triggerRow, kodeMaterial, gudang, blok, matchingRows);
  const sjag = updateTransferSJAG_(txSs, actionType, triggerRow, nomorDokumen, kodeMaterial);
  return { kartuStok: kartuStok, opname: opname, sjag: sjag };
}

/**
 * ============================================================================
 * 2. REKAP MUATAN WRITER (EXACT APPSHEET ROW FORMAT)
 * ============================================================================
 */
function findNextEmptyRowByColA_(sheet) {
  const maxRows = Math.max(1, sheet.getLastRow());
  // Fast path (~0.05s): cek 100 baris terbawah dulu (99.9% langsung ketemu tanpa membaca 16.650 baris!)
  const tailStart = Math.max(1, maxRows - 100);
  const tailCount = maxRows - tailStart + 1;
  const tailColA = sheet.getRange(tailStart, 1, tailCount, 1).getValues();
  for (let i = tailColA.length - 1; i >= 0; i--) {
    if (String(tailColA[i][0] || '').trim() !== '') {
      return tailStart + i + 1;
    }
  }
  // Fallback penuh jika 100 baris terbawah kosong semua
  const colA = sheet.getRange(1, 1, maxRows, 1).getValues();
  for (let i = colA.length - 1; i >= 0; i--) {
    if (String(colA[i][0] || '').trim() !== '') {
      return i + 2;
    }
  }
  return 2;
}

function parseToDateObj_(rawVal) {
  if (rawVal instanceof Date && !isNaN(rawVal.getTime())) return rawVal;
  const s = String(rawVal || '').trim();
  const now = new Date();
  if (!s) return now;

  const isoDateOnly = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoDateOnly) {
    return new Date(
      Number(isoDateOnly[1]),
      Number(isoDateOnly[2]) - 1,
      Number(isoDateOnly[3]),
      now.getHours(),
      now.getMinutes(),
      now.getSeconds()
    );
  }

  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[\s,]+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?)?/);
  if (dmy) {
    return new Date(
      Number(dmy[3]),
      Number(dmy[2]) - 1,
      Number(dmy[1]),
      dmy[4] !== undefined ? Number(dmy[4]) : now.getHours(),
      dmy[5] !== undefined ? Number(dmy[5]) : now.getMinutes(),
      dmy[6] !== undefined ? Number(dmy[6]) : now.getSeconds()
    );
  }

  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? now : parsed;
}

function formatSikutaId_(rawId) {
  const s = String(rawId || '').trim();
  if (/^\d{14}-[a-f0-9]{6,}$/i.test(s)) return s;
  const stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMddHHmmss');
  const suffix = Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  return stamp + '-' + suffix;
}

function appendRekapMuatan_(txSs, rowObj) {
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN) || txSs.getSheets()[0];
  const cleanId = formatSikutaId_(rowObj.id);

  // Pengaman anti-dobel (idempotent): cek 250 baris terbawah dulu (~0.05s), jauh lebih cepat dari scan 16.650 baris
  const lastExisting = Math.max(1, sheet.getLastRow());
  if (lastExisting >= 2 && rowObj.id) {
    const checkStart = Math.max(2, lastExisting - 250);
    const checkCount = lastExisting - checkStart + 1;
    const recentIds = sheet.getRange(checkStart, 1, checkCount, 1).getValues();
    for (let i = recentIds.length - 1; i >= 0; i--) {
      if (String(recentIds[i][0] || '').trim() === cleanId) {
        return checkStart + i;
      }
    }
  }

  const nextRow = findNextEmptyRowByColA_(sheet);
  const tglDate = parseToDateObj_(rowObj.tanggal);
  const nowDate = new Date();

  // Format Keterangan (Col D) & Nomor Dokumen (Col T) sebagai teks '@' agar angka seperti '334' tidak jadi rata kanan
  sheet.getRange(nextRow, 4).setNumberFormat('@');
  sheet.getRange(nextRow, 1, 1, 11).setValues([[
    cleanId,
    tglDate,
    nowDate,
    String(rowObj.keterangan || ''),
    Number(rowObj.masuk || 0),
    Number(rowObj.keluar || 0),
    rowObj.petugas || '',
    rowObj.kode_material || '',
    rowObj.gudang || '',
    rowObj.blok || '',
    rowObj.gambar || ''
  ]]);
  sheet.getRange(nextRow, 2, 1, 2).setNumberFormat('dd/MM/yyyy HH.mm.ss');
  sheet.getRange(nextRow, 20).setNumberFormat('@').setValue(String(rowObj.nomor_dokumen || ''));
  // Rata kiri keseluruhan baris (Kolom A..T)
  sheet.getRange(nextRow, 1, 1, 20).setHorizontalAlignment('left');
  invalidateMuatanCache_();

  return nextRow;
}

/**
 * ============================================================================
 * 3. OFFICIAL SPINDO KARTU STOK UPDATER
 *    (Identik dengan script "SIKUTA Inventaris Update Kartu Stok")
 * ============================================================================
 */
function updateKartuStokSpindo_(txSs, gudang, blok, area, jenis, kodeMaterial, deskripsi, ukuran, kelas, preloadedRows) {
  const namaSLOC = 'A' + gudang + area;
  const namaFile = namaSLOC + ' (BLOK ' + blok + ')';
  const rawSheetName = (ukuran || '') + (kelas || '') + ' ' + kodeMaterial;
  const namaSheet = rawSheetName.replace(/[:\\/?*\[\]]/g, '-').slice(0, 95).trim();

  try {
    const filteredRows = (Array.isArray(preloadedRows) ? preloadedRows.slice() : getMatchingMuatanRows_(txSs, kodeMaterial, gudang, blok));
    filteredRows.sort(function(a, b) {
      const da = parseToDateObj_(a[1] || a[18]).getTime();
      const db = parseToDateObj_(b[1] || b[18]).getTime();
      return da - db;
    });

    const timezone = 'Asia/Jakarta';
    const arrayDataKiri = filteredRows.map(function(row) {
      const tglObj = parseToDateObj_(row[1] || row[18]);
      const tanggal = Utilities.formatDate(tglObj, timezone, 'dd/MM/yyyy');
      const noDok = String(row[19] || '').trim();
      const ket = String(row[3] || '').trim();
      const kolomKeterangan = noDok ? (ket + ' (' + noDok + ')') : ket;

      return [
        tanggal,         // Col B
        null, null,      // Col C, D
        kolomKeterangan, // Col E
        null, null, null, null, null, null, null, null, null, // Col F..N
        Number(row[4] || 0), // Col O (Masuk)
        null, null,      // Col P, Q
        Number(row[5] || 0)  // Col R (Keluar)
      ];
    });

    const arrayPetugas2D = filteredRows.map(function(row) {
      return [row[6] || ''];
    });
    const numRows = filteredRows.length;

    const folderKartuStok = getKartuStokFolder_();
    const cariFile = folderKartuStok.getFilesByName(namaFile);
    let targetSpreadsheet = null;

    if (cariFile.hasNext()) {
      targetSpreadsheet = SpreadsheetApp.open(cariFile.next());
    } else {
      const fileTemplate = DriveApp.getFileById(CONFIG.TEMPLATE_KARTU_STOK_ID);
      const fileCopied = fileTemplate.makeCopy(namaFile, folderKartuStok);
      targetSpreadsheet = SpreadsheetApp.open(fileCopied);
    }

    let dataSheet = targetSpreadsheet.getSheetByName(namaSheet);
    if (!dataSheet) {
      // Fallback: cari tab yang mengandung kodeMaterial (bukan tab polos lama)
      const allSheets = targetSpreadsheet.getSheets();
      for (let i = 0; i < allSheets.length; i++) {
        const t = allSheets[i].getName();
        if (t !== 'TEMPLATE' && t.toUpperCase().indexOf(kodeMaterial.toUpperCase()) !== -1) {
          // Jika tab lama hanya polos bernama kodeMaterial tanpa prefix ukuran+kelas, hapus & buat baru dari TEMPLATE
          if (t.trim().toUpperCase() === kodeMaterial.toUpperCase() && targetSpreadsheet.getSheetByName('TEMPLATE')) {
            targetSpreadsheet.deleteSheet(allSheets[i]);
          } else {
            dataSheet = allSheets[i];
          }
          break;
        }
      }
    }

    if (!dataSheet && numRows === 0) {
      return 'NO_DATA';
    } else if (dataSheet && numRows === 0) {
      targetSpreadsheet.deleteSheet(dataSheet);
      return 'DELETED_EMPTY_TAB:' + namaSheet;
    } else if (!dataSheet) {
      const tpl = targetSpreadsheet.getSheetByName('TEMPLATE');
      if (!tpl) return 'TEMPLATE_TAB_NOT_FOUND_IN:' + namaFile;
      dataSheet = tpl.copyTo(targetSpreadsheet).setName(namaSheet);
    }

    // Set header resmi SPINDO (J12:J15 & X13:X15)
    dataSheet.getRange(12, 10, 4, 1).setValues([
      [jenis],
      [kodeMaterial],
      [deskripsi],
      [ukuran]
    ]);
    dataSheet.getRange(13, 24, 3, 1).setValues([
      [namaSLOC],
      [blok],
      [kelas]
    ]);

    // Bersihkan data lama B19:R & X19:X (rumus SISA di kolom U:W tetap utuh!)
    dataSheet.getRange('B19:R').clearContent();
    dataSheet.getRange('X19:X').clearContent();

    if (numRows > 0) {
      dataSheet.getRange(19, 2, numRows, 17).setValues(arrayDataKiri);
      dataSheet.getRange(19, 24, numRows, 1).setValues(arrayPetugas2D);
    }

    // Geser tab yang baru diupdate ke posisi pertama (index 1)
    targetSpreadsheet.setActiveSheet(dataSheet);
    targetSpreadsheet.moveActiveSheet(1);

    return 'UPDATED:' + namaFile + ' -> ' + namaSheet + ' (' + numRows + ' rows)';
  } catch (err) {
    Logger.log('updateKartuStokSpindo_ error: ' + err);
    return 'ERROR:' + String(err);
  }
}

/**
 * ============================================================================
 * 4. OFFICIAL SPINDO REKAP OPNAME UPDATER (Identik dengan "Stock Opname Unbound")
 * ============================================================================
 */
function updateRekapOpnameFromMuatan_(txSs, actionType, triggerRow, kodeMaterial, gudang, blok, preloadedRows) {
  try {
    const idUnik = kodeMaterial + '-' + gudang + '-' + blok;
    const sheetStok = txSs.getSheetByName(CONFIG.SHEET_REKAP_OPNAME);
    if (!sheetStok) return 'SHEET_NOT_FOUND';

    const matched = Array.isArray(preloadedRows) ? preloadedRows : getMatchingMuatanRows_(txSs, kodeMaterial, gudang, blok);
    let totalStok = 0;
    let tglUpdate = '-';
    for (let i = 0; i < matched.length; i++) {
      totalStok += (Number(matched[i][4]) || 0) - (Number(matched[i][5]) || 0);
      tglUpdate = matched[i][1];
    }

    const lastOpRow = sheetStok.getLastRow();
    let rowIndex = -1;
    if (lastOpRow >= 2) {
      const foundOp = sheetStok
        .getRange(2, 1, lastOpRow - 1, 1)
        .createTextFinder(idUnik)
        .matchEntireCell(true)
        .findNext();
      if (foundOp) rowIndex = foundOp.getRow();
    }

    const arrayDataKiri = [[idUnik, kodeMaterial, gudang, blok]]; // A..D
    const arrayDataKanan = [[totalStok, tglUpdate]];              // I..J

    if (rowIndex !== -1) {
      sheetStok.getRange(rowIndex, 1, 1, 4).setValues(arrayDataKiri);
      sheetStok.getRange(rowIndex, 9, 1, 2).setValues(arrayDataKanan);
      return 'UPDATED_ROW_' + rowIndex;
    } else {
      const newRowIndex = findNextEmptyRowByColA_(sheetStok);
      sheetStok.getRange(newRowIndex, 1, 1, 4).setValues(arrayDataKiri);
      sheetStok.getRange(newRowIndex, 9, 1, 2).setValues(arrayDataKanan);
      return 'ADDED_ROW_' + newRowIndex;
    }
  } catch (err) {
    Logger.log('updateRekapOpnameFromMuatan_ error: ' + err);
    return 'ERROR:' + String(err);
  }
}

/**
 * ============================================================================
 * 5. OFFICIAL SPINDO REKAP SJAG UPDATER (Identik dengan "Rekap SJAG")
 * ============================================================================
 */
function updateTransferSJAG_(txSs, actionType, triggerRow, noSJAG, kodeMaterial) {
  if (!noSJAG || !/sjag/i.test(noSJAG)) return 'SKIP_NOT_SJAG';

  try {
    const sourceSheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
    const sjagSheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_SJAG);
    if (!sourceSheet || !sjagSheet) return 'SHEET_NOT_FOUND';

    const lastSrcRow = Math.max(2, sourceSheet.getLastRow());
    const sjagMatches = sourceSheet
      .getRange(2, 20, lastSrcRow - 1, 1)
      .createTextFinder(noSJAG)
      .matchEntireCell(true)
      .findAll();
    const filteredSumber = [];
    for (let m = 0; m < sjagMatches.length; m++) {
      const row = sourceSheet.getRange(sjagMatches[m].getRow(), 1, 1, 20).getValues()[0];
      if (String(row[7] || '').trim() === kodeMaterial) {
        filteredSumber.push(row);
      }
    }

    let gudangKe = '', blokKe = '', gudangDari = '', blokDari = '', tanggal = '', keteranganAsli = '';
    let qty = 0;

    filteredSumber.forEach(function(row) {
      const tgl = row[11]; // Col L
      const ket = String(row[3] || '').trim();
      const masuk = Number(row[4] || 0);
      const keluar = Number(row[5] || 0);
      const gudang = row[8];
      const blok = row[9];

      if (qty === 0) {
        qty = masuk !== 0 ? masuk : keluar;
        tanggal = tgl;
      }
      if (ket) keteranganAsli = ket;

      if (/^ke\b/i.test(ket)) {
        gudangKe = gudang;
        blokKe = blok;
      }
      if (/^dari\b/i.test(ket) || /varnish|vernish|vernis/i.test(ket)) {
        gudangDari = gudang;
        blokDari = blok;
      }
    });

    const dataSJAG = sjagSheet.getDataRange().getValues();
    let rowIndex = -1;
    for (let r = 1; r < dataSJAG.length; r++) {
      if (String(dataSJAG[r][1] || '').trim() === noSJAG && String(dataSJAG[r][8] || '').trim() === kodeMaterial) {
        rowIndex = r + 1;
        break;
      }
    }

    if (filteredSumber.length === 0) {
      if (rowIndex !== -1) {
        sjagSheet.deleteRow(rowIndex);
        return 'DELETED_SJAG_ROW_' + rowIndex;
      }
      return 'SKIP_EMPTY';
    }

    if (rowIndex !== -1) {
      sjagSheet.getRange(rowIndex, 11).setValue(qty);
      sjagSheet.getRange(rowIndex, 25, 1, 4).setValues([[gudangKe, blokKe, gudangDari, blokDari]]);
      sjagSheet.getRange(rowIndex, 29).setValue(keteranganAsli);
      return 'UPDATED_SJAG_ROW_' + rowIndex;
    } else {
      // Cari baris riil terakhir berdasarkan kolom B (No SJAG)
      let lastRow = 1;
      const colBData = sjagSheet.getRange('B1:B' + sjagSheet.getMaxRows()).getValues();
      for (let i = colBData.length - 1; i >= 0; i--) {
        if (String(colBData[i][0] || '').trim() !== '') {
          lastRow = i + 1;
          break;
        }
      }
      const newRowIndex = lastRow + 1;
      sjagSheet.getRange(newRowIndex, 1, 1, 2).setValues([[tanggal, noSJAG]]);
      sjagSheet.getRange(newRowIndex, 9).setValue(kodeMaterial);
      sjagSheet.getRange(newRowIndex, 11).setValue(qty);
      sjagSheet.getRange(newRowIndex, 25, 1, 4).setValues([[gudangKe, blokKe, gudangDari, blokDari]]);
      sjagSheet.getRange(newRowIndex, 29).setValue(keteranganAsli);
      return 'ADDED_SJAG_ROW_' + newRowIndex;
    }
  } catch (err) {
    Logger.log('updateTransferSJAG_ error: ' + err);
    return 'ERROR:' + String(err);
  }
}

/**
 * ============================================================================
 * 6. HANDLE EDIT FULL, VERIFIKASI KASIE / KADEP, HAPUS, & INPUT OPNAME
 * ============================================================================
 */
function handleEditTransaction_(data, releaseNow_) {
  const txSs = getTxSs_();
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
  if (!sheet) return 'SHEET_NOT_FOUND';

  const targetId = String(data.id || '').trim();
  const mode = String(data.mode || 'FULL').toUpperCase();
  const lastRow = sheet.getLastRow();
  if (!targetId || lastRow < 2) return 'NOT_FOUND';

  // Ultra-fast lookup using TextFinder on Col A (~0.1s vs loading 16,650 rows)
  const foundCell = sheet
    .getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(targetId)
    .matchEntireCell(true)
    .findNext();
  if (!foundCell) return 'ID_NOT_FOUND';

  const r = foundCell.getRow();
  if (mode === 'KASIE') {
    sheet.getRange(r, 13, 1, 3).setValues([[
      data.verifikasi_kasie || '',
      data.tanggal_verifikasi_kasie || formatNowWib_(),
      data.komentar_kasie || ''
    ]]).setHorizontalAlignment('left');
    if (releaseNow_) releaseNow_();
    return 'UPDATED_KASIE_ROW_' + r;
  }
  if (mode === 'KADEP') {
    sheet.getRange(r, 16, 1, 3).setValues([[
      data.verifikasi_kadep || '',
      data.tanggal_verifikasi_kadep || formatNowWib_(),
      data.komentar_kadep || ''
    ]]).setHorizontalAlignment('left');
    if (releaseNow_) releaseNow_();
    return 'UPDATED_KADEP_ROW_' + r;
  }

  const prevRow = sheet.getRange(r, 1, 1, 20).getValues()[0];
  const prevSku = String(prevRow[7] || '').trim();
  const prevGd = String(prevRow[8] || '').trim().toUpperCase();
  const prevBlok = String(prevRow[9] || '').trim().toUpperCase();
  const prevDok = String(prevRow[19] || '').trim();

  const rawNewSku = String(data.kode_material || prevSku).trim();
  const skuTokens = rawNewSku.split(/\s+/);
  const newSku = skuTokens[skuTokens.length - 1] || prevSku;
  const newGd = String(data.gudang || prevGd).trim().toUpperCase();
  const newBlok = String(data.blok || prevBlok).trim().toUpperCase();
  const newDok = String(data.nomor_dokumen !== undefined ? data.nomor_dokumen : prevDok).trim();

  const newDateObj = parseToDateObj_(data.tanggal || prevRow[1]);
  sheet.getRange(r, 2).setValue(newDateObj).setNumberFormat('dd/MM/yyyy HH.mm.ss');
  // Format Keterangan (Col D) sebagai teks '@' agar angka seperti '334' tidak jadi rata kanan
  sheet.getRange(r, 4).setNumberFormat('@');
  // Single batch write for D..K (8x faster than 8 individual setValue calls)
  // NOTE: JANGAN PERNAH menulis ke Kolom L (12) atau Kolom S (19) karena dikontrol ARRAYFORMULA di L1 & S1!
  sheet.getRange(r, 4, 1, 8).setValues([[
    String(data.keterangan || ''),
    Number(data.masuk || 0),
    Number(data.keluar || 0),
    data.petugas || '',
    newSku,
    newGd,
    newBlok,
    data.gambar || ''
  ]]);
  sheet.getRange(r, 20).setNumberFormat('@').setValue(String(newDok));
  // Rata kiri keseluruhan baris (Kolom A..T)
  sheet.getRange(r, 1, 1, 20).setHorizontalAlignment('left');

  // Release ScriptLock & return immediately (~1.5s); Drive/Kartu Stok/Opname runs 1s later in background!
  if (releaseNow_) releaseNow_();

  enqueueDeferredDownstream_('EDIT', r, newSku, newGd, newBlok, newDok);
  if (prevSku !== newSku || prevGd !== newGd || prevBlok !== newBlok) {
    enqueueDeferredDownstream_('EDIT_OLD', r, prevSku, prevGd, prevBlok, prevDok);
  }
  return 'UPDATED_FULL_ROW_' + r;
}

function handleDeleteTransaction_(data, releaseNow_) {
  const txSs = getTxSs_();
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_MUATAN);
  if (!sheet) return 'SHEET_NOT_FOUND';

  const targetId = String(data.id || '').trim();
  const lastRow = sheet.getLastRow();
  if (!targetId || lastRow < 2) return 'NOT_FOUND';

  const foundCell = sheet
    .getRange(2, 1, lastRow - 1, 1)
    .createTextFinder(targetId)
    .matchEntireCell(true)
    .findNext();
  if (!foundCell) return 'ID_NOT_FOUND';

  const r = foundCell.getRow();
  const prevRow = sheet.getRange(r, 1, 1, 20).getValues()[0];
  const sku = String(prevRow[7] || '').trim();
  const gd = String(prevRow[8] || '').trim().toUpperCase();
  const blok = String(prevRow[9] || '').trim().toUpperCase();
  const dok = String(prevRow[19] || '').trim();

  // Antrekan update Kartu Stok SEBELUM deleteRow agar pasti jalan walau deleteRow butuh waktu lama
  enqueueDeferredDownstream_('DELETE', r, sku, gd, blok, dok);
  sheet.deleteRow(r);
  if (releaseNow_) releaseNow_();

  return 'DELETED_ROW_' + r;
}

function handleOpnameDirect_(data, releaseNow_) {
  const txSs = getTxSs_();
  const sheet = txSs.getSheetByName(CONFIG.SHEET_REKAP_OPNAME);
  if (!sheet) return 'SHEET_NOT_FOUND';

  const sku = String(data.sku || data.kode_material || '').trim();
  const gudang = String(data.gudang || 'A').trim().toUpperCase();
  const blok = String(data.blok || 'A1').trim().toUpperCase();
  const idUnik = sku + '-' + gudang + '-' + blok;
  const totalOpname = Number(data.totalOpname || 0);
  const totalStok = Number(data.totalStok || 0);
  const selisih = totalOpname - totalStok;
  const tglOpname = String(data.tanggalOpname || formatNowWib_());
  const operator = String(data.operator || 'Operator');

  const lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    const vals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim() === idUnik) {
        const r = i + 2;
        sheet.getRange(r, 11).setValue(totalOpname);
        sheet.getRange(r, 12).setValue(tglOpname);
        sheet.getRange(r, 13).setValue(selisih);
        sheet.getRange(r, 14).setValue(operator);
        return 'UPDATED_OPNAME_ROW_' + r;
      }
    }
  }

  const newRow = findNextEmptyRowByColA_(sheet);
  sheet.getRange(newRow, 1, 1, 4).setValues([[idUnik, sku, gudang, blok]]);
  sheet.getRange(newRow, 9, 1, 6).setValues([[totalStok, formatNowWib_(), totalOpname, tglOpname, selisih, operator]]);
  return 'APPENDED_OPNAME_ROW_' + newRow;
}

/**
 * ============================================================================
 * 7. HELPER MASTER DATA & TEST KONEKSI
 * ============================================================================
 */
function lookupMasterProduk_(kodeMaterial) {
  try {
    if (!_CACHED_MASTER_PRODUK) {
      _CACHED_MASTER_PRODUK = {};
      const masterSs = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
      const sheet = masterSs.getSheetByName(CONFIG.SHEET_DATA_PRODUK);
      if (sheet) {
        const vals = sheet.getDataRange().getValues();
        for (let i = 1; i < vals.length; i++) {
          const code = String(vals[i][0] || '').trim().toUpperCase();
          if (code) {
            _CACHED_MASTER_PRODUK[code] = {
              jenis: String(vals[i][1] || '').trim(),
              deskripsi: String(vals[i][2] || '').trim(),
              ukuran: String(vals[i][3] || '').trim(),
              kelas: String(vals[i][4] || '').trim()
            };
          }
        }
      }
    }
    const target = String(kodeMaterial || '').trim().toUpperCase();
    return _CACHED_MASTER_PRODUK[target] || {};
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

function handleAddProduct_(data) {
  try {
    const masterSs = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
    const sheet = masterSs.getSheetByName(CONFIG.SHEET_DATA_PRODUK);
    if (!sheet) return 'SHEET_NOT_FOUND';
    const kode = String(data.kode_produk || '').trim().toUpperCase();
    if (!kode) return 'EMPTY_CODE';
    const vals = sheet.getDataRange().getValues();
    for (let i = 1; i < vals.length; i++) {
      if (String(vals[i][0] || '').trim().toUpperCase() === kode) {
        return 'ALREADY_EXISTS';
      }
    }
    sheet.appendRow([
      kode,
      String(data.jenis || '').trim(),
      String(data.deskripsi || '').trim(),
      String(data.ukuran || '').trim(),
      String(data.class || '').trim(),
      String(data.pengerjaan || '').trim(),
      String(data.nama_mudah || '').trim()
    ]);
    return 'ADDED_PRODUCT:' + kode;
  } catch (err) {
    Logger.log('handleAddProduct_ notice: ' + err);
    return 'ERROR:' + String(err);
  }
}

function testIzinDanKoneksi() {
  const txSs = SpreadsheetApp.openById(CONFIG.TX_SPREADSHEET_ID);
  const masterSs = SpreadsheetApp.openById(CONFIG.MASTER_SPREADSHEET_ID);
  const folder = DriveApp.getFolderById(CONFIG.KARTU_STOK_FOLDER_ID);
  const tpl = DriveApp.getFileById(CONFIG.TEMPLATE_KARTU_STOK_ID);

  let countSheets = 0;
  const files = folder.getFilesByType(MimeType.GOOGLE_SHEETS);
  while (files.hasNext()) {
    files.next();
    countSheets++;
  }

  Logger.log('✅ Spreadsheet Transaksi : ' + txSs.getName());
  Logger.log('✅ Spreadsheet Master    : ' + masterSs.getName());
  Logger.log('✅ Template Kartu Stok   : ' + tpl.getName());
  Logger.log('✅ Folder Kartu Stok     : ' + folder.getName() + ' (' + countSheets + ' file ditemukan)');
}

/**
 * ============================================================================
 * 8. MODE 1 ARAH (NEON -> GOOGLE SHEETS & KARTU STOK TIAP 1 MENIT)
 *    Jalankan `pasangTriggerCallback` (atau `pasangTriggerOutbox`) 1 kali saja.
 *    Trigger balik `onSpreadsheetChangeCallback` otomatis dihapus agar Google Sheets
 *    TIDAK PERNAH menimpa balik Neon!
 * ============================================================================
 */
function onSpreadsheetChangeCallback(_e) {
  // Dinonaktifkan pada Mode 1 Arah (Neon Primary) agar data tidak pernah balik lagi.
}

function pasangTriggerOutbox() {
  const existing = ScriptApp.getProjectTriggers();
  for (let i = 0; i < existing.length; i++) {
    const fn = existing[i].getHandlerFunction();
    if (
      fn === 'onSpreadsheetChangeCallback' ||
      fn === 'runDeferredDownstream' ||
      fn === 'runDeferredDownstream_' ||
      fn === 'runWakeupOutbox' ||
      fn === 'tarikAntreanDariNeon'
    ) {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }
  // MODE SUPER HEMAT + CEPAT (EVENT-DRIVEN):
  // - Transaksi baru langsung memicu `runWakeupOutbox` dalam ~1 detik -> masuk Sheets ~5-15 detik!
  // - Trigger berkala 30 menitan hanya sebagai cadangan pengaman + istirahat total jam 22:00 - 06:00 WIB.
  ScriptApp.newTrigger('runDeferredDownstream')
    .timeBased()
    .everyMinutes(30)
    .create();
  Logger.log('✅ Mode Super Hemat + Cepat aktif! Transaksi masuk Sheets ~10 detik (via Wakeup) + cadangan tiap 30 menit (tidur malam 22:00-06:00 WIB).');
}

function pasangTriggerCallback() {
  pasangTriggerOutbox();
}
