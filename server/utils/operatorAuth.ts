import type { H3Event } from 'h3'
import { getCookie, setCookie, deleteCookie, getRequestURL, createError } from 'h3'
import { getAuthEnv } from './auth'

export const OPERATOR_COOKIE_NAME = 'sikuta_op_session'
const OPERATOR_MAX_AGE_SEC = 60 * 60 * 24 * 30 // 30 days

export interface RegisteredOperator {
  id: string
  name: string
  pass: string
  role: string
  plant: string
}

export const REGISTERED_OPERATORS: RegisteredOperator[] = [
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

interface OperatorSessionPayload {
  operator: string
  exp: number
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function hmacSign(data: string, secret: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret + ':operator'),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data))
  return toBase64Url(new Uint8Array(sig))
}

export function verifyOperatorCredentials(name: string, pass: string): RegisteredOperator | null {
  const cleanName = String(name || '').trim()
  const cleanPass = String(pass || '').trim()
  if (!cleanName || !cleanPass) return null
  const found = REGISTERED_OPERATORS.find(o => o.name.toLowerCase() === cleanName.toLowerCase())
  if (!found) return null
  if (found.pass.toLowerCase() !== cleanPass.toLowerCase()) return null
  return found
}

export async function setOperatorCookie(event: H3Event, operatorName: string) {
  const { authSecret } = getAuthEnv(event)
  const payload: OperatorSessionPayload = {
    operator: operatorName,
    exp: Math.floor(Date.now() / 1000) + OPERATOR_MAX_AGE_SEC
  }
  const encodedPayload = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)))
  const signature = await hmacSign(encodedPayload, authSecret)
  const token = `${encodedPayload}.${signature}`
  const url = getRequestURL(event)
  setCookie(event, OPERATOR_COOKIE_NAME, token, {
    httpOnly: true,
    secure: url.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: OPERATOR_MAX_AGE_SEC
  })
}

export function clearOperatorCookie(event: H3Event) {
  deleteCookie(event, OPERATOR_COOKIE_NAME, { path: '/' })
}

export async function getVerifiedOperator(event: H3Event): Promise<string | null> {
  const token = getCookie(event, OPERATOR_COOKIE_NAME)
  if (!token || !token.includes('.')) return null
  const [encodedPayload, signature] = token.split('.')
  if (!encodedPayload || !signature) return null

  const { authSecret } = getAuthEnv(event)
  const expectedSig = await hmacSign(encodedPayload, authSecret)
  if (signature !== expectedSig) return null

  try {
    const jsonStr = new TextDecoder().decode(fromBase64Url(encodedPayload))
    const payload = JSON.parse(jsonStr) as OperatorSessionPayload
    if (!payload.operator || !payload.exp) return null
    if (payload.exp < Math.floor(Date.now() / 1000)) return null
    const validOp = REGISTERED_OPERATORS.find(o => o.name === payload.operator)
    return validOp ? validOp.name : null
  } catch {
    return null
  }
}

export async function requireVerifiedOperator(event: H3Event): Promise<string> {
  const op = await getVerifiedOperator(event)
  if (!op) {
    throw createError({
      statusCode: 403,
      statusMessage: 'Akses ditolak: Mode Guest hanya dapat melihat data. Silakan login akun Operator di menu Pengaturan Operator.'
    })
  }
  return op
}
