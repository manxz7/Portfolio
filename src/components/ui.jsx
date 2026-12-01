import { useEffect, useRef } from 'react'

// ─────────────────────────────────────────
// Reveal — fades children in when scrolled into view
// ─────────────────────────────────────────
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible')
          observer.disconnect()
        }
      },
      { threshold: 0.12 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Tag ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

// ─────────────────────────────────────────
// SectionHeader — "// 02. portfolio" + title + optional subtitle
// ─────────────────────────────────────────
export function SectionHeader({ index, label, title, subtitle, center = false }) {
  return (
    <Reveal className={`mb-12 ${center ? 'text-center' : ''}`}>
      <p className="eyebrow mb-3">
        <span className="opacity-60">// {index}.</span> {label}
      </p>
      <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl dark:text-white">{title}</h2>
      {subtitle && (
        <p className={`mt-3 max-w-2xl text-gray-500 dark:text-zinc-400 ${center ? 'mx-auto' : ''}`}>{subtitle}</p>
      )}
    </Reveal>
  )
}

// ─────────────────────────────────────────
// Icons
// ─────────────────────────────────────────
export const GithubIcon = (props) => (
  <svg fill="currentColor" viewBox="0 0 24 24" {...props}><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"/></svg>
)

export const LinkedinIcon = (props) => (
  <svg fill="currentColor" viewBox="0 0 24 24" {...props}><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
)

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', viewBox: '0 0 24 24' }

export const MailIcon     = (p) => <svg {...stroke} {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
export const ArrowIcon    = (p) => <svg {...stroke} {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>
export const ExternalIcon = (p) => <svg {...stroke} {...p}><path d="M14 4h6v6M10 14 20 4M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>
export const DownloadIcon = (p) => <svg {...stroke} {...p}><path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/></svg>
export const PinIcon      = (p) => <svg {...stroke} {...p}><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
export const ShieldIcon   = (p) => <svg {...stroke} {...p}><path d="M12 3 4 6v6c0 5 3.4 8.5 8 9 4.6-.5 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/></svg>
export const GlobeIcon    = (p) => <svg {...stroke} {...p}><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>
export const ChipIcon     = (p) => <svg {...stroke} {...p}><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>
export const PhoneIcon    = (p) => <svg {...stroke} {...p}><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>
export const AwardIcon    = (p) => <svg {...stroke} {...p}><circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/></svg>
export const CloseIcon    = (p) => <svg {...stroke} {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>
export const SunIcon      = (p) => <svg {...stroke} {...p}><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
export const MoonIcon     = (p) => <svg {...stroke} {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>
export const MenuIcon     = (p) => <svg {...stroke} {...p}><path d="M4 7h16M4 12h16M4 17h16"/></svg>

// Site logo — shield + terminal prompt. Keep in sync with public/favicon.svg
export const LogoMark = (p) => (
  <svg viewBox="13 7 38 50" aria-hidden="true" {...p}>
    <path d="M32 7 51 14v16c0 12-8 21-19 27C21 51 13 42 13 30V14z" fill="#10b981" />
    <path d="m23 23 7 7-7 7M33 38h9" fill="none" stroke="#07090d" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
