/**
 * Parse various SIKUTA date formats into Unix milliseconds for accurate newest-first sorting.
 * Supports:
 * - DD/MM/YYYY HH.MM.SS or DD/MM/YYYY HH:MM:SS (Rekap Muatan / Rekap Opname)
 * - DD/MM/YYYY (Rekap Status Stok)
 * - YYYY-MM-DD or ISO-8601 (New SIKUTA Gen 1 entries)
 * - MM/DD/YYYY HH:MM:SS AM/PM (AppSheet US locale)
 */
export function parseSikutaTimestamp(raw?: string | number | Date | null): number {
  if (!raw) return 0
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? 0 : raw.getTime()
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0

  const s = String(raw).trim()
  if (!s || /kosong|invalid/i.test(s)) return 0

  // 1. ISO YYYY-MM-DD[T| ]HH:mm[:ss]
  const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2})[:.](\d{1,2})(?:[:.](\d{1,2}))?)?/)
  if (isoMatch) {
    const [, y, m, d, hh = '0', mm = '0', ss = '0'] = isoMatch
    return new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss)).getTime()
  }

  // 2. DD/MM/YYYY [HH.MM.SS | HH:MM:SS [AM|PM]]
  const slashMatch = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2})[:.](\d{1,2})(?:[:.](\d{1,2}))?\s*(AM|PM)?)?/i)
  if (slashMatch) {
    const [, p1, p2, y, rawH = '0', mm = '0', ss = '0', ampm] = slashMatch
    let day = Number(p1)
    let month = Number(p2)
    // If AM/PM is present or second part > 12, it's MM/DD/YYYY
    if (ampm || month > 12) {
      day = Number(p2)
      month = Number(p1)
    }
    let hour = Number(rawH)
    if (ampm) {
      const upper = ampm.toUpperCase()
      if (upper === 'PM' && hour < 12) hour += 12
      if (upper === 'AM' && hour === 12) hour = 0
    }
    return new Date(Number(y), month - 1, day, hour, Number(mm), Number(ss)).getTime()
  }

  const parsed = Date.parse(s)
  return Number.isNaN(parsed) ? 0 : parsed
}

/**
 * Multi-word smart search: every space-separated word in `query` must appear somewhere in `fields`.
 * Example: query "galva 4 b" matches ["PIPA GALVA DRAT 4\" MEDIUM", "G2B10JAZ0410", "Gudang B", "Blok G1"].
 */
export function matchesSmartSearch(query: string, fields: Array<string | number | null | undefined>): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = fields
    .filter(f => f !== null && f !== undefined && String(f).trim() !== '')
    .map(f => String(f).toLowerCase())
    .join(' ')
  const tokens = q.split(/\s+/).filter(Boolean)
  return tokens.every(tok => haystack.includes(tok))
}

/**
 * Format any SIKUTA date string cleanly in Indonesian format (e.g. "26 Des 2026, 19:12").
 */
export function formatSikutaDateTime(raw?: string | null, includeTime = true): string {
  if (!raw) return '-'
  const ts = parseSikutaTimestamp(raw)
  if (!ts) return String(raw)
  const d = new Date(ts)
  if (includeTime) {
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

/**
 * Current local time formatted for HTML <input type="datetime-local"> ("YYYY-MM-DDTHH:mm").
 */
export function toLocalDatetimeInput(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * Convert an existing SIKUTA date string (e.g. "16/12/2026 19.09.05") into
 * HTML <input type="datetime-local"> value ("2026-12-16T19:09").
 * Falls back to current local time only if empty or unparseable.
 */
export function sikutaDateToDatetimeLocal(raw?: string | null): string {
  const s = String(raw || '').trim()
  if (!s) return toLocalDatetimeInput()
  const ts = parseSikutaTimestamp(s)
  if (!ts) return toLocalDatetimeInput()
  return toLocalDatetimeInput(new Date(ts))
}

/**
 * Convert HTML datetime-local ("2026-12-28T13:25") into official SIKUTA format ("28/12/2026 13.25.00").
 */
export function formatDatetimeLocalToSikuta(raw?: string | null): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const now = new Date()
  const s = String(raw || '').trim()
  if (!s) {
    return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}.${pad(now.getMinutes())}.${pad(now.getSeconds())}`
  }
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/)
  if (m) {
    const hh = m[4] ?? pad(now.getHours())
    const mm = m[5] ?? pad(now.getMinutes())
    const ss = m[6] ?? pad(now.getSeconds())
    return `${m[3]}/${m[2]}/${m[1]} ${hh}.${mm}.${ss}`
  }
  return s
}

/**
 * Current WIB (UTC+7 / Asia/Jakarta) timestamp formatted as "DD/MM/YYYY HH.mm.ss"
 * — safe on Cloudflare Workers where default timezone is UTC.
 */
export function formatNowWib(d = new Date()): string {
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(wib.getUTCDate())}/${pad(wib.getUTCMonth() + 1)}/${wib.getUTCFullYear()} ${pad(wib.getUTCHours())}.${pad(wib.getUTCMinutes())}.${pad(wib.getUTCSeconds())}`
}
