import { serverQueryClient } from '../query-client'
import { validatePlatform } from '@/lib/warframe/platform'

const officialHosts = {
  pc: 'api.warframe.com',
  ps4: 'api-ps4.warframe.com',
  xb1: 'api-xb1.warframe.com',
  swi: 'api-swi.warframe.com',
}

export const getWorldStateQueryKey = (platform: string) => [
  'worldstate',
  platform,
]

async function fetchWorldStateSource(url: string) {
  const userAgent =
    process.env.WARFRAME_USER_AGENT?.trim() ||
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'

  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': userAgent },
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    throw new Error(`World state request to ${new URL(url).host} failed (${response.status})`)
  }

  const data = await response.json()

  if (!Array.isArray(data?.Sorties) || !Array.isArray(data.ActiveMissions)) {
    throw new Error(`Invalid world state from ${new URL(url).host}`)
  }

  return data
}

async function fetchFromWarframeApi(platform: keyof typeof officialHosts) {
  try {
    return await fetchWorldStateSource(`https://${officialHosts[platform]}/cdn/worldState.php`)
  } catch (error) {
    if (platform !== 'pc') throw error

    return fetchWorldStateSource('https://oracle.browse.wf/worldState.min.json')
  }
}

/**
 * Fetches the Warframe world state for the specified platform.
 * Uses server-side caching via TanStack Query to de-duplicate requests.
 * Data is cached for 1 minute (staleTime) per platform.
 *
 * @param platform - The platform to fetch world state for (default: "pc")
 * @returns The world state data
 *
 * @see Section 3.3 of the architecture report.
 */
export async function fetchWorldState(platform = "pc"): Promise<any> {
  try {
    /**
     * Use the server QueryClient to fetch.
     * - It uses the queryKey to find data in the cache.
     * - It runs queryFn ONLY if data is missing or stale (older than 1 min).
     * - All other calls get the cached data instantly.
     * @see Section 3.2 of the architecture report.
     */
    const resolvedPlatform = validatePlatform(platform)

    const data = await serverQueryClient.fetchQuery({
      queryKey: getWorldStateQueryKey(resolvedPlatform),
      queryFn: () => fetchFromWarframeApi(resolvedPlatform),
      // Note: The staleTime is already set in the client's defaults (60s),
      // but it can be overridden here per-query if needed.
    });

    return data;
  } catch (error) {
    console.error("Failed to fetch world state", {
      platform,
      error,
    });
    throw error instanceof Error
      ? error
      : new Error("Failed to fetch world state");
  }
}

/**
 * Invalidates the cached world state for a specific platform.
 * The next call to fetchWorldState will force a refetch from the external API.
 *
 * @param platform - The platform to invalidate (default: "pc")
 * @see Section 5.2 of the architecture report.
 */
export async function invalidateWorldStateCache(
  platform = "pc"
): Promise<void> {
  await serverQueryClient.invalidateQueries({
    queryKey: getWorldStateQueryKey(validatePlatform(platform)),
  });
}
