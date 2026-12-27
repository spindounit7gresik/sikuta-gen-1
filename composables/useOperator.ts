import { ref, computed } from 'vue'

export interface Operator {
  id: string
  name: string
  pass: string
  role: string
  plant: string
}

// Real operators from SIKUTA Plant 7 Gresik (DATA Operator)
const defaultOperators: Operator[] = [
  { id: '3', name: 'Dendi Setiawan', pass: 'Dendi Setiawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000009', name: 'Tri Kurniawan', pass: 'titik3', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '16000018', name: 'Harno', pass: 'masukakal', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000330', name: 'Kristian Dwi P', pass: 'Kristian Dwi P', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000322', name: 'Bayu Radiansyah', pass: 'bayu radi', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '12000130', name: 'Cahyo Hilmawan', pass: 'CH Hilmawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000010', name: 'M S Irawan', pass: 'M S Irawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000099', name: 'M Adam Z', pass: 'M Adam Z', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000021', name: 'M Tirta', pass: 'M Tirta', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000041', name: 'Prasetyo N', pass: 'Prasetyo N', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000026', name: 'Yogananda', pass: 'bravotekkom', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '18000027', name: 'Justin Andrew', pass: 'Justin Andrew', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11000006', name: 'Dwi Lukman', pass: 'Dwi Lukman', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '404', name: 'Fredi Candra', pass: 'Fredi Candra', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11111', name: 'RESA', pass: 'RESA', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1245112451', name: 'Rizky M', pass: 'Bonek1927', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1', name: 'Khilmi Arif', pass: 'khilmi arif', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '2', name: 'Akbar Riskiawan', pass: 'Akbar Riskiawan', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '4', name: 'Reo Yudha', pass: 'Reo Yudha', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: 'Moh Izwan', name: 'Moh Izwan', pass: 'Moh Izwan 123', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1102', name: 'Paijo', pass: 'Paijo1102', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11002', name: 'Ambon', pass: 'Ambon1102', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11022', name: 'Wafa', pass: 'Wafa1102', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '11102', name: 'Yoga', pass: 'Yoga1102', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' },
  { id: '1107-01', name: 'Setian Wahyu', pass: 'Wahyu1107', role: 'Operator Gudang', plant: 'Spindo Unit 7 Gresik' }
]

const activeOperator = ref<string>('guest')
const enteredPass = ref<string>('')
const selectedName = ref<string>(defaultOperators[0]?.name || '')
let initialized = false

export const useOperator = () => {
  if (import.meta.client && !initialized) {
    initialized = true
    const saved = localStorage.getItem('sikuta_operator')
    if (saved && saved.trim().toLowerCase() !== 'guest') {
      const validOp = defaultOperators.find(o => o.name === saved)
      if (validOp) {
        activeOperator.value = validOp.name
        selectedName.value = validOp.name
        enteredPass.value = ''
      } else {
        activeOperator.value = 'guest'
        localStorage.removeItem('sikuta_operator')
      }
    } else {
      activeOperator.value = 'guest'
    }
  }

  const isGuest = computed(() => {
    const val = (activeOperator.value || '').trim().toLowerCase()
    if (!val || val === 'guest') return true
    return !defaultOperators.some(o => o.name.toLowerCase() === val)
  })

  const verifyAndSave = (pass: string, name: string): string => {
    enteredPass.value = pass
    selectedName.value = name

    const op = defaultOperators.find(o => o.name === name)
    if (op && op.pass.toLowerCase() === pass.trim().toLowerCase()) {
      activeOperator.value = op.name
    } else {
      activeOperator.value = 'guest'
    }

    if (import.meta.client) {
      if (activeOperator.value === 'guest') {
        localStorage.removeItem('sikuta_operator')
      } else {
        localStorage.setItem('sikuta_operator', activeOperator.value)
      }
    }

    return activeOperator.value
  }

  const lockToGuest = () => {
    activeOperator.value = 'guest'
    enteredPass.value = ''
    if (import.meta.client) {
      localStorage.removeItem('sikuta_operator')
    }
  }

  return {
    operators: defaultOperators,
    activeOperator,
    isGuest,
    enteredPass,
    selectedName,
    verifyAndSave,
    lockToGuest
  }
}
