import { useState, type ReactNode } from 'react'
import { uid } from './dates'
import { t } from './i18n'
import type { DeptId, Habit, Lang } from './types'
import { DEPT_IDS } from './types'

export function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
      <path d="M4 20h4l10.5-10.5-4-4L4 16v4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M13.2 6.8 17.2 10.8" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

export function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="edit-btn" onClick={onClick}>
      <PencilIcon />
      <span>{label}</span>
    </button>
  )
}

export function SectionHead({
  title,
  info,
  infoLabel,
  editLabel,
  onEdit,
  as = 'kicker',
}: {
  title: string
  info?: string
  infoLabel?: string
  editLabel: string
  onEdit: () => void
  as?: 'kicker' | 'h2'
}) {
  return (
    <div className="section-head">
      {as === 'h2' ? (
        <h2 className="title-with-info">{title}</h2>
      ) : (
        <p className="kicker card-title"><span>{title}</span></p>
      )}
      <div className="section-head-actions">
        {info && infoLabel ? <span className="muted small">{/* info stays in CardTitle when used there */}</span> : null}
        <EditButton label={editLabel} onClick={onEdit} />
      </div>
    </div>
  )
}

export function EditModal({
  title,
  lang,
  onCancel,
  onSave,
  children,
}: {
  title: string
  lang: Lang
  onCancel: () => void
  onSave: () => void
  children: ReactNode
}) {
  const c = t(lang)
  return (
    <div className="modal-back" onClick={onCancel}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          <h2>{title}</h2>
          {children}
        </div>
        <div className="modal-foot">
          <div className="row-actions">
            <button type="button" className="pill" onClick={onCancel}>{c.cancel}</button>
            <button type="button" className="pill-dark" onClick={onSave}>{c.save}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function linesToList(text: string): string[] {
  return text.split('\n').map((line) => line.trim()).filter(Boolean)
}

export function listToLines(items: string[]): string {
  return items.join('\n')
}

export function GoalLinesEditor({
  items,
  onChange,
  addLabel,
  removeLabel,
}: {
  items: { id: string; title: string; done: boolean }[]
  onChange: (items: { id: string; title: string; done: boolean }[]) => void
  addLabel: string
  removeLabel: string
}) {
  return (
    <div className="stack">
      {items.map((item, index) => (
        <div className="edit-row" key={item.id}>
          <input
            value={item.title}
            onChange={(e) => onChange(items.map((row) => row.id === item.id ? { ...row, title: e.target.value } : row))}
          />
          <button type="button" className="pill" onClick={() => onChange(items.filter((row) => row.id !== item.id))}>{removeLabel}</button>
          <span className="muted small">{index + 1}</span>
        </div>
      ))}
      <button
        type="button"
        className="pill"
        onClick={() => onChange([...items, { id: uid('g'), title: '', done: false }])}
      >
        {addLabel}
      </button>
    </div>
  )
}

export function HabitEditor({
  lang,
  habits,
  onChange,
}: {
  lang: Lang
  habits: Habit[]
  onChange: (habits: Habit[]) => void
}) {
  const c = t(lang)

  function move(index: number, dir: -1 | 1) {
    const next = [...habits]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    const [row] = next.splice(index, 1)
    next.splice(target, 0, row)
    onChange(next)
  }

  return (
    <div className="stack">
      {habits.map((habit, index) => (
        <div className="habit-edit" key={habit.id}>
          <input
            value={habit.name}
            aria-label={c.itemName}
            onChange={(e) => onChange(habits.map((row) => row.id === habit.id ? { ...row, name: e.target.value } : row))}
          />
          <input
            type="number"
            min={1}
            max={100}
            value={habit.targetConsistencyPercent}
            aria-label={c.target}
            onChange={(e) => onChange(habits.map((row) => row.id === habit.id ? { ...row, targetConsistencyPercent: Math.max(1, Math.min(100, Number(e.target.value) || 80)) } : row))}
          />
          <select
            value={habit.department}
            aria-label={c.lifeBalance}
            onChange={(e) => onChange(habits.map((row) => row.id === habit.id ? { ...row, department: e.target.value as DeptId } : row))}
          >
            {DEPT_IDS.map((id) => <option key={id} value={id}>{c.departments[id]}</option>)}
          </select>
          <div className="row-actions">
            <button type="button" className="pill" onClick={() => move(index, -1)} disabled={index === 0}>{c.moveUp}</button>
            <button type="button" className="pill" onClick={() => move(index, 1)} disabled={index === habits.length - 1}>{c.moveDown}</button>
            <button type="button" className="pill" onClick={() => onChange(habits.filter((row) => row.id !== habit.id))}>{c.remove}</button>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="pill"
        onClick={() => onChange([...habits, {
          id: uid('h'),
          name: c.newHabit,
          frequency: 'daily',
          targetConsistencyPercent: 80,
          department: 'growth',
        }])}
      >
        {c.addHabit}
      </button>
    </div>
  )
}

export function useDraft<T>(value: T) {
  const [draft, setDraft] = useState(value)
  return [draft, setDraft] as const
}
