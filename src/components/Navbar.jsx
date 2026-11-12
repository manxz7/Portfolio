import { useState, useEffect } from 'react'
import { profile } from '../data/profile'
import { SunIcon, MoonIcon, MenuIcon, CloseIcon, DownloadIcon } from './ui'

const links = [
  { label: 'About',      href: '#about'     },
  { label: 'Portfolio',  href: '#portfolio' },
  { label: 'Experience', href: '#education' },
  { label: 'Contact',    href: '#contact'   },
]

function Navbar({ isDark, onToggle }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen]         = useState(false)
  const [active, setActive]     = useState('#about')

  // Solid background once the user scrolls past the top
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Highlight the link of the section currently on screen
  useEffect(() => {
    const sections = links.map(l => document.querySelector(l.href)).filter(Boolean)
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(e => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    sections.forEach(s => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? 'border-b border-gray-200/80 bg-white/80 backdrop-blur-xl dark:border-white/[0.06] dark:bg-ink-950/75'
          : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6">

        {/* LEFT — Logo */}
        <a href="#about" className="group flex items-center gap-2.5 font-mono text-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500 font-bold text-ink-950 transition group-hover:rotate-6">
            H
          </span>
          <span className="font-medium text-gray-900 dark:text-white">
            hilman<span className="text-accent-600 dark:text-accent-400">.sec</span>
          </span>
        </a>

        {/* CENTER — Nav links */}
        <ul className="hidden items-center gap-1 rounded-full border border-gray-200 bg-white/60 p-1 md:flex dark:border-white/[0.08] dark:bg-white/[0.03]">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className={`block rounded-full px-4 py-1.5 text-sm transition-colors ${
                  active === link.href
                    ? 'bg-gray-900 text-white dark:bg-white/10 dark:text-white'
                    : 'text-gray-500 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* RIGHT — Actions */}
        <div className="flex items-center gap-2">
          {profile.resume && (
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-600 transition hover:text-gray-900 sm:flex dark:text-zinc-300 dark:hover:text-white"
            >
              Resume <DownloadIcon className="h-4 w-4" />
            </a>
          )}

          <button
            onClick={onToggle}
            aria-label="Toggle theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:text-gray-900 dark:border-white/10 dark:text-zinc-400 dark:hover:text-white"
          >
            {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
          </button>

          <a href="#contact" className="hidden rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-ink-950 transition hover:bg-accent-400 sm:block">
            Let's talk
          </a>

          <button
            onClick={() => setOpen(o => !o)}
            aria-label="Open menu"
            aria-expanded={open}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 md:hidden dark:border-white/10 dark:text-zinc-300"
          >
            {open ? <CloseIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {open && (
        <ul className="flex flex-col gap-1 px-5 pb-5 md:hidden">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-gray-700 hover:bg-gray-100 dark:text-zinc-200 dark:hover:bg-white/5"
              >
                {link.label}
              </a>
            </li>
          ))}
          {profile.resume && (
            <li>
              <a href={profile.resume} className="block rounded-lg px-3 py-2.5 text-gray-700 hover:bg-gray-100 dark:text-zinc-200 dark:hover:bg-white/5">
                Resume
              </a>
            </li>
          )}
        </ul>
      )}
    </header>
  )
}

export default Navbar
