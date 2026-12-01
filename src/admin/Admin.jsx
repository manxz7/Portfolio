import { useEffect, useRef, useState } from 'react'

// ============================================
// ADMIN — /admin
// ============================================
// Local (`npm run dev`): edits src/data/*.json on your disk through
//   admin/vite-plugin-admin.js. No login. Push the changes yourself.
// Live site: sign in with GitHub; every save is committed to the repo
//   through api/admin/*, and Vercel redeploys the site (~1 minute).
//
// To add a new field to a form, add it to the matching `fields` list below.
// ============================================

// ─────────────────────────────────────────
// Field types:
//   text, textarea, url, date ("Mar 2026"), checkbox, color,
//   select (options: [value, label] pairs),
//   tags  (comma separated → array), lines (one per line → array),
//   file  (upload into public/<folder>/), pairs (tech stack items)
// ─────────────────────────────────────────
const SECTIONS = [
  {
    key: 'profile', label: 'Profile', single: true,
    fields: [
      { name: 'name',         label: 'Name',  required: true },
      { name: 'role',         label: 'Role / title', required: true },
      { name: 'tagline',      label: 'Tagline' },
      { name: 'bio',          label: 'Bio', type: 'textarea' },
      { name: 'availability', label: 'Availability', hint: 'e.g. Open to cybersecurity & mobile roles' },
      { name: 'photo',        label: 'Photo', type: 'file', folder: '', accept: 'image/*' },
      { name: 'resume',       label: 'Resume / CV (PDF)', type: 'file', folder: '', accept: '.pdf' },
      { name: 'github',       label: 'GitHub URL', type: 'url', required: true },
      { name: 'linkedin',     label: 'LinkedIn URL', type: 'url', required: true },
      { name: 'email',        label: 'Email', required: true },
      { name: 'location',     label: 'Location' },
    ],
  },
  {
    key: 'experience', label: 'Experience',
    summary: (i) => [i.role, i.company, `${i.startDate} – ${i.endDate}`],
    fields: [
      { name: 'company',     label: 'Company', required: true },
      { name: 'role',        label: 'Role', required: true },
      { name: 'startDate',   label: 'Start', type: 'date', required: true },
      { name: 'endDate',     label: 'End', type: 'date', required: true },
      { name: 'current',     label: 'I currently work here', type: 'checkbox' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'highlights',  label: 'Highlights', type: 'lines', hint: 'One point per line' },
      { name: 'logo',        label: 'Logo', type: 'file', folder: 'logos', accept: 'image/*' },
      { name: 'logoColor',   label: 'Badge colour (when no logo)', type: 'color' },
    ],
  },
  {
    key: 'education', label: 'Education',
    summary: (i) => [i.degree, i.institution, `${i.startDate} – ${i.endDate}`],
    fields: [
      { name: 'institution', label: 'Institution', required: true },
      { name: 'degree',      label: 'Degree / programme', required: true },
      { name: 'achievement', label: 'Achievement', hint: 'e.g. First Class Honours' },
      { name: 'startDate',   label: 'Start', type: 'date', required: true },
      { name: 'endDate',     label: 'End', type: 'date', required: true },
      { name: 'current',     label: 'Currently studying here', type: 'checkbox' },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'tags',        label: 'Tags', type: 'tags' },
      { name: 'logo',        label: 'Logo', type: 'file', folder: 'logos', accept: 'image/*' },
      { name: 'logoColor',   label: 'Badge colour (when no logo)', type: 'color' },
    ],
  },
  {
    key: 'projects', label: 'Projects',
    summary: (i) => [i.title, i.category, i.featured ? '★ Featured' : ''],
    fields: [
      { name: 'title',       label: 'Title', required: true },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      { name: 'category',    label: 'Category', hint: 'e.g. Cybersecurity · Tools' },
      { name: 'type',        label: 'Type (cover colour/icon)', type: 'select', options: [['security', 'Security'], ['web', 'Web'], ['mobile', 'Mobile'], ['ai', 'AI']], hint: 'Only shows when there is no screenshot' },
      { name: 'tags',        label: 'Tags', type: 'tags' },
      { name: 'image',       label: 'Screenshot', type: 'file', folder: 'projects', accept: 'image/*' },
      { name: 'github',      label: 'GitHub URL', type: 'url' },
      { name: 'demo',        label: 'Live demo URL', type: 'url' },
      { name: 'featured',    label: 'Featured', type: 'checkbox' },
    ],
  },
  {
    key: 'certificates', label: 'Certificates',
    summary: (i) => [i.title, i.issuer, i.date],
    fields: [
      { name: 'title',        label: 'Title', required: true },
      { name: 'issuer',       label: 'Issuer', required: true },
      { name: 'date',         label: 'Date', hint: 'e.g. 2025 or Mar 2025' },
      { name: 'credentialId', label: 'Credential ID' },
      { name: 'link',         label: 'Verify URL', type: 'url' },
      { name: 'image',        label: 'Certificate image', type: 'file', folder: 'certificates', accept: 'image/*' },
      { name: 'skills',       label: 'Skills', type: 'tags' },
    ],
  },
  {
    key: 'techStack', label: 'Tech Stack',
    summary: (i) => [i.category, `${i.items.length} items`, i.items.map((t) => t.name).join(', ')],
    fields: [
      { name: 'category', label: 'Category', required: true },
      { name: 'items',    label: 'Items', type: 'pairs' },
    ],
  },
]

