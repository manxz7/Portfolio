// ============================================
// Admin login session — a signed cookie, no database.
// ============================================
// Cookie value: base64url({ login, exp }) + "." + HMAC-SHA256(SESSION_SECRET)
// __Host- prefix = must be Secure, Path=/, no Domain (can't be set by subdomains).
// ============================================

import crypto from 'node:crypto'

const COOKIE     = '__Host-admin_session'
const STATE      = '__Host-oauth_state'
const SESSION_MS = 8 * 60 * 60 * 1000 // 8 hours

export function env(name) {
  const v = process.env[name]
  if (!v) throw new Error(`Missing env var ${name}`)
  return v
}

const sign = (payload) => crypto.createHmac('sha256', env('SESSION_SECRET')).update(payload).digest('base64url')

function safeEqual(a, b) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

function cookie(name, value, maxAgeSec) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAgeSec}`
}

function readCookie(req, name) {
  const header = req.headers.cookie || ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return null
}

// ─── session ─────────────────────────────
export function sessionCookie(login) {
  const payload = Buffer.from(JSON.stringify({ login, exp: Date.now() + SESSION_MS })).toString('base64url')
  return cookie(COOKIE, `${payload}.${sign(payload)}`, SESSION_MS / 1000)
}

export const clearSessionCookie = () => cookie(COOKIE, '', 0)

// Returns the GitHub login if the cookie is valid and belongs to the admin, else null
export function getSession(req) {
  const raw = readCookie(req, COOKIE)
  if (!raw) return null
  const [payload, sig] = raw.split('.')
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null
  try {
    const { login, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (Date.now() > exp || !isAdmin(login)) return null
    return login
  } catch {
    return null
  }
}

export const isAdmin = (login) =>
  typeof login === 'string' && login.toLowerCase() === env('ADMIN_GITHUB_LOGIN').toLowerCase()

// ─── OAuth state (CSRF protection for the login redirect) ──
export function newState() {
  const state = crypto.randomBytes(24).toString('base64url')
  return { state, cookie: cookie(STATE, state, 600) }
}

export function checkState(req, state) {
  const saved = readCookie(req, STATE)
  return Boolean(saved && state && safeEqual(saved, String(state)))
}

export const clearStateCookie = () => cookie(STATE, '', 0)

// ─── request guards for api/admin/* ──────
export function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

// Returns true if the request may continue; otherwise sends the error itself.
export function guard(req, res, method) {
  if (req.method !== method) { send(res, 405, { error: 'Method not allowed' }); return false }
  if (!getSession(req)) { send(res, 401, { error: 'Not signed in' }); return false }
  if (method === 'POST') {
    // Same-origin JSON only — blocks cross-site form posts riding on the cookie
    const origin = req.headers.origin
    const json = req.headers['content-type']?.startsWith('application/json')
    if (!json || !origin || origin !== `https://${req.headers.host}`) {
      send(res, 403, { error: 'Forbidden' })
      return false
    }
  }
  return true
}
