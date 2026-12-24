import { Label } from '../ui.jsx'

function fmt(v) {
  return Number(v).toFixed(1)
}

export default function Mosaic({ data }) {
  const { sizeComparison: size } = data
  const maxSize = Math.max(...size.rows.map((r) => r.size))
  return (
    <section className="section research" id="research">
      <div className="wrap research__grid">
        <div className="research__intro">
          <div className="research__sticky">
            <Label index="01">Research — in progress</Label>
            <h2 className="display" data-split>
              {data.title}
            </h2>
            <p className="research__meta" data-reveal>
              <span className="dot dot--live" aria-hidden="true" />
              {data.status} · {data.org} · {data.period}
            </p>
            <p className="research__summary" data-reveal>
              {data.summary}
            </p>
            <ul className="research__notes" data-reveal>
              {data.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <p className="research__disclaimer" data-reveal>
              {data.disclaimer}
            </p>
          </div>
        </div>

        <div className="research__data">
          <div className="legend" data-reveal>
            <span className="legend__item legend__item--ours">{data.ours}</span>
            <span className="legend__item">{data.baseline}</span>
          </div>
          {data.benchmarks.map((b, i) => {
            const delta = b.ours - b.baseline
            return (
              <article className="bench" key={b.name} data-node="detail">
                <span className="bench__rule" data-line aria-hidden="true" />
                <header className="bench__head" data-reveal>
                  <h3>{b.name}</h3>
                  <p>{b.detail}</p>
                </header>
                <div className="bench__figures" data-reveal>
                  <p className="bench__ours">
                    <span data-count>{fmt(b.ours)}</span>
                    <small>{b.unit.trim()}</small>
                  </p>
                  <p className="bench__base">
                    vs <span>{fmt(b.baseline)}</span>
                    {b.unit.trim()}
                  </p>
                  <p className="bench__delta">
                    +{fmt(delta)}
                    {b.unit.trim() === '%' ? ' pts' : b.unit}
                  </p>
                </div>
                <div className="bench__bars" aria-hidden="true">
                  <span className="bench__track">
                    <span
                      className="bench__fill bench__fill--ours"
                      data-bar
                      data-delay={0.1 + i * 0.05}
                      style={{ width: `${(b.ours / b.max) * 100}%` }}
                    />
                  </span>
                  <span className="bench__track">
                    <span
                      className="bench__fill"
                      data-bar
                      data-delay={0.25 + i * 0.05}
                      style={{ width: `${(b.baseline / b.max) * 100}%` }}
                    />
                  </span>
                </div>
              </article>
            )
          })}

          <article className="bench bench--size" data-node="detail">
            <span className="bench__rule" data-line aria-hidden="true" />
            <header className="bench__head" data-reveal>
              <h3>{size.title}</h3>
              <p>{size.metric}, by file size</p>
            </header>
            <div className="sizes">
              {size.rows.map((r, i) => (
                <div className={`sizes__row ${r.ours ? 'is-ours' : ''}`} key={r.label} data-reveal>
                  <span className="sizes__label">{r.label}</span>
                  <span className="sizes__track" aria-hidden="true">
                    <span
                      className="sizes__fill"
                      data-bar
                      data-delay={0.1 + i * 0.15}
                      style={{ width: `${(r.size / maxSize) * 100}%` }}
                    />
                  </span>
                  <span className="sizes__score">
                    {size.metric} {fmt(r.score)}%
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
