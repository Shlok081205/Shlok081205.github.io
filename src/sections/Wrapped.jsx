import { Button, Label } from '../ui.jsx'

// Commits per active day in 2026 (India time), counted from the git history of
// 14 public repos on every branch. The full story is public/wrapped/index.html.
const DAYS = {
  '2026-01-22': 2,
  '2026-01-25': 2,
  '2026-02-03': 4,
  '2026-02-04': 1,
  '2026-02-05': 4,
  '2026-02-06': 1,
  '2026-02-08': 1,
  '2026-02-09': 3,
  '2026-02-19': 4,
  '2026-03-11': 14,
  '2026-03-13': 2,
  '2026-03-14': 2,
  '2026-03-16': 1,
  '2026-03-17': 1,
  '2026-03-19': 2,
  '2026-03-23': 1,
  '2026-03-24': 1,
  '2026-03-25': 3,
  '2026-03-28': 8,
  '2026-04-10': 4,
  '2026-04-11': 1,
  '2026-04-13': 2,
  '2026-04-14': 1,
  '2026-04-15': 3,
  '2026-04-16': 2,
  '2026-04-17': 1,
  '2026-04-18': 1,
  '2026-04-20': 1,
  '2026-04-21': 1,
  '2026-04-23': 1,
  '2026-04-24': 1,
  '2026-04-25': 1,
  '2026-04-28': 1,
  '2026-04-29': 1,
  '2026-05-18': 1,
  '2026-05-19': 1,
  '2026-05-20': 1,
  '2026-05-21': 1,
  '2026-05-22': 1,
  '2026-05-23': 1,
  '2026-05-25': 1,
  '2026-05-26': 1,
  '2026-05-27': 1,
  '2026-05-29': 1,
  '2026-05-30': 1,
  '2026-06-01': 1,
  '2026-06-02': 1,
  '2026-06-03': 1,
  '2026-06-13': 2,
  '2026-06-19': 5,
  '2026-06-23': 5,
  '2026-06-30': 1,
  '2026-07-01': 1,
  '2026-07-02': 1,
  '2026-07-03': 1,
  '2026-07-04': 3,
  '2026-07-07': 2,
  '2026-07-08': 1,
  '2026-07-18': 7,
  '2026-07-24': 1,
  '2026-07-25': 1,
  '2026-07-27': 2,
  '2026-08-05': 2,
  '2026-08-07': 2,
  '2026-08-16': 1,
  '2026-08-24': 1,
  '2026-09-10': 6,
  '2026-09-11': 8,
  '2026-09-14': 10,
  '2026-09-15': 4,
  '2026-09-29': 6,
  '2026-09-30': 1,
  '2026-10-31': 8,
  '2026-11-21': 4,
  '2026-11-23': 10,
  '2026-11-25': 9,
  '2026-12-04': 3,
  '2026-12-14': 1,
  '2026-12-15': 1,
  '2026-12-16': 9,
  '2026-12-17': 3,
  '2026-12-21': 6,
  '2026-12-24': 8,
}

const STATS = [
  ['229', 'commits'],
  ['83', 'active days'],
  ['14', 'repositories'],
]

const level = (n) => (n > 9 ? 4 : n > 4 ? 3 : n > 1 ? 2 : n)

// One cell per day, in week columns that start on Sunday.
const first = Date.UTC(2026, 0, 1)
const offset = new Date(first).getUTCDay()
const CELLS = Array.from({ length: 365 }, (_, i) => {
  const date = new Date(first + i * 864e5).toISOString().slice(0, 10)
  return { date, level: level(DAYS[date] ?? 0) }
})

export default function Wrapped() {
  return (
    <section className="section wrapped" id="wrapped">
      <div className="wrap">
        <div className="section__head section__head--row">
          <div>
            <Label index="07">Year in code</Label>
            <h2 className="display" data-split>
              2026, <em>wrapped</em>.
            </h2>
          </div>
          <div data-reveal>
            <Button href="/wrapped/">Play my GitHub Wrapped</Button>
          </div>
        </div>
        <div
          className="wrapped__cal"
          role="img"
          aria-label="Calendar of 2026 with the 83 days I committed code highlighted"
          data-reveal
          data-node="detail"
        >
          {CELLS.map((c, i) => (
            <i key={c.date} data-level={c.level} style={i === 0 ? { gridRowStart: offset + 1 } : undefined} />
          ))}
        </div>
        <dl className="wrapped__stats" data-node="detail">
          {STATS.map(([value, label]) => (
            <div key={label} data-reveal>
              <dt data-count>{value}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
