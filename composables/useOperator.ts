import { ref } from 'vue'

export interface Operator {
  id: string
  name: string
  pass: string
  role: string
  plant: string
}

const defaultOperators: Operator[] = [
  { id: '1', name: 'Dendi Setiawan', pass: 'Dendi Setiawan', role: 'Operator Gudang Utama', plant: 'Plant Surabaya 1' },
  { id: '2', name: 'Bambang Sudiro', pass: 'Bambang123', role: 'Kepala Gudang Coil', plant: 'Plant Surabaya 1' },
  { id: '3', name: 'Agus Prasetyo', pass: 'Agus123', role: 'Admin Finished Goods', plant: 'Plant Surabaya 2' },
  { id: '4', name: 'Dedi Suhendar', pass: 'Dedi123', role: 'Koordinator Logistik', plant: 'Plant Karawang' }
]

const activeOperator = ref<string>('Dendi Setiawan')
const enteredPass = ref<string>('Dendi Setiawan')
const selectedName = ref<string>('Dendi Setiawan')

export const useOperator = () => {
  if (import.meta.client) {
    const saved = localStorage.getItem('sikuta_operator')
    if (saved) {
      activeOperator.value = saved
      selectedName.value = saved
      enteredPass.value = saved
    }
  }

  const verifyAndSave = (pass: string, name: string): string => {
    enteredPass.value = pass
    selectedName.value = name

    const op = defaultOperators.find(o => o.name === name)
    if (op && op.pass.toLowerCase() === pass.trim().toLowerCase()) {
      activeOperator.value = op.name
    } else if (pass.trim().toLowerCase() === name.trim().toLowerCase()) {
      activeOperator.value = name
    } else {
      activeOperator.value = 'guest'
    }

    if (import.meta.client) {
      localStorage.setItem('sikuta_operator', activeOperator.value)
    }

    return activeOperator.value
  }

  return {
    operators: defaultOperators,
    activeOperator,
    enteredPass,
    selectedName,
    verifyAndSave
  }
}
