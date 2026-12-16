import type { WarframeDate, Alert } from '../mission/types'
import type { Event, Invasion } from '../event-types'
import type { WorldStateSortie, WorldStateArchonHunt } from '../hunt-types'

/**
 * Arbitration data structure
 */
export interface Arbitration {
  _id?: { $oid: string }
  Activation?: WarframeDate
  Expiry?: WarframeDate
  node?: string
  type?: string
  enemy?: string
  // Resolved fields
  resolvedNodeLabel?: string
}

/**
 * Cycle data structure (Cetus, Vallis, Cambion)
 */
export interface Cycle {
  id: string
  state: string
  timeLeft: string
  expiry?: string
}

/**
 * Bounty data structure
 */
export interface Bounty {
  id: string
  rewardPool?: string[]
  locations?: string[]
  expiry?: string
}

/**
 * News item structure
 */
export interface NewsItem {
  id: string
  title: string
  eta?: string
  message?: string
  link?: string
  imageLink?: string
  priority?: boolean
  date?: string
  startDate?: string
  endDate?: string
}

/**
 * World State data structure (main API response)
 */
export interface WorldState {
  Alerts?: Alert[]
  Goals?: Event[]
  Invasions?: Invasion[]
  ActiveMissions?: Array<{
    Node?: string
    Modifier?: string
    MissionType?: string
    Expiry?: WarframeDate
    Hard?: boolean
    hard?: boolean
  }>
  Sorties?: WorldStateSortie[]
  LiteSorties?: WorldStateArchonHunt[]
  Arbitration?: Arbitration
}
