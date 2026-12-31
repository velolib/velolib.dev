import Image from "next/image"

export function Goodbye() {
  return (
    <div className="card-frame" id="goodbye">
      <section className="card goodbye" aria-labelledby="goodbye-title">
        <Image src="/images/annual/2026/sky.webp" alt="" fill sizes="(min-width: 1100px) 1100px, 100vw" />
        <div className="goodbye-text">
          <h2 id="goodbye-title" className="title">
            See you next year
          </h2>
          <p>velolib.dev</p>
        </div>
      </section>
    </div>
  )
}
