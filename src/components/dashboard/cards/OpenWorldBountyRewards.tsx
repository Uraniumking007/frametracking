import rewardTables from '@/data/open-world-bounty-rewards.json'

type Rotation = 'A' | 'B' | 'C'

export function OpenWorldBountyRewards({ rotation }: { rotation: Rotation }) {
  return (
    <div className="space-y-2">
      {rewardTables.map(({ hub, location, tiers }) => (
        <details key={hub} className="rounded-lg border border-slate-600/50 bg-slate-800/50">
          <summary className="cursor-pointer rounded-lg px-3 py-2.5 text-sm font-medium text-slate-100 hover:bg-slate-700/50">
            {hub} <span className="font-normal text-slate-400">· {location}</span>
          </summary>
          <div className="space-y-2 px-3 pb-3">
            {tiers.map(({ level, rotations }) => {
              const stages = rotations[rotation]
              return (
                <details key={level} className="rounded-md border border-slate-700">
                  <summary className="cursor-pointer px-3 py-2 text-sm text-slate-200">
                    Level {level}
                  </summary>
                  {stages ? (
                    <table className="w-full text-left text-xs text-slate-200">
                      <caption className="sr-only">
                        {hub}, level {level}, rotation {rotation} bounty rewards
                      </caption>
                      <thead className="text-slate-400">
                        <tr>
                          <th scope="col" className="px-3 py-1 font-medium">Reward</th>
                          <th scope="col" className="px-3 py-1 text-right font-medium">Chance</th>
                        </tr>
                      </thead>
                      {stages.map(({ name, rewards }) => (
                        <tbody key={name}>
                          <tr className="bg-slate-700/50">
                            <th scope="rowgroup" colSpan={2} className="px-3 py-1.5">{name}</th>
                          </tr>
                          {rewards.map(([item, chance], index) => (
                            <tr key={index} className="border-b border-slate-700/50 last:border-0">
                              <td className="px-3 py-1.5">{item}</td>
                              <td className="px-3 py-1.5 text-right tabular-nums">{chance}%</td>
                            </tr>
                          ))}
                        </tbody>
                      ))}
                    </table>
                  ) : (
                    <p className="px-3 pb-2 text-xs text-slate-400">
                      No table published for rotation {rotation}.
                    </p>
                  )}
                </details>
              )
            })}
          </div>
        </details>
      ))}
      <a
        href="https://www.warframe.com/droptables"
        className="inline-block text-xs text-slate-300 underline underline-offset-2 hover:text-white"
      >
        Official drop tables
      </a>
    </div>
  )
}
