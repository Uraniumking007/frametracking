import type { WarframeDate } from './mission/types'

/**
 * Sortie variant structure
 */
export interface SortieVariant {
  missionType: string
  modifierType: string
  node: string
  resolvedNodeLabel?: string
  tileset: string
}

/**
 * Sortie response structure
 */
export interface SortieResponse {
  boss: string
  faction: string
  eta: string
  variants: SortieVariant[]
}

/**
 * World State Sortie structure (raw API)
 */
export interface WorldStateSortie {
  _id: { $oid: string }
  Activation: WarframeDate
  Expiry: WarframeDate
  Reward: string
  Seed: number
  Boss: string
  ExtraDrops: unknown[]
  Variants: Array<{
    missionType: string
    modifierType: string
    node: string
    tileset: string
  }>
  Twitter: boolean
}

/**
 * Archon mission structure
 */
export interface ArchonMission {
  missionType: string
  node: string
  resolvedNodeLabel?: string
}

/**
 * Archon Hunt response structure
 */
export interface ArchonHuntResponse {
  boss: string
  eta: string
  missions: ArchonMission[]
}

/**
 * World State Archon Hunt structure (raw API)
 */
export interface WorldStateArchonHunt {
  _id: { $oid: string }
  Activation: WarframeDate
  Expiry: WarframeDate
  Reward: string
  Seed: number
  Boss: string
  Missions: ArchonMission[]
}
