import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { serverQueryClient } from '../query-client'
import { fetchWorldState } from './worldstate'

const worldState = { Sorties: [], ActiveMissions: [] }
const requests: string[] = []

const server = setupServer(
  http.get('https://api-ps4.warframe.com/cdn/worldState.php', () => HttpResponse.json(worldState)),
  http.get('https://api.warframe.com/cdn/worldState.php', () => new HttpResponse(null, {status:403})),
  http.get('https://oracle.browse.wf/worldState.min.json', () => HttpResponse.json(worldState)),
)

beforeAll(() => {
  server.events.on('request:start', ({request}) => requests.push(request.url))
  server.listen({onUnhandledRequest: 'error'})
})

afterEach(() => {
  serverQueryClient.clear()
  requests.length = 0
})

afterAll(() => server.close())

describe('fetchWorldState', () => {
  it('requests the selected platform once and caches its response', async () => {
    await expect(fetchWorldState('ps4')).resolves.toEqual(worldState)
    await expect(fetchWorldState('ps4')).resolves.toEqual(worldState)
    expect(requests).toEqual(['https://api-ps4.warframe.com/cdn/worldState.php'])
  })

  it('uses the compact Oracle feed when the official PC feed fails', async () => {
    await expect(fetchWorldState('pc')).resolves.toEqual(worldState)
    expect(requests).toEqual([
      'https://api.warframe.com/cdn/worldState.php',
      'https://oracle.browse.wf/worldState.min.json',
    ])
  })
})
