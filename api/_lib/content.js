// ============================================
// What the admin is allowed to edit — shared by the local dev plugin
// (admin/vite-plugin-admin.js) and the live API (api/admin/*).
// ============================================

// collection name → JSON file in src/data/
export const COLLECTIONS = {
  profile:      'profile.json',
  experience:   'experience.json',
  education:    'education.json',
  projects:     'projects.json',
  certificates: 'certificates.json',
  techStack:    'techstack.json',
}

export const UPLOAD_FOLDERS = ['', 'projects', 'certificates', 'logos']
export const UPLOAD_EXTS    = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.pdf']

export const toJson = (data) => JSON.stringify(data, null, 2) + '\n'

// Checks an upload and returns a safe file name, e.g. "My Cert (1).PNG" → "my-cert-1.png"
export function cleanUploadName(folder, name) {
  if (!UPLOAD_FOLDERS.includes(folder)) throw new Error('Folder not allowed')

  const dot = (name || '').lastIndexOf('.')
  const ext = dot >= 0 ? name.slice(dot).toLowerCase() : ''
  if (!UPLOAD_EXTS.includes(ext)) throw new Error(`Only ${UPLOAD_EXTS.join(' ')} files`)

  const base = name.slice(0, dot).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'file'
  return { base, ext }
}

// "/projects/shot.png" path the site uses for a file in public/
export const publicPath = (folder, fileName) => '/' + [folder, fileName].filter(Boolean).join('/')
