/**
 * Shared React Query hooks for Warframe data fetching
 * These hooks provide consistent query patterns across the application
 */

import { useQuery } from '@tanstack/react-query'
import type { Platform } from '../api'
import {
  fetchArchonHunt,
  fetchArbitration,
  fetchBounties,
  fetchCycles,
  fetchNews,
} from '../api'
import { queryKeys } from '../../query/query-keys'
import type {
  ArchonHuntResponse,
} from '../types'

/**
 * Hook to fetch Archon Hunt for a platform
 * @param platform - The platform to fetch Archon Hunt for
 */
export function useArchonHunt(platform: Platform) {
  return useQuery<ArchonHuntResponse>({
    queryKey: queryKeys.archonHunt(platform),
    queryFn: () => fetchArchonHunt(platform),
    staleTime: 60_000, // 1 minute
  })
}

/**
 * Hook to fetch arbitration
 * Note: Arbitration doesn't use platform parameter
 */
export function useArbitration() {
  return useQuery({
    queryKey: queryKeys.arbitration(),
    queryFn: () => fetchArbitration('pc'), // API uses pc as default
    staleTime: 60_000, // 1 minute
  })
}

/**
 * Hook to fetch bounties
 */
export function useBounties() {
  return useQuery({
    queryKey: queryKeys.bounties(),
    queryFn: () => fetchBounties('pc'),
    staleTime: 60_000, // 1 minute
  })
}

/**
 * Hook to fetch cycles for a platform
 * @param platform - The platform to fetch cycles for
 */
export function useCycles(platform: Platform) {
  return useQuery({
    queryKey: queryKeys.cycles(platform),
    queryFn: () => fetchCycles(platform),
    staleTime: 60_000, // 1 minute
  })
}

/**
 * Hook to fetch news for a platform
 * @param platform - The platform to fetch news for
 */
export function useNews(platform: Platform) {
  return useQuery({
    queryKey: queryKeys.news(platform),
    queryFn: () => fetchNews(platform),
    staleTime: 300_000, // 5 minutes - news changes less frequently
  })
}
