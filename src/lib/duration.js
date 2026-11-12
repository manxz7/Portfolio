// ─────────────────────────────────────────
// Duration — "Mar 2026" + "Present" → "7 mos"
// ─────────────────────────────────────────
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function parseMonth(str) {
  if (!str || /present/i.test(str)) return new Date()
  const [mon, year] = str.trim().split(/\s+/)
  const m = MONTHS.indexOf(mon.slice(0, 3).toLowerCase())
  return new Date(Number(year), m < 0 ? 0 : m)
}

export function duration(start, end) {
  const a = parseMonth(start)
  const b = parseMonth(end)
  const months = Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + 1)
  const y = Math.floor(months / 12)
  const m = months % 12
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ')
}
