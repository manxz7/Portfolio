// GET /api/auth/me → { login } if signed in, else 401
import { getSession, send } from '../_lib/session.js'

export default function handler(req, res) {
  const login = getSession(req)
  if (!login) return send(res, 401, { error: 'Not signed in' })
  send(res, 200, { login, mode: 'github' })
}
