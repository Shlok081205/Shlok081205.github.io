import { Reveal, useInView } from '../Reveal.jsx'

function Bar({ value, max, variant, label, unit, visible }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className={`bar bar--${variant}`}>
      <span className="sr-only">{label}: </span>
      <span className="bar__track" aria-hidden="true">
        <span className="bar__fill" style={{ width: visible ? `${pct}%` : '0%' }} />
      </span>
      <span className="bar__value mono">
        {value.toFixed(1)}
        {unit}
      </span>
    </div>
  )
}

function Chart({ data }) {
  const [ref, visible] = useInView({ threshold: 0.3 })
  return (
    <div className="chart" ref={ref}>
      <div className="chart__legend mono" aria-hidden="true">
        <span className="legend legend--ours">{data.ours}</span>
        <span className="legend legend--base">{data.baseline}</span>
      </div>
      {data.benchmarks.map((b) => (
        <div className="chart__row" key={b.name}>
          <div className="chart__label">
            <span>{b.name}</span>
            <span className="mono dim">{b.detail}</span>
          </div>
          <div className="chart__bars">
            <Bar value={b.ours} max={b.max} unit={b.unit} variant="ours" label={data.ours} visible={visible} />
            <Bar value={b.baseline} max={b.max} unit={b.unit} variant="base" label={data.baseline} visible={visible} />
          </div>
        </div>
      ))}
    </div>
  )
}

function SizeCompare({ data }) {
  const [ref, visible] = useInView({ threshold: 0.3 })
  const max = Math.max(...data.rows.map((r) => r.size))
  return (
    <div className="size" ref={ref}>
      <h3 className="size__title">{data.title}</h3>
      {data.rows.map((r) => (
        <div className={`size__row ${r.ours ? 'is-ours' : ''}`} key={r.label}>
          <span className="size__label mono">{r.label}</span>
          <span className="size__track" aria-hidden="true">
            <span className="size__fill" style={{ width: visible ? `${(r.size / max) * 100}%` : '0%' }} />
          </span>
          <span className="size__score mono">
            {data.metric} {r.score.toFixed(1)}%
          </span>
        </div>
      ))}
    </div>
  )
}

export default function Mosaic({ data }) {
  return (
    <section className="section section--research" id="research">
      <div className="wrap">
        <Reveal className="section__head">
          <h2 className="section__label mono">Research · in progress</h2>
          <div className="research__title">
            <h3 className="h2">{data.title}</h3>
            <span className="pill mono">
              <span className="status__dot" aria-hidden="true" />
              {data.status}
            </span>
          </div>
          <p className="mono dim">
            {data.org} · {data.period}
          </p>
          <p className="lead">{data.summary}</p>
        </Reveal>

        <div className="research__grid">
          <Reveal className="card card--chart">
            <Chart data={data} />
          </Reveal>
          <div className="research__side">
            <Reveal className="card" delay={80}>
              <SizeCompare data={data.sizeComparison} />
            </Reveal>
            <Reveal className="card" delay={160}>
              <ul className="notes">
                {data.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <p className="disclaimer">{data.disclaimer}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
