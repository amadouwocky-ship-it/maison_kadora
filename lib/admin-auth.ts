import crypto from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'kadora_admin_session'

function getExpectedPin(): string {
  return process.env.ADMIN_PIN || '292001'
}

function getSigningSecret(): string {
  return `${getExpectedPin()}:${process.env.TIDB_PASSWORD || 'kadora-secret'}`
}

function signPayload(payload: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('hex')
}

export function verifyAdminPin(pin: string): boolean {
  const expected = getExpectedPin()
  const a = Buffer.from(pin.trim(), 'utf8')
  const b = Buffer.from(expected, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function createAdminSessionValue(): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000
  const payload = String(exp)
  const sig = signPayload(payload)
  return `${payload}.${sig}`
}

export function verifyAdminSessionValue(value: string | undefined): boolean {
  if (!value) return false
  const parts = value.split('.')
  if (parts.length !== 2) return false
  const [payload, sig] = parts
  const exp = Number(payload)
  if (!Number.isFinite(exp) || Date.now() > exp) return false

  const expectedSig = signPayload(payload)
  const a = Buffer.from(sig, 'utf8')
  const b = Buffer.from(expectedSig, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies()
  const token = store.get(COOKIE_NAME)?.value
  return verifyAdminSessionValue(token)
}

export { COOKIE_NAME }
