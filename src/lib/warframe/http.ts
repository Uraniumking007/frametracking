export type Platform = 'pc' | 'ps4' | 'xb1' | 'swi'

export const baseUrl = (platform: Platform) =>
  `https://api.warframestat.us/${platform}`

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)

  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)

  return res.json()
}

export async function getText(url: string): Promise<string> {
  const res = await fetch(url)

  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)

  return res.text()
}
