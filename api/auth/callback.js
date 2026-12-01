// GET /api/auth/callback — GitHub sends you back here after signing in.
// Only ADMIN_GITHUB_LOGIN gets a session; anyone else is turned away.
import { checkState, clearStateCookie, env, isAdmin, sessionCookie } from '../_lib/session.js'

function back(res, cookies, error) {
  res.setHeader('Set-Cookie', cookies)
  res.statusCode = 302
  res.setHeader('Location', error ? `/admin?error=${encodeURIComponent(error)}` : '/admin')
  res.end()
}

export default async function handler(req, res) {
  const url = new URL(req.url, `https://${req.headers.host}`)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')

  if (!code || !checkState(req, state)) return back(res, [clearStateCookie()], 'Login expired — try again')

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id:     env('GITHUB_CLIENT_ID'),
        client_secret: env('GITHUB_CLIENT_SECRET'),
        code,
        redirect_uri:  `https://${req.headers.host}/api/auth/callback`,
      }),
    })
    const { access_token } = await tokenRes.json()
    if (!access_token) return back(res, [clearStateCookie()], 'GitHub login failed')

    const userRes = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}`, 'User-Agent': 'portfolio-admin' },
    })
    const user = await userRes.json()

    if (!isAdmin(user.login)) return back(res, [clearStateCookie()], 'This GitHub account is not allowed')

    back(res, [clearStateCookie(), sessionCookie(user.login)])
  } catch (err) {
    console.error(err)
    back(res, [clearStateCookie()], 'Login failed')
  }
}
