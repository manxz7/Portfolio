// POST /api/auth/logout → clears the session cookie
import { clearSessionCookie, send } from '../_lib/session.js'

export default function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' })
  res.setHeader('Set-Cookie', clearSessionCookie())
  send(res, 200, { ok: true })
}
