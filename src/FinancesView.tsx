import { useMemo, useState } from 'react'
import { CardTitle } from './InfoTip'
import { EditButton } from './EditUi'
import { ProgressRing } from './charts'
import { uid } from './dates'
import {
  ASSET_CATEGORIES,
  cashFlowTotals,
  debtProgress,
  goalPercent,
  money,
  monthKey,
  netWorthTotals,
  payoffPlan,
  plainNumber,
} from './finances'
import { t } from './i18n'
import type { AssetCategory, Finances, Lang, PayoffMethod, PlannerState } from './types'

function formatMonth(month: string, lang: Lang) {
  const [year, mon] = month.split('-').map(Number)
  return new Date(year, (mon || 1) - 1, 1).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { month: 'long', year: 'numeric' })
}

function NetWorthChart({ values, labels, hidden }: { values: number[]; labels: string[]; hidden: boolean }) {
  const w = 560
  const h = 180
  const pad = { l: 16, r: 12, t: 16, b: 28 }
  const min = Math.min(...values, 0)
  const max = Math.max(...values, 1)
  const span = Math.max(1, max - min)
  const x = (i: number) => pad.l + (labels.length <= 1 ? (w - pad.l - pad.r) / 2 : (i * (w - pad.l - pad.r)) / (labels.length - 1))
  const y = (v: number) => pad.t + (h - pad.t - pad.b) - ((v - min) / span) * (h - pad.t - pad.b)
  const d = values.map((value, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(value)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="linechart" role="img" aria-label={hidden ? '••••' : labels.join(', ')}>
      {values.length > 0 && <path d={d} fill="none" stroke="#C9A227" strokeWidth="3" />}
      {values.map((value, i) => <circle key={labels[i]} cx={x(i)} cy={y(value)} r="3.5" fill="#C9A227" />)}
      {labels.map((label, i) => (
        <text key={label} x={x(i)} y={h - 8} textAnchor="middle" className="chart-label">{label}</text>
      ))}
    </svg>
  )
}

export function FinancesView({
  state,
  lang,
  patch,
}: {
  state: PlannerState
  lang: Lang
  patch: (updater: (current: PlannerState) => PlannerState) => void
}) {
  const c = t(lang)
  const finances = state.finances
  const hidden = finances.hideAmounts
  const totals = netWorthTotals(finances)
  const flow = cashFlowTotals(finances)
  const progress = debtProgress(finances.debts)
  const plan = useMemo(
    () => payoffPlan(finances.debts, finances.payoffMethod, finances.extraPayment),
    [finances.debts, finances.payoffMethod, finances.extraPayment],
  )
  const [editing, setEditing] = useState(false)
  const [snapshot, setSnapshot] = useState<Finances | null>(null)

  function startEdit() {
    setSnapshot(finances)
    setEditing(true)
  }

  function cancelEdit() {
    if (snapshot) patch((cur) => ({ ...cur, finances: snapshot }))
    setSnapshot(null)
    setEditing(false)
  }

  function saveEdit() {
    setSnapshot(null)
    setEditing(false)
  }

  function update(next: (current: Finances) => Finances) {
    patch((cur) => ({ ...cur, persona: cur.persona === 'sample' ? 'custom' : cur.persona, finances: next(cur.finances) }))
  }

  function saveSnapshot() {
    const month = monthKey()
    update((cur) => {
      const snap = { month, ...netWorthTotals(cur) }
      const snapshots = [...cur.snapshots.filter((item) => item.month !== month), snap].sort((a, b) => a.month.localeCompare(b.month))
      return { ...cur, snapshots }
    })
  }

  return (
    <div className="stack finances">
      <div className="section-title">
        <h2>{c.tabs.finances}</h2>
        <div className="section-head-actions">
          <button
            type="button"
            className="icon-btn hide-amounts"
            aria-pressed={hidden}
            aria-label={hidden ? c.showAmounts : c.hideAmounts}
            onClick={() => update((cur) => ({ ...cur, hideAmounts: !cur.hideAmounts }))}
          >
            <EyeIcon off={hidden} />
            <span>{hidden ? c.showAmounts : c.hideAmounts}</span>
          </button>
          <EditButton label={c.edit} onClick={startEdit} />
        </div>
      </div>
      {editing && (
        <div className="banner">
          <span>{c.financeEditLead}</span>
          <div className="row-actions">
            <button type="button" className="pill" onClick={cancelEdit}>{c.cancel}</button>
            <button type="button" className="pill-dark" onClick={saveEdit}>{c.save}</button>
          </div>
        </div>
      )}

      <section className="card">
        <CardTitle label={c.gamePlan} info={c.info.gamePlan} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={startEdit} />
        <input
          value={finances.gamePlan}
          maxLength={140}
          placeholder={c.gamePlanHint}
          aria-label={c.gamePlan}
          onChange={(event) => update((cur) => ({ ...cur, gamePlan: event.target.value }))}
        />
      </section>

      <section className="card">
        <CardTitle label={c.netWorth} info={c.info.netWorth} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={startEdit} />
        <div className="finance-stats">
          <div><span>{c.assets}</span><strong>{money(totals.assets, lang, hidden)}</strong></div>
          <div><span>{c.liabilities}</span><strong>{money(totals.liabilities, lang, hidden)}</strong></div>
          <div><span>{c.netWorth}</span><strong>{money(totals.netWorth, lang, hidden)}</strong></div>
        </div>
        <div className="grid-2">
          <div>
            <h3>{c.assets}</h3>
            {finances.assets.map((asset) => (
              <div className="finance-row asset-row" key={asset.id}>
                <input value={asset.name} aria-label={c.itemName} onChange={(event) => update((cur) => ({
                  ...cur,
                  assets: cur.assets.map((item) => item.id === asset.id ? { ...item, name: event.target.value } : item),
                }))} />
                <select value={asset.category} aria-label={c.category} onChange={(event) => update((cur) => ({
                  ...cur,
                  assets: cur.assets.map((item) => item.id === asset.id ? { ...item, category: event.target.value as AssetCategory } : item),
                }))}>
                  {ASSET_CATEGORIES.map((category) => <option key={category} value={category}>{c.assetCategories[category]}</option>)}
                </select>
                <input type="number" readOnly={hidden} value={hidden ? '' : asset.value} placeholder={hidden ? '••••' : '0'} aria-label={c.value} onChange={(event) => update((cur) => ({
                  ...cur,
                  assets: cur.assets.map((item) => item.id === asset.id ? { ...item, value: Number(event.target.value) || 0 } : item),
                }))} />
                <button type="button" className="pill" onClick={() => update((cur) => ({ ...cur, assets: cur.assets.filter((item) => item.id !== asset.id) }))}>{c.remove}</button>
              </div>
            ))}
            <button type="button" className="pill" onClick={() => update((cur) => ({
              ...cur,
              assets: [...cur.assets, { id: uid('a'), name: c.newAsset, category: 'cash', value: 0 }],
            }))}>{c.add}</button>
          </div>
          <div>
            <h3>{c.liabilities}</h3>
            {finances.liabilities.map((item) => (
              <div className="finance-row" key={item.id}>
                <input value={item.name} aria-label={c.itemName} onChange={(event) => update((cur) => ({
                  ...cur,
                  liabilities: cur.liabilities.map((row) => row.id === item.id ? { ...row, name: event.target.value } : row),
                }))} />
                <input type="number" readOnly={hidden} value={hidden ? '' : item.value} placeholder={hidden ? '••••' : '0'} aria-label={c.value} onChange={(event) => update((cur) => ({
                  ...cur,
                  liabilities: cur.liabilities.map((row) => row.id === item.id ? { ...row, value: Number(event.target.value) || 0 } : row),
                }))} />
                <button type="button" className="pill" onClick={() => update((cur) => ({ ...cur, liabilities: cur.liabilities.filter((row) => row.id !== item.id) }))}>{c.remove}</button>
              </div>
            ))}
            <button type="button" className="pill" onClick={() => update((cur) => ({
              ...cur,
              liabilities: [...cur.liabilities, { id: uid('l'), name: c.newLiability, value: 0 }],
            }))}>{c.add}</button>
          </div>
        </div>
        <div className="snapshot-row">
          <button type="button" className="pill-dark" onClick={saveSnapshot}>{c.saveSnapshot}</button>
          <span className="muted small">{c.snapshotHint}</span>
        </div>
        {finances.snapshots.length > 0 ? (
          <NetWorthChart
            hidden={hidden}
            labels={finances.snapshots.map((item) => item.month)}
            values={finances.snapshots.map((item) => item.netWorth)}
          />
        ) : <p className="muted small">{c.noSnapshots}</p>}
      </section>

      <section className="card" id="payoff-plan">
        <CardTitle label={c.debtsPayoff} info={c.info.debts} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={startEdit} />
        {finances.debts.map((debt) => (
          <div className="finance-row debt-row" key={debt.id}>
            <label>{c.itemName}<input value={debt.name} onChange={(event) => update((cur) => ({
              ...cur,
              debts: cur.debts.map((item) => item.id === debt.id ? { ...item, name: event.target.value } : item),
            }))} /></label>
            <label>{c.balance}<input type="number" readOnly={hidden} value={hidden ? '' : debt.balance} placeholder={hidden ? '••••' : '0'} onChange={(event) => update((cur) => ({
              ...cur,
              debts: cur.debts.map((item) => item.id === debt.id ? { ...item, balance: Number(event.target.value) || 0 } : item),
            }))} /></label>
            <label>{c.interestRate}<input type="number" readOnly={hidden} value={hidden ? '' : debt.interestRate} placeholder={hidden ? '••••' : '0'} onChange={(event) => update((cur) => ({
              ...cur,
              debts: cur.debts.map((item) => item.id === debt.id ? { ...item, interestRate: Number(event.target.value) || 0 } : item),
            }))} /></label>
            <label>{c.minimumPayment}<input type="number" readOnly={hidden} value={hidden ? '' : debt.minimumPayment} placeholder={hidden ? '••••' : '0'} onChange={(event) => update((cur) => ({
              ...cur,
              debts: cur.debts.map((item) => item.id === debt.id ? { ...item, minimumPayment: Number(event.target.value) || 0 } : item),
            }))} /></label>
            <button type="button" className="pill" onClick={() => update((cur) => ({ ...cur, debts: cur.debts.filter((item) => item.id !== debt.id) }))}>{c.remove}</button>
          </div>
        ))}
        <button type="button" className="pill" onClick={() => update((cur) => ({
          ...cur,
          debts: [...cur.debts, { id: uid('debt'), name: c.newDebt, balance: 0, interestRate: 0, minimumPayment: 0, startingBalance: 0 }],
        }))}>{c.add}</button>
        <div className="payoff-controls">
          <label>
            {c.payoffMethod}
            <select value={finances.payoffMethod} onChange={(event) => update((cur) => ({ ...cur, payoffMethod: event.target.value as PayoffMethod }))}>
              <option value="snowball">{c.snowball}</option>
              <option value="avalanche">{c.avalanche}</option>
            </select>
          </label>
          <label>
            {c.extraPayment}
            <input type="number" readOnly={hidden} value={hidden ? '' : finances.extraPayment} placeholder={hidden ? '••••' : '0'} onChange={(event) => update((cur) => ({ ...cur, extraPayment: Number(event.target.value) || 0 }))} />
          </label>
        </div>
        <p className="muted small">{c.payoffOrder}</p>
        <ol className="payoff-order">
          {plan.order.map((debt) => <li key={debt.id}>{debt.name}</li>)}
        </ol>
        <div className="finance-stats">
          <div><span>{c.debtFreeMonth}</span><strong>{plan.stuck ? c.payoffStuck : plan.debtFreeMonth ? formatMonth(plan.debtFreeMonth, lang) : c.debtFreeNow}</strong></div>
          <div><span>{c.totalInterest}</span><strong>{plan.interest == null ? '—' : money(plan.interest, lang, hidden)}</strong></div>
          <div><span>{c.debtPaid}</span><strong>{hidden ? '••••' : `${progress.percent}%`}</strong></div>
        </div>
        <div className="meter" aria-hidden="true"><span style={{ width: `${progress.percent}%` }} /></div>
        <p className="muted small">{hidden ? '••••' : `${money(progress.paid, lang, false)} / ${money(progress.starting, lang, false)}`}</p>
      </section>

      <section className="card">
        <CardTitle label={c.cashFlow} info={c.info.cashFlow} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={startEdit} />
        <div className="grid-2">
          <CashList title={c.income} items={finances.income} hidden={hidden} addLabel={c.newIncome} onChange={(income) => update((cur) => ({ ...cur, income }))} removeLabel={c.remove} nameLabel={c.itemName} amountLabel={c.amount} addText={c.add} />
          <CashList title={c.expenses} items={finances.expenses} hidden={hidden} addLabel={c.newExpense} onChange={(expenses) => update((cur) => ({ ...cur, expenses }))} removeLabel={c.remove} nameLabel={c.itemName} amountLabel={c.amount} addText={c.add} />
        </div>
        <div className="finance-stats">
          <div><span>{c.surplus}</span><strong>{money(flow.surplus, lang, hidden)}</strong></div>
          <div><span>{c.savingsRate}</span><strong>{plainNumber(flow.savingsRate, hidden, '%')}</strong></div>
        </div>
      </section>

      <section className="card">
        <CardTitle label={c.financeGoals} info={c.info.financeGoals} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={startEdit} />
        <div className="finance-goals">
          {finances.goals.map((goal) => {
            const percent = goalPercent(goal)
            return (
              <article className="finance-goal" key={goal.id}>
                <ProgressRing value={percent} label={goal.name} display={hidden ? '••••' : `${percent}%`} />
                <input value={goal.name} aria-label={c.itemName} onChange={(event) => update((cur) => ({
                  ...cur,
                  goals: cur.goals.map((item) => item.id === goal.id ? { ...item, name: event.target.value } : item),
                }))} />
                <label>{c.targetAmount}<input type="number" readOnly={hidden} value={hidden ? '' : goal.targetAmount} placeholder={hidden ? '••••' : '0'} onChange={(event) => update((cur) => ({
                  ...cur,
                  goals: cur.goals.map((item) => item.id === goal.id ? { ...item, targetAmount: Number(event.target.value) || 0 } : item),
                }))} /></label>
                <label>{c.currentAmount}<input type="number" readOnly={hidden} value={hidden ? '' : goal.currentAmount} placeholder={hidden ? '••••' : '0'} onChange={(event) => update((cur) => ({
                  ...cur,
                  goals: cur.goals.map((item) => item.id === goal.id ? { ...item, currentAmount: Number(event.target.value) || 0 } : item),
                }))} /></label>
                <label>{c.dueDate}<input type="date" value={goal.dueDate} onChange={(event) => update((cur) => ({
                  ...cur,
                  goals: cur.goals.map((item) => item.id === goal.id ? { ...item, dueDate: event.target.value } : item),
                }))} /></label>
                <button type="button" className="pill" onClick={() => update((cur) => ({ ...cur, goals: cur.goals.filter((item) => item.id !== goal.id) }))}>{c.remove}</button>
              </article>
            )
          })}
        </div>
        <button type="button" className="pill" onClick={() => update((cur) => ({
          ...cur,
          goals: [...cur.goals, { id: uid('fg'), name: c.newFinanceGoal, kind: 'savings', targetAmount: 0, currentAmount: 0, dueDate: '' }],
        }))}>{c.add}</button>
      </section>
    </div>
  )
}

function CashList({
  title, items, hidden, addLabel, onChange, removeLabel, nameLabel, amountLabel, addText,
}: {
  title: string
  items: { id: string; name: string; amount: number }[]
  hidden: boolean
  addLabel: string
  onChange: (items: { id: string; name: string; amount: number }[]) => void
  removeLabel: string
  nameLabel: string
  amountLabel: string
  addText: string
}) {
  return (
    <div>
      <h3>{title}</h3>
      {items.map((item) => (
        <div className="finance-row" key={item.id}>
          <input value={item.name} aria-label={nameLabel} onChange={(event) => onChange(items.map((row) => row.id === item.id ? { ...row, name: event.target.value } : row))} />
          <input type="number" readOnly={hidden} value={hidden ? '' : item.amount} placeholder={hidden ? '••••' : '0'} aria-label={amountLabel} onChange={(event) => onChange(items.map((row) => row.id === item.id ? { ...row, amount: Number(event.target.value) || 0 } : row))} />
          <button type="button" className="pill" onClick={() => onChange(items.filter((row) => row.id !== item.id))}>{removeLabel}</button>
        </div>
      ))}
      <button type="button" className="pill" onClick={() => onChange([...items, { id: uid('cf'), name: addLabel, amount: 0 }])}>{addText}</button>
    </div>
  )
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" />
      {off && <path d="M4 20 20 4" fill="none" stroke="currentColor" strokeWidth="1.7" />}
    </svg>
  )
}
