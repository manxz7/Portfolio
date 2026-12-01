// POST /api/admin/save { collection, data } → commits src/data/<file>.json
import { COLLECTIONS, toJson } from '../_lib/content.js'
import { getFile, putFile } from '../_lib/github.js'
import { guard, send } from '../_lib/session.js'

const body = (req) => (typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {})

export default async function handler(req, res) {
  if (!guard(req, res, 'POST')) return
  try {
    const { collection, data } = body(req)
    const file = COLLECTIONS[collection]
    if (!file) return send(res, 400, { error: 'Unknown collection' })
    if (data === undefined || typeof data !== 'object') return send(res, 400, { error: 'Missing data' })

    const path = `src/data/${file}`
    const current = await getFile(path)
    const next = toJson(data)
    if (current?.text === next) return send(res, 200, { ok: true, unchanged: true })

    await putFile(path, Buffer.from(next).toString('base64'), `admin: update ${collection}`, current?.sha)
    send(res, 200, { ok: true })
  } catch (err) {
    send(res, 400, { error: err.message })
  }
}
