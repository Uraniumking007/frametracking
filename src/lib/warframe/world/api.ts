import {z} from 'zod'
import type {NewsItem, Arbitration, Alert, Event} from '../types'
import {baseUrl, getJson, type Platform} from '../http'

export const newsItem = z.object({
  id: z.string(),
  title: z.string(),
  eta: z.string().optional(),
})

export async function fetchNews(platform: Platform): Promise<NewsItem[]> {
  return getJson<NewsItem[]>(`/api/warframe/news?platform=${platform}`)
}

export async function fetchArbitration(platform: Platform) {
  return getJson<Arbitration>(`${baseUrl(platform)}/arbitration`)
}

export async function fetchAlerts(platform: Platform): Promise<Alert[]> {
  return getJson<Alert[]>(`/api/warframe/alerts?platform=${platform}`)
}

export async function fetchEvents(platform: Platform): Promise<Event[]> {
  return getJson<Event[]>(`/api/warframe/events?platform=${platform}`)
}

export async function fetchBounties(_platform: Platform) {
  return getJson<any>(`/api/warframe/bounties`)
}
