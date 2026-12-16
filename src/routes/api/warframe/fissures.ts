import { isActiveMission } from '@/server/warframe/active-mission'
import { createFileRoute } from '@tanstack/react-router'
import { getPlatformFromUrl } from "@/lib/warframe/platform";
import { fetchWorldState } from "@/server/warframe/worldstate";
import { resolveMissionType, resolveNodeLabel } from "@/lib/helpers/helpers";

interface RawFissure {
  Activation: { $date: { $numberLong: string } }
  Expiry: { $date: { $numberLong: string } }
  Node: string
  Modifier: string
  MissionType: string
  Hard?: boolean
  hard?: boolean
}

function resolveFissureTier(modifier: string) {
  switch (modifier) {
    case 'VoidT1':
      return 'Lith'
    case 'VoidT2':
      return 'Meso'
    case 'VoidT3':
      return 'Neo'
    case 'VoidT4':
      return 'Axi'
    case 'VoidT5':
      return 'Requiem'
    case 'VoidT6':
      return 'Omnia'
    default:
      return modifier
  }
}

export const Route = createFileRoute('/api/warframe/fissures')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const url = new URL(request.url)
          const platform = getPlatformFromUrl(request.url);
          const worldstate = await fetchWorldState(platform)
          const typeParam = url.searchParams.get('type') || 'all'
          const now = Date.now()
          const rawMissions: RawFissure[] = worldstate.ActiveMissions ?? []
          const missions = rawMissions.filter((mission) => isActiveMission(mission, now))

          if (typeParam !== 'normal' && typeParam !== 'steelPath') {
            return Response.json(missions)
          }

          const steelPath = typeParam === 'steelPath'

          const matching = missions.filter((mission) =>
              (mission.Hard === true || mission.hard === true) === steelPath,
            )

          const rows = await Promise.all(matching.map(async (mission) => {
              const node = mission.Node || ''
              const label = await resolveNodeLabel(node)

              return {
                node,
                resolvedNodeLabel: label || node || 'Unknown Node',
                tier: resolveFissureTier(mission.Modifier),
                missionType: resolveMissionType(mission.MissionType),
                expiry: mission.Expiry.$date.$numberLong,
              }
            }),
          )

          return Response.json(rows)
        } catch (error: any) {
          return new Response(
            JSON.stringify({
              error: error.message || 'Failed to fetch fissures',
            }),
            { status: 500, headers: { 'Content-Type': 'application/json' } },
          )
        }
      },
    },
  },
})
