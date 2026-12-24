import { Reveal } from '../Reveal.jsx'

export default function Experience({ data }) {
  return (
    <section className="section" id="experience">
      <div className="wrap">
        <Reveal className="section__head">
          <h2 className="section__label mono">Experience</h2>
        </Reveal>
        <ol className="timeline">
          {data.jobs.map((j) => (
            <Reveal as="li" key={j.title + j.org} className="timeline__item">
              <p className="mono dim timeline__when">{j.period}</p>
              <div>
                <h3>
                  {j.title} <span className="accent">@ {j.org}</span>
                </h3>
                <p className="mono dim">{j.location}</p>
                <ul className="timeline__points">
                  {j.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className="section__head section__head--sub">
          <h2 className="section__label mono">Education</h2>
        </Reveal>
        <ol className="timeline">
          {data.education.map((e) => (
            <Reveal as="li" key={e.title} className="timeline__item">
              <p className="mono dim timeline__when">{e.period}</p>
              <div>
                <h3>
                  {e.title} <span className="accent">· {e.org}</span>
                </h3>
                <ul className="tags tags--accent">
                  {e.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                {e.detail && <p className="dim">{e.detail}</p>}
              </div>
            </Reveal>
          ))}
        </ol>

        {data.achievements?.length > 0 && (
          <>
            <Reveal className="section__head section__head--sub">
              <h2 className="section__label mono">Achievements</h2>
            </Reveal>
            <ul className="achievements">
              {data.achievements.map((a) => (
                <Reveal as="li" key={a.title}>
                  <h3>{a.title}</h3>
                  <p className="dim">{a.detail}</p>
                </Reveal>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  )
}
