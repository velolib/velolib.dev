import type { AnnualValorant } from "@/lib/annual/types"

// The season totals both Valorant cards draw from. tracker.gg gives one table
// per act, so everything here sums the acts, and rates are weighted by games.

const RANKS = ["Iron", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Ascendant", "Immortal", "Radiant"]
const rankValue = (rank: string) => {
  const [tier, division] = rank.split(" ")
  return RANKS.indexOf(tier) * 3 + Number(division ?? 0)
}

/** "KAY/O" → "kay-o", "Ascendant 2" → "ascendant-2": the files in public/images/annual/2026/valorant. */
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
const ASSETS = "/images/annual/2026/valorant"
export const agentIcon = (name: string) => `${ASSETS}/agents/${slug(name)}.webp`
export const mapPhoto = (name: string) => `${ASSETS}/maps/${slug(name)}.webp`
export const rankIcon = (rank: string) => `${ASSETS}/ranks/${slug(rank)}.webp`

/** Maps played fewer times than this stay off the best and worst lists, so one lucky game can't top them. */
export const MIN_MAP_GAMES = 15

export type MapTotal = { name: string; wins: number; losses: number; games: number; kd: number; adr: number; acs: number }

export function seasonOf(val: AnnualValorant) {
  const acts = val.acts.map((a) => ({ ...a, matches: a.agents.reduce((n, g) => n + g.matches, 0) }))
  const matches = acts.reduce((n, a) => n + a.matches, 0)
  const wins = acts.reduce((n, a) => n + a.wins, 0)
  const hours = acts.reduce((n, a) => n + a.hours, 0)
  const weighted = (f: (a: (typeof acts)[number]) => number) =>
    acts.reduce((n, a) => n + f(a) * a.matches, 0) / Math.max(matches, 1)
  const peak = acts.map((a) => a.peak).sort((a, b) => rankValue(b) - rankValue(a))[0]

  const agentMap = new Map<string, { name: string; matches: number; wins: number; hours: number; acs: number }>()
  for (const g of acts.flatMap((a) => a.agents)) {
    const e = agentMap.get(g.name) ?? { name: g.name, matches: 0, wins: 0, hours: 0, acs: 0 }
    e.matches += g.matches
    e.wins += Math.round((g.matches * g.winPct) / 100)
    e.hours += g.hours
    e.acs += g.acs * g.matches
    agentMap.set(g.name, e)
  }
  const agents = [...agentMap.values()].sort((a, b) => b.matches - a.matches)
  const acs = agents.reduce((n, a) => n + a.acs, 0) / Math.max(matches, 1)

  const mapMap = new Map<string, MapTotal>()
  for (const m of acts.flatMap((a) => a.maps)) {
    const games = m.wins + m.losses
    const e = mapMap.get(m.name) ?? { name: m.name, wins: 0, losses: 0, games: 0, kd: 0, adr: 0, acs: 0 }
    e.wins += m.wins
    e.losses += m.losses
    e.games += games
    e.kd += m.kd * games
    e.adr += m.adr * games
    e.acs += m.acs * games
    mapMap.set(m.name, e)
  }
  const rate = (m: MapTotal) => m.wins / Math.max(m.games, 1)
  const maps = [...mapMap.values()]
    .map((m) => ({ ...m, kd: m.kd / m.games, adr: m.adr / m.games, acs: m.acs / m.games }))
    .sort((a, b) => rate(b) - rate(a) || b.games - a.games)
  const ranked = maps.filter((m) => m.games >= MIN_MAP_GAMES)

  return {
    acts,
    matches,
    wins,
    hours,
    peak,
    kd: weighted((a) => a.kd),
    hsPct: weighted((a) => a.hsPct),
    acs,
    agents,
    maps,
    best: ranked.slice(0, 3),
    worst: ranked.slice(-3).reverse(),
    rate,
  }
}
