import {getJson, type Platform} from '../http'
import type {
  Fissure,
  SortieResponse,
  ArchonHuntResponse,
  Invasion,
  CyclesResponse,
} from '../types'

export async function fetchFissures(
  platform: Platform,
  type: 'normal' | 'steelPath' = 'normal',
): Promise<Fissure[]> {
  const rows = await getJson<Fissure[]>(
    `/api/warframe/fissures?platform=${platform}&type=${type}`,
  )

  const now = Date.now()

  return rows.map((row) => {
    const expiry = /^\d+$/.test(String(row.expiry))
      ? Number(row.expiry)
      : Date.parse(String(row.expiry))

    const remaining = expiry - now

    const timeLeft = !Number.isFinite(remaining)
      ? undefined
      : remaining <= 0
        ? 'Expired'
        : `${Math.floor(remaining / 60_000)}m ${Math.floor((remaining % 60_000) / 1_000)}s`

    return { ...row, timeLeft }
  })
}

export function sortFissuresByTier(
  fissures: Fissure[],
  showOmniFirst: boolean = false,
): Fissure[] {
  const defaultTierOrder = ['Lith', 'Neo', 'Meso', 'Axi', 'Requiem', 'Omnia']
  const omniFirstTierOrder = ['Omnia', 'Lith', 'Neo', 'Meso', 'Axi', 'Requiem']

  const tierOrder = showOmniFirst ? omniFirstTierOrder : defaultTierOrder

  const sortedFissures = [...fissures].sort((a, b) => {
    const aTier = a.tier || ''
    const bTier = b.tier || ''

    const aIndex = tierOrder.indexOf(aTier)
    const bIndex = tierOrder.indexOf(bTier)

    // If both tiers are in the order array, sort by their position
    if (aIndex !== -1 && bIndex !== -1) {
      const result = aIndex - bIndex

      return result
    }

    // If only one tier is in the order array, prioritize it
    if (aIndex !== -1) {
      return -1
    }

    if (bIndex !== -1) {
      return 1
    }

    // If neither tier is in the order array, sort alphabetically
    const result = aTier.localeCompare(bTier)

    return result
  })

  return sortedFissures
}

export async function fetchSortie(platform: Platform): Promise<SortieResponse> {
  return getJson<SortieResponse>(`/api/warframe/sortie?platform=${platform}`)
}

export async function fetchArchonHunt(
  platform: Platform,
): Promise<ArchonHuntResponse> {
  return getJson<ArchonHuntResponse>(
    `/api/warframe/archonHunt?platform=${platform}`,
  )
}

export async function fetchInvasions(platform: Platform): Promise<Invasion[]> {
  return getJson<Invasion[]>(`/api/warframe/invasions?platform=${platform}`)
}

export async function fetchCycles(platform: Platform): Promise<CyclesResponse> {
  return getJson<CyclesResponse>(`/api/warframe/cycles?platform=${platform}`)
}
