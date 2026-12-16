/**
 * Type definitions for Warframe API responses
 * These types ensure type safety across the application
 */

/**
 * Base date structure used in Warframe API responses
 */
export interface WarframeDate {
  $date: {
    $numberLong: string
  }
}

/**
 * Alert reward structure
 */
export interface AlertReward {
  items?: string[]
  countedItems?: Array<{
    type?: string
    _id?: string
    item?: string
    name?: string
    count?: number
    quantity?: number
    qty?: number
  }>
  itemString?: string
  asString?: string
  credits?: number
}

/**
 * Mission information structure
 */
export interface MissionInfo {
  location?: string
  Node?: string
  missionType: string
  missionReward?: AlertReward
  description?: string
  faction?: string
}

/**
 * Alert data structure (from API response)
 */
export interface Alert {
  id: string
  MissionInfo: MissionInfo
  Expiry?: WarframeDate
  ExpiryTime?: number
  Expiration?: number
  ExpiryDate?: number
  Node?: string
  // Resolved fields (added server-side)
  resolvedDescription?: string
  resolvedNodeLabel?: string
  resolvedFaction?: string
  resolvedRewards?: string[]
}

/**
 * Fissure data structure
 */
export interface Fissure {
  id?: string
  node: string
  resolvedNodeLabel?: string
  tier: string
  missionType?: string
  expiry: string | number
  timeLeft?: string
  Modifier?: string
  MissionType?: string
  Expiry?: WarframeDate
  Hard?: boolean
  hard?: boolean
}
