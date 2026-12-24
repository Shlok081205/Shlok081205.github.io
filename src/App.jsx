import { useEffect, useState } from 'react'
import { useContent } from './useContent.js'
import { Reveal } from './Reveal.jsx'
import Mosaic from './sections/Mosaic.jsx'
import Projects from './sections/Projects.jsx'
import Artifacts from './sections/Artifacts.jsx'
import Experience from './sections/Experience.jsx'
import Credentials from './sections/Credentials.jsx'

const NAV = [
  ['research', 'Research'],
  ['projects', 'Projects'],
  ['models', 'Models & data'],
  ['experience', 'Experience'],
  ['credentials', 'Credentials'],
]

function Nav({ profile }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="wrap nav__inner">
        <a href="#top" className="nav__mark" aria-label="Back to top">
          <span className="mono">sp</span>
          <span className="nav__name">{profile.name}</span>
        </a>
        <button
          className="nav__toggle mono"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'close' : 'menu'}
        </button>
        <nav id="nav-links" className={`nav__links ${open ? 'is-open' : ''}`}>
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          {profile.cv && (
            <a className="btn btn--small" href={profile.cv} download>
              CV ↓
            </a>
          )}
        </nav>
      </div>
    </header>
  )
}

function Hero({ profile }) {
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <p className="kicker mono reveal-now">
          {profile.role} <span className="dim">·</span> {profile.location}
        </p>
        <h1 className="hero__title reveal-now">{profile.headline}</h1>
        <p className="hero__intro reveal-now">{profile.intro}</p>
        <div className="hero__actions reveal-now">
          <a className="btn" href="#research">See the research</a>
          {profile.cv && (
            <a className="btn btn--ghost" href={profile.cv} download>
              Download CV
            </a>
          )}
        </div>
        <ul className="hero__links mono reveal-now">
          {profile.links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer">
                {l.label} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="status mono reveal-now">
          <span className="status__dot" aria-hidden="true" />
          {profile.status}
        </p>
        <dl className="stats">
          {profile.stats.map((s, i) => (
            <Reveal key={s.label} className="stat" delay={i * 70}>
              <dt className="mono">{s.value}</dt>
              <dd>{s.label}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  )
}

function About({ profile }) {
  return (
    <section className="section" id="about">
      <div className="wrap about">
        <Reveal className="about__text">
          <h2 className="section__label mono">About</h2>
          {profile.about.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </Reveal>
        <Reveal className="skills" delay={100}>
          {profile.skills.map((g) => (
            <div key={g.group} className="skills__group">
              <h3 className="mono">{g.group}</h3>
              <ul className="tags">
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

function Footer({ profile }) {
  return (
    <footer className="footer" id="contact">
      <div className="wrap">
        <Reveal>
          <h2 className="section__label mono">Contact</h2>
          <p className="footer__cta">
            Open to AI/ML engineering, LLM systems and research-oriented roles.
          </p>
          <a className="footer__email" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <ul className="hero__links mono">
            {profile.links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <p className="footer__fine mono dim">
          © {new Date().getFullYear()} {profile.name}
        </p>
      </div>
    </footer>
  )
}

export default function App() {
  const { data, error } = useContent()
  if (error) {
    return (
      <main className="wrap loading mono">
        Couldn't load the site content. Please refresh.
      </main>
    )
  }
  if (!data) return <main className="wrap loading mono">loading…</main>
  const { profile, mosaic, projects, artifacts, experience, certifications } = data
  return (
    <>
      <a className="skip mono" href="#research">
        Skip to content
      </a>
      <Nav profile={profile} />
      <main>
        <Hero profile={profile} />
        <Mosaic data={mosaic} />
        <Projects data={projects} />
        <Artifacts data={artifacts} />
        <About profile={profile} />
        <Experience data={experience} />
        <Credentials data={certifications} cv={profile.cv} />
      </main>
      <Footer profile={profile} />
    </>
  )
}
