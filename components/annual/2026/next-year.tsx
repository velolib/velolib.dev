import Image from "next/image"

import { Card } from "./card"
import { edition, nextPosterOf } from "./data"

export function NextYear() {
  return (
    <Card id="next-year">
      <div className="others">
        <h2 id="next-year-title" className="title">
          What I&apos;ll watch next year
        </h2>
        <ul className="others-list next-list">
          {edition.watchlist.map(({ anilist, title, out }) => {
            const href = `https://anilist.co/anime/${anilist}`
            return (
              <li key={anilist}>
                <a href={href} className="poster" target="_blank" rel="noreferrer" title={title}>
                  <Image src={nextPosterOf(anilist)} alt="" width={340} height={500} sizes="140px" />
                </a>
                <div>
                  <p className="others-title">
                    <a href={href} target="_blank" rel="noreferrer">
                      {title}
                    </a>
                  </p>
                  {out && <p className="typed others-kind next-out">{out}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </Card>
  )
}
