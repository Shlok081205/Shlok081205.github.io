import { useEffect, useState } from 'react'

// Content lives in public/content/*.json so the /admin panel (Decap CMS)
// can edit it without touching code.
const FILES = ['profile', 'mosaic', 'projects', 'artifacts', 'experience', 'certifications']

export function useContent() {
  const [state, setState] = useState({ data: null, error: null })
  useEffect(() => {
    const base = import.meta.env.BASE_URL
    Promise.all(
      FILES.map((f) =>
        fetch(`${base}content/${f}.json`, { cache: 'no-cache' }).then((r) => {
          if (!r.ok) throw new Error(`${f}.json: ${r.status}`)
          return r.json()
        }),
      ),
    )
      .then((parts) => {
        const data = Object.fromEntries(FILES.map((f, i) => [f, parts[i]]))
        setState({ data, error: null })
      })
      .catch((error) => setState({ data: null, error }))
  }, [])
  return state
}
