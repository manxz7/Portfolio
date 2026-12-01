// ============================================
// PROJECTS
// ============================================
// To ADD a project:    copy one block and paste it at the top
// To EDIT a project:   change the values directly
// To REMOVE a project: delete the whole block
//
// image:  put a screenshot in public/projects/  →  "/projects/scanner.png"
//         (leave null to show a generated cover)
// type:   "security" or "mobile" — controls the cover colour/icon
// featured: true shows a "Featured" badge
// ============================================
// The data itself lives in projects.json — edit it at /admin
// (npm run dev → localhost:5173/admin, or yoursite/admin when live).

import data from './projects.json'

export const projects = data
