import {getText} from '../http'

// Environment cycles (browse.wf, best-effort text feeds)
export async function fetchBrowseCetusCycleText() {
  try {
    const txt = await getText(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/supplementals/cetus.txt',
    )

    return txt
  } catch {
    return ''
  }
}

export async function fetchBrowseVallisCycleText() {
  try {
    const txt = await getText(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/supplementals/vallis.txt',
    )

    return txt
  } catch {
    return ''
  }
}

export async function fetchBrowseCambionCycleText() {
  try {
    const txt = await getText(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/supplementals/cambion.txt',
    )

    return txt
  } catch {
    return ''
  }
}

// Bounties (browse.wf, best-effort text feed)
export async function fetchBrowseBountiesText() {
  try {
    const txt = await getText(
      'https://raw.githubusercontent.com/calamity-inc/warframe-public-export-plus/senpai/supplementals/bounties.txt',
    )

    return txt
  } catch {
    return ''
  }
}
