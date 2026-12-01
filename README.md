# Portfolio

React + Vite + Tailwind. Content lives in `src/data/*.json` and is edited at `/admin`.

## Editing content

| Where | How | What happens on Save |
|---|---|---|
| Local — `npm run dev` → `localhost:5173/admin` | no login | writes `src/data/*.json` / `public/` on disk; commit + push yourself |
| Live — `https://<your-domain>/admin` | Sign in with GitHub (only `ADMIN_GITHUB_LOGIN`) | commits to `main` via the GitHub API → Vercel redeploys in ~1 min |

Live uploads are limited to 3 MB per file (Vercel request limit) — compress images first.

## Deploy (Vercel)

1. **Import the repo** at vercel.com → Add New → Project. Framework is detected as Vite.
2. **GitHub OAuth App** (github.com → Settings → Developer settings → OAuth Apps → New):
   - Homepage URL: `https://<your-domain>`
   - Authorization callback URL: `https://<your-domain>/api/auth/callback`
   - Copy the Client ID and generate a Client secret.
3. **Fine-grained token** (Settings → Developer settings → Personal access tokens → Fine-grained):
   - Repository access: *Only select repositories* → this repo
   - Permissions: *Contents* → Read and write. Nothing else.
4. **Environment variables** in Vercel → Project → Settings → Environment Variables:

   | Name | Value |
   |---|---|
   | `GITHUB_CLIENT_ID` | from step 2 |
   | `GITHUB_CLIENT_SECRET` | from step 2 |
   | `GITHUB_TOKEN` | from step 3 |
   | `GITHUB_REPO` | `owner/repo`, e.g. `manxz7/Portfolio` |
   | `GITHUB_BRANCH` | `main` (optional) |
   | `ADMIN_GITHUB_LOGIN` | the GitHub username allowed to sign in |
   | `SESSION_SECRET` | random string — `openssl rand -base64 32` |

   Redeploy after adding them.
5. **Domain**: Vercel → Settings → Domains → add the domain, then create the DNS records it shows at your registrar.

The OAuth callback URL is tied to one host, so sign in to `/admin` on that domain.

## How the live admin works

- `api/auth/*` — GitHub OAuth (identity only, no scopes). Session is an HMAC-signed, `HttpOnly`, `Secure`, `SameSite=Lax` cookie, 8 h.
- `api/admin/*` — every request needs the session; POSTs also need a same-origin `Origin` header. Writes are limited to `src/data/<known>.json` and `public/{,projects,certificates,logos}/` with an image/PDF extension.
- `api/_lib/content.js` — the editable collections and upload rules, shared with the local dev plugin (`admin/vite-plugin-admin.js`).
