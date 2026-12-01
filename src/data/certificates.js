// ============================================
// CERTIFICATES
// ============================================
// To ADD a certificate:
//   1. Save a screenshot/PDF-export of the cert as an image (jpg/png/webp)
//   2. Put it in  public/certificates/   e.g. public/certificates/google-cyber.jpg
//   3. Copy one block below and fill it in:
//        image: "/certificates/google-cyber.jpg"
//        link:  "https://www.credly.com/..."   (verify URL, or null)
//
// Order here = order on the website (put the newest/best first).
// Fields you don't have can be null or removed.
// ============================================
// The data itself lives in certificates.json — edit it at /admin
// (npm run dev → localhost:5173/admin, or yoursite/admin when live).

import data from './certificates.json'

export const certificates = data
