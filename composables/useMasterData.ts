import { ref } from 'vue'

export interface MasterProduct {
  kodeProduk: string
  namaMudah: string
  jenis: string
  deskripsi: string
  ukuran: string
  kelas: string
  pengerjaan: string
  diameter: string
}

export interface MasterOperator {
  id: string
  nama: string
}

// Exact 36 Bloks -> 2-letter Area mapping from DATA Blok & DATABASE SLOC (New 4-letter SLOC format: A + Gudang + Area)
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

export const ALL_BLOKS = Object.keys(BLOK_AREA_MAP)
export const ALL_GUDANGS = ['A', 'B', 'C', 'D']

/**
 * Compute new 4-letter SAP SLOC (e.g. Gudang A + Blok A1 -> AAAA, Gudang A + Blok K3 -> AABI, Gudang B + Blok G3 -> ABAU)
 */
export function computeNewSloc(gudang: string, blok: string): string {
  const g = (gudang || 'A').trim().toUpperCase()
  const b = (blok || 'A1').trim().toUpperCase()
  const area = BLOK_AREA_MAP[b] || 'AA'
  return `A${g}${area}`
}

const DEFAULT_CUSTOMERS = [
  'SPINDO Unit I',
  'SPINDO Unit II',
  'SPINDO Unit III',
  'SPINDO Unit IV',
  'SPINDO Unit V',
  'SPINDO Unit VI',
  'SPINDO Unit VII',
  'DARI HASIL VERNISH',
  'PT. INTISUMBER BAJASAKTI',
  'PT. KALIMASSARANA SUPLINDO',
  'PT. NADA JAYA METALINDO'
]

const masterProducts = ref<MasterProduct[]>([])
const masterCustomers = ref<string[]>([...DEFAULT_CUSTOMERS])
const masterOperators = ref<MasterOperator[]>([])
const isMasterLoaded = ref(false)
const isMasterLoading = ref(false)

export function useMasterData() {
  const loadMasterData = async (force = false) => {
    if (isMasterLoaded.value && !force) return
    if (isMasterLoading.value) return

    // Hydrate cached data from localStorage immediately for instant dropdowns
    if (import.meta.client && !isMasterLoaded.value) {
      try {
        const cachedProducts = localStorage.getItem('sikuta_kode_materials')
        if (cachedProducts) {
          const parsed = JSON.parse(cachedProducts)
          if (Array.isArray(parsed) && parsed.length > 0) masterProducts.value = parsed
        }
        const cachedCustomers = localStorage.getItem('sikuta_master_customers')
        if (cachedCustomers) {
          const parsed = JSON.parse(cachedCustomers)
          if (Array.isArray(parsed) && parsed.length > 0) masterCustomers.value = parsed
        }
        const cachedOperators = localStorage.getItem('sikuta_master_operators')
        if (cachedOperators) {
          const parsed = JSON.parse(cachedOperators)
          if (Array.isArray(parsed) && parsed.length > 0) masterOperators.value = parsed
        }
      } catch {
        // Ignore corrupt localStorage
      }
    }

    try {
      isMasterLoading.value = true
      const res = await $fetch<{
        products: MasterProduct[]
        customers: string[]
        operators: MasterOperator[]
      }>('/api/master/sheets')

      if (res?.products?.length) {
        // Merge any custom local products not yet in sheet
        const sheetCodes = new Set(res.products.map(p => p.kodeProduk.toUpperCase()))
        const customLocal = masterProducts.value.filter(p => !sheetCodes.has(p.kodeProduk.toUpperCase()))
        masterProducts.value = [...customLocal, ...res.products]
        if (import.meta.client) {
          localStorage.setItem('sikuta_kode_materials', JSON.stringify(masterProducts.value))
        }
      }

      if (res?.customers?.length) {
        const merged = new Set<string>()
        const finalList: string[] = []
        for (const c of [...res.customers, ...masterCustomers.value]) {
          const clean = (c || '').trim()
          if (clean && !merged.has(clean.toUpperCase())) {
            merged.add(clean.toUpperCase())
            finalList.push(clean)
          }
        }
        masterCustomers.value = finalList
        if (import.meta.client) {
          localStorage.setItem('sikuta_master_customers', JSON.stringify(finalList))
        }
      }

      if (res?.operators?.length) {
        masterOperators.value = res.operators
        if (import.meta.client) {
          localStorage.setItem('sikuta_master_operators', JSON.stringify(res.operators))
        }
      }

      isMasterLoaded.value = true
    } catch (err) {
      console.warn('Master sheets fetch fallback to local cache:', err)
    } finally {
      isMasterLoading.value = false
    }
  }

  const addCustomCustomer = (name: string) => {
    const clean = name.trim()
    if (!clean) return
    const exists = masterCustomers.value.some(c => c.toUpperCase() === clean.toUpperCase())
    if (!exists) {
      masterCustomers.value.unshift(clean)
      if (import.meta.client) {
        localStorage.setItem('sikuta_master_customers', JSON.stringify(masterCustomers.value))
      }
    }
  }

  const addCustomProduct = (prod: MasterProduct) => {
    const idx = masterProducts.value.findIndex(p => p.kodeProduk.toUpperCase() === prod.kodeProduk.toUpperCase())
    if (idx !== -1) {
      masterProducts.value[idx] = prod
    } else {
      masterProducts.value.unshift(prod)
    }
    if (import.meta.client) {
      localStorage.setItem('sikuta_kode_materials', JSON.stringify(masterProducts.value))
    }
  }

  return {
    masterProducts,
    masterCustomers,
    masterOperators,
    isMasterLoaded,
    isMasterLoading,
    bloks: ALL_BLOKS,
    gudangs: ALL_GUDANGS,
    computeNewSloc,
    loadMasterData,
    addCustomCustomer,
    addCustomProduct
  }
}
