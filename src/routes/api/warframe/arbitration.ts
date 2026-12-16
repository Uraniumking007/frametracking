import { createFileRoute } from '@tanstack/react-router'
import { fetchArbitration } from '@/lib/warframe/api'

import {getPlatformFromUrl} from '@/lib/warframe/platform'

export const Route = createFileRoute('/api/warframe/arbitration')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const platform = getPlatformFromUrl(request.url)
          const data = await fetchArbitration(platform)

          return Response.json(data)
        } catch (err: any) {
          return new Response(
            JSON.stringify({
              error: err?.message || 'Failed to fetch arbitration',
            }),
            { status: 500, headers: { 'content-type': 'application/json' } },
          )
        }
      },
    },
  },
})
