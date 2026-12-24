import { Reveal } from '../Reveal.jsx'

function Featured({ p, index }) {
  return (
    <Reveal as="article" className="project" delay={(index % 2) * 80}>
      <header className="project__head">
        <p className="mono project__kind">
          <span className="project__num">{String(index + 1).padStart(2, '0')}</span> {p.kind}
        </p>
        <h3 className="project__title">{p.title}</h3>
        <p className="project__context mono dim">{p.context}</p>
      </header>
      <p className="project__summary">{p.summary}</p>
      {p.metrics?.length > 0 && (
        <dl className="metrics">
          {p.metrics.map((m) => (
            <div key={m.label} className="metric">
              <dt className="mono">{m.value}</dt>
              <dd>{m.label}</dd>
            </div>
          ))}
        </dl>
      )}
      <h4 className="project__sub mono">What I did</h4>
      <ul className="project__role">
        {p.role.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <footer className="project__foot">
        <ul className="tags">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="project__links mono">
          {p.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      </footer>
    </Reveal>
  )
}

export default function Projects({ data }) {
  return (
    <section className="section" id="projects">
      <div className="wrap">
        <Reveal className="section__head">
          <h2 className="section__label mono">Selected ML work</h2>
          <p className="lead">
            Projects where I trained, evaluated or shipped the model myself. For team projects I list
            only my own part.
          </p>
        </Reveal>
        <div className="projects">
          {data.featured.map((p, i) => (
            <Featured key={p.title} p={p} index={i} />
          ))}
        </div>

        <Reveal className="section__head section__head--sub">
          <h2 className="section__label mono">Also built</h2>
        </Reveal>
        <div className="more">
          {data.more.map((p, i) => (
            <Reveal
              as="a"
              key={p.title}
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="more__item"
              delay={i * 60}
            >
              <h3>
                {p.title} <span aria-hidden="true">↗</span>
              </h3>
              <p>{p.summary}</p>
              <p className="mono dim more__stack">{p.stack.join(' · ')}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
