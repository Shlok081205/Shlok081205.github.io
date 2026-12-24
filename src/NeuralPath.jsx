import { useEffect, useRef } from 'react'

/*
  A neural pathway that runs down the left edge of the page.

  - Every section label  ([data-node="section"]) is a large node.
  - Every detail inside it ([data-node="detail"]) is a small node.
  - A section fans out to its details; details chain to each other; the last
    detail connects to the next section (plus a skip connection section → section).
  - While scrolling, a signal travels down the pathway. Edges fill with gold as
    it passes; each node lights up and draws a link across to its detail.
*/

const NS = 'http://www.w3.org/2000/svg'

function el(tag, attrs, parent) {
  const n = document.createElementNS(NS, tag)
  for (const k in attrs) n.setAttribute(k, attrs[k])
  if (parent) parent.appendChild(n)
  return n
}

function curve(a, b) {
  const my = (a.y + b.y) / 2
  return `M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`
}

export default function NeuralPath({ rootRef }) {
  const svgRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const svg = svgRef.current
    if (!root || !svg) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let nodes = []
    let edges = []
    let head = null
    let headGlow = null
    let headY = 0
    let targetY = 0
    let raf = 0
    let built = false

    const build = () => {
      svg.replaceChildren()
      const rootTop = root.getBoundingClientRect().top + window.scrollY
      const H = root.scrollHeight
      const W = root.clientWidth
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      svg.style.height = `${H}px`

      // Where the page content starts; the pathway lives in the margin before it.
      const wrap = root.querySelector('.wrap')
      const cs = getComputedStyle(wrap)
      const contentLeft = wrap.getBoundingClientRect().left + parseFloat(cs.paddingLeft)
      const narrow = contentLeft < 48
      const x0 = narrow ? 7 : Math.max(22, contentLeft * 0.28)
      const x1 = narrow ? 15 : Math.max(44, contentLeft * 0.62)
      const linkTo = contentLeft - (narrow ? 3 : 16)

      // Collect anchors top to bottom; skip details that share a row.
      const found = [...root.querySelectorAll('[data-node]')]
        .map((e) => {
          const r = e.getBoundingClientRect()
          const isSection = e.dataset.node === 'section'
          return {
            el: e,
            type: isSection ? 'section' : 'detail',
            y: Math.round(r.top + window.scrollY - rootTop + (isSection ? r.height / 2 : Math.min(r.height / 2, 42))),
          }
        })
        .filter((n) => n.el.offsetParent !== null)
        .sort((a, b) => a.y - b.y)
      const list = []
      for (const n of found) {
        const prev = list[list.length - 1]
        if (prev && n.type === 'detail' && Math.abs(n.y - prev.y) < 56) continue
        list.push(n)
      }
      nodes = list.map((n) => ({ ...n, x: n.type === 'section' ? x0 : x1, lit: false }))

      // Edges
      const gEdges = el('g', { class: 'np-edges' }, svg)
      const gLinks = el('g', { class: 'np-links' }, svg)
      const gNodes = el('g', { class: 'np-nodes' }, svg)
      edges = []
      const addEdge = (a, b, kind) => {
        const d = curve(a, b)
        const base = el('path', { d, class: `np-edge np-edge--${kind}` }, gEdges)
        const lit = el('path', { d, class: `np-edge-lit np-edge-lit--${kind}` }, gEdges)
        const len = lit.getTotalLength()
        lit.style.strokeDasharray = `${len} ${len}`
        lit.style.strokeDashoffset = `${len}`
        edges.push({ a, b, lit, len, base, shown: -1 })
      }
      let lastSection = null
      let prev = null
      for (const n of nodes) {
        if (n.type === 'section') {
          if (prev) addEdge(prev, n, 'chain')
          if (lastSection && lastSection !== prev) addEdge(lastSection, n, 'skip')
          lastSection = n
        } else {
          if (lastSection && prev !== lastSection) addEdge(lastSection, n, 'fan')
          if (prev) addEdge(prev, n, 'chain')
        }
        prev = n
      }

      // Nodes and their links across to the content
      for (const n of nodes) {
        const big = n.type === 'section'
        n.link = el('line', { x1: n.x, y1: n.y, x2: linkTo, y2: n.y, class: 'np-link' }, gLinks)
        const llen = Math.max(1, linkTo - n.x)
        n.link.style.strokeDasharray = `${llen} ${llen}`
        n.link.style.strokeDashoffset = `${llen}`
        n.llen = llen
        const s = narrow ? 0.7 : 1
        n.halo = el('circle', { cx: n.x, cy: n.y, r: (big ? 18 : 11) * s, class: 'np-halo' }, gNodes)
        n.ring = el('circle', { cx: n.x, cy: n.y, r: (big ? 6.5 : 4) * s, class: `np-node ${big ? 'np-node--section' : ''}` }, gNodes)
        n.core = el('circle', { cx: n.x, cy: n.y, r: (big ? 2.8 : 1.8) * s, class: 'np-core' }, gNodes)
        n.lit = false
      }

      headGlow = el('circle', { cx: x0, cy: 0, r: 16, class: 'np-head-glow' }, svg)
      head = el('circle', { cx: x0, cy: 0, r: 2.6, class: 'np-head' }, svg)
      built = true
      targetY = headY = computeTarget()
      render(true)
    }

    // The signal sits a little below the middle of the screen.
    const computeTarget = () => {
      const rootTop = root.getBoundingClientRect().top + window.scrollY
      if (reduce) return root.scrollHeight
      // Near the end of the page, let the signal run all the way to the last node.
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const remaining = Math.max(0, maxScroll - window.scrollY)
      const endBoost = remaining < window.innerHeight ? (1 - remaining / window.innerHeight) * 0.42 : 0
      return window.scrollY + window.innerHeight * (0.58 + endBoost) - rootTop
    }

    const headX = (y) => {
      // follow the pathway: find the chain edge spanning y
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i]
        const b = nodes[i + 1]
        if (y >= a.y && y <= b.y) {
          const t = (y - a.y) / Math.max(1, b.y - a.y)
          const s = t * t * (3 - 2 * t) // matches the S-curve closely enough
          return a.x + (b.x - a.x) * s
        }
      }
      return nodes.length ? (y < nodes[0].y ? nodes[0].x : nodes[nodes.length - 1].x) : 0
    }

    const render = (force) => {
      if (!built) return
      for (const e of edges) {
        const t = Math.min(1, Math.max(0, (headY - e.a.y) / Math.max(1, e.b.y - e.a.y)))
        const q = Math.round(t * 400) / 400
        if (force || q !== e.shown) {
          e.lit.style.strokeDashoffset = `${e.len * (1 - q)}`
          e.shown = q
        }
      }
      for (const n of nodes) {
        const on = headY >= n.y
        if (on !== n.lit || force) {
          n.lit = on
          n.ring.classList.toggle('is-lit', on)
          n.core.classList.toggle('is-lit', on)
          n.halo.classList.toggle('is-lit', on)
          n.link.style.strokeDashoffset = on ? '0' : `${n.llen}`
          n.link.classList.toggle('is-lit', on)
          n.el.classList.toggle('is-linked', on)
        }
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const y = Math.min(last ? last.y : headY, Math.max(first ? first.y : 0, headY))
      const x = headX(y)
      head.setAttribute('cx', x)
      head.setAttribute('cy', y)
      headGlow.setAttribute('cx', x)
      headGlow.setAttribute('cy', y)
    }

    const loop = () => {
      targetY = computeTarget()
      const diff = targetY - headY
      if (Math.abs(diff) > 0.3) {
        headY += diff * 0.14 // eased follow: smooth even on big jumps
        render(false)
      }
      raf = requestAnimationFrame(loop)
    }

    // Rebuild when layout changes (fonts, accordion, resize).
    let t = 0
    const schedule = () => {
      clearTimeout(t)
      t = setTimeout(build, 120)
    }
    const ro = new ResizeObserver(schedule)
    ro.observe(root)
    window.addEventListener('resize', schedule)
    const startDelay = setTimeout(() => {
      build()
      if (!reduce) raf = requestAnimationFrame(loop)
    }, 200)

    return () => {
      clearTimeout(startDelay)
      clearTimeout(t)
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', schedule)
      root.querySelectorAll('.is-linked').forEach((n) => n.classList.remove('is-linked'))
      svg.replaceChildren()
    }
  }, [rootRef])

  return <svg ref={svgRef} className="neural-path" aria-hidden="true" preserveAspectRatio="none" />
}
