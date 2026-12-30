import { ensureFinances } from './finances'
import { ensureWheel } from './importExport'
import { STORAGE_KEY, type PlannerState } from './types'

export function loadState(): PlannerState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PlannerState
    if (!parsed || parsed.schemaVersion !== 1 || !parsed.owner) return null
    return { ...ensureWheel(parsed), finances: ensureFinances(parsed.finances) }
  } catch {
    return null
  }
}

export function saveState(state: PlannerState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY)
}
