export type Lang = 'en' | 'es'

export type DeptId =
  | 'spiritual'
  | 'health'
  | 'family'
  | 'partner'
  | 'friends'
  | 'business'
  | 'money'
  | 'growth'
  | 'fun'
  | 'environment'

export type TabId = 'overview' | 'week' | 'habits' | 'goals' | 'finances' | 'journal'

export type AssetCategory = 'cash' | 'investments' | 'realEstate' | 'business' | 'vehicle' | 'other'
export type PayoffMethod = 'snowball' | 'avalanche'
export type FinanceGoalKind = 'emergency' | 'savings' | 'investing' | 'giving' | 'other'

export interface FinanceAsset {
  id: string
  name: string
  category: AssetCategory
  value: number
}

export interface FinanceLiability {
  id: string
  name: string
  value: number
}

export interface NetWorthSnapshot {
  month: string
  assets: number
  liabilities: number
  netWorth: number
}

export interface FinanceDebt {
  id: string
  name: string
  balance: number
  interestRate: number
  minimumPayment: number
  startingBalance: number
}

export interface CashFlowItem {
  id: string
  name: string
  amount: number
}

export interface FinanceGoal {
  id: string
  name: string
  kind: FinanceGoalKind
  targetAmount: number
  currentAmount: number
  dueDate: string
}

export interface Finances {
  hideAmounts: boolean
  assets: FinanceAsset[]
  liabilities: FinanceLiability[]
  snapshots: NetWorthSnapshot[]
  debts: FinanceDebt[]
  payoffMethod: PayoffMethod
  extraPayment: number
  income: CashFlowItem[]
  expenses: CashFlowItem[]
  goals: FinanceGoal[]
  gamePlan: string
}

export type Persona = 'sample' | 'custom' | 'imported'

export interface GoalItem {
  id: string
  title: string
  department?: string
  done: boolean
}

export interface QuarterlyGoal {
  id: string
  quarter: string
  title: string
  type?: string
  done: boolean
}

export interface Habit {
  id: string
  name: string
  shortName?: string
  frequency: 'daily' | 'weekly' | 'flexible'
  targetConsistencyPercent: number
  department: DeptId
}

export interface VisionImage {
  id: string
  board: string
  src: string
  caption: string
}

export interface JournalEntry {
  id: string
  date: string
  title: string
  body: string
}

export interface CheckIn {
  energy: number
  mood: string
  note: string
}

export interface PlannerState {
  schemaVersion: 1
  title: string
  owner: string
  planYear: number
  language: Lang
  persona: Persona
  wordOfTheYear: {
    word: string
    year: number
    principles: string[]
    theme: string
  }
  misogi: {
    title: string
    description: string
  }
  departments: {
    id: DeptId
    name: string
    goals: GoalItem[]
  }[]
  yearlyGoals: GoalItem[]
  quarterlyGoals: QuarterlyGoal[]
  monthlyGoals: GoalItem[]
  weeklyGoals: GoalItem[]
  dailyNonNegotiables: GoalItem[]
  habits: Habit[]
  boundaries: string[]
  identityAndAffirmations: string[]
  vision: {
    lifeGoals: string[]
    fiveYear: string[]
    tenYear: string[]
    visionBoard: string[]
  }
  visionImages: VisionImage[]
  adventures: {
    goal: string
    past: string[]
  }
  accountability: {
    groups: { name: string; description: string }[]
    focusAreas: string[]
  }
  previousWins: {
    year: number
    items: string[]
  }
  feelings: string[]
  wheelScores: Partial<Record<DeptId, number | null>>
  habitLog: Record<string, Record<string, boolean>>
  planLog: Record<string, Record<string, boolean>>
  checkIns: Record<string, CheckIn>
  journal: JournalEntry[]
  historySeeded: boolean
  quarterlyWinningHabits: {
    targetCount: number
    items: string[]
  }
  finances: Finances
}

export const DEPT_IDS: DeptId[] = [
  'spiritual',
  'health',
  'family',
  'partner',
  'friends',
  'business',
  'money',
  'growth',
  'fun',
  'environment',
]

export const STORAGE_KEY = 'masterplan-2027-v1'
