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

export const projects = [
  {
    title:       "Network Vulnerability Scanner",
    description: "A Python-based tool that scans a target network for open ports, running services, and known CVE vulnerabilities.",
    category:    "Cybersecurity · Tools",
    type:        "security",
    tags:        ["Python", "Nmap", "Kali Linux"],
    image:       null,
    github:      "https://github.com/hilmanxz",
    demo:        null,
    featured:    true,
  },
  {
    title:       "CTF Write-up Platform",
    description: "A Flutter app for documenting and sharing Capture The Flag challenge write-ups with markdown support.",
    category:    "Mobile · Flutter",
    type:        "mobile",
    tags:        ["Flutter", "Dart", "Firebase"],
    image:       null,
    github:      "https://github.com/hilmanxz",
    demo:        null,
    featured:    true,
  },
  {
    title:       "Secure Chat App",
    description: "End-to-end encrypted Android messaging app using AES-256 to explore secure communication protocols.",
    category:    "Mobile · Android",
    type:        "mobile",
    tags:        ["Kotlin", "Android", "AES-256"],
    image:       null,
    github:      "https://github.com/hilmanxz",
    demo:        null,
  },
  {
    title:       "Phishing Detection Extension",
    description: "Browser extension that analyzes URLs and page content in real time to detect phishing attempts.",
    category:    "Cybersecurity · Web",
    type:        "security",
    tags:        ["JavaScript", "Browser Extension", "API"],
    image:       null,
    github:      "https://github.com/hilmanxz",
    demo:        null,
  },
  {
    title:       "Password Strength Analyzer",
    description: "CLI tool that rates passwords against common attack patterns, dictionary attacks, and entropy.",
    category:    "Cybersecurity · CLI",
    type:        "security",
    tags:        ["Python", "Cryptography", "CLI"],
    image:       null,
    github:      "https://github.com/hilmanxz",
    demo:        null,
  },
  {
    title:       "Expense Tracker App",
    description: "Cross-platform app for tracking personal expenses with charts, category filters, and local persistence.",
    category:    "Mobile · Flutter",
    type:        "mobile",
    tags:        ["Flutter", "SQLite", "Charts"],
    image:       null,
    github:      "https://github.com/hilmanxz",
    demo:        null,
  },
]
