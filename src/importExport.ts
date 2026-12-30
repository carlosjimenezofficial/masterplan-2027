import { uid } from './dates'
import { ensureFinances } from './finances'
import { seedHistory } from './seed'
import type {
  DeptId,
  GoalItem,
  Habit,
  Lang,
  PlannerState,
  QuarterlyGoal,
} from './types'
import { DEPT_IDS } from './types'
import { parseWheelScore } from './wheelScore'

const DEPT_ALIASES: Record<string, DeptId> = {
  spiritual: 'spiritual',
  spirituality: 'spiritual',
  espiritual: 'spiritual',
  espiritualidad: 'spiritual',
  emotional: 'spiritual',
  emocional: 'spiritual',
  health: 'health',
  'health/fitness': 'health',
  fitness: 'health',
  physical: 'health',
  fisico: 'health',
  físico: 'health',
  'salud y ejercicio': 'health',
  family: 'family',
  'family/children/parenting': 'family',
  familia: 'family',
  'familia e hijos': 'family',
  partner: 'partner',
  'partner/spouse': 'partner',
  spouse: 'partner',
  pareja: 'partner',
  love: 'partner',
  amor: 'partner',
  relationship: 'partner',
  marriage: 'partner',
  friends: 'friends',
  'friends/community': 'friends',
  'friends & community': 'friends',
  'amigos y comunidad': 'friends',
  community: 'friends',
  impact: 'friends',
  impacto: 'friends',
  business: 'business',
  'career/business': 'business',
  'business & career': 'business',
  career: 'business',
  negocio: 'business',
  'carrera y negocio': 'business',
  'negocio y carrera': 'business',
  money: 'money',
  'money/finances': 'money',
  finances: 'money',
  'business/money': 'money',
  'dinero y finanzas': 'money',
  growth: 'growth',
  'growth/learning': 'growth',
  learning: 'growth',
  mental: 'growth',
  'crecimiento y aprendizaje': 'growth',
  fun: 'fun',
  diversion: 'fun',
  diversión: 'fun',
  'fun & adventure': 'fun',
  environment: 'environment',
  'environment/location': 'environment',
  location: 'environment',
  home: 'environment',
  'entorno y hogar': 'environment',
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      if (typeof item === 'string') return item
      const rec = asRecord(item)
      return rec ? asString(rec.title || rec.name || rec.text) : ''
    })
    .filter(Boolean)
}

function deptId(value: unknown, fallback: DeptId = 'growth'): DeptId {
  const key = asString(value).trim().toLowerCase()
  return DEPT_ALIASES[key] ?? fallback
}

function goalItems(value: unknown, prefix: string): GoalItem[] {
  if (!Array.isArray(value)) return []
  const out: GoalItem[] = []
  value.forEach((item, index) => {
    if (typeof item === 'string' && item.trim()) {
      out.push({ id: `${prefix}-${index + 1}`, title: item, done: false })
      return
    }
    const rec = asRecord(item)
    if (!rec) return
    const title = asString(rec.title || rec.name)
    if (!title) return
    out.push({
      id: asString(rec.id, `${prefix}-${index + 1}`),
      title,
      department: rec.department ? deptId(rec.department) : undefined,
      done: Boolean(rec.done),
    })
  })
  return out
}

function quarterlyItems(value: unknown): QuarterlyGoal[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item, index) => {
      if (typeof item === 'string') {
        return { id: `q-${index + 1}`, quarter: '', title: item, done: false }
      }
      const rec = asRecord(item)
      if (!rec) return null
      const title = asString(rec.title)
      if (!title) return null
      return {
        id: asString(rec.id, `q-${index + 1}`),
        quarter: asString(rec.quarter),
        title,
        type: asString(rec.type) || undefined,
        done: Boolean(rec.done),
      }
    })
    .filter((item): item is QuarterlyGoal => Boolean(item))
}

function habitFrequency(value: unknown): Habit['frequency'] {
  const raw = asString(value).toLowerCase()
  if (raw === 'weekly') return 'weekly'
  if (raw === 'daily') return 'daily'
  return 'flexible'
}

function guessDepartment(name: string): DeptId {
  const n = name.toLowerCase()
  if (/(pray|bible|church|quiet|sabbath|faith|forgive|oración|iglesia|dios|reposo)/.test(n)) return 'spiritual'
  if (/(train|workout|run|eat|sleep|wake|basket|entren|correr|comer|dorm|levant|salud)/.test(n)) return 'health'
  if (/(family|parent|child|familia|padre|hijo)/.test(n)) return 'family'
  if (/(date|wife|partner|spouse|cita|esposa|pareja)/.test(n)) return 'partner'
  if (/(friend|community|amigo|comunidad)/.test(n)) return 'friends'
  if (/(money|financ|budget|dinero|finanz)/.test(n)) return 'money'
  if (/(read|book|learn|journal|mind|leer|libro|diario|mente)/.test(n)) return 'growth'
  if (/(adventure|trip|fun|aventur|viaje|divers)/.test(n)) return 'fun'
  if (/(home|house|room|entorno|hogar|casa)/.test(n)) return 'environment'
  if (/(review|commit|business|plan|career|revis|negocio|carrera)/.test(n)) return 'business'
  return 'growth'
}

