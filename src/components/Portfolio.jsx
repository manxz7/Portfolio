import { useState, useEffect } from 'react'
import { projects }     from '../data/projects'
import { certificates } from '../data/certificates'
import { techStack }    from '../data/techstack'
import { Reveal, SectionHeader, GithubIcon, ExternalIcon, ShieldIcon, PhoneIcon, GlobeIcon, ChipIcon, AwardIcon, CloseIcon } from './ui'

import {
  SiFlutter, SiKotlin, SiAndroid, SiAndroidstudio, SiDart, SiReact, SiFirebase, SiSwift,
  SiKalilinux, SiLinux, SiUbuntu, SiPython, SiGnubash, SiWireshark, SiBurpsuite, SiMetasploit, SiOwasp,
  SiJavascript, SiOpenjdk, SiC, SiCplusplus, SiPhp, SiHtml5, SiCss,
  SiBootstrap, SiLaravel, SiYii, SiFastapi, SiFlask, SiApachetomcat, SiPaddlepaddle,
  SiGooglegemini, SiTensorflow, SiMediapipe,
  SiMysql, SiPostgresql, SiMongodb, SiSupabase, SiNginx, SiNvidia,
  SiGit, SiGithub, SiDocker, SiPostman, SiTryhackme, SiHackthebox,
} from 'react-icons/si'
import {
  TbApi, TbPlugConnected, TbShieldLock, TbBrain, TbScanEye, TbScan, TbTags, TbTerminal2,
  TbCloudUpload, TbRadar2, TbBug, TbFingerprint, TbAtom, TbSword, TbShieldSearch, TbActivity,
  TbTargetArrow, TbShieldCheck, TbCertificate, TbPlug, TbDatabaseExclamation, TbFileCode,
  TbCpu, TbServer, TbWorldSearch,
} from 'react-icons/tb'

// Tech name (from data/techstack.json) → icon component.
// Brand logos (Si*) where one exists, otherwise a matching glyph (Tb*).
// A name that isn't listed here shows a 2-letter badge instead.
const iconMap = {
  // languages
  "Dart": SiDart, "Java": SiOpenjdk, "Python": SiPython, "PHP": SiPhp, "C": SiC, "C++": SiCplusplus,
  "C / C++": SiCplusplus, "HTML": SiHtml5, "CSS": SiCss, "JavaScript": SiJavascript,
  "Kotlin": SiKotlin, "Swift": SiSwift, "Bash": SiGnubash,
  // web
  "React": SiReact, "React Native": SiReact, "Bootstrap": SiBootstrap, "Laravel": SiLaravel, "Yii 2": SiYii, "Yii2": SiYii,
  "REST API Design": TbApi, "API Integration": TbPlugConnected, "Backend Security": TbShieldLock,
  // frameworks & tools
  "Flutter": SiFlutter, "Android": SiAndroid, "Android Studio": SiAndroidstudio, "FastAPI": SiFastapi, "Flask": SiFlask,
  "JSP": TbFileCode, "Apache Tomcat": SiApachetomcat, "Laragon": TbServer, "Docker": SiDocker, "Docker Compose": SiDocker,
  "PaddleOCR": SiPaddlepaddle, "LM Studio": TbCpu, "Git": SiGit, "GitHub": SiGithub, "Postman": SiPostman,
  // AI / ML
  "Google Gemini AI SDK": SiGooglegemini, "LLMs": TbBrain, "Vision LLMs": TbScanEye, "OCR (PaddleOCR)": TbScan,
  "Named Entity Recognition (NER)": TbTags, "TensorFlow Lite": SiTensorflow, "MediaPipe": SiMediapipe,
  // databases
  "MySQL": SiMysql, "PostgreSQL": SiPostgresql, "MongoDB": SiMongodb, "Supabase": SiSupabase, "Firebase": SiFirebase,
  // devops
  "Linux": SiLinux, "Linux OS (Ubuntu)": SiUbuntu, "Linux Server Administration": SiLinux, "SSH/SCP": TbTerminal2,
  "API Deployment": TbCloudUpload, "Nginx Reverse Proxy": SiNginx, "NVIDIA DGX Server": SiNvidia,
  // security
  "Kali Linux": SiKalilinux, "Wireshark": SiWireshark, "Nmap": TbWorldSearch, "Burp Suite": SiBurpsuite,
  "Metasploit": SiMetasploit, "SQLMap": TbDatabaseExclamation, "Nessus": TbRadar2, "Nuclei": TbAtom, "Katana": TbSword,
  "Wazuh SIEM": TbShieldSearch, "Wazuh": TbShieldSearch, "Sysmon": TbActivity, "Malware Behavioral Analysis": TbBug,
  "IoC Extraction": TbFingerprint, "OWASP": SiOwasp, "Netcat": TbPlug, "TryHackMe": SiTryhackme, "Hack The Box": SiHackthebox,
  // frameworks & compliance
  "MITRE ATT&CK Framework": TbTargetArrow, "NIST Cybersecurity Framework (NIST CSF)": TbShieldCheck,
  "ISO/IEC 27001:2022 (ISMS & Monitoring Controls)": TbCertificate,
}

