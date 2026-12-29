import { lastNDates, isoDate } from './dates'
import type { PlannerState } from './types'

function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function chance(seed: string, percent: number): boolean {
  return hash(seed) % 100 < percent
}

export function hasHistory(state: PlannerState): boolean {
  return Object.keys(state.habitLog).length > 0 || Object.keys(state.checkIns).length > 0
}

export function seedHistory(state: PlannerState, days = 14): PlannerState {
  if (hasHistory(state)) return state
  const dates = lastNDates(days)
  const habitLog: PlannerState['habitLog'] = {}
  const planLog: PlannerState['planLog'] = {}
  const checkIns: PlannerState['checkIns'] = {}
  const moodsEn = ['steady', 'grateful', 'focused', 'tired', 'hopeful', 'calm']
  const moodsEs = ['firme', 'agradecida', 'enfocada', 'cansada', 'con esperanza', 'en calma']
  const moods = state.language === 'es' ? moodsEs : moodsEn

  dates.forEach((date, dayIndex) => {
    const dayBoost = dayIndex === dates.length - 3 ? 18 : dayIndex % 5 === 0 ? -8 : 4
    habitLog[date] = {}
    state.habits.forEach((habit, habitIndex) => {
      const target = Math.max(55, Math.min(96, habit.targetConsistencyPercent + dayBoost - (habitIndex % 3) * 4))
      const weeklySkip = habit.frequency === 'weekly' && dayIndex % 7 !== 2
      habitLog[date][habit.id] = weeklySkip ? false : chance(`${date}-${habit.id}`, target)
    })
    planLog[date] = {}
    state.dailyNonNegotiables.forEach((item, i) => {
      planLog[date][item.id] = chance(`${date}-plan-${item.id}`, 78 + dayBoost - i * 3)
    })
    const energy = 5 + (hash(`${date}-energy`) % 5)
    checkIns[date] = {
      energy,
      mood: moods[hash(`${date}-mood`) % moods.length] ?? moods[0],
      note: '',
    }
  })

  const today = isoDate()
  if (!checkIns[today]) {
    checkIns[today] = { energy: 7, mood: moods[0], note: '' }
  }

  return { ...state, habitLog, planLog, checkIns, historySeeded: true }
}

export function clearSeededHistory(state: PlannerState): PlannerState {
  if (!state.historySeeded) return state
  return {
    ...state,
    habitLog: {},
    planLog: {},
    checkIns: {},
    historySeeded: false,
  }
}
