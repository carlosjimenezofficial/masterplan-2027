import type { DeptId, PlannerState } from './types'

export type WheelScoreValue = number | null

export function isWheelNa(value: unknown): boolean {
  if (value == null) return value === null
  if (typeof value === 'string') {
    const key = value.trim().toLowerCase()
    return key === 'n/a' || key === 'na' || key === 'no aplica'
  }
  if (typeof value === 'object' && !Array.isArray(value)) {
    const rec = value as { na?: unknown }
    return rec.na === true
  }
  return false
}

export function parseWheelScore(value: unknown): WheelScoreValue | undefined {
  if (isWheelNa(value)) return null
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(1, Math.min(10, Math.round(value)))
  }
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Math.max(1, Math.min(10, Math.round(Number(value))))
  }
  return undefined
}

export function wheelBalance(scores: { score: number | null; na?: boolean }[]): number | null {
  const live = scores.filter((item) => !item.na && typeof item.score === 'number')
  if (!live.length) return null
  const sum = live.reduce((total, item) => total + (item.score ?? 0), 0)
  return Math.round((sum / live.length) * 10) / 10
}

export function setWheelScore(
  state: PlannerState,
  id: DeptId,
  value: WheelScoreValue,
): PlannerState {
  return {
    ...state,
    persona: state.persona === 'sample' ? 'custom' : state.persona,
    wheelScores: { ...state.wheelScores, [id]: value },
  }
}
