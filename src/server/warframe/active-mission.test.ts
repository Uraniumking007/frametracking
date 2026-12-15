import { describe, expect, it } from 'vitest'
import { isActiveMission } from './active-mission'

describe('isActiveMission', () => {
  const mission = {
    Activation: { $date: { $numberLong: '1000' } },
    Expiry: { $date: { $numberLong: '2000' } },
  }

  it('includes the activation instant and excludes the expiry instant', () => {
    expect(isActiveMission(mission, 999)).toBe(false)
    expect(isActiveMission(mission, 1000)).toBe(true)
    expect(isActiveMission(mission, 1999)).toBe(true)
    expect(isActiveMission(mission, 2000)).toBe(false)
  })

  it('excludes entries with missing or invalid times', () => {
    expect(isActiveMission({}, 1500)).toBe(false)
    expect(isActiveMission({
      ...mission,
      Expiry: { $date: { $numberLong: 'invalid' } },
    }, 1500)).toBe(false)
  })
})