// ─────────────────────────────────────────
// TAB: PROJECTS
// ─────────────────────────────────────────
// project.type → cover look. Add a type here and to the "type" options in src/admin/Admin.jsx
// (class names are written out in full so Tailwind keeps them in the build)
const COVER_LOOKS = {
  security: { Icon: ShieldIcon, ext: 'sh',  bg: 'from-emerald-500/25 via-emerald-500/5 to-transparent', icon: 'text-emerald-500/70' },
  web:      { Icon: GlobeIcon,  ext: 'web', bg: 'from-violet-500/25 via-indigo-500/5 to-transparent',  icon: 'text-violet-500/70' },
  mobile:   { Icon: PhoneIcon,  ext: 'app', bg: 'from-cyan-500/25 via-sky-500/5 to-transparent',       icon: 'text-cyan-500/70' },
  ai:       { Icon: ChipIcon,   ext: 'ai',  bg: 'from-amber-500/25 via-orange-500/5 to-transparent',   icon: 'text-amber-500/70' },
}

function ProjectCover({ project }) {
  if (project.image) {
    return <img src={project.image} alt={project.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
  }
  // Generated cover when there's no screenshot yet — look picked by project.type
  const look = COVER_LOOKS[project.type] || COVER_LOOKS.security
  const Icon = look.Icon
  return (
    <div className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${look.bg}`}>
      <div className="grid-bg absolute inset-0 opacity-70 [mask-image:none]" />
      <Icon className={`relative h-14 w-14 transition duration-500 group-hover:scale-110 ${look.icon}`} />
      <span className="absolute bottom-3 right-4 font-mono text-[10px] text-gray-400 dark:text-zinc-600">
        {project.tags[0]?.toLowerCase()}.{look.ext}
      </span>
    </div>
  )
}

function ProjectsTab() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <Reveal
          key={project.title}
          delay={(index % 3) * 80}
          as="article"
          className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-accent-500/40 hover:shadow-xl hover:shadow-accent-500/5"
        >
          <div className="relative h-44 border-b border-gray-100 bg-gray-50 dark:border-white/[0.06] dark:bg-ink-850">
            <ProjectCover project={project} />
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-gray-700 backdrop-blur dark:bg-ink-950/70 dark:text-zinc-200">
              {project.category}
            </span>
            {project.featured && (
              <span className="absolute right-3 top-3 rounded-full bg-accent-500 px-2.5 py-1 text-[11px] font-semibold text-ink-950">
                Featured
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col p-5">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{project.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-500 dark:text-zinc-400">{project.description}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.tags.map((tag) => <span key={tag} className="chip">{tag}</span>)}
            </div>

            {(project.github || project.demo) && (
              <div className="mt-5 flex gap-4 border-t border-gray-100 pt-4 text-sm dark:border-white/[0.06]">
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-gray-600 transition hover:text-accent-600 dark:text-zinc-300 dark:hover:text-accent-400">
                    <GithubIcon className="h-4 w-4" /> Code
                  </a>
                )}
                {project.demo && (
                  <a href={project.demo} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-gray-600 transition hover:text-accent-600 dark:text-zinc-300 dark:hover:text-accent-400">
                    <ExternalIcon className="h-4 w-4" /> Live demo
                  </a>
                )}
              </div>
            )}
          </div>
        </Reveal>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────
// TAB: CERTIFICATES
// ─────────────────────────────────────────
function Lightbox({ cert, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div onClick={onClose} className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-950/85 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={cert.title}>
      <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-4xl">
        <button onClick={onClose} aria-label="Close" className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20">
          <CloseIcon className="h-5 w-5" />
        </button>
        <img src={cert.image} alt={cert.title} className="max-h-[80vh] w-full rounded-xl object-contain" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-white/80">
          <span><b className="text-white">{cert.title}</b> · {cert.issuer}</span>
          {cert.link && (
            <a href={cert.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-accent-300 hover:underline">
              Verify <ExternalIcon className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

function CertificatesTab() {
  const [open, setOpen] = useState(null)

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {certificates.map((cert, index) => (
          <Reveal key={cert.title} delay={(index % 2) * 80} className="card group flex gap-5 p-4 transition hover:border-accent-500/40">
            <button
              type="button"
              disabled={!cert.image}
              onClick={() => setOpen(cert)}
              aria-label={cert.image ? `View ${cert.title}` : undefined}
              className="relative h-24 w-32 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 enabled:cursor-zoom-in dark:border-white/[0.07] dark:bg-ink-850"
            >
              {cert.image ? (
                <img src={cert.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-amber-400/15 to-transparent">
                  <AwardIcon className="h-8 w-8 text-amber-500/80" />
                  <span className="px-2 text-center text-[10px] font-medium leading-tight text-gray-500 dark:text-zinc-400">{cert.issuer}</span>
                </div>
              )}
            </button>

            <div className="min-w-0 flex-1 py-0.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-snug text-gray-900 dark:text-white">{cert.title}</h3>
                <span className="flex-shrink-0 font-mono text-xs text-gray-400 dark:text-zinc-500">{cert.date}</span>
              </div>
              <p className="mt-0.5 text-sm text-gray-500 dark:text-zinc-400">{cert.issuer}</p>
              {cert.credentialId && (
                <p className="mt-0.5 truncate font-mono text-[11px] text-gray-400 dark:text-zinc-500">ID: {cert.credentialId}</p>
              )}

              {cert.skills?.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {cert.skills.map((s) => <span key={s} className="chip">{s}</span>)}
                </div>
              )}

              {cert.link && (
                <a href={cert.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent-600 hover:underline dark:text-accent-400">
                  Verify credential <ExternalIcon className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </Reveal>
        ))}
      </div>

      {open && <Lightbox cert={open} onClose={() => setOpen(null)} />}
    </>
  )
}

// ─────────────────────────────────────────
// TAB: TECH STACK
// ─────────────────────────────────────────
function TechStackTab() {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {techStack.map((group, groupIndex) => (
        <Reveal key={group.category} delay={(groupIndex % 2) * 80} className="card p-6">
          <p className="eyebrow mb-5">{group.category}</p>
          <div className="flex flex-wrap gap-2.5">
            {group.items.map((tech) => {
              const Icon = iconMap[tech.name]
              return (
                <div
                  key={tech.name}
                  className="group flex items-center gap-2.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 transition hover:-translate-y-0.5 hover:border-gray-300 dark:border-white/[0.07] dark:bg-white/[0.02] dark:hover:border-white/20"
                >
                  {Icon ? (
                    <Icon className="text-xl" style={{ color: tech.color }} />
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold text-black" style={{ backgroundColor: tech.color }}>
                      {tech.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="text-sm text-gray-700 dark:text-zinc-300">{tech.name}</span>
                </div>
              )
            })}
          </div>
        </Reveal>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────
// MAIN PORTFOLIO SECTION
// ─────────────────────────────────────────
function Portfolio() {
  const [activeTab, setActiveTab] = useState('projects')

  const tabs = [
    { id: 'projects',     label: 'Projects',     count: projects.length     },
    { id: 'certificates', label: 'Certificates', count: certificates.length },
    { id: 'techstack',    label: 'Tech Stack',   count: null                },
  ]

  return (
    <section id="portfolio" className="px-5 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="01"
          label="portfolio"
          title="Things I've built & earned"
          subtitle="Security tools, mobile apps, and the certifications behind them."
        />

        <div className="mb-10 flex overflow-x-auto">
          <div role="tablist" className="inline-flex gap-1 rounded-xl border border-gray-200 bg-white p-1 dark:border-white/[0.07] dark:bg-ink-900">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-ink-950'
                    : 'text-gray-500 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
                {tab.count !== null && (
                  <span className={`rounded-md px-1.5 font-mono text-[11px] ${
                    activeTab === tab.id ? 'bg-white/20 dark:bg-ink-950/10' : 'bg-gray-100 dark:bg-white/5'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'projects'     && <ProjectsTab />}
        {activeTab === 'certificates' && <CertificatesTab />}
        {activeTab === 'techstack'    && <TechStackTab />}
      </div>
    </section>
  )
}

export default Portfolio
