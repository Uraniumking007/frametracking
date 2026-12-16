import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import type { Platform } from '@/lib/warframe/api'
import { SortieCard } from '@/components/dashboard/cards/SortieCard'

export const Route = createFileRoute('/sortie')({
  component: SortiePage,
})

function SortiePage() {
  const search = useSearch({ strict: false }) as { platform?: Platform }
  const platform = (search.platform ?? 'pc') as Platform

  return (
    <TrackerPage title="Sortie">
      <SortieCard full platform={platform} />
    </TrackerPage>
  )
}