function habitsFrom(value: unknown): Habit[] {
  if (!Array.isArray(value)) return []
  const out: Habit[] = []
  value.forEach((item, index) => {
    const rec = asRecord(item)
    if (!rec) return
    const name = asString(rec.name)
    if (!name) return
    const habit: Habit = {
      id: asString(rec.id, `h-${index + 1}`),
      name,
      frequency: habitFrequency(rec.frequency),
      targetConsistencyPercent: Math.max(1, Math.min(100, asNumber(rec.targetConsistencyPercent, 80))),
      department: rec.department ? deptId(rec.department) : guessDepartment(name),
    }
    const shortName = asString(rec.shortName)
    if (shortName) habit.shortName = shortName
    out.push(habit)
  })
  return out
}

function departmentsFrom(value: unknown): PlannerState['departments'] {
  const incoming = Array.isArray(value) ? value : []
  const byId = new Map<DeptId, PlannerState['departments'][number]['goals']>()
  incoming.forEach((item) => {
    const rec = asRecord(item)
    if (!rec) return
    const id = deptId(rec.id || rec.name)
    byId.set(id, [...(byId.get(id) ?? []), ...goalItems(rec.goals, `d-${id}`)])
  })
  return DEPT_IDS.map((id) => ({ id, name: id, goals: byId.get(id) ?? [] }))
}

function feelingsFrom(value: unknown, lang: Lang): string[] {
  const list = asStringArray(value)
  if (list.length) return list
  return lang === 'es'
    ? ['constante', 'agradecida', 'fuerte', 'en calma', 'valiente', 'presente', 'alegre', 'clara']
    : ['steadfast', 'grateful', 'strong', 'calm', 'brave', 'present', 'joyful', 'clear']
}

