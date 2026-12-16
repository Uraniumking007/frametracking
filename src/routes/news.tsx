import { validatePlatform } from '@/lib/warframe/platform'
import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { NewsCard } from '@/components/dashboard/cards/NewsCard'

export const Route = createFileRoute('/news')({
  component: NewsPage,
})

function NewsPage() {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  return (
    <TrackerPage title="News">
      <NewsCard full platform={platform} />
    </TrackerPage>
  )
}

