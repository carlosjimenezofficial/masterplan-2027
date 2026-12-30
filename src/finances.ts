import type {
  AssetCategory,
  CashFlowItem,
  FinanceDebt,
  FinanceGoal,
  Finances,
  Lang,
  PayoffMethod,
} from './types'

export const ASSET_CATEGORIES: AssetCategory[] = ['cash', 'investments', 'realEstate', 'business', 'vehicle', 'other']

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

export function ensureFinances(value: unknown): Finances {
  const base = emptyFinances()
  if (!value || typeof value !== 'object') return base
  const rec = value as Record<string, unknown>
  const method = rec.payoffMethod === 'avalanche' ? 'avalanche' : 'snowball'
  return {
    hideAmounts: Boolean(rec.hideAmounts),
    assets: Array.isArray(rec.assets)
      ? rec.assets.flatMap((item, index) => {
          if (!item || typeof item !== 'object') return []
          const row = item as Record<string, unknown>
          const name = text(row.name)
          if (!name) return []
          const category = ASSET_CATEGORIES.includes(row.category as AssetCategory) ? (row.category as AssetCategory) : 'other'
          return [{ id: text(row.id, `a-${index + 1}`), name, category, value: num(row.value) }]
        })
      : [],
    liabilities: Array.isArray(rec.liabilities)
      ? rec.liabilities.flatMap((item, index) => {
          if (!item || typeof item !== 'object') return []
          const row = item as Record<string, unknown>
          const name = text(row.name)
          if (!name) return []
          return [{ id: text(row.id, `l-${index + 1}`), name, value: num(row.value) }]
        })
      : [],
    snapshots: Array.isArray(rec.snapshots)
      ? rec.snapshots.flatMap((item) => {
          if (!item || typeof item !== 'object') return []
          const row = item as Record<string, unknown>
          const month = text(row.month)
          if (!/^\d{4}-\d{2}$/.test(month)) return []
          const assets = num(row.assets)
          const liabilities = num(row.liabilities)
          return [{ month, assets, liabilities, netWorth: num(row.netWorth, assets - liabilities) }]
        })
      : [],
    debts: Array.isArray(rec.debts)
      ? rec.debts.flatMap((item, index) => {
          if (!item || typeof item !== 'object') return []
          const row = item as Record<string, unknown>
          const name = text(row.name)
          if (!name) return []
          const balance = num(row.balance)
          return [{
            id: text(row.id, `debt-${index + 1}`),
            name,
            balance,
            interestRate: num(row.interestRate),
            minimumPayment: num(row.minimumPayment),
            startingBalance: num(row.startingBalance, balance),
          }]
        })
      : [],
    payoffMethod: method,
    extraPayment: Math.max(0, num(rec.extraPayment)),
    income: cashItems(rec.income, 'in'),
    expenses: cashItems(rec.expenses, 'ex'),
    goals: Array.isArray(rec.goals)
      ? rec.goals.flatMap((item, index) => {
          if (!item || typeof item !== 'object') return []
          const row = item as Record<string, unknown>
          const name = text(row.name)
          if (!name) return []
          const kind = row.kind === 'emergency' || row.kind === 'savings' || row.kind === 'investing' || row.kind === 'giving' ? row.kind : 'other'
          return [{
            id: text(row.id, `fg-${index + 1}`),
            name,
            kind,
            targetAmount: num(row.targetAmount),
            currentAmount: num(row.currentAmount),
            dueDate: text(row.dueDate),
          }]
        })
      : [],
    gamePlan: text(rec.gamePlan),
  }
}

export function emptyFinances(): Finances {
  return {
    hideAmounts: false,
    assets: [],
    liabilities: [],
    snapshots: [],
    debts: [],
    payoffMethod: 'snowball',
    extraPayment: 0,
    income: [],
    expenses: [],
    goals: [],
    gamePlan: '',
  }
}

export function money(value: number, lang: Lang, hidden: boolean): string {
  if (hidden) return '••••'
  return new Intl.NumberFormat(lang === 'es' ? 'es-MX' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0)
}

