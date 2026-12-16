import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import type { Platform } from '@/lib/warframe/api'
import { NewsCard } from '@/components/dashboard/cards/NewsCard'

export const Route = createFileRoute('/news')({
  component: NewsPage,
})

function NewsPage() {
  const search = useSearch({ strict: false }) as { platform?: Platform }
  const platform = (search.platform ?? 'pc') as Platform

  return (
    <TrackerPage title="News">
      <NewsCard full platform={platform} />
    </TrackerPage>
  )
}

