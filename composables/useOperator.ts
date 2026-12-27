import { ref, computed } from 'vue'

export interface Operator {
  id: string
  name: string
  role: string
  plant: string
}

// Public operator roster (passwords are strictly verified on the server only)
const defaultOperators: Operator[] = [
  { id: '3', name: 'Dendi Setiawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000009', name: 'Tri Kurniawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '16000018', name: 'Harno', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000330', name: 'Kristian Dwi P', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000322', name: 'Bayu Radiansyah', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '12000130', name: 'Cahyo Hilmawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000010', name: 'M S Irawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000099', name: 'M Adam Z', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000021', name: 'M Tirta', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000041', name: 'Prasetyo N', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000026', name: 'Yogananda', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000027', name: 'Justin Andrew', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000006', name: 'Dwi Lukman', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '404', name: 'Fredi Candra', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11111', name: 'RESA', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1245112451', name: 'Rizky M', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1', name: 'Khilmi Arif', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '2', name: 'Akbar Riskiawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '4', name: 'Reo Yudha', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: 'Moh Izwan', name: 'Moh Izwan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1102', name: 'Paijo', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11002', name: 'Ambon', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11022', name: 'Wafa', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11102', name: 'Yoga', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1107-01', name: 'Setian Wahyu', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' }
]

const activeOperator = ref<string>('guest')
const enteredPass = ref<string>('')
const selectedName = ref<string>(defaultOperators[0]?.name || '')
const sessionLoaded = ref<boolean>(false)

export const useOperator = () => {
  const isGuest = computed(() => {
    const val = (activeOperator.value || '').trim().toLowerCase()
    if (!val || val === 'guest') return true
    return !defaultOperators.some(o => o.name.toLowerCase() === val)
  })

  // Always verify operator status from server-signed HttpOnly cookie (prevents localStorage tampering)
  const fetchOperatorSession = async (force = false): Promise<string> => {
    if (sessionLoaded.value && !force) return activeOperator.value
    try {
      const res = await $fetch<{ operator: string; isGuest: boolean }>('/api/operator/me')
      activeOperator.value = res.isGuest ? 'guest' : res.operator
      if (!res.isGuest) {
        selectedName.value = res.operator
      }
    } catch {
      activeOperator.value = 'guest'
    } finally {
      sessionLoaded.value = true
    }
    return activeOperator.value
  }

  const verifyAndSave = async (pass: string, name: string): Promise<string> => {
    enteredPass.value = ''
    selectedName.value = name
    try {
      const res = await $fetch<{ ok: boolean; operator: string; isGuest: boolean }>('/api/operator/login', {
        method: 'POST',
        body: { name, pass }
      })
      activeOperator.value = res.ok ? res.operator : 'guest'
      sessionLoaded.value = true
      return activeOperator.value
    } catch {
      activeOperator.value = 'guest'
      return 'guest'
    }
  }

  const lockToGuest = async () => {
    enteredPass.value = ''
    activeOperator.value = 'guest'
    sessionLoaded.value = true
    try {
      await $fetch('/api/operator/logout', { method: 'POST' })
    } catch {
      // ignore network errors on logout
    }
  }

  return {
    operators: defaultOperators,
    activeOperator,
    isGuest,
    enteredPass,
    selectedName,
    fetchOperatorSession,
    verifyAndSave,
    lockToGuest
  }
}
