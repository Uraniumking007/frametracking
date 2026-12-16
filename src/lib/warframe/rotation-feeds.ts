import {getText} from './http'

export async function fetchBrowseArbitrationSchedule() {
  try {
    const txt = await getText('/data/arbys.txt')

    return txt
  } catch {
    return ''
  }
}

export async function fetchBrowseSteelPathIncursions() {
  try {
    const txt = await getText(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/supplementals/sp-incursions.txt',
    )

    return txt
  } catch {
    return ''
  }
}

// Only today's Steel Path incursions (best-effort filter)
export async function fetchBrowseSteelPathIncursionsToday() {
  try {
    const txt = await getText(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/supplementals/sp-incursions.txt',
    )

    const lines = (txt || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    // Prefer entries explicitly marked as "Now"
    const nowLines = lines.filter((l) => /^now\b/i.test(l))

    if (nowLines.length) return nowLines.join('\n')

    // Otherwise, keep entries whose timestamp falls on today's date (UTC)
    const today = new Date()
    const y = today.getUTCFullYear()
    const m = today.getUTCMonth()
    const d = today.getUTCDate()

    const todays = lines.filter((l) => {
      const parts = l.split(',')

      if (parts.length < 2) return false
      const ts = Number(parts[0]) * 1000

      if (!Number.isFinite(ts)) return false
      const dt = new Date(ts)

      return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m &&
        dt.getUTCDate() === d
      )
    })

    return todays.join('\n')
  } catch {
    return ''
  }
}

export * from './world/feeds'
