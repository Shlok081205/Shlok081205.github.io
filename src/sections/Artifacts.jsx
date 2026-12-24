import { useEffect, useState } from 'react'
import { Reveal } from '../Reveal.jsx'

function formatCount(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`
  return String(n)
}

// Tries the public Hugging Face API for live numbers; keeps the JSON values if it fails.
function useHfStats(id, fallback) {
  const [stats, setStats] = useState(fallback)
  useEffect(() => {
    if (!id) return
    fetch(`https://huggingface.co/api/models/${id}?expand[]=downloadsAllTime&expand[]=likes`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => {
        if (typeof j.downloadsAllTime === 'number') {
          setStats({ downloads: formatCount(j.downloadsAllTime), likes: j.likes ?? fallback.likes })
        }
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])
  return stats
}

function ModelCard({ m }) {
  const stats = useHfStats(m.hfId, { downloads: m.downloads, likes: m.likes })
  return (
    <Reveal as="a" className="artifact artifact--model" href={m.url} target="_blank" rel="noreferrer">
      <p className="mono artifact__platform">{m.platform} · model</p>
      <h3 className="artifact__title mono">{m.title}</h3>
      <p>{m.summary}</p>
      <ul className="artifact__facts mono">
        {m.facts.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <p className="artifact__stats mono">
        <span>↓ {stats.downloads} downloads</span>
        <span>♥ {stats.likes}</span>
      </p>
    </Reveal>
  )
}

export default function Artifacts({ data }) {
  return (
    <section className="section" id="models">
      <div className="wrap">
        <Reveal className="section__head">
          <h2 className="section__label mono">Published models & datasets</h2>
          <p className="lead">Things anyone can download and use today.</p>
        </Reveal>
        <div className="artifacts">
          {data.models.map((m) => (
            <ModelCard key={m.title} m={m} />
          ))}
          {data.datasets.map((d, i) => (
            <Reveal
              as="a"
              key={d.title}
              className="artifact"
              href={d.url}
              target="_blank"
              rel="noreferrer"
              delay={(i + 1) * 70}
            >
              <p className="mono artifact__platform">{d.platform} · dataset</p>
              <h3 className="artifact__title">{d.title}</h3>
              <p>{d.summary}</p>
              <ul className="artifact__facts mono">
                {d.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
