import {getJson} from './http'

// Oracle API bounties endpoints
export async function fetchOracleBountyCycle() {
  try {
    return getJson<any>('https://oracle.browse.wf/bounty-cycle')
  } catch {
    return null
  }
}

export async function fetchOracleLocationBounties() {
  try {
    return getJson<any>('https://oracle.browse.wf/location-bounties')
  } catch {
    return null
  }
}

export async function fetchOracleWorldState() {
  try {
    return getJson<any>('https://oracle.browse.wf/worldState.min.json')
  } catch {
    return null
  }
}

// Public Export Plus datasets (GitHub)
let challengesCache: any = null

export async function fetchExportChallenges() {
  if (challengesCache) return challengesCache
  challengesCache = await getJson<any>(
    'https://browse.wf/warframe-public-export-plus/ExportChallenges.json',
  )

  return challengesCache
}
