import { z } from 'zod'

const timestampSchema = z.union([z.number(), z.string().trim().min(1)])

export function parseEventDate(timestamp?: string | number | null): Date | undefined {
  const parsed = timestampSchema.safeParse(timestamp)

  if (!parsed.success) return
  const raw = parsed.data
  const date = new Date(/^\d+$/.test(String(raw)) ? Number(raw) : raw)

  if (Number.isFinite(date.getTime())) return date
}
