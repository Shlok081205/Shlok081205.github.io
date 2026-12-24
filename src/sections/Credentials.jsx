import { Label, Button } from '../ui.jsx'

export default function Credentials({ data, cv }) {
  return (
    <section className="section credentials" id="credentials">
      <div className="wrap">
        <div className="section__head section__head--row">
          <div>
            <Label index="06">Credentials</Label>
            <h2 className="display" data-split>
              Certifications.
            </h2>
          </div>
          {cv && (
            <div data-reveal>
              <Button href={cv} download variant="btn--quiet">
                Full résumé (PDF)
              </Button>
            </div>
          )}
        </div>
        <ul className="certs">
          {data.items.map((c) => {
            const href = c.file || c.url
            const inner = (
              <>
                <span className="certs__issuer">{c.issuer}</span>
                <span className="certs__title">{c.title}</span>
                <span className="certs__meta">
                  {c.year}
                  {href && <span className="certs__view">{c.file ? 'View PDF' : 'Verify'} ↗</span>}
                </span>
              </>
            )
            return (
              <li key={c.title} className="certs__item" data-node="detail">
                <span className="certs__rule" data-line aria-hidden="true" />
                {href ? (
                  <a className="certs__row" href={href} target="_blank" rel="noreferrer" data-reveal>
                    {inner}
                  </a>
                ) : (
                  <div className="certs__row" data-reveal>
                    {inner}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
