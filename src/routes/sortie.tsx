import { validatePlatform } from '@/lib/warframe/platform'
import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { SortieCard } from '@/components/dashboard/cards/SortieCard'

export const Route = createFileRoute('/sortie')({
  component: SortiePage,
})

function SortiePage() {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  return (
    <TrackerPage title="Sortie">
      <SortieCard full platform={platform} />
    </TrackerPage>
  )
}