export function plainNumber(value: number, hidden: boolean, suffix = ''): string {
  if (hidden) return '••••'
  const rounded = Number.isFinite(value) ? value : 0
  return `${rounded}${suffix}`
}

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + (Number.isFinite(value) ? value : 0), 0)
}

export function netWorthTotals(finances: Finances) {
  const assets = sum(finances.assets.map((item) => item.value))
  const liabilities = sum(finances.liabilities.map((item) => item.value))
  return { assets, liabilities, netWorth: assets - liabilities }
}

export function cashFlowTotals(finances: Finances) {
  const income = sum(finances.income.map((item) => item.amount))
  const expenses = sum(finances.expenses.map((item) => item.amount))
  const savings = sum(
    finances.expenses
      .filter((item) => /saving|ahorro/i.test(item.name))
      .map((item) => item.amount),
  )
  return {
    income,
    expenses,
    surplus: income - expenses,
    savingsRate: income > 0 ? Math.round((savings / income) * 100) : 0,
  }
}

export function debtProgress(debts: FinanceDebt[]) {
  const starting = sum(debts.map((debt) => debt.startingBalance || debt.balance))
  const current = sum(debts.map((debt) => debt.balance))
  const paid = Math.max(0, starting - current)
  return {
    starting,
    current,
    paid,
    percent: starting > 0 ? Math.round((paid / starting) * 100) : 0,
  }
}

function orderedDebts(debts: FinanceDebt[], method: PayoffMethod): FinanceDebt[] {
  return [...debts]
    .filter((debt) => debt.balance > 0)
    .sort((a, b) => {
      if (method === 'snowball') return a.balance - b.balance || b.interestRate - a.interestRate
      return b.interestRate - a.interestRate || a.balance - b.balance
    })
}

export function payoffPlan(debts: FinanceDebt[], method: PayoffMethod, extraPayment: number) {
  const order = orderedDebts(debts, method)
  const live = debts.map((debt) => ({
    id: debt.id,
    name: debt.name,
    balance: Math.max(0, debt.balance),
    rate: Math.max(0, debt.interestRate),
    min: Math.max(0, debt.minimumPayment),
  }))
  const monthlyBudget = sum(live.map((debt) => debt.min)) + Math.max(0, extraPayment)
  if (!live.some((debt) => debt.balance > 0)) {
    return { order, months: 0, interest: 0, debtFreeMonth: '', stuck: false }
  }
  if (monthlyBudget <= 0) {
    return { order, months: null, interest: null, debtFreeMonth: '', stuck: true }
  }

  let months = 0
  let interest = 0
  while (live.some((debt) => debt.balance > 0.5) && months < 600) {
    months += 1
    const before = sum(live.map((debt) => debt.balance))
    for (const debt of live) {
      if (debt.balance <= 0) continue
      const charge = debt.balance * (debt.rate / 100 / 12)
      debt.balance += charge
      interest += charge
    }
    let budget = monthlyBudget
    for (const debt of live) {
      if (debt.balance <= 0 || budget <= 0) continue
      const pay = Math.min(debt.balance, debt.min, budget)
      debt.balance -= pay
      budget -= pay
    }
    for (const debt of orderedDebts(
      live.map((debt) => ({
        id: debt.id,
        name: debt.name,
        balance: debt.balance,
        interestRate: debt.rate,
        minimumPayment: debt.min,
        startingBalance: debt.balance,
      })),
      method,
    )) {
      if (budget <= 0) break
      const current = live.find((item) => item.id === debt.id)
      if (!current || current.balance <= 0) continue
      const pay = Math.min(current.balance, budget)
      current.balance -= pay
      budget -= pay
    }
    const after = sum(live.map((debt) => debt.balance))
    if (after >= before - 0.5) {
      return { order, months: null, interest: null, debtFreeMonth: '', stuck: true }
    }
  }

  if (live.some((debt) => debt.balance > 0.5)) {
    return { order, months: null, interest: null, debtFreeMonth: '', stuck: true }
  }

  const when = new Date()
  when.setMonth(when.getMonth() + months)
  const debtFreeMonth = `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}`
  return { order, months, interest: Math.round(interest), debtFreeMonth, stuck: false }
}

