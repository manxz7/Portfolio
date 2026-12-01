// ============================================
// PROFILE — your name, intro, links
// ============================================
// Images/files go in the  public/  folder, then reference them with a
// leading slash. Example: public/profile.jpg  →  "/profile.jpg"
// resume: put your CV at public/resume.pdf then change null → "/resume.pdf"
//
// Easier: run `npm run dev` and edit everything at localhost:5173/admin
// ============================================
// The data itself lives in profile.json — edit it at /admin
// (npm run dev → localhost:5173/admin, or yoursite/admin when live).

import data from './profile.json'

export const profile = data
