import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('../query-client', () => ({
  serverQueryClient: {
    fetchQuery: ({ queryFn }: { queryFn: () => Promise<unknown> }) => queryFn(),
  },
}))

import { fetchWorldState } from './worldstate'

const worldState = { Sorties: [], ActiveMissions: [] }

afterEach(() => vi.unstubAllGlobals())

describe('fetchWorldState', () => {
  it('requests the selected platform from the official feed', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(worldState))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchWorldState('ps4')).resolves.toEqual(worldState)
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api-ps4.warframe.com/cdn/worldState.php',
    ])
  })

  it('uses the compact Oracle feed when the official PC feed fails', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 403 }))
      .mockResolvedValueOnce(Response.json(worldState))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchWorldState('pc')).resolves.toEqual(worldState)
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.warframe.com/cdn/worldState.php',
      'https://oracle.browse.wf/worldState.min.json',
    ])
  })
})
