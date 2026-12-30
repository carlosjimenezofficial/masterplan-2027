import { t } from './i18n'
import type { DeptId, Lang } from './types'
import type { WheelScoreValue } from './wheelScore'

export function WheelScoreControl({
  lang,
  id,
  label,
  value,
  fallback = 6,
  onChange,
}: {
  lang: Lang
  id: DeptId
  label: string
  value: WheelScoreValue | undefined
  fallback?: number
  onChange: (value: WheelScoreValue) => void
}) {
  const c = t(lang)
  const na = value === null
  const score = typeof value === 'number' ? value : fallback

  return (
    <div className={`wheel-score-row ${na ? 'is-na' : ''}`}>
      <span>{label}</span>
      {na ? (
        <span className="na-track" aria-hidden="true">{c.notApplicable}</span>
      ) : (
        <input
          type="range"
          min={1}
          max={10}
          value={score}
          aria-label={`${c.wheelScore} ${label}`}
          style={{ ['--range-fill' as string]: `${((score - 1) / 9) * 100}%` }}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      )}
      <b>{na ? c.notApplicable : score}</b>
      <button
        type="button"
        className={`na-btn ${na ? 'on' : ''}`}
        title={c.notApplicableHint}
        aria-pressed={na}
        aria-label={`${c.notApplicableHint}: ${label}`}
        onClick={() => onChange(na ? score : null)}
      >
        {c.notApplicable}
      </button>
      <span className="sr-only">{id}</span>
    </div>
  )
}
