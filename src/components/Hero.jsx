import { useEffect, useState } from 'react'
import { profile }      from '../data/profile'
import { projects }     from '../data/projects'
import { certificates } from '../data/certificates'
import { experience }   from '../data/experience'
import { education }    from '../data/education'
import { GithubIcon, LinkedinIcon, MailIcon, ArrowIcon, PinIcon, ShieldIcon, AwardIcon } from './ui'

// Words cycled in the terminal line under the title
const ROLES = ['penetration tester', 'mobile developer', 'CTF player', 'security researcher']

function useTypewriter(words) {
  const [text, setText] = useState('')
  const [i, setI]       = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[i % words.length]
    const done = !deleting && text === word
    const empty = deleting && text === ''
    const delay = done ? 1600 : empty ? 300 : deleting ? 40 : 75

    const t = setTimeout(() => {
      if (done) setDeleting(true)
      else if (empty) { setDeleting(false); setI(n => n + 1) }
      else setText(word.slice(0, text.length + (deleting ? -1 : 1)))
    }, delay)
    return () => clearTimeout(t)
  }, [text, deleting, i, words])

  return text
}

function Hero() {
  const typed   = useTypewriter(ROLES)
  const current = experience.find(e => e.current)
  const honours = education.find(e => e.achievement)

  const stats = [
    { value: projects.length,     label: 'Projects'     },
    { value: certificates.length, label: 'Certificates' },
    { value: experience.length + education.length, label: 'Programs & roles' },
  ]

  return (
    <section id="about" className="relative isolate overflow-hidden px-5 pb-8 pt-32 sm:px-6 lg:pb-8 lg:pt-40">
      {/* Background: grid + glow */}
      <div className="grid-bg pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-accent-500/20 blur-[120px] dark:bg-accent-500/15" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.25fr_1fr]">

        {/* LEFT */}
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-3 py-1.5 text-xs font-medium text-accent-700 dark:text-accent-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-500" />
            </span>
            {profile.availability}
          </div>

          <h1 className="text-[2.6rem] font-bold leading-[1.05] text-gray-900 sm:text-6xl dark:text-white">
            Hi, I'm {profile.name.split(' ').slice(-1)}.
            <br />
            <span className="bg-gradient-to-r from-accent-500 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              {profile.tagline}
            </span>
          </h1>

          {/* Terminal line */}
          <p className="mt-6 font-mono text-sm text-gray-500 sm:text-base dark:text-zinc-400">
            <span className="text-accent-600 dark:text-accent-400">~/hilman</span>
            <span className="text-gray-400 dark:text-zinc-600"> $ </span>
            whoami → <span className="text-gray-900 dark:text-white">{typed}</span>
            <span className="ml-0.5 inline-block h-[1.1em] w-[0.55em] translate-y-[3px] animate-blink bg-accent-500" />
          </p>

          <p className="mt-5 max-w-xl leading-relaxed text-gray-600 dark:text-zinc-400">{profile.bio}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#portfolio" className="btn-primary">
              View my work <ArrowIcon className="h-4 w-4" />
            </a>
            <a href="#contact" className="btn-ghost">Contact me</a>
          </div>

          <div className="mt-8 flex items-center gap-5 text-gray-400 dark:text-zinc-500">
            <a href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="transition hover:text-gray-900 dark:hover:text-white">
              <GithubIcon className="h-5 w-5" />
            </a>
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="transition hover:text-gray-900 dark:hover:text-white">
              <LinkedinIcon className="h-5 w-5" />
            </a>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="transition hover:text-gray-900 dark:hover:text-white">
              <MailIcon className="h-5 w-5" />
            </a>
            <span className="h-4 w-px bg-gray-300 dark:bg-white/10" />
            <span className="flex items-center gap-1.5 text-sm">
              <PinIcon className="h-4 w-4" /> {profile.location}
            </span>
          </div>
        </div>

        {/* RIGHT — Photo card */}
        <div className="relative mx-auto w-full max-w-[340px] lg:mr-0">
          <div className="absolute -inset-px rounded-[28px] bg-gradient-to-br from-accent-400/70 via-transparent to-cyan-400/50" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[27px] bg-gray-200 dark:bg-ink-850">
            {profile.photo ? (
              <img src={profile.photo} alt={profile.name} className="h-full w-full object-cover object-top" />
            ) : (
              <div className="flex h-full items-center justify-center font-display text-7xl font-bold text-gray-400 dark:text-zinc-600">
                {profile.name.charAt(0)}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink-950/70 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 font-mono text-xs text-white/90">
              <p className="font-display text-lg font-semibold text-white">{profile.name}</p>
              <p className="text-white/70">{profile.role}</p>
            </div>
          </div>

          {/* Floating badges */}
          {current && (
            <div className="card absolute -left-10 top-[30%] hidden animate-float items-center gap-3 px-4 py-3 sm:flex dark:bg-ink-850/90 dark:backdrop-blur">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500/15 text-accent-600 dark:text-accent-400">
                <ShieldIcon className="h-5 w-5" />
              </span>
              <div className="text-xs">
                <p className="font-semibold text-gray-900 dark:text-white">{current.role}</p>
                <p className="text-gray-500 dark:text-zinc-400">@ {current.company}</p>
              </div>
            </div>
          )}
          {honours && (
            <div className="card absolute -right-6 bottom-[26%] hidden items-center gap-3 px-4 py-3 sm:flex dark:bg-ink-850/90 dark:backdrop-blur" style={{ animation: 'float 6s ease-in-out 1.5s infinite' }}>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400/15 text-amber-500">
                <AwardIcon className="h-5 w-5" />
              </span>
              <div className="text-xs">
                <p className="font-semibold text-gray-900 dark:text-white">{honours.achievement}</p>
                <p className="max-w-[150px] truncate text-gray-500 dark:text-zinc-400">{honours.institution.replace(/\s*\(.*\)/, '')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* STATS */}
      <div className="mx-auto mt-16 grid max-w-6xl grid-cols-3 divide-x divide-gray-200 rounded-2xl border border-gray-200 bg-white/60 backdrop-blur lg:mt-24 dark:divide-white/[0.07] dark:border-white/[0.07] dark:bg-white/[0.02]">
        {stats.map((s) => (
          <div key={s.label} className="px-4 py-5 text-center sm:py-6">
            <p className="font-display text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
              {s.value}<span className="text-accent-500">+</span>
            </p>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm dark:text-zinc-400">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Hero
