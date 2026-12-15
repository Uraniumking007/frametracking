import { expect, it } from 'vitest'
import { parseEventDate } from './event-date'

it('parses the millisecond string from the live event feed', () => {
  expect(parseEventDate('1796403600000')?.toISOString()).toBe('2026-12-04T17:00:00.000Z')
})

it.each([undefined, '', 'not a date', '9999999999999999999'])(
  'does not display an invalid event date for %s',
  (value) => expect(parseEventDate(value)).toBeUndefined(),
)