export function goalPercent(goal: FinanceGoal): number {
  if (goal.targetAmount <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100)))
}

export function monthKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function sampleFinances(lang: Lang): Finances {
  const es = lang === 'es'
  return {
    hideAmounts: false,
    assets: [
      { id: 'a-1', name: es ? 'Cuenta de cheques' : 'Checking', category: 'cash', value: 2400 },
      { id: 'a-2', name: es ? 'Fondo de emergencia' : 'Emergency fund', category: 'cash', value: 1800 },
      { id: 'a-3', name: es ? 'Cuenta de retiro' : 'Retirement account', category: 'investments', value: 6200 },
      { id: 'a-4', name: es ? 'Auto usado' : 'Used car', category: 'vehicle', value: 4500 },
    ],
    liabilities: [
      { id: 'l-1', name: es ? 'Tarjeta de crédito' : 'Credit card', value: 850 },
      { id: 'l-2', name: es ? 'Préstamo estudiantil' : 'Student loan', value: 4200 },
    ],
    snapshots: [
      { month: '2026-10', assets: 14100, liabilities: 5900, netWorth: 8200 },
      { month: '2026-11', assets: 14600, liabilities: 5600, netWorth: 9000 },
      { month: '2026-12', assets: 14900, liabilities: 5050, netWorth: 9850 },
    ],
    debts: [
      { id: 'debt-1', name: es ? 'Tarjeta de crédito' : 'Credit card', balance: 850, interestRate: 19.9, minimumPayment: 35, startingBalance: 1200 },
      { id: 'debt-2', name: es ? 'Préstamo estudiantil' : 'Student loan', balance: 4200, interestRate: 5.5, minimumPayment: 80, startingBalance: 4800 },
    ],
    payoffMethod: 'snowball',
    extraPayment: 50,
    income: [
      { id: 'in-1', name: es ? 'Acompañamiento' : 'Coaching', amount: 1800 },
      { id: 'in-2', name: es ? 'Estudio medio tiempo' : 'Part-time studio', amount: 600 },
    ],
    expenses: [
      { id: 'ex-1', name: es ? 'Renta' : 'Rent', amount: 900 },
      { id: 'ex-2', name: es ? 'Súper' : 'Groceries', amount: 280 },
      { id: 'ex-3', name: es ? 'Transporte' : 'Transport', amount: 90 },
      { id: 'ex-4', name: es ? 'Servicios' : 'Utilities', amount: 110 },
      { id: 'ex-5', name: es ? 'Diezmo y ofrenda' : 'Giving and tithe', amount: 180 },
      { id: 'ex-6', name: es ? 'Ahorro' : 'Savings', amount: 200 },
    ],
    goals: [
      { id: 'fg-1', name: es ? 'Fondo de emergencia' : 'Emergency fund', kind: 'emergency', targetAmount: 3000, currentAmount: 1800, dueDate: '2027-12-31' },
      { id: 'fg-2', name: es ? 'Ahorro del año' : 'Year savings', kind: 'savings', targetAmount: 2400, currentAmount: 600, dueDate: '2027-12-31' },
      { id: 'fg-3', name: es ? 'Aportar a retiro' : 'Retirement contributions', kind: 'investing', targetAmount: 1800, currentAmount: 400, dueDate: '2027-12-31' },
      { id: 'fg-4', name: es ? 'Diezmo y ofrenda' : 'Giving and tithe', kind: 'giving', targetAmount: 2160, currentAmount: 180, dueDate: '2027-12-31' },
    ],
    gamePlan: es
      ? 'Dar primero, luego ahorrar, y seguir bajando la tarjeta.'
      : 'Give first, then save, and keep the card balance falling.',
  }
}

export function cashItems(value: unknown, prefix: string): CashFlowItem[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return []
    const rec = item as Record<string, unknown>
    const name = typeof rec.name === 'string' ? rec.name : ''
    if (!name) return []
    return [{
      id: typeof rec.id === 'string' ? rec.id : `${prefix}-${index + 1}`,
      name,
      amount: typeof rec.amount === 'number' && Number.isFinite(rec.amount) ? rec.amount : 0,
    }]
  })
}
