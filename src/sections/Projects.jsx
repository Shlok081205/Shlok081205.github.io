import { useState } from 'react'
import { Label, TextLink } from '../ui.jsx'

function Row({ p, index, open, onToggle }) {
  const id = `project-${index}`
  return (
    <li className={`work__item ${open ? 'is-open' : ''}`} data-node="detail">
      <span className="work__rule" data-line aria-hidden="true" />
      <button className="work__row" aria-expanded={open} aria-controls={id} onClick={onToggle} data-reveal>
        <span className="work__num">{String(index + 1).padStart(2, '0')}</span>
        <span className="work__title">{p.title}</span>
        <span className="work__kind">{p.kind}</span>
        <span className="work__toggle" aria-hidden="true" />
      </button>
      <div className="work__panel" id={id} role="region" aria-label={p.title}>
        <div className="work__panel-inner">
          <div className="work__body">
            <p className="work__context">{p.context}</p>
            <p className="work__summary">{p.summary}</p>
            {p.metrics?.length > 0 && (
              <dl className="work__metrics">
                {p.metrics.map((m) => (
                  <div key={m.label}>
                    <dt>{m.value}</dt>
                    <dd>{m.label}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <div className="work__side">
            <h4>My contribution</h4>
            <ol className="work__role">
              {p.role.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
            <p className="work__stack">{p.stack.join('  /  ')}</p>
            <div className="work__links">
              {p.links.map((l) => (
                <TextLink key={l.url} href={l.url}>
                  {l.label}
                </TextLink>
              ))}
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

export default function Projects({ data }) {
  const [open, setOpen] = useState(0)
  const toggle = (i) => {
    setOpen((cur) => (cur === i ? -1 : i))
    // Lenis needs to know the page height changed after the panel animates.
    setTimeout(() => window.__lenis?.resize(), 750)
  }
  return (
    <section className="section work" id="work">
      <div className="wrap">
        <div className="section__head">
          <Label index="02">Selected work</Label>
          <h2 className="display" data-split>
            Models I trained, evaluated <em>and shipped</em>.
          </h2>
          <p className="section__lead" data-reveal>
            For team projects I describe only my own part.
          </p>
        </div>
        <ul className="work__list">
          {data.featured.map((p, i) => (
            <Row key={p.title} p={p} index={i} open={open === i} onToggle={() => toggle(i)} />
          ))}
        </ul>

        <div className="also">
          <Label>Also built</Label>
          <ul className="also__grid">
            {data.more.map((p) => (
              <li key={p.title} data-reveal data-node="detail">
                <a className="also__item" href={p.url} target="_blank" rel="noreferrer">
                  <span className="also__title">
                    {p.title} <span aria-hidden="true">↗</span>
                  </span>
                  <span className="also__summary">{p.summary}</span>
                  <span className="also__stack">{p.stack.join(' / ')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
