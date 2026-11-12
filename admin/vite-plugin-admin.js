// ============================================
// ADMIN PLUGIN — dev server only
// ============================================
// Gives the /admin page (src/admin/Admin.jsx) a tiny local API so it can
// read and rewrite the files in src/data/ and save uploads to public/.
//
// `apply: 'serve'` means this only exists while `npm run dev` is running.
// The built site on Vercel has no API and no admin page.
// ============================================

import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT       = path.resolve(import.meta.dirname, '..')
const DATA_DIR   = path.join(ROOT, 'src', 'data')
const PUBLIC_DIR = path.join(ROOT, 'public')

// collection name → data file + the exported const inside it
const COLLECTIONS = {
  profile:      { file: 'profile.js',      exportName: 'profile' },
  experience:   { file: 'experience.js',   exportName: 'experience' },
  education:    { file: 'education.js',    exportName: 'education' },
  projects:     { file: 'projects.js',     exportName: 'projects' },
  certificates: { file: 'certificates.js', exportName: 'certificates' },
  techStack:    { file: 'techstack.js',    exportName: 'techStack' },
}

const UPLOAD_FOLDERS = ['', 'projects', 'certificates', 'logos']
const UPLOAD_EXTS    = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.pdf']
const MAX_UPLOAD     = 15 * 1024 * 1024

// ─────────────────────────────────────────
// Serialise a value back into JS in the same style as the hand-written files
// ─────────────────────────────────────────
const isPrimitive = (v) => v === null || typeof v !== 'object'
const keyName = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k))
const entriesOf = (obj) => Object.entries(obj).filter(([, v]) => v !== undefined)

// Small flat objects stay on one line, e.g. { name: "Git", color: "#F05032" }
const isSmallFlat = (v) =>
  !isPrimitive(v) && !Array.isArray(v) && entriesOf(v).length > 0 && entriesOf(v).length <= 3 &&
  entriesOf(v).every(([, x]) => isPrimitive(x))

// One-line objects, with every column but the last padded to `widths`
function inlineObject(obj, widths = []) {
  const parts = entriesOf(obj).map(([k, v], i, all) => {
    const part = `${keyName(k)}: ${toJs(v)}` + (i < all.length - 1 ? ',' : '')
    return i < all.length - 1 ? part.padEnd(widths[i] || 0) : part
  })
  return `{ ${parts.join(' ')} }`
}

function toJs(value, indent = '') {
  if (value === undefined || value === null) return 'null'
  if (isPrimitive(value)) return JSON.stringify(value)

  const inner = indent + '  '

  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    if (value.every(isPrimitive)) return `[${value.map((v) => toJs(v)).join(', ')}]`

    // A list of small objects lines its columns up like a table
    if (value.every(isSmallFlat)) {
      const widths = []
      for (const obj of value) {
        entriesOf(obj).forEach(([k, v], i) => {
          widths[i] = Math.max(widths[i] || 0, `${keyName(k)}: ${toJs(v)},`.length)
        })
      }
      const lines = value.map((obj) => inlineObject(obj, widths))
      if (lines.every((l) => l.length + inner.length <= 100)) {
        return `[\n${lines.map((l) => inner + l + ',').join('\n')}\n${indent}]`
      }
    }
    return `[\n${value.map((v) => inner + toJs(v, inner) + ',').join('\n')}\n${indent}]`
  }

  const entries = entriesOf(value)
  if (entries.length === 0) return '{}'

  if (isSmallFlat(value)) {
    const line = inlineObject(value)
    if (line.length <= 72) return line
  }

  const values = entries.map(([, v]) => toJs(v, inner))
  // Line the values up — unless one of them spans several lines
  const width = values.some((v) => v.includes('\n')) ? 0 : Math.max(...entries.map(([k]) => keyName(k).length)) + 2
  const lines = entries.map(([k], i) => `${inner}${(keyName(k) + ':').padEnd(width || keyName(k).length + 2)}${values[i]},`)
  return `{\n${lines.join('\n')}\n${indent}}`
}

async function readCollection(name) {
  const { file, exportName } = COLLECTIONS[name]
  // ?t= busts Node's import cache so we always get what's on disk now
  const mod = await import(pathToFileURL(path.join(DATA_DIR, file)).href + `?t=${Date.now()}`)
  return mod[exportName]
}

async function writeCollection(name, data) {
  const { file, exportName } = COLLECTIONS[name]
  const filePath = path.join(DATA_DIR, file)
  const source = await fs.readFile(filePath, 'utf8')

  // Keep the comment block at the top of the file, replace everything after it
  const marker = `export const ${exportName}`
  const at = source.indexOf(marker)
  const header = at >= 0 ? source.slice(0, at) : ''

  await fs.writeFile(filePath, `${header}${marker} = ${toJs(data)}\n`, 'utf8')
}

async function saveUpload({ folder = '', name, data }) {
  if (!UPLOAD_FOLDERS.includes(folder)) throw new Error('Folder not allowed')

  const ext = path.extname(name || '').toLowerCase()
  if (!UPLOAD_EXTS.includes(ext)) throw new Error(`Only ${UPLOAD_EXTS.join(' ')} files`)

  const buffer = Buffer.from(data, 'base64')
  if (buffer.length > MAX_UPLOAD) throw new Error('File is larger than 15 MB')

  const base = path.basename(name, path.extname(name))
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'file'

  const dir = path.join(PUBLIC_DIR, folder)
  await fs.mkdir(dir, { recursive: true })

  // Don't overwrite an existing file — add -2, -3 ... instead
  let fileName = base + ext
  for (let n = 2; await fs.access(path.join(dir, fileName)).then(() => true, () => false); n++) {
    fileName = `${base}-${n}${ext}`
  }
  await fs.writeFile(path.join(dir, fileName), buffer)

  return '/' + [folder, fileName].filter(Boolean).join('/')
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
