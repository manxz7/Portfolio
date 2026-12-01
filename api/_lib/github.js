// ============================================
// Reads and commits files in the portfolio repo through the GitHub API.
// Uses GITHUB_TOKEN — a fine-grained token limited to this one repo with
// "Contents: Read and write". Every commit to main makes Vercel redeploy.
// ============================================

import { env } from './session.js'

async function gh(path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${env('GITHUB_REPO')}${path}`, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${env('GITHUB_TOKEN')}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'portfolio-admin',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
  })
  if (res.status === 404) return null
  const json = await res.json().catch(() => ({}))
  if (res.status === 409 || res.status === 422) {
    throw new Error('The file changed on GitHub meanwhile — reload the admin page and try again')
  }
  if (!res.ok) throw new Error(`GitHub ${res.status}: ${json.message || 'request failed'}`)
  return json
}

const branch = () => process.env.GITHUB_BRANCH || 'main'
const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/')

// → { text, sha } or null if the file doesn't exist
export async function getFile(path) {
  const json = await gh(`/contents/${encodePath(path)}?ref=${encodeURIComponent(branch())}`)
  if (!json) return null
  return { text: Buffer.from(json.content, 'base64').toString('utf8'), sha: json.sha }
}

// Names of the files in a folder ([] if the folder doesn't exist yet)
export async function listNames(dir) {
  const json = await gh(`/contents/${encodePath(dir)}?ref=${encodeURIComponent(branch())}`)
  return Array.isArray(json) ? json.map((f) => f.name) : []
}

// contentBase64: the new file contents; sha: required when replacing a file
export async function putFile(path, contentBase64, message, sha) {
  await gh(`/contents/${encodePath(path)}`, {
    method: 'PUT',
    body: JSON.stringify({ message, content: contentBase64, branch: branch(), ...(sha ? { sha } : {}) }),
  })
}
