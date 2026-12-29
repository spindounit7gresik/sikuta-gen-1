/**
 * Official PT SPINDO Tbk Unit 7 Gresik pipe geometry & bundle standards
 * Shared identically between Mapping 2D (WmsService.php) and Stock Opname (DatabaseSeeder.php)
 */

export const PIPE_OD_MM: Record<string, number> = {
  '1/2': 21.3,
  '3/4': 26.7,
  '1': 33.4,
  '1-1/4': 42.2,
  '1-1/2': 48.3,
  '2': 60.3,
  '2-1/2': 73.0,
  '3': 88.9,
  '4': 114.3,
  '5': 141.3,
  '6': 168.3,
  '8': 219.1
}

export const PIPE_PCS_PER_BUNDLE: Record<string, number> = {
  '1/2': 217,
  '3/4': 169,
  '1': 127,
  '1-1/4': 91,
  '1-1/2': 61,
  '2': 61,
  '2-1/2': 37,
  '3': 29,
  '4': 19,
  '5': 10,
  '6': 10,
  '8': 7
}

export const DEFAULT_PIPE_SIZES = [
  { id: '1/2"', size_label: '1/2"', pcs_per_bundle: 217 },
  { id: '3/4"', size_label: '3/4"', pcs_per_bundle: 169 },
  { id: '1"', size_label: '1"', pcs_per_bundle: 127 },
  { id: '1 1/4"', size_label: '1 1/4"', pcs_per_bundle: 91 },
  { id: '1 1/2"', size_label: '1 1/2"', pcs_per_bundle: 61 },
  { id: '2"', size_label: '2"', pcs_per_bundle: 61 },
  { id: '2 1/2"', size_label: '2 1/2"', pcs_per_bundle: 37 },
  { id: '3"', size_label: '3"', pcs_per_bundle: 29 },
  { id: '4"', size_label: '4"', pcs_per_bundle: 19 },
  { id: '5"', size_label: '5"', pcs_per_bundle: 10 },
  { id: '6"', size_label: '6"', pcs_per_bundle: 10 },
  { id: '8"', size_label: '8"', pcs_per_bundle: 7 }
]

export const DEFAULT_PIPE_GRADES = [
  { code: 'G-A', name: 'Grade A' },
  { code: 'G-B', name: 'Grade B' }
]

export const DEFAULT_PIPE_CLASSES = [
  { code: 'SCH40', name: 'SCH 40' },
  { code: 'L', name: 'L' },
  { code: 'M', name: 'M' },
  { code: 'BSA', name: 'BSA' },
  { code: 'MED', name: 'MED' }
]

export const DEFAULT_PIPE_CATEGORIES = [
  { code: 'hitam', name: 'PIPA HITAM' },
  { code: 'galvanis', name: 'PIPA GALVANIS' },
  { code: 'kotak', name: 'PIPA KOTAK / HOLLOW' }
]

export const MAX_BLOCK_AREA_M2 = 21.44

export function normalizePipeSizeKey(raw?: string | null): string {
  const s = String(raw || '').replace(/["”″]/g, '').trim()
  if (!s) return ''
  // Match e.g. "1 1/2", "1-1/2", "2-1/2", "3", "1/2"
  const m = s.match(/\b(1[\s-]1\/4|1[\s-]1\/2|2[\s-]1\/2|1\/2|3\/4|[1-8])\b/)
  if (!m) return ''
  return m[1].replace(/\s+/g, '-')
}

export function getOuterDiameterMm(sizeOrName?: string | null): number {
  const key = normalizePipeSizeKey(sizeOrName)
  return PIPE_OD_MM[key] || 0
}

export function getPcsPerBundle(sizeOrName?: string | null): number {
  const key = normalizePipeSizeKey(sizeOrName)
  return PIPE_PCS_PER_BUNDLE[key] || 0
}

export function calcBundleBreakdown(totalPcs: number, sizeOrName?: string | null) {
  const total = Math.max(0, Math.round(Number(totalPcs || 0)))
  const ppb = getPcsPerBundle(sizeOrName)
  if (ppb <= 0) {
    return { bundles: 0, loosePcs: total, pcsPerBundle: 0 }
  }
  const bundles = Math.floor(total / ppb)
  const loosePcs = total - bundles * ppb
  return { bundles, loosePcs, pcsPerBundle: ppb }
}

/**
 * Exact cross-sectional area geometry from Project-Supply-Chain-Spindo/app/Services/WmsService.php:
 * area_m2 = (PI * (od_mm / 2)^2 * qty_pcs) / 1_000_000
 */
export function calcUtilizedAreaM2(items: Array<{ current_stock?: number; size?: string; name?: string }>): number {
  let totalAreaM2 = 0
  for (const it of items) {
    const qty = Math.max(0, Number(it.current_stock || 0))
    if (qty <= 0) continue
    const od = getOuterDiameterMm(it.size || it.name)
    if (od > 0) {
      const areaMm2 = Math.PI * Math.pow(od / 2, 2)
      totalAreaM2 += (areaMm2 * qty) / 1_000_000
    }
  }
  return Number(totalAreaM2.toFixed(2))
}

export function isPipeDrat(sku?: string | null, nameOrDesc?: string | null): boolean {
  const desc = String(nameOrDesc || '').toUpperCase()
  if (desc.includes('THRD') || desc.includes('THREAD') || desc.includes('DRAT')) {
    if (!desc.includes('NON-DRAT') && !desc.includes('NON DRAT')) return true
  }
  const code = String(sku || '').toUpperCase()
  if (/^[GH][12]B10/i.test(code)) return true
  return false
}
