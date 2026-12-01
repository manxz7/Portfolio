// GET /api/auth/login → sends you to GitHub to sign in
import { env, newState } from '../_lib/session.js'

export default function handler(req, res) {
  const { state, cookie } = newState()
  const params = new URLSearchParams({
    client_id:    env('GITHUB_CLIENT_ID'),
    redirect_uri: `https://${req.headers.host}/api/auth/callback`,
    state,
    scope:        '', // identity only — commits use GITHUB_TOKEN, not your login
    allow_signup: 'false',
  })
  res.setHeader('Set-Cookie', cookie)
  res.statusCode = 302
  res.setHeader('Location', `https://github.com/login/oauth/authorize?${params}`)
  res.end()
}
