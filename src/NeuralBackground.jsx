import { useEffect, useRef } from 'react'

/*
  A quiet, fixed background: a small feed-forward network.
  Signals travel from layer to layer like a forward pass and light up the
  nodes they reach. Nodes near the pointer glow. Drawn on one <canvas>.
*/

const INK = '236, 235, 230'
const BRASS = '200, 169, 126'

function layerSizes(w) {
  if (w < 640) return [3, 5, 5, 2]
  if (w < 1100) return [4, 6, 6, 6, 3]
  return [4, 7, 8, 8, 7, 3]
}

function build(w, h) {
  const sizes = layerSizes(w)
  const padX = w * 0.07
  const padY = h * 0.16
  const layers = sizes.map((n, li) => {
    const x = padX + ((w - padX * 2) * li) / (sizes.length - 1)
    const span = h - padY * 2
    const gap = span / Math.max(n, 2)
    const top = padY + (span - gap * (n - 1)) / 2
    return Array.from({ length: n }, (_, i) => ({
      bx: x + (Math.random() - 0.5) * 30,
      by: top + gap * i + (Math.random() - 0.5) * 24,
      x: 0,
      y: 0,
      phase: Math.random() * Math.PI * 2,
      speed: 0.25 + Math.random() * 0.25,
      act: 0,
      layer: li,
    }))
  })
  const edges = []
  for (let li = 0; li < layers.length - 1; li++) {
    for (const a of layers[li]) {
      a.out = []
      for (const b of layers[li + 1]) {
        const e = { a, b, heat: 0 }
        a.out.push(e)
        edges.push(e)
      }
    }
  }
  layers[layers.length - 1].forEach((n) => (n.out = []))
  return { layers, edges }
}

function pickSome(arr, k) {
  const copy = arr.slice()
  const out = []
  while (copy.length && out.length < k) out.push(copy.splice((Math.random() * copy.length) | 0, 1)[0])
  return out
}

export default function NeuralBackground() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let dpr = 1
    let net = { layers: [], edges: [] }
    let pulses = []
    let raf = 0
    let last = performance.now()
    let nextPass = 0
    let time = 0
    const pointer = { x: -9999, y: -9999 }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      net = build(w, h)
      pulses = []
      if (reduce) draw(0)
    }

    // Fire from a couple of input nodes; each arrival fires onward.
    const firePass = () => {
      for (const n of pickSome(net.layers[0], 1 + ((Math.random() * 2) | 0))) fire(n)
    }
    const fire = (node) => {
      node.act = 1
      if (!node.out.length || pulses.length > 60) return
      for (const e of pickSome(node.out, 1 + ((Math.random() * 2) | 0))) {
        pulses.push({ e, t: 0, speed: 0.55 + Math.random() * 0.35 })
      }
    }

    const draw = (dt) => {
      time += dt
      ctx.clearRect(0, 0, w, h)

      // gentle drift
      for (const layer of net.layers) {
        for (const n of layer) {
          n.x = n.bx + Math.sin(time * n.speed + n.phase) * 6
          n.y = n.by + Math.cos(time * n.speed * 0.8 + n.phase) * 8
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y)
          if (d < 180) n.act = Math.max(n.act, (1 - d / 180) * 0.55)
          n.act *= Math.pow(0.18, dt) // fades over about a second
        }
      }

      // connections
      ctx.lineWidth = 1
      for (const e of net.edges) {
        e.heat *= Math.pow(0.25, dt)
        const glow = Math.max(e.heat, (e.a.act + e.b.act) * 0.18)
        ctx.strokeStyle = `rgba(${INK}, ${0.035 + glow * 0.22})`
        ctx.beginPath()
        ctx.moveTo(e.a.x, e.a.y)
        ctx.lineTo(e.b.x, e.b.y)
        ctx.stroke()
      }

      // signals with a short fading tail
      const alive = []
      for (const p of pulses) {
        p.t += p.speed * dt
        const { a, b } = p.e
        p.e.heat = Math.max(p.e.heat, 0.6)
        if (p.t >= 1) {
          fire(b)
          continue
        }
        alive.push(p)
        const t0 = Math.max(0, p.t - 0.16)
        const x0 = a.x + (b.x - a.x) * t0
        const y0 = a.y + (b.y - a.y) * t0
        const x1 = a.x + (b.x - a.x) * p.t
        const y1 = a.y + (b.y - a.y) * p.t
        const g = ctx.createLinearGradient(x0, y0, x1, y1)
        g.addColorStop(0, `rgba(${BRASS}, 0)`)
        g.addColorStop(1, `rgba(${BRASS}, 0.75)`)
        ctx.strokeStyle = g
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.moveTo(x0, y0)
        ctx.lineTo(x1, y1)
        ctx.stroke()
        ctx.fillStyle = `rgba(${BRASS}, 0.9)`
        ctx.beginPath()
        ctx.arc(x1, y1, 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      pulses = alive

      // nodes
      for (const layer of net.layers) {
        for (const n of layer) {
          if (n.act > 0.04) {
            const r = 10 + n.act * 16
            const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r)
            g.addColorStop(0, `rgba(${BRASS}, ${0.28 * n.act})`)
            g.addColorStop(1, `rgba(${BRASS}, 0)`)
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = `rgba(10, 10, 11, 1)`
          ctx.strokeStyle = `rgba(${n.act > 0.1 ? BRASS : INK}, ${0.22 + n.act * 0.6})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(n.x, n.y, 3 + n.act * 1.5, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
          if (n.act > 0.1) {
            ctx.fillStyle = `rgba(${BRASS}, ${n.act * 0.9})`
            ctx.beginPath()
            ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
    }

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!document.hidden) {
        if (now > nextPass) {
          firePass()
          nextPass = now + 1400 + Math.random() * 1200
        }
        draw(dt)
      }
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onLeave = () => {
      pointer.x = pointer.y = -9999
    }
    let resizeTimer
    const onResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(resize, 150)
    }

    // Full strength in the hero, quieter behind the content below it.
    const onScroll = () => {
      const k = Math.min(1, window.scrollY / (window.innerHeight * 0.9))
      canvas.style.opacity = String(1 - k * 0.6)
    }

    resize()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    if (!reduce) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('pointerleave', onLeave)
      raf = requestAnimationFrame(loop)
    }
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="neural" aria-hidden="true" />
}
