// GET /api/admin/data → every collection, read from GitHub (so you see your
// latest saves even before Vercel finishes redeploying)
import { COLLECTIONS } from '../_lib/content.js'
import { getFile } from '../_lib/github.js'
import { guard, send } from '../_lib/session.js'

export default async function handler(req, res) {
  if (!guard(req, res, 'GET')) return
  try {
    const entries = await Promise.all(
      Object.entries(COLLECTIONS).map(async ([name, file]) => {
        const f = await getFile(`src/data/${file}`)
        if (!f) throw new Error(`src/data/${file} not found in the repo`)
        return [name, JSON.parse(f.text)]
      }),
    )
    send(res, 200, Object.fromEntries(entries))
  } catch (err) {
    send(res, 500, { error: err.message })
  }
}
