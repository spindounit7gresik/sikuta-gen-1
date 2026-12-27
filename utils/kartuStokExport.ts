export interface KartuStokRow {
  id: string
  tanggal: string
  keterangan: string
  masuk: number
  keluar: number
  saldo: number
  petugas: string
}

export interface KartuStokCard {
  item: {
    id: string
    sku: string
    name: string
    gudang?: string
    blok?: string
    sloc?: string
    current_stock?: number
  }
  meta: {
    jenis: string
    deskripsi: string
    ukuran: string
    kelas: string
  }
  rows: KartuStokRow[]
  finalSaldo: number
}

const escapeHtml = (str: string) =>
  String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const formatComma = (n: number) =>
  new Intl.NumberFormat('en-US').format(Number(n || 0))

const getBlankRowCount = (existingCount: number, includeBlankRows: boolean) => {
  if (!includeBlankRows) return 0
  if (existingCount >= 18) return 4
  return Math.max(6, 18 - existingCount)
}

/**
 * Generates a completely self-contained A4 printable HTML document
 * immune to Dark Mode, Tailwind v4 sub-pixel border glitches, and mobile SPA scroll containers.
 */
export function buildKartuStokPrintHtml(
  cards: KartuStokCard[],
  options: { includeBlankRows: boolean; origin: string; title: string; showMobileToolbar?: boolean }
): string {
  const logoUrl = `${options.origin}/icon-192.png`
  const totalCards = cards.length

  const cardsHtml = cards
    .map((card, idx) => {
      const blankCount = getBlankRowCount(card.rows.length, options.includeBlankRows)
      const dataRowsHtml =
        card.rows.length > 0
          ? card.rows
              .map(
                (r) => `
          <tr>
            <td class="c-center c-nowrap">${escapeHtml(r.tanggal)}</td>
            <td class="c-center c-wrap">${escapeHtml(r.keterangan)}</td>
            <td class="c-center">${r.masuk}</td>
            <td class="c-center">${r.keluar}</td>
            <td class="c-center">${formatComma(r.saldo)}</td>
            <td class="c-center">${escapeHtml(r.petugas)}</td>
          </tr>`
              )
              .join('')
          : `<tr><td colspan="6" class="c-center c-empty">Belum ada riwayat transaksi tercatat untuk tumpukan ini.</td></tr>`

      const blankRowsHtml = Array.from({ length: blankCount })
        .map(
          () => `
          <tr class="blank-row">
            <td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td>
          </tr>`
        )
        .join('')

      const pageBreakClass = idx < totalCards - 1 ? 'page-break' : ''
      const slocVal = card.item.sloc || `GD ${card.item.gudang || 'A'}`
      const blokVal = card.item.blok || 'A1'

      return `
      <section class="sheet ${pageBreakClass}">
        <table class="header-table">
          <tr>
            <td class="logo-cell" rowspan="3">
              <img src="${logoUrl}" alt="SPINDO" class="logo-img" />
            </td>
            <td class="company-cell" rowspan="3">
              <div class="company-name">PT. STEEL PIPE INDUSTRY OF INDONESIA, Tbk</div>
              <div class="company-sub">( S P I N D O )</div>
            </td>
            <td class="form-label">No Form</td>
            <td class="form-val">: WHS / S-I,II / 06</td>
          </tr>
          <tr>
            <td class="form-label">Revisi</td>
            <td class="form-val">: 0</td>
          </tr>
          <tr>
            <td class="form-label">Halaman</td>
            <td class="form-val">: ${idx + 1} &nbsp;&nbsp; dari &nbsp;&nbsp; ${totalCards}</td>
          </tr>
          <tr>
            <td colspan="4" class="title-banner">
              <div>REKAPITULASI : CONTROL OF PRODUCT GOODS STOCK /</div>
              <div>PENGENDALIAN STOCK PRODUCT GOODS</div>
            </td>
          </tr>
        </table>

        <table class="meta-table">
          <tr>
            <td class="meta-left" rowspan="4">
              <table class="inner-meta">
                <tr><td class="ml-lbl">JENIS PRODUCT</td><td class="ml-col">:</td><td class="ml-val">${escapeHtml(card.meta.jenis)}</td></tr>
                <tr><td class="ml-lbl">KODE MATERIAL</td><td class="ml-col">:</td><td class="ml-val">${escapeHtml(card.item.sku)}</td></tr>
                <tr><td class="ml-lbl">DESCRIPTION</td><td class="ml-col">:</td><td class="ml-val">${escapeHtml(card.meta.deskripsi)}</td></tr>
                <tr><td class="ml-lbl">UKURAN</td><td class="ml-col">:</td><td class="ml-val">${escapeHtml(card.meta.ukuran)}</td></tr>
              </table>
            </td>
            <td class="lokasi-header">LOKASI</td>
          </tr>
          <tr>
            <td class="meta-right">
              <table class="inner-meta">
                <tr><td class="mr-lbl">GUDANG NO.</td><td class="mr-col">:</td><td class="mr-val">${escapeHtml(slocVal)}</td></tr>
                <tr><td class="mr-lbl">BLOK</td><td class="mr-col">:</td><td class="mr-val">${escapeHtml(blokVal)}</td></tr>
                <tr><td class="mr-lbl">CLASS</td><td class="mr-col">:</td><td class="mr-val">${escapeHtml(card.meta.kelas)}</td></tr>
              </table>
            </td>
          </tr>
        </table>

        <table class="ledger-table">
          <thead>
            <tr>
              <th rowspan="2" style="width:13%;">TANGGAL</th>
              <th rowspan="2" style="width:39%; letter-spacing:0.16em;">K E T E R A N G A N</th>
              <th colspan="3" style="width:30%;">STOK PIPA</th>
              <th rowspan="2" style="width:18%;">PETUGAS</th>
            </tr>
            <tr>
              <th style="width:10%;">MASUK</th>
              <th style="width:10%;">KELUAR</th>
              <th style="width:10%;">SISA</th>
            </tr>
          </thead>
          <tbody>
            ${dataRowsHtml}
            ${blankRowsHtml}
          </tbody>
        </table>
      </section>`
    })
    .join('')

  const mobileBar = options.showMobileToolbar
    ? `<div class="mobile-print-bar no-print">
        <span>Kartu Stok Siap Cetak (${totalCards} lembar)</span>
        <button type="button" onclick="window.print()">Cetak / Simpan PDF</button>
      </div>`
    : ''

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(options.title)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: 'Times New Roman', Times, Georgia, serif;
      font-size: 11px;
      line-height: 1.3;
    }
    .mobile-print-bar {
      position: sticky;
      top: 0;
      z-index: 50;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      background: #0f172a;
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 13px;
      font-weight: 600;
    }
    .mobile-print-bar button {
      background: #e53935;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .sheet {
      width: 100%;
      max-width: 190mm;
      margin: 12px auto;
      background: #ffffff;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
    }
    .header-table td {
      border: 1px solid #000000;
      padding: 3px 6px;
      vertical-align: middle;
    }
    .logo-cell {
      width: 17%;
      text-align: center;
      padding: 6px !important;
    }
    .logo-img {
      height: 44px;
      width: auto;
      object-fit: contain;
      display: inline-block;
    }
    .company-cell {
      width: 57%;
      text-align: center;
    }
    .company-name {
      font-size: 13px;
      font-weight: 400;
    }
    .company-sub {
      font-size: 13px;
      letter-spacing: 0.16em;
      margin-top: 2px;
    }
    .form-label {
      width: 9%;
      font-size: 10.5px;
      border-right: none !important;
      white-space: nowrap;
    }
    .form-val {
      width: 17%;
      font-size: 10.5px;
      border-left: none !important;
      white-space: nowrap;
    }
    .title-banner {
      text-align: center;
      font-size: 12.5px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 5px 8px !important;
      line-height: 1.35;
    }
    .meta-table {
      margin-top: -1px;
    }
    .meta-left {
      width: 66%;
      border: 1px solid #000000;
      padding: 4px 10px;
      vertical-align: top;
    }
    .lokasi-header {
      width: 34%;
      border: 1px solid #000000;
      text-align: center;
      font-size: 11px;
      padding: 3px 6px;
      text-transform: uppercase;
    }
    .meta-right {
      width: 34%;
      border: 1px solid #000000;
      padding: 4px 8px;
      vertical-align: top;
    }
    .inner-meta {
      width: 100%;
      border-collapse: collapse;
    }
    .inner-meta td {
      border: none !important;
      padding: 1.5px 2px;
      font-size: 11px;
      vertical-align: top;
    }
    .ml-lbl { width: 34%; text-transform: uppercase; }
    .ml-col { width: 5%; text-align: center; }
    .ml-val { width: 61%; word-break: break-word; }
    .mr-lbl { width: 42%; text-transform: uppercase; }
    .mr-col { width: 8%; text-align: center; }
    .mr-val { width: 50%; }

    .ledger-table {
      margin-top: -1px;
    }
    .ledger-table thead {
      display: table-header-group;
    }
    .ledger-table th,
    .ledger-table td {
      border: 1px solid #000000 !important;
      padding: 3.5px 4px;
      font-size: 11px;
      vertical-align: middle;
    }
    .ledger-table th {
      font-weight: 700;
      text-align: center;
      text-transform: uppercase;
      background: #ffffff;
    }
    .ledger-table tr {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .c-center { text-align: center; }
    .c-nowrap { white-space: nowrap; }
    .c-wrap { word-break: break-word; }
    .c-empty { color: #555555; font-style: italic; padding: 10px !important; }
    .blank-row td { height: 22px; }

    @media print {
      .no-print { display: none !important; }
      .sheet {
        margin: 0 auto;
        max-width: none;
        width: 100%;
      }
    }
  </style>
</head>
<body>
  ${mobileBar}
  ${cardsHtml}
</body>
</html>`
}

/**
 * Prints Kartu Stok cleanly on BOTH Desktop and Mobile (Android Chrome & iPhone Safari/PWA).
 */
export function printKartuStokDocument(
  cards: KartuStokCard[],
  options: { includeBlankRows: boolean; title: string }
) {
  if (typeof window === 'undefined' || cards.length === 0) return

  const isMobile =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    window.innerWidth < 768

  const html = buildKartuStokPrintHtml(cards, {
    includeBlankRows: options.includeBlankRows,
    origin: window.location.origin,
    title: options.title,
    showMobileToolbar: isMobile
  })

  if (isMobile) {
    // Open standalone print tab (crucial for iPhone Safari/PWA where standalone window.print() is a no-op)
    const printWin = window.open('', '_blank')
    if (printWin) {
      printWin.document.open()
      printWin.document.write(html)
      printWin.document.close()
      printWin.focus()
      setTimeout(() => {
        try {
          printWin.print()
        } catch {
          // User can tap the top "Cetak / Simpan PDF" button manually
        }
      }, 450)
      return
    }
    // Fallback if popup blocked on mobile
    window.print()
    return
  }

  // Desktop: clean isolated hidden iframe -> 100% crisp borders, zero dark-mode bleed
  const existing = document.getElementById('sikuta-print-iframe')
  if (existing) existing.remove()

  const iframe = document.createElement('iframe')
  iframe.id = 'sikuta-print-iframe'
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.style.visibility = 'hidden'
  document.body.appendChild(iframe)

  const doc = iframe.contentWindow?.document
  if (!doc || !iframe.contentWindow) {
    window.print()
    return
  }

  doc.open()
  doc.write(html)
  doc.close()

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus()
      iframe.contentWindow?.print()
    } catch {
      window.print()
    }
  }

  // Wait briefly for logo image to finish loading inside iframe
  const img = doc.querySelector('img')
  if (img && !img.complete) {
    img.onload = () => setTimeout(triggerPrint, 120)
    img.onerror = () => setTimeout(triggerPrint, 120)
  } else {
    setTimeout(triggerPrint, 180)
  }
}

const sanitizeSheetName = (raw: string, usedNames: Set<string>): string => {
  // Excel forbids: \ / ? * [ ] : and max length is 31 chars
  let clean = raw.replace(/[\\/?*[\]:]/g, ' ').replace(/\s+/g, ' ').trim()
  if (!clean) clean = 'Kartu Stok'
  if (clean.length > 31) clean = clean.slice(0, 31).trim()

  let candidate = clean
  let counter = 2
  while (usedNames.has(candidate.toUpperCase())) {
    const suffix = ` (${counter})`
    candidate = `${clean.slice(0, 31 - suffix.length)}${suffix}`
    counter++
  }
  usedNames.add(candidate.toUpperCase())
  return candidate
}

/**
 * Generates a styled .xlsx workbook matching the official SPINDO WHS / S-I,II / 06 template.
 * Each pipe gets its own sheet tab inside the workbook.
 */
export async function exportKartuStokExcel(
  cards: KartuStokCard[],
  filename: string,
  options: { includeBlankRows: boolean }
) {
  if (typeof window === 'undefined' || cards.length === 0) return

  const ExcelJSModule = await import('exceljs')
  const ExcelJS = (ExcelJSModule as any).default || ExcelJSModule
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'SIKUTA GEN 1 - PT SPINDO Plant 7 Gresik'
  workbook.created = new Date()

  // Fetch SPINDO logo once to embed on every sheet
  let logoImageId: number | null = null
  try {
    const resp = await fetch('/icon-192.png')
    if (resp.ok) {
      const buf = await resp.arrayBuffer()
      logoImageId = workbook.addImage({
        buffer: buf,
        extension: 'png'
      })
    }
  } catch {
    logoImageId = null
  }

  const thinBorder = {
    top: { style: 'thin', color: { argb: 'FF000000' } },
    left: { style: 'thin', color: { argb: 'FF000000' } },
    bottom: { style: 'thin', color: { argb: 'FF000000' } },
    right: { style: 'thin', color: { argb: 'FF000000' } }
  }

  const baseFont = (size = 10, bold = false) => ({
    name: 'Times New Roman',
    size,
    bold,
    color: { argb: 'FF000000' }
  })

  const usedNames = new Set<string>()
  const totalCards = cards.length

  cards.forEach((card, cardIdx) => {
    const rawTabName = `${card.meta.ukuran !== '-' ? card.meta.ukuran : ''}${card.meta.kelas !== '-' ? card.meta.kelas : ''} ${card.item.sku}`.trim()
    const sheetName = sanitizeSheetName(rawTabName, usedNames)

    const ws = workbook.addWorksheet(sheetName, {
      pageSetup: {
        paperSize: 9, // A4
        orientation: 'portrait',
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        margins: {
          left: 0.35,
          right: 0.35,
          top: 0.4,
          bottom: 0.4,
          header: 0.2,
          footer: 0.2
        }
      }
    })

    // 6 clean columns matching the ledger & header layout
    ws.columns = [
      { key: 'tanggal', width: 15 },
      { key: 'keterangan', width: 42 },
      { key: 'masuk', width: 11 },
      { key: 'keluar', width: 11 },
      { key: 'sisa', width: 12 },
      { key: 'petugas', width: 20 }
    ]

    // === ROW 1-3: LOGO + COMPANY NAME + FORM INFO ===
    ws.mergeCells('A1:A3')
    ws.mergeCells('B1:D3')
    ws.mergeCells('E1:F1')
    ws.mergeCells('E2:F2')
    ws.mergeCells('E3:F3')

    ws.getRow(1).height = 17
    ws.getRow(2).height = 17
    ws.getRow(3).height = 17

    if (logoImageId !== null) {
      ws.addImage(logoImageId, {
        tl: { col: 0.22, row: 0.2 },
        ext: { width: 58, height: 54 }
      })
    }

    const companyCell = ws.getCell('B1')
    companyCell.value = 'PT. STEEL PIPE INDUSTRY OF INDONESIA, Tbk\n( S P I N D O )'
    companyCell.font = baseFont(12, false)
    companyCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }

    ws.getCell('E1').value = 'No Form  : WHS / S-I,II / 06'
    ws.getCell('E2').value = 'Revisi     : 0'
    ws.getCell('E3').value = `Halaman : ${cardIdx + 1}   dari   ${totalCards}`
    for (const ref of ['E1', 'E2', 'E3']) {
      ws.getCell(ref).font = baseFont(9.5, false)
      ws.getCell(ref).alignment = { horizontal: 'left', vertical: 'middle' }
    }

    // Apply borders to header rows 1-3
    for (let r = 1; r <= 3; r++) {
      for (let c = 1; c <= 6; c++) {
        ws.getCell(r, c).border = thinBorder
      }
    }

    // === ROW 4-5: TITLE BANNER ===
    ws.mergeCells('A4:F5')
    ws.getRow(4).height = 18
    ws.getRow(5).height = 18
    const titleCell = ws.getCell('A4')
    titleCell.value = 'REKAPITULASI : CONTROL OF PRODUCT GOODS STOCK /\nPENGENDALIAN STOCK PRODUCT GOODS'
    titleCell.font = baseFont(11.5, true)
    titleCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
    for (let r = 4; r <= 5; r++) {
      for (let c = 1; c <= 6; c++) {
        ws.getCell(r, c).border = thinBorder
      }
    }

    // === ROW 6-9: MATERIAL & LOKASI METADATA ===
    const slocVal = card.item.sloc || `GD ${card.item.gudang || 'A'}`
    const blokVal = card.item.blok || 'A1'

    ws.mergeCells('B6:C6')
    ws.mergeCells('D6:F6')
    ws.mergeCells('B7:C7')
    ws.mergeCells('E7:F7')
    ws.mergeCells('B8:C8')
    ws.mergeCells('E8:F8')
    ws.mergeCells('B9:C9')
    ws.mergeCells('E9:F9')

    ws.getCell('A6').value = 'JENIS PRODUCT'
    ws.getCell('B6').value = `:  ${card.meta.jenis}`
    ws.getCell('D6').value = 'LOKASI'

    ws.getCell('A7').value = 'KODE MATERIAL'
    ws.getCell('B7').value = `:  ${card.item.sku}`
    ws.getCell('D7').value = 'GUDANG NO.'
    ws.getCell('E7').value = `:  ${slocVal}`

    ws.getCell('A8').value = 'DESCRIPTION'
    ws.getCell('B8').value = `:  ${card.meta.deskripsi}`
    ws.getCell('D8').value = 'BLOK'
    ws.getCell('E8').value = `:  ${blokVal}`

    ws.getCell('A9').value = 'UKURAN'
    ws.getCell('B9').value = `:  ${card.meta.ukuran}`
    ws.getCell('D9').value = 'CLASS'
    ws.getCell('E9').value = `:  ${card.meta.kelas}`

    for (let r = 6; r <= 9; r++) {
      ws.getRow(r).height = 17
      for (let c = 1; c <= 6; c++) {
        const cell = ws.getCell(r, c)
        cell.font = baseFont(10, false)
        cell.alignment = {
          horizontal: r === 6 && c >= 4 ? 'center' : 'left',
          vertical: 'middle',
          wrapText: c === 2
        }
        // Clean box borders around left block (A-C) and right block (D-F)
        cell.border = {
          top: r === 6 ? { style: 'thin', color: { argb: 'FF000000' } } : undefined,
          bottom: r === 9 || (r === 6 && c >= 4) ? { style: 'thin', color: { argb: 'FF000000' } } : undefined,
          left: c === 1 || c === 4 ? { style: 'thin', color: { argb: 'FF000000' } } : undefined,
          right: c === 3 || c === 6 ? { style: 'thin', color: { argb: 'FF000000' } } : undefined
        }
      }
    }

    // === ROW 10-11: TABLE HEADER ===
    ws.mergeCells('A10:A11')
    ws.mergeCells('B10:B11')
    ws.mergeCells('C10:E10')
    ws.mergeCells('F10:F11')

    ws.getRow(10).height = 18
    ws.getRow(11).height = 18

    ws.getCell('A10').value = 'TANGGAL'
    ws.getCell('B10').value = 'K E T E R A N G A N'
    ws.getCell('C10').value = 'STOK PIPA'
    ws.getCell('C11').value = 'MASUK'
    ws.getCell('D11').value = 'KELUAR'
    ws.getCell('E11').value = 'SISA'
    ws.getCell('F10').value = 'PETUGAS'

    for (let r = 10; r <= 11; r++) {
      for (let c = 1; c <= 6; c++) {
        const cell = ws.getCell(r, c)
        cell.font = baseFont(10, true)
        cell.alignment = { horizontal: 'center', vertical: 'middle' }
        cell.border = thinBorder
      }
    }

    // Repeat header rows when printing multi-page Excel sheet
    ws.pageSetup.printTitlesRow = '1:11'

    // === ROW 12+: TRANSACTION ROWS ===
    let currentRow = 12
    for (const r of card.rows) {
      const row = ws.getRow(currentRow)
      row.height = 18
      row.values = [r.tanggal, r.keterangan, r.masuk, r.keluar, r.saldo, r.petugas]
      for (let c = 1; c <= 6; c++) {
        const cell = ws.getCell(currentRow, c)
        cell.font = baseFont(10, false)
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: c === 2 }
        cell.border = thinBorder
        if (c === 3 || c === 4) {
          cell.numFmt = '0'
        } else if (c === 5) {
          cell.numFmt = '#,##0'
        }
      }
      currentRow++
    }

    // Blank handwriting rows
    const blankCount = getBlankRowCount(card.rows.length, options.includeBlankRows)
    for (let i = 0; i < blankCount; i++) {
      const row = ws.getRow(currentRow)
      row.height = 18
      for (let c = 1; c <= 6; c++) {
        const cell = ws.getCell(currentRow, c)
        cell.font = baseFont(10, false)
        cell.border = thinBorder
      }
      currentRow++
    }
  })

  // Generate & download .xlsx blob
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
