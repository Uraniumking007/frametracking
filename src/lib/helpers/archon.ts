export type ArchonShardMeta = {
  label: string
  shortLabel: string
  tone: string
}

/**
 * Derive the guaranteed Archon Shard type and badge tone from an Archon boss key.
 */
export function resolveArchonShard(boss: string): ArchonShardMeta {
  const upper = boss.toUpperCase()

  if (upper.includes('AMAR')) {
    return {
      label: 'Crimson Archon Shard',
      shortLabel: 'Crimson Shard',
      tone: 'border-red-400/40 bg-red-500/15 text-red-200',
    }
  }

  if (upper.includes('BOREAL')) {
    return {
      label: 'Azure Archon Shard',
      shortLabel: 'Azure Shard',
      tone: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
    }
  }

  return {
    label: 'Amber Archon Shard',
    shortLabel: 'Amber Shard',
    tone: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
  }
}
