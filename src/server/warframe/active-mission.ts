type WorldStateDate = { $date?: { $numberLong?: string } }

export function isActiveMission(
  mission: { Activation?: WorldStateDate; Expiry?: WorldStateDate },
  now: number,
): boolean {
  const start = Number(mission.Activation?.$date?.$numberLong)
  const end = Number(mission.Expiry?.$date?.$numberLong)

  return start <= now && now < end
}
