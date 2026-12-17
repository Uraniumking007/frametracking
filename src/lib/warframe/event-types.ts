import type { WarframeDate } from './mission/types'

/**
 * Event reward structure
 */
export interface EventReward {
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
}

/**
 * Event data structure
 */
export interface Event {
  _id?: { $oid: string }
  id?: string
  Desc?: string
  ToolTip?: string
  description?: string
  tooltip?: string
  Node?: string
  faction?: string
  Reward?: EventReward
  InterimRewards?: Array<EventReward>
  Activation?: WarframeDate
  Expiry?: WarframeDate
  // Resolved fields (added server-side)
  resolvedDescription?: string
  resolvedLocation?: string
  resolvedFaction?: string
  resolvedRewards?: string[]
}

/**
 * Invasion reward structure
 */
export interface InvasionReward {
  countedItems?: Array<{
    ItemCount?: number
    count?: number
    quantity?: number
    qty?: number
    ItemType?: string
    type?: string
    _id?: string
    item?: string
    name?: string
  }>
}

/**
 * Invasion data structure
 */
export interface Invasion {
  _id?: { $oid: string }
  id?: string
  Node?: string
  node?: string
  Faction?: string
  attackerFaction?: string
  DefenderFaction?: string
  defenderFaction?: string
  AttackerReward?: InvasionReward
  attackerReward?: InvasionReward
  DefenderReward?: InvasionReward
  defenderReward?: InvasionReward
  Activation?: WarframeDate
  Expiry?: WarframeDate
  Count?: number
  Goal?: number
  Completed?: boolean
  // Resolved fields (added server-side)
  resolvedNodeLabel?: string
  resolvedAttackerFaction?: string
  resolvedDefenderFaction?: string
  resolvedRewardText?: string
  attackerRewardText?: string
  defenderRewardText?: string
}
