import {z} from 'zod'

// Faction and region resolution utilities
// Cache for export data
let factionsCache: any = null
let regionsCache: any = null

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)

  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)

  return res.json()
}

export async function fetchExportFactions() {
  if (factionsCache) return factionsCache
  factionsCache = await getJson<any>(
    'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/ExportFactions.json',
  )

  return factionsCache
}

export async function fetchExportRegions() {
  if (regionsCache) return regionsCache
  regionsCache = await getJson<any>(
    'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/ExportRegions.json',
  )

  return regionsCache
}

// Best-effort resolver to map a node code (e.g. SolNode450) to a faction label using
// ExportRegions + ExportFactions. Falls back to undefined if not found.
export async function resolveFactionForNode(
  nodeCode?: string,
): Promise<string | undefined> {
  if (!nodeCode) return undefined
  const regions = await fetchExportRegions()
  const factions = await fetchExportFactions()

  const getFactionName = (idxOrKey: any): string | undefined => {
    try {
      if (Number.isInteger(idxOrKey)) {
        const entry = Array.isArray(factions)
          ? factions[idxOrKey]
          : factions?.[idxOrKey]

        return entry?.name || entry?.label || entry?.locName || undefined
      }

      if (z.string().safeParse(idxOrKey).success) {
        const byKey = factions?.[idxOrKey]

        return byKey?.name || byKey?.label || byKey?.locName || idxOrKey
      }
    } catch {}

    return undefined
  }

  const checkEntry = (entry: any): string | undefined => {
    if (!entry || !(entry instanceof Object)) return undefined

    // Direct mappings by known fields
    if (
      z.string().safeParse(entry.nodeCode).success &&
      entry.nodeCode.toLowerCase() === String(nodeCode).toLowerCase()
    ) {
      return getFactionName(entry.faction ?? entry.factionIndex)
    }

    // Arrays of node codes
    for (const key of Object.keys(entry)) {
      const val = entry[key]

      if (Array.isArray(val)) {
        if (
          val.some(
            (v) => String(v).toLowerCase() === String(nodeCode).toLowerCase(),
          )
        ) {
          return getFactionName(entry.faction ?? entry.factionIndex)
        }
      }

      if (z.string().safeParse(val).success) {
        if (val.toLowerCase() === String(nodeCode).toLowerCase()) {
          return getFactionName(entry.faction ?? entry.factionIndex)
        }
      }
    }

    return undefined
  }

  // Regions could be an array or object. Traverse shallowly.
  try {
    if (Array.isArray(regions)) {
      for (const r of regions) {
        const name = checkEntry(r)

        if (name) return name
      }
    } else if (regions && regions instanceof Object) {
      for (const k of Object.keys(regions)) {
        const name = checkEntry(regions[k])

        if (name) return name
      }
    }
  } catch {}

  return undefined
}

export async function resolveFactionLabel(
  faction?: string,
): Promise<string | undefined> {
  if (!faction) return undefined
  const cleanedFaction = faction.replace(/\d+/g, '')

  try {
    const res = await fetch(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/refs/heads/senpai/ExportFactions.json',
    )

    if (!res.ok) return cleanedFaction

    const factions: Record<string, { index: number; name: string }> =
      await res.json()

    for (const [key, value] of Object.entries(factions)) {
      if (value.name.includes(cleanedFaction)) {
        return key.replace(/^fc_/i, '')
      }
    }

    return cleanedFaction.replace(/[^a-z]/gi, '')
  } catch {
    return cleanedFaction
  }
}
