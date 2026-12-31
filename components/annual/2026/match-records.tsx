import Image from "next/image"

import { Card } from "./card"
import { edition, fmt } from "./data"
import {
  agentIcon,
  MIN_MAP_GAMES,
  mapPhoto,
  rankIcon,
  seasonOf,
  type MapTotal,
} from "./valorant"

/** "Ascendant 2" → "Asc 2", for the act columns. */
const shortRank = (rank: string) => rank.replace(/^(\w{3})\w*/, "$1")
const pct = (n: number) => `${Math.round(n * 100)}%`

export function MatchRecords() {
  const val = edition.valorant
  if (!val) return null
  const s = seasonOf(val)
  // Seven rows; portrait CSS shows five.
  const top = s.agents.slice(0, 7)
  const maxAgent = top[0]?.matches ?? 1
  const maxAct = Math.max(...s.acts.map((a) => a.matches), 1)
  const stats = [
    { label: "win rate", value: `${((s.wins / s.matches) * 100).toFixed(1)}%` },
    { label: "K/D", value: s.kd.toFixed(2) },
    { label: "headshots", value: `${s.hsPct.toFixed(1)}%` },
    { label: "avg ACS", value: s.acs.toFixed(0) },
  ]

  return (
    <Card id="match-records">
      <div className="match">
        <div className="match-head">
          <div>
            <h2 id="match-records-title" className="title">
              <span className="num">{fmt(s.matches)}</span> ranked matches
            </h2>
            <p className="title-sub">
              {fmt(s.hours)} hours and {fmt(s.wins)} wins over {s.acts.length} acts.
            </p>
          </div>
          <figure className="match-peak">
            <Image
              src={rankIcon(s.peak)}
              alt=""
              width={160}
              height={160}
              sizes="128px"
            />
            <figcaption>
              <span className="typed">peak</span>
              <b>{s.peak}</b>
            </figcaption>
          </figure>
        </div>

        <dl className="circ-stats match-stats">
          {stats.map((st) => (
            <div key={st.label}>
              <dt className="typed">{st.label}</dt>
              <dd className="title">{st.value}</dd>
            </div>
          ))}
        </dl>

        <ol className="match-agents">
          {top.map((a) => (
            <li key={a.name} className="on-lines">
              <span className="match-agent">
                <span className="match-agent-icon">
                  <Image src={agentIcon(a.name)} alt="" fill sizes="64px" />
                </span>
                {a.name}
              </span>
              <span className="reading-bar" aria-hidden>
                <span
                  style={{
                    width: `${(a.matches / maxAgent) * 100}%`,
                    background: "var(--stamp-red)",
                  }}
                />
              </span>
              <span className="typed match-agent-stats">
                {a.matches} · {Math.round((a.wins / a.matches) * 100)}% won ·{" "}
                {Math.round(a.hours)} h
              </span>
            </li>
          ))}
        </ol>

        <figure className="match-months">
          <figcaption className="typed due-caption">
            <span>By act</span>
            <span>matches · win rate · peak</span>
          </figcaption>
          <div className="match-months-bars match-acts">
            {s.acts.map((a) => (
              <div
                key={a.act}
                title={`${a.act}: ${a.matches} matches, ${a.winPct}% won, peak ${a.peak}`}
              >
                <span className="typed match-month-n">
                  {a.winPct.toFixed(0)}%
                </span>
                <i style={{ height: `${(a.matches / maxAct) * 100}%` }} />
                <span className="typed match-act-name">
                  {a.act.replace(/^.*: /, "")}
                </span>
                <Image
                  className="match-act-icon"
                  src={rankIcon(a.peak)}
                  alt=""
                  width={160}
                  height={160}
                  sizes="48px"
                />
                <span className="typed match-act-rank">
                  {shortRank(a.peak)}
                </span>
              </div>
            ))}
          </div>
        </figure>
      </div>
    </Card>
  )
}

function MapTile({ map, rate }: { map: MapTotal; rate: number }) {
  return (
    <li className="map-tile">
      <span className="match-map-photo">
        <Image
          src={mapPhoto(map.name)}
          alt={`${map.name}, a Valorant map`}
          fill
          sizes="(min-width: 1100px) 240px, 32vw"
        />
      </span>
      <span className="map-tile-name">
        <b>{map.name}</b>
        <span className="typed">
          {map.wins}–{map.losses}
        </span>
      </span>
      <dl className="map-tile-stats">
        <div>
          <dt className="typed">won</dt>
          <dd>{pct(rate)}</dd>
        </div>
        <div>
          <dt className="typed">K/D</dt>
          <dd>{map.kd.toFixed(2)}</dd>
        </div>
        <div>
          <dt className="typed">ADR</dt>
          <dd>{map.adr.toFixed(0)}</dd>
        </div>
        <div>
          <dt className="typed">ACS</dt>
          <dd>{map.acs.toFixed(0)}</dd>
        </div>
      </dl>
    </li>
  )
}

export function MatchMaps() {
  const val = edition.valorant
  if (!val) return null
  const s = seasonOf(val)
  const best = s.best[0]
  const worst = s.worst[0]

  return (
    <Card id="match-maps">
      <div className="maps">
        {/* Two columns on the web. In portrait the wrappers drop out and the list is hidden. */}
        <div className="maps-col">
          <div className="maps-head">
            <h2 id="match-maps-title" className="title">
              Best map: {best.name}
            </h2>
            <p className="title-sub">
              I won {pct(s.rate(best))} there. My worst map was {worst.name} ({pct(s.rate(worst))}).
            </p>
          </div>
          <MapList maps={s.maps} rate={s.rate} />
        </div>

        <div className="maps-col">
          <figure className="maps-group maps-best">
            <figcaption className="typed due-caption">
              <span>Best maps</span>
              <span>{MIN_MAP_GAMES}+ games</span>
            </figcaption>
            <ol>
              {s.best.map((m) => (
                <MapTile key={m.name} map={m} rate={s.rate(m)} />
              ))}
            </ol>
          </figure>

          <figure className="maps-group maps-worst">
            <figcaption className="typed due-caption">
              <span>Worst maps</span>
              <span>{MIN_MAP_GAMES}+ games</span>
            </figcaption>
            <ol>
              {s.worst.map((m) => (
                <MapTile key={m.name} map={m} rate={s.rate(m)} />
              ))}
            </ol>
          </figure>
        </div>
      </div>
    </Card>
  )
}

function MapList({
  maps,
  rate,
}: {
  maps: MapTotal[]
  rate: (m: MapTotal) => number
}) {
  return (
    <figure className="maps-all">
      <figcaption className="typed due-caption">
        <span>All maps</span>
        <span>win rate</span>
      </figcaption>
      <ol>
        {maps.map((m) => {
          const r = rate(m)
          const off = Math.abs(r - 0.5) * 2
          return (
            <li key={m.name} className="on-lines">
              <span className="maps-all-name">{m.name}</span>
              <span className="maps-all-bar" aria-hidden>
                <i
                  data-down={r < 0.5 || undefined}
                  style={{ width: `${Math.max(off * 50, 0.6)}%` }}
                />
              </span>
              <span className="typed maps-all-n">
                {m.wins}–{m.losses} · {pct(r)}
              </span>
            </li>
          )
        })}
      </ol>
    </figure>
  )
}
