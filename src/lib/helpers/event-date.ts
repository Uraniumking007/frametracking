export function parseEventDate(timestamp: unknown): Date | undefined {
  if (typeof timestamp !== 'number' && typeof timestamp !== 'string') return
  if (typeof timestamp === 'string' && !timestamp.trim()) return

  const value = typeof timestamp === 'string' && /^\d+$/.test(timestamp.trim())
    ? Number(timestamp)
    : timestamp
  const date = new Date(value)
  if (Number.isFinite(date.getTime())) return date
}
