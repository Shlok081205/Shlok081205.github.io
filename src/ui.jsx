// Small shared pieces: buttons, links, labels, rich headline text.

// "*word*" in content becomes italic serif emphasis.
export function Rich({ text }) {
  const parts = String(text).split(/(\*[^*]+\*)/g)
  return parts.map((p, i) =>
    p.startsWith('*') && p.endsWith('*') ? <em key={i}>{p.slice(1, -1)}</em> : p,
  )
}

function Roll({ children }) {
  return (
    <span className="roll" aria-hidden="true">
      <span>{children}</span>
      <span>{children}</span>
    </span>
  )
}

// Outlined pill button. The label rolls up on hover; the arrow slides.
export function Button({ href, children, download, external, variant = '', magnetic = true }) {
  const props = {}
  if (download) props.download = true
  if (external) {
    props.target = '_blank'
    props.rel = 'noreferrer'
  }
  return (
    <a className={`btn ${variant}`} href={href} data-magnetic={magnetic ? '' : undefined} {...props}>
      <span className="sr-only">{children}</span>
      <Roll>{children}</Roll>
      <span className="btn__icon" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path
            d={download ? 'M8 2v10M3.5 7.5 8 12l4.5-4.5M3 14.5h10' : 'M3 13 13 3M5.5 3H13v7.5'}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      </span>
    </a>
  )
}

// Text link with an underline that draws in from the left.
export function TextLink({ href, children, external = true, className = '' }) {
  const props = external ? { target: '_blank', rel: 'noreferrer' } : {}
  return (
    <a className={`tlink ${className}`} href={href} {...props}>
      {children}
      {external && <span aria-hidden="true" className="tlink__arrow">↗</span>}
    </a>
  )
}

export function Label({ index, children }) {
  return (
    <p className="label" data-reveal data-node={index ? 'section' : undefined}>
      {index && <span className="label__index">{index}</span>}
      {children}
    </p>
  )
}
