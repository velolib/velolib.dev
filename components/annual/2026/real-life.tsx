import Image from "next/image"

import { Card } from "./card"
import { edition, fmtDay } from "./data"

/** Six photos fill the card in both layouts. */
const PHOTOS = 6

export function RealLife() {
  return (
    <Card id="real-life">
      <div className="life">
        <h2 id="real-life-title" className="title">
          {edition.year} in real life
        </h2>
        <ol className="life-grid">
          {edition.irl.slice(0, PHOTOS).map((item) => (
            <li key={item.day}>
              <div className="taped life-photo">
                <Image src={item.image} alt="" fill sizes="(min-width: 1100px) 360px, 45vw" />
              </div>
              <p className="typed life-date">{fmtDay(item.day)}</p>
              <p className="life-name">{item.title}</p>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  )
}