// ─────────────────────────────────────────
// API — admin/vite-plugin-admin.js locally, api/ on the live site
// ─────────────────────────────────────────
const LOCAL      = import.meta.env.DEV
const API        = LOCAL ? '/__admin' : '/api/admin'
const ME_URL     = LOCAL ? '/__admin/me' : '/api/auth/me'
const MAX_UPLOAD = LOCAL ? 15 * 1024 * 1024 : 3 * 1024 * 1024 // live: Vercel body limit

async function post(route, body) {
  const res = await fetch(`${API}/${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (res.status === 401) throw new Error('Session expired — reload the page and sign in again')
  if (!res.ok) throw new Error(json.error || `Request failed (HTTP ${res.status})`)
  return json
}

function uploadFile(file, folder) {
  if (file.size > MAX_UPLOAD) {
    return Promise.reject(new Error(`File is larger than ${MAX_UPLOAD / 1024 / 1024} MB — compress it first`))
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const data = String(reader.result).split(',')[1]
      post('upload', { folder, name: file.name, data }).then((r) => resolve(r.path), reject)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

// ─────────────────────────────────────────
// Form <-> data conversion
// ─────────────────────────────────────────
function toDraft(item, fields) {
  const draft = { ...item }
  for (const f of fields) {
    const v = item[f.name]
    if (f.type === 'tags')  draft[f.name] = (v || []).join(', ')
    else if (f.type === 'lines') draft[f.name] = (v || []).join('\n')
    else if (f.type === 'checkbox') draft[f.name] = Boolean(v)
    else if (f.type === 'pairs') draft[f.name] = (v || []).map((p) => ({ ...p }))
    else draft[f.name] = v ?? ''
  }
  return draft
}

function fromDraft(draft, fields) {
  const out = { ...draft }
  for (const f of fields) {
    const v = draft[f.name]
    if (f.type === 'tags')  out[f.name] = v.split(',').map((s) => s.trim()).filter(Boolean)
    else if (f.type === 'lines') out[f.name] = v.split('\n').map((s) => s.trim()).filter(Boolean)
    else if (f.type === 'checkbox') out[f.name] = v
    else if (f.type === 'pairs') out[f.name] = v.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), color: p.color }))
    else if (typeof v === 'string') out[f.name] = v.trim() || (f.name === 'description' ? '' : null)
  }
  return out
}

function missingFields(draft, fields) {
  return fields.filter((f) => f.required && typeof draft[f.name] === 'string' && !draft[f.name].trim()).map((f) => f.label)
}

// ─────────────────────────────────────────
// Inputs
// ─────────────────────────────────────────
const inputCls = 'w-full rounded-lg border border-white/10 bg-ink-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-accent-500'

function FileField({ field, value, onChange, notify }) {
  const inputRef = useRef(null)
  const [busy, setBusy] = useState(false)
  // On the live site a fresh upload isn't served until the redeploy finishes,
  // so preview it from the file you picked instead
  const [preview, setPreview] = useState(null)
  const isImage = value && /\.(jpe?g|png|webp|gif|svg)$/i.test(value)
  const src = preview?.path === value ? preview.url : value

  useEffect(() => () => preview && URL.revokeObjectURL(preview.url), [preview])

  async function handle(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const path = await uploadFile(file, field.folder)
      setPreview({ path, url: URL.createObjectURL(file) })
      onChange(path)
      notify(`Uploaded ${file.name}`)
    } catch (err) {
      notify(err.message, true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-ink-950 text-[10px] text-zinc-600">
        {isImage ? <img src={src} alt="" className="h-full w-full object-cover" /> : value ? 'FILE' : 'NONE'}
      </div>
      <div className="flex-1 space-y-2">
        <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder={`/${field.folder ? field.folder + '/' : ''}file.png`} />
        <div className="flex gap-2">
          <button type="button" onClick={() => inputRef.current.click()} disabled={busy} className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 disabled:opacity-50">
            {busy ? 'Uploading…' : 'Upload file'}
          </button>
          {value && (
            <button type="button" onClick={() => onChange('')} className="rounded-lg px-3 py-1.5 text-xs text-zinc-400 hover:text-red-400">Remove</button>
          )}
        </div>
        <input ref={inputRef} type="file" accept={field.accept} onChange={handle} className="hidden" />
      </div>
    </div>
  )
}

function PairsField({ value, onChange }) {
  const set = (i, key, v) => onChange(value.map((p, j) => (j === i ? { ...p, [key]: v } : p)))
  return (
    <div className="space-y-2">
      {value.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="color" value={p.color || '#10b981'} onChange={(e) => set(i, 'color', e.target.value)} className="h-9 w-10 shrink-0 cursor-pointer rounded border border-white/10 bg-transparent" />
          <input className={inputCls} value={p.name} onChange={(e) => set(i, 'name', e.target.value)} placeholder="e.g. Burp Suite" />
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="px-2 text-zinc-500 hover:text-red-400" aria-label="Remove">✕</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { name: '', color: '#10b981' }])} className="text-xs font-medium text-accent-400 hover:underline">+ Add item</button>
    </div>
  )
}

function Field({ field, value, onChange, notify }) {
  const { type = 'text' } = field

  if (type === 'checkbox') {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-200">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-emerald-500" />
        {field.label}
      </label>
    )
  }

  let input
  if (type === 'textarea')    input = <textarea className={inputCls} rows={4} value={value} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'lines')  input = <textarea className={inputCls} rows={4} value={value} onChange={(e) => onChange(e.target.value)} />
  else if (type === 'file')   input = <FileField field={field} value={value} onChange={onChange} notify={notify} />
  else if (type === 'pairs')  input = <PairsField value={value} onChange={onChange} />
  else if (type === 'select') {
    input = (
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        {field.options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
      </select>
    )
  } else if (type === 'color') {
    input = (
      <div className="flex items-center gap-2">
        <input type="color" value={value || '#10b981'} onChange={(e) => onChange(e.target.value)} className="h-9 w-10 cursor-pointer rounded border border-white/10 bg-transparent" />
        <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder="#10b981" />
      </div>
    )
  } else {
    const placeholder = type === 'date' ? 'Mar 2026' : type === 'url' ? 'https://' : type === 'tags' ? 'Python, Nmap, Kali Linux' : ''
    input = <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
  }

  return (
    <div className={['textarea', 'lines', 'file', 'pairs'].includes(type) ? 'sm:col-span-2' : ''}>
      <label className="mb-1.5 block text-xs font-medium text-zinc-400">
        {field.label}{field.required && <span className="text-accent-400"> *</span>}
      </label>
      {input}
      {(field.hint || type === 'date' || type === 'tags') && (
        <p className="mt-1 text-[11px] text-zinc-600">{field.hint || (type === 'date' ? 'Format: Mar 2026, or Present' : 'Separate with commas')}</p>
      )}
    </div>
  )
}

// ─────────────────────────────────────────
// Form — used for profile and for one list item
// ─────────────────────────────────────────
function ItemForm({ section, item, onSave, onCancel, notify }) {
  const [draft, setDraft] = useState(() => toDraft(item, section.fields))
  const [saving, setSaving] = useState(false)

  function set(name, v) {
    setDraft((d) => {
      const next = { ...d, [name]: v }
      // Ticking "current" fills the end date with Present
      if (name === 'current' && v && 'endDate' in next) next.endDate = 'Present'
      return next
    })
  }

  async function submit(e) {
    e.preventDefault()
    const missing = missingFields(draft, section.fields)
    if (missing.length) return notify(`Please fill in: ${missing.join(', ')}`, true)
    setSaving(true)
    try {
      await onSave(fromDraft(draft, section.fields))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="card p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        {section.fields.map((f) => (
          <Field key={f.name} field={f} value={draft[f.name]} onChange={(v) => set(f.name, v)} notify={notify} />
        ))}
      </div>
      <div className="mt-6 flex gap-3 border-t border-white/5 pt-5">
        <button type="submit" disabled={saving} className="btn-primary py-2.5 disabled:opacity-50">{saving ? 'Saving…' : 'Save'}</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-ghost py-2.5">Cancel</button>}
      </div>
    </form>
  )
}

// ─────────────────────────────────────────
// List — experience, education, projects ...
// ─────────────────────────────────────────
function ListEditor({ section, items, save, notify }) {
  // null = showing the list, -1 = adding new, n = editing item n
  const [editing, setEditing] = useState(null)

  if (editing !== null) {
    const isNew = editing === -1
    const blank = Object.fromEntries(section.fields.map((f) => [f.name, f.type === 'select' ? f.options[0][0] : null]))
    return (
      <div>
        <h2 className="mb-4 font-display text-lg font-semibold text-white">{isNew ? `New ${section.label.toLowerCase()} entry` : 'Edit entry'}</h2>
        <ItemForm
          key={editing}
          section={section}
          item={isNew ? blank : items[editing]}
          notify={notify}
          onCancel={() => setEditing(null)}
          onSave={async (value) => {
            // New entries go on top — the site shows them in this order
            const next = isNew ? [value, ...items] : items.map((it, i) => (i === editing ? value : it))
            if (await save(next)) setEditing(null)
          }}
        />
      </div>
    )
  }

  function move(i, dir) {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    save(next)
  }

  function remove(i) {
    if (!window.confirm(`Delete "${section.summary(items[i])[0]}"?`)) return
    save(items.filter((_, j) => j !== i))
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-zinc-500">Order here = order on the website.</p>
        <button onClick={() => setEditing(-1)} className="btn-primary py-2">+ Add new</button>
      </div>
      <ul className="space-y-3">
        {items.map((item, i) => {
          const [title, sub, meta] = section.summary(item)
          return (
            <li key={i} className="card flex items-center gap-4 p-4">
              <div className="flex shrink-0 flex-col">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="px-1 text-zinc-500 hover:text-white disabled:opacity-20" aria-label="Move up">▲</button>
                <button onClick={() => move(i, 1)} disabled={i === items.length - 1} className="px-1 text-zinc-500 hover:text-white disabled:opacity-20" aria-label="Move down">▼</button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">{title}</p>
                <p className="truncate text-sm text-zinc-400">{sub}</p>
                {meta && <p className="truncate font-mono text-[11px] text-zinc-600">{meta}</p>}
              </div>
              <button onClick={() => setEditing(i)} className="rounded-lg bg-white/5 px-3 py-1.5 text-sm text-zinc-200 hover:bg-white/10">Edit</button>
              <button onClick={() => remove(i)} className="rounded-lg px-3 py-1.5 text-sm text-zinc-500 hover:text-red-400">Delete</button>
            </li>
          )
        })}
        {items.length === 0 && <li className="card p-8 text-center text-sm text-zinc-500">Nothing here yet.</li>}
      </ul>
    </div>
  )
}

// ─────────────────────────────────────────
// Page
// ─────────────────────────────────────────
function SignIn() {
  const error = new URLSearchParams(window.location.search).get('error')
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4 text-white">
      <div className="card w-full max-w-sm p-8 text-center">
        <p className="font-mono text-sm"><span className="text-accent-400">~/</span>admin</p>
        <p className="mt-3 text-sm text-zinc-400">Sign in to edit the portfolio.</p>
        {error && <p className="mt-4 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
        <a href="/api/auth/login" className="btn-primary mt-6 w-full justify-center py-2.5">Sign in with GitHub</a>
      </div>
    </div>
  )
}

export default function Admin() {
  // undefined = checking, null = signed out, { login, mode } = signed in
  const [user, setUser] = useState(undefined)
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState(null)
  const [tab, setTab] = useState('experience')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.documentElement.classList.add('dark')
    document.title = 'Admin — Portfolio'
    fetch(ME_URL)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((me) => {
        setUser(me)
        if (!me) return
        // Drop ?error= etc. from the address bar once signed in
        window.history.replaceState(null, '', '/admin')
        return fetch(`${API}/data`)
          .then(async (r) => (r.ok ? r.json() : Promise.reject(new Error((await r.json().catch(() => ({}))).error || `HTTP ${r.status}`))))
          .then(setData)
      })
      .catch((err) => setLoadError(err.message))
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    setData(null)
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  const notify = (text, error = false) => setToast({ text, error })

  async function save(key, value) {
    try {
      await post('save', { collection: key, data: value })
      setData((d) => ({ ...d, [key]: value }))
      notify(LOCAL ? 'Saved ✓' : 'Saved ✓ — live on the site in about a minute')
      return true
    } catch (err) {
      notify(`Save failed: ${err.message}`, true)
      return false
    }
  }

  const section = SECTIONS.find((s) => s.key === tab)

  if (user === undefined) return <div className="min-h-screen bg-ink-950" />
  if (user === null) return <SignIn />

  return (
    <div className="min-h-screen bg-ink-950 text-white">
      <header className="sticky top-0 z-10 border-b border-white/5 bg-ink-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <p className="font-mono text-sm"><span className="text-accent-400">~/</span>admin</p>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden font-mono text-xs text-zinc-500 sm:inline">{LOCAL ? 'local files' : `@${user.login} → GitHub`}</span>
            <a href="/" target="_blank" rel="noreferrer" className="text-zinc-400 hover:text-accent-400">View site ↗</a>
            {!LOCAL && <button onClick={logout} className="text-zinc-400 hover:text-red-400">Sign out</button>}
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 md:flex-row">
        <nav className="flex shrink-0 gap-1 overflow-x-auto md:w-44 md:flex-col">
          {SECTIONS.map((s) => (
            <button
              key={s.key}
              onClick={() => setTab(s.key)}
              className={`flex items-center justify-between whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition ${
                tab === s.key ? 'bg-accent-500/15 font-medium text-accent-300' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {s.label}
              {!s.single && data && <span className="ml-3 font-mono text-[11px] opacity-60">{data[s.key].length}</span>}
            </button>
          ))}
        </nav>

        <main className="min-w-0 flex-1">
          {loadError && <p className="card p-6 text-sm text-red-400">Could not load data: {loadError}</p>}
          {!data && !loadError && <p className="text-sm text-zinc-500">Loading…</p>}
          {data && (section.single ? (
            <ItemForm key={tab} section={section} item={data[tab]} notify={notify} onSave={(v) => save(tab, v)} />
          ) : (
            <ListEditor key={tab} section={section} items={data[tab]} notify={notify} save={(v) => save(tab, v)} />
          ))}
        </main>
      </div>

      {toast && (
        <div className={`fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-xl px-4 py-2.5 text-sm font-medium shadow-lg ${toast.error ? 'bg-red-500 text-white' : 'bg-accent-500 text-ink-950'}`}>
          {toast.text}
        </div>
      )}
    </div>
  )
}
