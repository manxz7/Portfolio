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

export const certificates = [
  {
    title:        "Google Cybersecurity Certificate",
    issuer:       "Google / Coursera",
    date:         "2025",
    credentialId: null,
    link:         null,
    image:        null,
    skills:       ["SIEM", "Linux", "Python", "Incident Response"],
  },
  {
    title:        "Python for Cybersecurity",
    issuer:       "Coursera",
    date:         "2025",
    credentialId: null,
    link:         null,
    image:        null,
    skills:       ["Python", "Automation"],
  },
  {
    title:        "Android Development with Kotlin",
    issuer:       "JetBrains Academy",
    date:         "2024",
    credentialId: null,
    link:         null,
    image:        null,
    skills:       ["Kotlin", "Android"],
  },
  {
    title:        "Flutter & Dart — Complete Guide",
    issuer:       "Udemy",
    date:         "2024",
    credentialId: null,
    link:         null,
    image:        null,
    skills:       ["Flutter", "Dart"],
  },
]
