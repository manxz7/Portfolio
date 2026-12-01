// POST /api/admin/upload { folder, name, data(base64) } → commits public/<folder>/<name>
// Vercel caps request bodies at 4.5 MB, so files are limited to 3 MB here.
import { cleanUploadName, publicPath } from '../_lib/content.js'
import { listNames, putFile } from '../_lib/github.js'
import { guard, send } from '../_lib/session.js'

export const MAX_LIVE_UPLOAD = 3 * 1024 * 1024

const body = (req) => (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {})

export default async function handler(req, res) {
  if (!guard(req, res, 'POST')) return
  try {
    const { folder = '', name, data } = body(req)
    const { base, ext } = cleanUploadName(folder, name)
    if (typeof data !== 'string' || !data) return send(res, 400, { error: 'Missing file' })

    const size = Buffer.byteLength(data, 'base64')
    if (size > MAX_LIVE_UPLOAD) return send(res, 400, { error: 'File is larger than 3 MB — compress it first' })

    // Don't overwrite an existing file — add -2, -3 ... instead
    const dir = ['public', folder].filter(Boolean).join('/')
    const taken = new Set(await listNames(dir))
    let fileName = base + ext
    for (let n = 2; taken.has(fileName); n++) fileName = `${base}-${n}${ext}`

    await putFile(`${dir}/${fileName}`, data, `admin: upload ${fileName}`)
    send(res, 200, { path: publicPath(folder, fileName) })
  } catch (err) {
    send(res, 400, { error: err.message })
  }
}
