import { education }  from '../data/education'
import { experience } from '../data/experience'
import { Reveal, SectionHeader } from './ui'
import { duration } from '../lib/duration'

// Lines typed as "- point" in a description are shown as bullets too
function splitDescription(description = '') {
  const lines = description.split('\n').map((l) => l.trim()).filter(Boolean)
  const text = [], bullets = []
  for (const line of lines) {
    if (/^[-•*]\s+/.test(line)) bullets.push(line.replace(/^[-•*]\s+/, ''))
    else if (bullets.length) bullets[bullets.length - 1] += ' ' + line // wrapped line of the last point
    else text.push(line)
  }
  return { text: text.join(' '), bullets }
}

// "Label: details" → bold label, normal details
function Bullet({ children }) {
  const at = children.indexOf(': ')
  const hasLabel = at > 0 && at < 60
  return (
    <li className="flex gap-3">
      <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" />
      <span>
        {hasLabel && <span className="font-medium text-gray-800 dark:text-zinc-200">{children.slice(0, at)}: </span>}
        {hasLabel ? children.slice(at + 2) : children}
      </span>
    </li>
  )
}

// Reusable row — used for both Experience and Education items
function TimelineItem({ logo, logoColor, title, current, subtitle, achievement, description, highlights, tags, start, end, delay }) {
  const desc = splitDescription(description || '')
  const points = [...desc.bullets, ...(highlights || [])]
  return (
    <Reveal delay={delay} className="relative pb-8 pl-14 last:pb-0">
      {/* LOGO — sits on the vertical line */}
      <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-white/10 dark:bg-ink-850">
        {logo ? (
          <img src={logo} alt="" className="h-full w-full object-contain p-1" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: logoColor || '#10b981' }}>
            {title.charAt(0)}
          </span>
        )}
      </div>

      <div className="card p-5 transition hover:border-accent-500/30">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h4 className="font-display font-semibold text-gray-900 dark:text-white">{title}</h4>
          <span className="font-mono text-xs text-gray-400 dark:text-zinc-500">{duration(start, end)}</span>
        </div>

        <p className="mt-1 text-sm text-gray-600 dark:text-zinc-300">{subtitle}</p>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-gray-400 dark:text-zinc-500">{start} – {end}</span>
          {current && (
            <span className="rounded-full bg-accent-500/15 px-2 py-0.5 font-medium text-accent-700 dark:text-accent-300">Current</span>
          )}
          {achievement && (
            <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-medium text-amber-700 dark:text-amber-300">★ {achievement}</span>
          )}
        </div>

        {desc.text && <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-zinc-400">{desc.text}</p>}

        {points.length > 0 && (
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-gray-500 dark:text-zinc-400">
            {points.map((h, i) => <Bullet key={i}>{h}</Bullet>)}
          </ul>
        )}

        {tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
        )}
      </div>
    </Reveal>
  )
}

function Timeline({ heading, children }) {
  return (
    <div>
      <p className="mb-6 font-display text-lg font-semibold text-gray-900 dark:text-white">{heading}</p>
      <div className="relative">
        <div className="absolute bottom-2 left-5 top-2 w-px bg-gradient-to-b from-accent-500/60 via-gray-200 to-transparent dark:via-white/10" />
        {children}
      </div>
    </div>
  )
}

function Education() {
  return (
    <section id="education" className="border-y border-gray-200 bg-white px-5 py-24 sm:px-6 dark:border-white/[0.05] dark:bg-ink-900/40">
      <div className="mx-auto max-w-6xl">
        <SectionHeader index="02" label="background" title="Experience & Education" />

        <div className="grid gap-14 lg:grid-cols-2 lg:gap-10">
          <Timeline heading="Experience">
            {experience.map((item, i) => (
              <TimelineItem
                key={item.company + item.role}
                delay={i * 80}
                logo={item.logo}
                logoColor={item.logoColor}
                title={item.company}
                current={item.current}
                subtitle={item.role}
                description={item.description}
                highlights={item.highlights}
                start={item.startDate}
                end={item.endDate}
              />
            ))}
          </Timeline>

          <Timeline heading="Education & Training">
            {education.map((item, i) => (
              <TimelineItem
                key={item.institution + item.degree}
                delay={i * 80}
                logo={item.logo}
                logoColor={item.logoColor}
                title={item.institution}
                current={item.current}
                subtitle={item.degree}
                achievement={item.achievement}
                description={item.description}
                tags={item.tags}
                start={item.startDate}
                end={item.endDate}
              />
            ))}
          </Timeline>
        </div>
      </div>
    </section>
  )
}

export default Education
