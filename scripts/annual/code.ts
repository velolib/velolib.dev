import type { AnnualEdition, AnnualSnapshot } from "@/lib/annual/types"
import { yearBounds } from "./time"

function gh(args: string[]) {
  const result = Bun.spawnSync(["gh", ...args])
  if (result.exitCode !== 0) {
    throw new Error(`gh ${args.join(" ")}: ${result.stderr.toString()}`)
  }
  return result.stdout.toString()
}

export function codeForYear(year: number): AnnualSnapshot["code"] {
  const { start, end } = yearBounds(year)
  const query = `query($from: DateTime!, $to: DateTime!) {
    viewer { contributionsCollection(from: $from, to: $to) {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
      commitContributionsByRepository(maxRepositories: 100) {
        repository { nameWithOwner } contributions { totalCount }
      }
    } }
  }`
  const data = JSON.parse(
    gh([
      "api", "graphql",
      "-f", `query=${query}`,
      "-f", `from=${start.toISOString()}`,
      // GitHub caps a collection at one year, so stop a second short.
      "-f", `to=${new Date(end.getTime() - 1000).toISOString()}`,
    ])
  ).data.viewer.contributionsCollection

  const days: Record<string, number> = {}
  for (const week of data.contributionCalendar.weeks)
    for (const day of week.contributionDays)
      if (day.date.startsWith(`${year}-`) && day.contributionCount > 0)
        days[day.date] = day.contributionCount

  return {
    contributions: data.contributionCalendar.totalContributions,
    days,
    repos: data.commitContributionsByRepository.map(
      (r: { repository: { nameWithOwner: string }; contributions: { totalCount: number } }) => ({
        repo: r.repository.nameWithOwner,
        commits: r.contributions.totalCount,
      })
    ),
  }
}

/** Commits on a repo's default branch this year, for repos the calendar missed. */
function commitsViaRest(repo: string, year: number) {
  const { start, end } = yearBounds(year)
  const out = gh([
    "api", "--paginate",
    `repos/${repo}/commits?since=${start.toISOString()}&until=${end.toISOString()}&per_page=100`,
    "--jq", "length",
  ])
  return out.split(/\s+/).filter(Boolean).reduce((n, x) => n + Number(x), 0)
}

export async function projectsForYear(
  edition: AnnualEdition,
  code: AnnualSnapshot["code"]
): Promise<AnnualSnapshot["projects"]> {
  const fromCalendar = new Map(code.repos.map((r) => [r.repo.toLowerCase(), r.commits]))

  return Promise.all(
    edition.projects.map(async (project) => {
      const commits = project.repos.reduce(
        (n, repo) => n + (fromCalendar.get(repo.toLowerCase()) ?? commitsViaRest(repo, edition.year)),
        0
      )
      let downloads: number | undefined
      if (project.modrinth) {
        const res = await fetch(`https://api.modrinth.com/v2/project/${project.modrinth}`)
        if (res.ok) downloads = ((await res.json()) as { downloads: number }).downloads
      }
      return { slug: project.slug, commits, downloads }
    })
  )
}
