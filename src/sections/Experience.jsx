import { Label } from '../ui.jsx'

function Entry({ when, title, org, children }) {
  return (
    <li className="entry" data-node="detail">
      <span className="entry__rule" data-line aria-hidden="true" />
      <p className="entry__when" data-reveal>
        {when}
      </p>
      <div className="entry__body" data-reveal>
        <h3>
          {title} <span className="entry__org">{org}</span>
        </h3>
        {children}
      </div>
    </li>
  )
}

export default function Experience({ data }) {
  return (
    <section className="section experience" id="experience">
      <div className="wrap">
        <div className="section__head">
          <Label index="05">Experience</Label>
          <h2 className="display" data-split>
            Where I’ve <em>worked</em> and studied.
          </h2>
        </div>

        <ol className="entries">
          {data.jobs.map((j) => (
            <Entry key={j.title + j.org} when={j.period} title={j.title} org={`${j.org}, ${j.location}`}>
              <ul className="entry__points">
                {j.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Entry>
          ))}
          {data.education.map((e) => (
            <Entry key={e.title} when={e.period} title={e.title} org={e.org}>
              <p className="entry__highlights">
                {e.highlights.map((h) => (
                  <span key={h}>{h}</span>
                ))}
              </p>
              {e.detail && <p className="entry__detail">{e.detail}</p>}
            </Entry>
          ))}
          {data.achievements?.map((a) => (
            <Entry key={a.title} when="Achievement" title={a.title} org="">
              <p className="entry__detail">{a.detail}</p>
            </Entry>
          ))}
        </ol>
      </div>
    </section>
  )
}
