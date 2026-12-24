import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

const EASE = 'expo.out'

// Splits "96.0%" into { prefix: '', value: 96, decimals: 1, suffix: '%' }.
function parseCount(text) {
  const m = String(text).match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/)
  if (!m) return null
  const raw = m[2].replace(/,/g, '')
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0
  return { prefix: m[1], value: parseFloat(raw), decimals, suffix: m[3], comma: m[2].includes(',') }
}

function formatCount(n, { prefix, decimals, suffix, comma }) {
  let s = n.toFixed(decimals)
  if (comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals })
  return `${prefix}${s}${suffix}`
}

function hidePreloader() {
  const pre = document.getElementById('preloader')
  if (pre) pre.remove()
  document.documentElement.classList.remove('is-loading')
}

/**
 * Starts smooth scrolling and every scroll animation on the page.
 * Returns a cleanup function.
 */
export function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const html = document.documentElement

  if (reduce) {
    hidePreloader()
    html.classList.add('motion-off')
    return () => {}
  }

  html.classList.add('motion-on')
  const splits = []
  const cleanups = []

  // ---------- smooth scroll ----------
  const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
  lenis.on('scroll', ScrollTrigger.update)
  const raf = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(raf)
  gsap.ticker.lagSmoothing(0)
  window.__lenis = lenis

  const onAnchor = (e) => {
    const a = e.target.closest('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href')
    const target = id === '#top' ? 0 : document.querySelector(id)
    if (target === null) return
    e.preventDefault()
    lenis.scrollTo(target, { offset: id === '#top' ? 0 : -72, duration: 1.4 })
    history.replaceState(null, '', id)
  }
  document.addEventListener('click', onAnchor)
  cleanups.push(() => document.removeEventListener('click', onAnchor))

  const ctx = gsap.context(() => {
    // ---------- nav: hide on scroll down, show on scroll up ----------
    const nav = document.querySelector('.nav')
    if (nav) {
      ScrollTrigger.create({
        start: 'top -80',
        end: 'max',
        onUpdate: (self) => {
          nav.classList.toggle('nav--hidden', self.direction === 1 && self.scroll() > 400)
          nav.classList.toggle('nav--solid', self.scroll() > 40)
        },
      })
    }

    // ---------- headings: lines rise out of a mask ----------
    gsap.utils.toArray('[data-split]').forEach((el) => {
      if (el.closest('.hero')) return // the hero has its own intro timeline
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'line' })
      splits.push(split)
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.2,
        ease: EASE,
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      })
    })

    // ---------- generic fade-up ----------
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) =>
        gsap.fromTo(
          els,
          { y: 36, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.1, ease: EASE, stagger: 0.09, overwrite: true },
        ),
    })

    // ---------- hairlines draw across ----------
    gsap.utils.toArray('[data-line]').forEach((el) => {
      gsap.from(el, {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.4,
        ease: 'expo.inOut',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      })
    })

    // ---------- numbers count up ----------
    gsap.utils.toArray('[data-count]').forEach((el) => {
      if (el.closest('.hero')) return
      el.dataset.countTo ||= el.textContent
      const spec = parseCount(el.dataset.countTo)
      if (!spec) return
      const obj = { n: 0 }
      el.textContent = formatCount(0, spec)
      gsap.to(obj, {
        n: spec.value,
        duration: 1.8,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = formatCount(obj.n, spec)),
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      })
    })

    // ---------- benchmark bars grow ----------
    gsap.utils.toArray('[data-bar]').forEach((el) => {
      gsap.fromTo(
        el,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.6,
          ease: 'expo.out',
          delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        },
      )
    })

    // ---------- statement text lights up word by word while scrolling ----------
    gsap.utils.toArray('[data-scrub-words]').forEach((el) => {
      const split = SplitText.create(el, { type: 'words', wordsClass: 'word' })
      splits.push(split)
      gsap.fromTo(
        split.words,
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
        },
      )
    })

    // ---------- gentle parallax ----------
    gsap.utils.toArray('[data-parallax]').forEach((el) => {
      const amount = Number(el.dataset.parallax || 60)
      gsap.fromTo(
        el,
        { y: amount },
        {
          y: -amount,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    })

    // ---------- hero light follows the pointer, slowly ----------
    const glow = document.querySelector('.hero__glow')
    if (glow && window.matchMedia('(pointer: fine)').matches) {
      const xTo = gsap.quickTo(glow, 'x', { duration: 2.4, ease: 'power3.out' })
      const yTo = gsap.quickTo(glow, 'y', { duration: 2.4, ease: 'power3.out' })
      const onMove = (e) => {
        xTo((e.clientX / window.innerWidth - 0.5) * 220)
        yTo((e.clientY / window.innerHeight - 0.5) * 160)
      }
      window.addEventListener('pointermove', onMove)
      cleanups.push(() => window.removeEventListener('pointermove', onMove))
    }
  })

  // ---------- magnetic buttons ----------
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.4)' })
      const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.4)' })
      const move = (e) => {
        const r = el.getBoundingClientRect()
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3)
        yTo((e.clientY - (r.top + r.height / 2)) * 0.4)
      }
      const leave = () => {
        xTo(0)
        yTo(0)
      }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerleave', leave)
      cleanups.push(() => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerleave', leave)
      })
    })
  }

  // ---------- preloader, then the hero intro ----------
  const intro = gsap.timeline({ paused: true })
  const heroTitle = document.querySelector('.hero [data-split]')
  if (heroTitle) {
    const split = SplitText.create(heroTitle, { type: 'lines', mask: 'lines', linesClass: 'line' })
    splits.push(split)
    intro.from(split.lines, { yPercent: 115, duration: 1.5, ease: EASE, stagger: 0.1 }, 0)
  }
  intro.from('.hero [data-intro]', { y: 24, autoAlpha: 0, duration: 1.2, ease: EASE, stagger: 0.08 }, 0.35)
  intro.from('.nav__inner', { y: -20, autoAlpha: 0, duration: 1, ease: EASE }, 0.2)
  document.querySelectorAll('.hero [data-count]').forEach((el, i) => {
    el.dataset.countTo ||= el.textContent
    const spec = parseCount(el.dataset.countTo)
    if (!spec) return
    const obj = { n: 0 }
    el.textContent = formatCount(0, spec)
    intro.to(
      obj,
      { n: spec.value, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = formatCount(obj.n, spec)) },
      0.7 + i * 0.08,
    )
  })

  const pre = document.getElementById('preloader')
  let preTl
  if (pre) {
    const counter = pre.querySelector('.preloader__count')
    const bar = pre.querySelector('.preloader__bar span')
    const progress = { p: 0 }
    lenis.stop()
    preTl = gsap.timeline({
      onComplete: () => {
        hidePreloader()
        lenis.start()
        ScrollTrigger.refresh()
      },
    })
    preTl
      .to(progress, {
        p: 100,
        duration: 1.4,
        ease: 'power2.inOut',
        onUpdate: () => {
          const v = Math.round(progress.p)
          if (counter) counter.textContent = String(v).padStart(3, '0')
          if (bar) bar.style.transform = `scaleX(${progress.p / 100})`
        },
      })
      .to(pre.querySelectorAll('.preloader__inner > *'), { yPercent: -120, autoAlpha: 0, duration: 0.6, ease: 'power3.in', stagger: 0.04 })
      .to(pre, { yPercent: -100, duration: 1.0, ease: 'expo.inOut' }, '-=0.15')
      .add(() => intro.play(), '-=0.55')
  } else {
    hidePreloader()
    intro.play()
  }

  ScrollTrigger.refresh()

  return () => {
    preTl?.revert()
    intro.revert()
    ctx.revert()
    document.querySelectorAll('[data-count-to]').forEach((el) => (el.textContent = el.dataset.countTo))
    splits.forEach((s) => s.revert())
    cleanups.forEach((fn) => fn())
    gsap.ticker.remove(raf)
    lenis.destroy()
    delete window.__lenis
    html.classList.remove('motion-on')
  }
}
