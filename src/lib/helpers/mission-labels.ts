import { z } from 'zod'
// Utilities to resolve internal node codes like "SolNode64" to readable labels
// using WFCD's public worldstate data.

import { fetchDictionary } from './dict'

export function safeText(v: any): string | undefined {
  if (!v) return undefined

  for (const candidate of [v, v.value, v.type, v.enemy]) {
    const text = z.string().safeParse(candidate)

    if (text.success) return text.data
  }

  return undefined
}

export function formatArbitrationLine(
  type?: any,
  enemy?: any,
  nodeLabel?: string,
) {
  const parts: string[] = []
  const typeStr = safeText(type)
  const enemyStr = safeText(enemy)

  if (typeStr) parts.push(typeStr)

  if (enemyStr) parts.push(enemyStr)
  const prefix = parts.length ? parts.join(' - ') : undefined

  if (prefix && nodeLabel) return `${prefix} @ ${nodeLabel}`

  if (nodeLabel) return nodeLabel

  return prefix || 'Pending'
}

export function resolveMissionType(type: string): string {
  const missionTypes = new Map(Object.entries({
    MT_ARENA: 'Rathuum',
    MT_ARMAGEDDON: 'Void Armageddon',
    MT_ARTIFACT: 'Disruption',
    MT_ASSAULT: 'Assault',
    MT_ASSASSINATION: 'Assassination',
    MT_CAPTURE: 'Capture',
    MT_CORRUPTION: 'Void Flood',
    MT_DEFAULT: 'Unknown',
    MT_DEFENSE: 'Defense',
    MT_ENDLESS_EXTERMINATION: '(Elite) Sanctuary Onslaught',
    MT_EVACUATION: 'Defection',
    MT_EXCAVATE: 'Excavation',
    MT_EXTERMINATION: 'Exterminate',
    MT_HIVE: 'Hive Sabotage',
    MT_INTEL: 'Spy',
    MT_LANDSCAPE: 'Landscape',
    MT_MOBILE_DEFENSE: 'Mobile Defense',
    MT_PURIFY: 'Infested Salvage',
    MT_PVP: 'Conclave',
    MT_RACE: 'Rush (Archwing)',
    MT_RESCUE: 'Rescue',
    MT_RETRIEVAL: 'Hijack',
    MT_SABOTAGE: 'Sabotage',
    MT_SURVIVAL: 'Survival',
    MT_TERRITORY: 'Interception',
    MT_VOID_CASCADE: 'Void Cascade',
  }))

  return missionTypes.get(type) || type
}

export async function resolveEventDescription(
  description: string,
): Promise<string> {
  if (!description) return ''
  const dict = await fetchDictionary('en')
  const label = dict[description] || description

  return label
}
