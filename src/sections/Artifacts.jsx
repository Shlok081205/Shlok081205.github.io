import { useEffect, useState } from 'react'
import { Label } from '../ui.jsx'

function formatCount(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`
  return String(n)
}

// Live numbers from the public Hugging Face API; keeps the saved values if it fails.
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

function Card({ item, kind, stats }) {
  return (
    <a className={`artifact ${kind === 'model' ? 'artifact--model' : ''}`} href={item.url} target="_blank" rel="noreferrer" data-reveal data-node="detail">
      <span className="artifact__top">
        <span>{item.platform}</span>
        <span>{kind}</span>
      </span>
      <span className="artifact__title">{item.title}</span>
      <span className="artifact__summary">{item.summary}</span>
      <span className="artifact__facts">
        {item.facts.map((f) => (
          <span key={f}>{f}</span>
        ))}
      </span>
      {stats && (
        <span className="artifact__stats">
          <span>
            <strong>{stats.downloads}</strong> downloads
          </span>
          <span>
            <strong>{stats.likes}</strong> likes
          </span>
        </span>
      )}
      <span className="artifact__cta" aria-hidden="true">
        Open ↗
      </span>
    </a>
  )
}

function ModelCard({ m }) {
  const stats = useHfStats(m.hfId, { downloads: m.downloads, likes: m.likes })
  return <Card item={m} kind="model" stats={stats} />
}

export default function Artifacts({ data }) {
  return (
    <section className="section artifacts" id="models">
      <div className="wrap">
        <div className="section__head">
          <Label index="03">Published</Label>
          <h2 className="display" data-split>
            Open models <em>&amp;</em> datasets.
          </h2>
          <p className="section__lead" data-reveal>
            Things anyone can download and use today.
          </p>
        </div>
        <div className="artifacts__grid">
          {data.models.map((m) => (
            <ModelCard key={m.title} m={m} />
          ))}
          {data.datasets.map((d) => (
            <Card key={d.title} item={d} kind="dataset" />
          ))}
        </div>
      </div>
    </section>
  )
}
