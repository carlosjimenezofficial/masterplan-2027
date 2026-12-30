import { useMemo } from 'react'
import type { DeptId } from './types'

function radarLabelLines(label: string): string[] {
  const na = label.endsWith(' · N/A')
  const base = na ? label.slice(0, -6) : label
  const lines = base.includes('/')
    ? base.split('/')
    : base.length > 16 && base.includes(' ')
      ? (() => {
          const parts = base.split(' ')
          const mid = Math.ceil(parts.length / 2)
          return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')]
        })()
      : [base]
  return na ? [...lines, 'N/A'] : lines
}

const GOLD = '#C9A227'
const INK = '#1C1915'
const SAND = '#E7D7BE'

export function ProgressRing({ value, label, display }: { value: number; label: string; display?: string }) {
  const r = 54
  const c = 2 * Math.PI * r
  const offset = c - (Math.max(0, Math.min(100, value)) / 100) * c
  return (
    <div className="ring-wrap">
      <svg viewBox="0 0 140 140" className="ring" aria-hidden="true">
        <circle cx="70" cy="70" r={r} className="ring-track" />
        <circle
          cx="70"
          cy="70"
          r={r}
          className="ring-value"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="ring-label">
        <strong>{display ?? `${value}%`}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}

export function RadarChart({
  axes,
}: {
  axes: { id: DeptId; label: string; value: number; na?: boolean }[]
}) {
  const size = 440
  const cx = size / 2
  const cy = size / 2 + 2
  const radius = 112
  const points = axes.map((axis, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length
    const r = radius * (axis.value / 100)
    return {
      ...axis,
      angle,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      lx: cx + Math.cos(angle) * (radius + 52),
      ly: cy + Math.sin(angle) * (radius + 52),
    }
  })
  const rings = [0.25, 0.5, 0.75, 1]
  const scored = points.filter((p) => !p.na)
  const polygon = (scored.length ? scored : points).map((p) => `${p.x},${p.y}`).join(' ')

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="radar" role="img">
      {rings.map((ring) => (
        <polygon
          key={ring}
          className="radar-grid"
          points={axes
            .map((_, i) => {
              const angle = -Math.PI / 2 + (i * 2 * Math.PI) / axes.length
              return `${cx + Math.cos(angle) * radius * ring},${cy + Math.sin(angle) * radius * ring}`
            })
            .join(' ')}
        />
      ))}
      {points.map((p) => (
        <line key={p.id} x1={cx} y1={cy} x2={cx + Math.cos(p.angle) * radius} y2={cy + Math.sin(p.angle) * radius} className="radar-axis" />
      ))}
      <polygon points={polygon} className="radar-fill" />
      {points.map((p) => {
        const lines = radarLabelLines(p.label)
        const anchor = Math.cos(p.angle) > 0.35 ? 'start' : Math.cos(p.angle) < -0.35 ? 'end' : 'middle'
        return (
          <g key={`${p.id}-label`}>
            {p.na ? null : <circle cx={p.x} cy={p.y} r="3.5" fill={GOLD} />}
            <text
              x={p.lx}
              y={p.ly}
              textAnchor={anchor}
              dominantBaseline="middle"
              className="radar-text"
            >
              {lines.map((line, index) => (
                <tspan key={line} x={p.lx} dy={index === 0 ? (lines.length > 1 ? -6 : 0) : 12}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function LineChart({
  series,
  labels,
}: {
  series: { label: string; color: string; values: number[] }[]
  labels: string[]
}) {
  const w = 560
  const h = 220
  const pad = { l: 28, r: 12, t: 16, b: 28 }
  const innerW = w - pad.l - pad.r
  const innerH = h - pad.t - pad.b
  const x = (i: number) => pad.l + (labels.length <= 1 ? innerW / 2 : (i * innerW) / (labels.length - 1))
  const y = (v: number) => pad.t + innerH - (Math.max(0, Math.min(100, v)) / 100) * innerH

  const paths = useMemo(
    () =>
      series.map((s) => {
        const d = s.values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(v)}`).join(' ')
        const area = `${d} L ${x(s.values.length - 1)} ${pad.t + innerH} L ${x(0)} ${pad.t + innerH} Z`
        return { ...s, d, area }
      }),
    [series, labels.length],
  )

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="linechart" role="img">
      <defs>
        <linearGradient id="weekFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E7C27A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#C9A227" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      {[0, 25, 50, 75, 100].map((tick) => (
        <g key={tick}>
          <line x1={pad.l} x2={w - pad.r} y1={y(tick)} y2={y(tick)} className="chart-grid" />
        </g>
      ))}
      {paths.map((p, idx) => (
        <g key={p.label}>
          {idx === 0 && <path d={p.area} fill="url(#weekFill)" className="line-area" />}
          <path d={p.d} fill="none" stroke={p.color} strokeWidth={idx === 0 ? 3.2 : 1.4} opacity={idx === 0 ? 1 : 0.45} className="line-path" />
        </g>
      ))}
      {labels.map((label, i) => (
        <text key={label + i} x={x(i)} y={h - 8} textAnchor="middle" className="chart-label">
          {label}
        </text>
      ))}
    </svg>
  )
}

export function BarChart({ values, labels }: { values: number[]; labels: string[] }) {
  const max = Math.max(10, ...values)
  return (
    <div className="bars">
      {values.map((value, i) => (
        <div className="bar-col" key={labels[i] ?? i}>
          <div className="bar-track">
            <div className="bar-fill" style={{ height: `${(value / max) * 100}%` }} />
          </div>
          <span>{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

export function Donut({ value, caption }: { value: number; caption: string }) {
  const r = 62
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 160 160" className="donut">
        <circle cx="80" cy="80" r={r} className="ring-track" />
        <circle cx="80" cy="80" r={r} className="donut-value" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="donut-label">
        <strong>{value}%</strong>
        <span>{caption}</span>
      </div>
    </div>
  )
}

export function EmotionWheel({
  words,
  active,
  onToggle,
}: {
  words: string[]
  active: string[]
  onToggle: (word: string) => void
}) {
  const size = 360
  const cx = 180
  const cy = 180
  const outer = 118
  const inner = 62
  const slice = (2 * Math.PI) / Math.max(words.length, 1)

  function arc(i: number) {
    const a0 = -Math.PI / 2 + i * slice
    const a1 = a0 + slice - 0.03
    const p = (r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
    const [x0, y0] = p(outer, a0)
    const [x1, y1] = p(outer, a1)
    const [x2, y2] = p(inner, a1)
    const [x3, y3] = p(inner, a0)
    return `M ${x0} ${y0} A ${outer} ${outer} 0 0 1 ${x1} ${y1} L ${x2} ${y2} A ${inner} ${inner} 0 0 0 ${x3} ${y3} Z`
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="wheel" role="img">
      {words.map((word, i) => {
        const mid = -Math.PI / 2 + i * slice + slice / 2
        const tx = cx + Math.cos(mid) * (outer + 28)
        const ty = cy + Math.sin(mid) * (outer + 28)
        const on = active.includes(word)
        return (
          <g key={word} className="wheel-slice" onClick={() => onToggle(word)}>
            <path d={arc(i)} fill={on ? GOLD : i % 2 === 0 ? '#F3E6D0' : '#E9D7B8'} stroke="#FBF7F1" strokeWidth="2" />
            <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" fill={INK} className="wheel-text">
              {word}
            </text>
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r={inner - 8} fill="#FBF7F1" stroke={SAND} />
      <text x={cx} y={cy - 6} textAnchor="middle" className="wheel-center">
        {active.length}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" className="wheel-sub">
        / {words.length}
      </text>
    </svg>
  )
}