export function normalizeImport(raw: unknown, language: Lang = 'en'): PlannerState {
  const rec = asRecord(raw)
  if (!rec) throw new Error('invalid')

  const source = asRecord(rec.source)
  const word = asRecord(rec.wordOfTheYear)
  const misogi = asRecord(rec.misogi)
  const vision = asRecord(rec.vision)
  const adventures = asRecord(rec.adventures)
  const accountability = asRecord(rec.accountability)
  const previous = asRecord(rec.previousWins) ?? asRecord(rec.lastYearWins)
  const quarterlyHabits = asRecord(rec.quarterlyWinningHabits)

  const hasCore =
    Array.isArray(rec.departments) ||
    Array.isArray(rec.habits) ||
    Array.isArray(rec.yearlyGoals) ||
    Boolean(word)
  if (!hasCore) throw new Error('invalid')

  const lang: Lang = rec.language === 'es' || rec.language === 'en' ? rec.language : language
  const requested = source ? asNumber(source.requestedYear, 0) : 0
  const importedYear = asNumber(rec.planYear, 0)
  const planYear = importedYear === 2027 || requested === 2027 || !importedYear ? 2027 : importedYear || 2027

  const owner = asString(rec.owner, asString(rec.title, lang === 'es' ? 'Amigo' : 'Friend'))
    .replace(/\s+[—-]\s+Life Planner$/i, '')
    .trim()

  const visionBoard = vision ? asStringArray(vision.visionBoard) : asStringArray(rec.visionBoard)
  const existingImages = Array.isArray(rec.visionImages) ? rec.visionImages : []

  const state: PlannerState = {
    schemaVersion: 1,
    title: asString(rec.title, lang === 'es' ? `Inventario de tu vida ${planYear}` : `Inventory of Your Life ${planYear}`),
    owner: owner || (lang === 'es' ? 'Amigo' : 'Friend'),
    planYear: asNumber(rec.planYear, 0) && rec.schemaVersion === 1 ? asNumber(rec.planYear, 2027) : planYear,
    language: lang,
    persona: rec.schemaVersion === 1 && rec.persona === 'sample' ? 'sample' : 'imported',
    wordOfTheYear: {
      word: word ? asString(word.word, lang === 'es' ? 'Intención' : 'Intention') : lang === 'es' ? 'Intención' : 'Intention',
      year: planYear,
      principles: word ? asStringArray(word.principles) : [],
      theme: word ? asString(word.theme) : '',
    },
    misogi: {
      title: misogi ? asString(misogi.title) : asString(rec.misogi),
      description: misogi ? asString(misogi.description, asString(misogi.note)) : '',
    },
    departments: departmentsFrom(rec.departments),
    yearlyGoals: goalItems(rec.yearlyGoals, 'y'),
    quarterlyGoals: quarterlyItems(rec.quarterlyGoals),
    monthlyGoals: goalItems(rec.monthlyGoals, 'm'),
    weeklyGoals: goalItems(rec.weeklyGoals, 'w'),
    dailyNonNegotiables: goalItems(rec.dailyNonNegotiables, 'n'),
    habits: habitsFrom(rec.habits),
    boundaries: asStringArray(rec.boundaries),
    identityAndAffirmations: asStringArray(rec.identityAndAffirmations),
    vision: {
      lifeGoals: vision ? asStringArray(vision.lifeGoals) : [],
      fiveYear: vision ? asStringArray(vision.fiveYear) : [],
      tenYear: vision ? asStringArray(vision.tenYear) : [],
      visionBoard,
    },
    visionImages: existingImages.length
      ? existingImages
          .map((item, index) => {
            const img = asRecord(item)
            if (!img) return null
            return {
              id: asString(img.id, `v-${index + 1}`),
              board: asString(img.board, lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments'),
              src: asString(img.src),
              caption: asString(img.caption),
            }
          })
          .filter((item): item is PlannerState['visionImages'][number] => Boolean(item))
      : visionBoard.map((caption, index) => ({
          id: `v-${index + 1}`,
          board: index === 0 ? (lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments') : caption,
          src: '',
          caption,
        })),
    adventures: {
      goal: adventures ? asString(adventures.goal) : '',
      past: adventures ? asStringArray(adventures.past) : [],
    },
    accountability: {
      groups: Array.isArray(accountability?.groups)
        ? accountability.groups
            .map((item) => {
              const g = asRecord(item)
              if (!g) return null
              return { name: asString(g.name), description: asString(g.description) }
            })
            .filter((item): item is { name: string; description: string } => Boolean(item?.name))
        : [],
      focusAreas: accountability ? asStringArray(accountability.focusAreas) : [],
    },
    previousWins: {
      year: previous ? asNumber(previous.year, planYear - 1) : planYear - 1,
      items: previous ? asStringArray(previous.items) : [],
    },
    feelings: feelingsFrom(rec.feelings, lang),
    wheelScores: {},
    habitLog: asRecord(rec.habitLog) ? (rec.habitLog as PlannerState['habitLog']) : {},
    planLog: asRecord(rec.planLog) ? (rec.planLog as PlannerState['planLog']) : {},
    checkIns: asRecord(rec.checkIns) ? (rec.checkIns as PlannerState['checkIns']) : {},
    journal: Array.isArray(rec.journal)
      ? rec.journal
          .map((item) => {
            const entry = asRecord(item)
            if (!entry) return null
            return {
              id: asString(entry.id, uid('j')),
              date: asString(entry.date),
              title: asString(entry.title),
              body: asString(entry.body),
            }
          })
          .filter((item): item is PlannerState['journal'][number] => Boolean(item?.date))
      : [],
    historySeeded: Boolean(rec.historySeeded),
    quarterlyWinningHabits: {
      targetCount: quarterlyHabits ? asNumber(quarterlyHabits.targetCount, 0) : 0,
      items: quarterlyHabits ? asStringArray(quarterlyHabits.items) : [],
    },
    finances: ensureFinances(rec.finances),
  }

  // Legacy inventory files describe an earlier plan year. The app opens on 2027 unless the user edits it.
  if (rec.schemaVersion !== 1) state.planYear = 2027
  state.wordOfTheYear.year = state.planYear

  return seedHistory({ ...ensureWheel(state, rec.wheelScores), finances: ensureFinances(rec.finances) })
}

export function ensureWheel(state: PlannerState, incoming?: unknown): PlannerState {
  const departments = departmentsFrom(state.departments)
  const habits = state.habits.map((habit) => ({ ...habit, department: deptId(habit.department) }))
  const source = asRecord(incoming) ?? asRecord(state.wheelScores) ?? {}
  const wheelScores: PlannerState['wheelScores'] = {}
  Object.entries(source).forEach(([key, raw]) => {
    const parsed = parseWheelScore(raw)
    if (parsed === undefined) return
    const id = deptId(key)
    if (!(id in wheelScores)) wheelScores[id] = parsed
  })
  return { ...state, departments, habits, wheelScores }
}

export function exportState(state: PlannerState): string {
  return JSON.stringify(state, null, 2)
}

export function downloadJson(state: PlannerState): void {
  const blob = new Blob([exportState(state)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'my-inventory-of-your-life.json'
  a.click()
  URL.revokeObjectURL(url)
}
