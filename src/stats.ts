import { isoDate, lastNDates } from './dates'
import type { DeptId, PlannerState } from './types'
import { DEPT_IDS } from './types'

export function dayHabitRate(state: PlannerState, date: string): number {
  if (!state.habits.length) return 0
  const log = state.habitLog[date] ?? {}
  const done = state.habits.filter((h) => log[h.id]).length
  return Math.round((done / state.habits.length) * 100)
}

export function todayProgress(state: PlannerState, date = isoDate()): number {
  const plan = state.dailyNonNegotiables
  const planLog = state.planLog[date] ?? {}
  const habitLog = state.habitLog[date] ?? {}
  const planDone = plan.filter((item) => planLog[item.id] || item.done).length
  const habitDone = state.habits.filter((h) => habitLog[h.id]).length
  const total = plan.length + state.habits.length
  if (!total) return 0
  return Math.round(((planDone + habitDone) / total) * 100)
}

export function habitConsistency(state: PlannerState, habitId: string, days = 14): number {
  const dates = lastNDates(days)
  const done = dates.filter((date) => state.habitLog[date]?.[habitId]).length
  return Math.round((done / dates.length) * 100)
}

export function weekSeries(state: PlannerState): { date: string; value: number }[] {
  return lastNDates(7).map((date) => ({ date, value: dayHabitRate(state, date) }))
}

export function fortnightSeries(state: PlannerState): { date: string; value: number }[] {
  return lastNDates(14).map((date) => ({ date, value: dayHabitRate(state, date) }))
}

export function bestDay(state: PlannerState): { date: string; value: number } | null {
  const series = weekSeries(state)
  const ranked = [...series].sort((a, b) => b.value - a.value)
  if (!ranked[0] || ranked[0].value === 0) return null
  return ranked[0]
}

export function weekCheckins(state: PlannerState): { done: number; total: number; percent: number } {
  const dates = lastNDates(7)
  let done = 0
  let total = 0
  dates.forEach((date) => {
    state.habits.forEach((habit) => {
      total += 1
      if (state.habitLog[date]?.[habit.id]) done += 1
    })
  })
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 }
}

export function energySeries(state: PlannerState): { date: string; value: number }[] {
  return lastNDates(7).map((date) => ({
    date,
    value: state.checkIns[date]?.energy ?? 0,
  }))
}

export function energyAverage(state: PlannerState): number {
  const values = energySeries(state).map((d) => d.value).filter((v) => v > 0)
  if (!values.length) return 0
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10)
}

export function departmentScores(state: PlannerState): { id: DeptId; value: number; score: number | null; na: boolean }[] {
  return DEPT_IDS.map((id) => {
    const stored = state.wheelScores?.[id]
    if (stored === null) return { id, score: null, value: 0, na: true }
    if (typeof stored === 'number' && Number.isFinite(stored)) {
      const score = Math.max(1, Math.min(10, Math.round(stored)))
      return { id, score, value: score * 10, na: false }
    }
    const habits = state.habits.filter((h) => h.department === id)
    const goals = [
      ...(state.departments.find((d) => d.id === id)?.goals ?? []),
      ...state.yearlyGoals.filter((g) => g.department === id),
    ]
    if (!habits.length && !goals.length) return { id, score: 6, value: 60, na: false }
    const habitScore = habits.length
      ? habits.reduce((sum, h) => sum + habitConsistency(state, h.id), 0) / habits.length
      : 0
    const goalScore = goals.length ? (goals.filter((g) => g.done).length / goals.length) * 100 : 0
    const value = Math.round(habitScore * 0.7 + goalScore * 0.3 + (habits.length ? 8 : 0))
    const clamped = Math.max(10, Math.min(100, value))
    return { id, score: Math.max(1, Math.min(10, Math.round(clamped / 10))), value: clamped, na: false }
  })
}

export function identityPercent(state: PlannerState): number {
  if (!state.identityAndAffirmations.length) return 0
  return weekCheckins(state).percent
}

export function departmentWeekSeries(state: PlannerState): { date: string; values: Record<DeptId, number> }[] {
  return lastNDates(7).map((date) => {
    const window = lastNDates(7, date)
    const values = {} as Record<DeptId, number>
    DEPT_IDS.forEach((id) => {
      const habits = state.habits.filter((h) => h.department === id)
      if (!habits.length) {
        values[id] = 0
        return
      }
      let done = 0
      let total = 0
      window.forEach((day) => {
        habits.forEach((habit) => {
          total += 1
          if (state.habitLog[day]?.[habit.id]) done += 1
        })
      })
      values[id] = total ? Math.round((done / total) * 100) : 0
    })
    return { date, values }
  })
}

export function yearWeekIntensity(state: PlannerState, weekStart: string): number {
  let sum = 0
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    sum += dayHabitRate(state, iso)
  }
  return Math.round(sum / 7)
}
