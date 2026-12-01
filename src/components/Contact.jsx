import { useState } from 'react'
import { profile } from '../data/profile'
import { Reveal, SectionHeader, GithubIcon, LinkedinIcon, MailIcon, ArrowIcon } from './ui'

function Contact() {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard blocked — the mailto link still works */ }
  }

  const channels = [
    { label: 'GitHub',   value: profile.github.replace(/^https?:\/\//, ''),   href: profile.github,   Icon: GithubIcon   },
    { label: 'LinkedIn', value: profile.linkedin.replace(/^https?:\/\//, ''), href: profile.linkedin, Icon: LinkedinIcon },
  ]

  return (
    <section id="contact" className="px-5 pb-10 pt-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeader
          index="03"
          label="contact"
          title="Get in touch."
          subtitle="Always happy to talk security, swap notes on a CTF, or hear about cybersecurity opportunities."
        />

        <Reveal className="relative isolate overflow-hidden rounded-3xl border border-gray-200 bg-white p-8 sm:p-12 dark:border-white/[0.07] dark:bg-ink-900">
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
          <div className="grid-bg pointer-events-none absolute inset-0 -z-10 opacity-60" />

          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="font-mono text-sm text-accent-600 dark:text-accent-400">$ ./send_message.sh</p>
              <h3 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
                Want to talk security?
              </h3>
              <p className="mt-3 max-w-md text-gray-500 dark:text-zinc-400">
                My inbox is always open. I usually reply within 24 hours.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a href={`mailto:${profile.email}`} className="btn-primary">
                  <MailIcon className="h-4 w-4" /> Say hello
                </a>
                <button onClick={copyEmail} className="btn-ghost font-mono !font-normal">
                  {copied ? '✓ copied!' : profile.email}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {channels.map(({ label, value, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 transition hover:border-accent-500/50 dark:border-white/[0.07] dark:bg-white/[0.02]"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-gray-700 shadow-sm dark:bg-white/5 dark:text-zinc-200">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-gray-400 dark:text-zinc-500">{label}</span>
                    <span className="block truncate text-sm font-medium text-gray-900 dark:text-white">{value}</span>
                  </span>
                  <ArrowIcon className="h-4 w-4 text-gray-300 transition group-hover:translate-x-1 group-hover:text-accent-500 dark:text-zinc-600" />
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        {/* FOOTER */}
        <footer className="mt-16 border-t border-gray-200 pt-6 text-center text-sm text-gray-400 dark:border-white/[0.06] dark:text-zinc-500">
          © {new Date().getFullYear()} {profile.name}
        </footer>
      </div>
    </section>
  )
}

export default Contact
