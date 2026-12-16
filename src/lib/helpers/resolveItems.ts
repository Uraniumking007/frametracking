import {resolveItemName} from './item-names'

export * from './item-names'

// Legacy compatibility functions
export async function resolveItem(identifier: string): Promise<any> {
  const name = await resolveItemName(identifier)

  return name ? { name, uniqueName: identifier } : null
}

export async function findItemByUniqueName(
  uniqueName: string,
) {
  const name = await resolveItemName(uniqueName)

  return name ? { name, uniqueName } : null
}

export async function findItemByName<T extends any>(
  _name: string,
): Promise<T | null> {
  // This is a simplified implementation - in practice you'd need a reverse lookup
  return null
}

export async function searchItems<T extends any>(
  _searchTerm: string,
  _limit: number = 10,
): Promise<T[]> {
  // This would require server-side search implementation
  return []
}

export async function resolveItemThorough(identifier: string): Promise<any> {
  return await resolveItem(identifier)
}
