import { Reveal } from '../Reveal.jsx'

export default function Credentials({ data, cv }) {
  return (
    <section className="section" id="credentials">
      <div className="wrap">
        <Reveal className="section__head credentials__head">
          <h2 className="section__label mono">Certifications</h2>
          {cv && (
            <a className="btn btn--ghost" href={cv} download>
              Download full CV (PDF)
            </a>
          )}
        </Reveal>
        <ul className="certs">
          {data.items.map((c, i) => {
            const href = c.file || c.url
            const body = (
              <>
                <p className="mono cert__issuer">
                  {c.issuer}
                  {c.year && <span className="dim"> · {c.year}</span>}
                </p>
                <h3>{c.title}</h3>
                {href && <p className="mono cert__link">{c.file ? 'View certificate (PDF)' : 'Verify'} ↗</p>}
              </>
            )
            return (
              <Reveal as="li" key={c.title} delay={i * 50}>
                {href ? (
                  <a className="cert" href={href} target="_blank" rel="noreferrer">
                    {body}
                  </a>
                ) : (
                  <div className="cert">{body}</div>
                )}
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
