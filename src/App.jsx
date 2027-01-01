import { useEffect, useRef, useState } from 'react'
import { useContent } from './useContent.js'
import { initMotion } from './motion.js'
import NeuralPath from './NeuralPath.jsx'
import { Button, Rich, TextLink, Label } from './ui.jsx'
import Mosaic from './sections/Mosaic.jsx'
import Projects from './sections/Projects.jsx'
import Artifacts from './sections/Artifacts.jsx'
import Experience from './sections/Experience.jsx'
import Credentials from './sections/Credentials.jsx'
import Wrapped from './sections/Wrapped.jsx'

const NAV = [
  ['research', 'Research'],
  ['work', 'Work'],
  ['models', 'Models'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
]

function Nav({ profile }) {
  const [open, setOpen] = useState(false)
  return (
    <header className={`nav ${open ? 'nav--open' : ''}`}>
      <div className="wrap nav__inner">
        <a href="#top" className="nav__brand" onClick={() => setOpen(false)}>
          {profile.name}
        </a>
        <button
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((o) => !o)}
        >
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
        <nav id="nav-links" className="nav__links" aria-label="Main">
          {NAV.map(([id, label], i) => (
            <a key={id} href={`#${id}`} className="nav__link" onClick={() => setOpen(false)}>
              <span className="nav__num">0{i + 1}</span>
              {label}
            </a>
          ))}
          {profile.cv && (
            <a className="nav__cv" href={profile.cv} download>
              Résumé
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
      <div className="hero__glow" aria-hidden="true" />
      <div className="wrap hero__inner">
        <p className="eyebrow" data-intro data-node="section">
          <span className="dot" aria-hidden="true" />
          {profile.role} — {profile.location}
        </p>
        <h1 className="hero__title" data-split>
          <Rich text={profile.headline} />
        </h1>
        <div className="hero__row" data-node="detail">
          <p className="hero__intro" data-intro>
            {profile.intro}
          </p>
          <div className="hero__actions" data-intro>
            <Button href="#research">View research</Button>
            {profile.cv && (
              <Button href={profile.cv} download variant="btn--quiet">
                Résumé
              </Button>
            )}
          </div>
        </div>
        <dl className="hero__stats" data-node="detail">
          {profile.stats.map((s) => (
            <div key={s.label} className="hero__stat" data-intro>
              <dt data-count>{s.value}</dt>
              <dd>{s.label}</dd>
            </div>
          ))}
        </dl>
        <div className="hero__foot" data-intro>
          <p className="hero__status">
            <span className="dot dot--live" aria-hidden="true" />
            {profile.status}
          </p>
          <p className="hero__scroll" aria-hidden="true">
            Scroll <span className="hero__scroll-line" />
          </p>
        </div>
      </div>
    </section>
  )
}

function Marquee({ items }) {
  const row = items.map((t) => (
    <span key={t} className="marquee__item">
      {t}
      <span className="marquee__sep" aria-hidden="true">
        ✦
      </span>
    </span>
  ))
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  )
}

function About({ profile }) {
  const [statement, ...rest] = profile.about
  return (
    <section className="section about" id="about">
      <div className="wrap">
        <Label index="04">About</Label>
        <p className="about__statement" data-scrub-words data-node="detail">
          {statement}
        </p>
        <div className="about__grid">
          <div className="about__more" data-reveal>
            {rest.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <div className="skills" data-node="detail">
            {profile.skills.map((g) => (
              <div key={g.group} className="skills__col" data-reveal>
                <h3>{g.group}</h3>
                <ul>
                  {g.items.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Clock() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return <span>{time} IST</span>
}

function Contact({ profile }) {
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <Label index="08">Contact</Label>
        <h2 className="contact__title" data-split>
          Let’s build something <em>measurable</em>.
        </h2>
        <div className="contact__row" data-node="detail">
          <a className="contact__email" href={`mailto:${profile.email}`} data-reveal>
            {profile.email}
          </a>
          <div className="contact__actions" data-reveal>
            <Button href={`mailto:${profile.email}`}>Start a conversation</Button>
            {profile.cv && (
              <Button href={profile.cv} download variant="btn--quiet">
                Résumé
              </Button>
            )}
          </div>
        </div>
        <div className="contact__links" data-reveal>
          {profile.links.map((l) => (
            <TextLink key={l.url} href={l.url}>
              {l.label}
            </TextLink>
          ))}
        </div>
        <div className="contact__base">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>
            {profile.location} · <Clock />
          </span>
          <a href="#top" className="tlink">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const { data, error } = useContent()
  const pageRef = useRef(null)

  useEffect(() => {
    if (!data) return
    let cleanup = () => {}
    let cancelled = false
    // Wait for fonts so line splitting measures the real typeface.
    document.fonts.ready.then(() => {
      if (!cancelled) cleanup = initMotion()
    })
    return () => {
      cancelled = true
      cleanup()
    }
  }, [data])

  useEffect(() => {
    if (error) document.getElementById('preloader')?.remove()
  }, [error])

  if (error) {
    return <main className="wrap state">Couldn’t load the site content. Please refresh.</main>
  }
  if (!data) return null

  const { profile, mosaic, projects, artifacts, experience, certifications } = data
  const focus = profile.skills.flatMap((g) => g.items).slice(0, 14)

  return (
    <>
      <a className="skip" href="#research">
        Skip to content
      </a>
      <div className="grain" aria-hidden="true" />
      <Nav profile={profile} />
      <div className="page" ref={pageRef}>
      <NeuralPath rootRef={pageRef} />
      <main>
        <Hero profile={profile} />
        <Marquee items={focus} />
        <Mosaic data={mosaic} />
        <Projects data={projects} />
        <Artifacts data={artifacts} />
        <About profile={profile} />
        <Experience data={experience} />
        <Credentials data={certifications} cv={profile.cv} />
        <Wrapped />
      </main>
      <Contact profile={profile} />
      </div>
    </>
  )
}
