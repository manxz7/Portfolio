// ============================================
// ADMIN PLUGIN — dev server only
// ============================================
// While `npm run dev` runs, /admin (src/admin/Admin.jsx) talks to this tiny
// local API, which edits src/data/*.json and saves uploads to public/ on
// your disk. Nothing is committed — you push the changes yourself.
//
// On the live site, /admin talks to api/admin/* instead, which commits
// straight to GitHub (see api/_lib/).
// ============================================

import fs from 'node:fs/promises'
import path from 'node:path'
import { COLLECTIONS, cleanUploadName, publicPath, toJson } from '../api/_lib/content.js'

const ROOT       = path.resolve(import.meta.dirname, '..')
const DATA_DIR   = path.join(ROOT, 'src', 'data')
const PUBLIC_DIR = path.join(ROOT, 'public')
const MAX_UPLOAD = 15 * 1024 * 1024

async function readCollection(name) {
  return JSON.parse(await fs.readFile(path.join(DATA_DIR, COLLECTIONS[name]), 'utf8'))
}

async function writeCollection(name, data) {
  await fs.writeFile(path.join(DATA_DIR, COLLECTIONS[name]), toJson(data), 'utf8')
}

async function saveUpload({ folder = '', name, data }) {
  const { base, ext } = cleanUploadName(folder, name)

  const buffer = Buffer.from(data, 'base64')
  if (buffer.length > MAX_UPLOAD) throw new Error('File is larger than 15 MB')

  const dir = path.join(PUBLIC_DIR, folder)
  await fs.mkdir(dir, { recursive: true })

  // Don't overwrite an existing file — add -2, -3 ... instead
  let fileName = base + ext
  for (let n = 2; await fs.access(path.join(dir, fileName)).then(() => true, () => false); n++) {
    fileName = `${base}-${n}${ext}`
  }
  await fs.writeFile(path.join(dir, fileName), buffer)

  return publicPath(folder, fileName)
}

// ─────────────────────────────────────────
// HTTP helpers
// ─────────────────────────────────────────
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_UPLOAD * 1.5) { reject(new Error('Request too large')); req.destroy() }
      else chunks.push(c)
    })
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) }
      catch { reject(new Error('Invalid JSON')) }
    })
    req.on('error', reject)
  })
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

// Only accept writes from the admin page itself. Blocks other websites open
// in your browser from POSTing to localhost while the dev server runs.
function isSameOrigin(req) {
  const origin = req.headers.origin
  return Boolean(origin) && origin === `http://${req.headers.host}`
}

export default function adminPlugin() {
  return {
    name: 'portfolio-admin',
    apply: 'serve',

    configureServer(server) {
      server.middlewares.use('/__admin', async (req, res) => {
        try {
          const route = req.url.split('?')[0]

          // Local dev has no login — the admin page asks this first
          if (req.method === 'GET' && route === '/me') {
            return send(res, 200, { login: 'local', mode: 'local' })
          }

          if (req.method === 'GET' && route === '/data') {
            const out = {}
            for (const name of Object.keys(COLLECTIONS)) out[name] = await readCollection(name)
            return send(res, 200, out)
          }

          if (req.method !== 'POST') return send(res, 404, { error: 'Not found' })
          if (!isSameOrigin(req) || !req.headers['content-type']?.startsWith('application/json')) {
            return send(res, 403, { error: 'Forbidden' })
          }

          const body = await readBody(req)

          if (route === '/save') {
            if (!COLLECTIONS[body.collection]) return send(res, 400, { error: 'Unknown collection' })
            await writeCollection(body.collection, body.data)
            return send(res, 200, { ok: true })
          }

          if (route === '/upload') {
            return send(res, 200, { path: await saveUpload(body) })
          }

          send(res, 404, { error: 'Not found' })
        } catch (err) {
          send(res, 400, { error: err.message })
        }
      })
    },
  }
}
