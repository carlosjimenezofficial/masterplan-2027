import { useState } from 'react'
import { EditModal, GoalLinesEditor, HabitEditor, linesToList, listToLines } from './EditUi'
import { t } from './i18n'
import { WheelScoreControl } from './WheelScoreControl'
import type { DeptId, GoalItem, Habit, Lang, PlannerState, QuarterlyGoal } from './types'
import { departmentScores } from './stats'

type Patch = (updater: (current: PlannerState) => PlannerState) => void

function markCustom(state: PlannerState): PlannerState {
  return { ...state, persona: state.persona === 'sample' ? 'custom' : state.persona }
}

export function NameEditor({
  lang, owner, onClose, patch,
}: { lang: Lang; owner: string; onClose: () => void; patch: Patch }) {
  const c = t(lang)
  const [name, setName] = useState(owner)
  return (
    <EditModal title={c.yourName} lang={lang} onCancel={onClose} onSave={() => {
      patch((cur) => markCustom({ ...cur, owner: name.trim() || cur.owner }))
      onClose()
    }}>
      <label className="stack"><span>{c.yourName}</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
    </EditModal>
  )
}

export function WordMisogiEditor({
  lang, state, onClose, patch,
}: { lang: Lang; state: PlannerState; onClose: () => void; patch: Patch }) {
  const c = t(lang)
  const [word, setWord] = useState(state.wordOfTheYear.word)
  const [theme, setTheme] = useState(state.wordOfTheYear.theme)
  const [principles, setPrinciples] = useState(listToLines(state.wordOfTheYear.principles))
  const [misogi, setMisogi] = useState(state.misogi.title)
  const [desc, setDesc] = useState(state.misogi.description)
  return (
    <EditModal title={c.wordOfYear} lang={lang} onCancel={onClose} onSave={() => {
      patch((cur) => markCustom({
        ...cur,
        wordOfTheYear: { ...cur.wordOfTheYear, word: word.trim() || cur.wordOfTheYear.word, theme: theme.trim(), principles: linesToList(principles) },
        misogi: { title: misogi.trim() || cur.misogi.title, description: desc.trim() },
      }))
      onClose()
    }}>
      <label className="stack"><span>{c.wordOfYear}</span><input value={word} onChange={(e) => setWord(e.target.value)} /></label>
      <label className="stack"><span>{c.themePlaceholder}</span><input value={theme} onChange={(e) => setTheme(e.target.value)} /></label>
      <label className="stack"><span>{c.principles}</span><textarea value={principles} onChange={(e) => setPrinciples(e.target.value)} /></label>
      <label className="stack"><span>{c.misogi}</span><input value={misogi} onChange={(e) => setMisogi(e.target.value)} /></label>
      <label className="stack"><span>{c.misogiHint}</span><textarea value={desc} onChange={(e) => setDesc(e.target.value)} /></label>
    </EditModal>
  )
}

export function GoalListEditor({
  lang, title, items, onClose, onSave,
}: {
  lang: Lang
  title: string
  items: GoalItem[]
  onClose: () => void
  onSave: (items: GoalItem[]) => void
}) {
  const c = t(lang)
  const [draft, setDraft] = useState(items)
  return (
    <EditModal title={title} lang={lang} onCancel={onClose} onSave={() => {
      onSave(draft.map((item) => ({ ...item, title: item.title.trim() })).filter((item) => item.title))
      onClose()
    }}>
      <GoalLinesEditor items={draft} onChange={setDraft} addLabel={c.add} removeLabel={c.remove} />
    </EditModal>
  )
}

export function StringListEditor({
  lang, title, items, onClose, onSave,
}: {
  lang: Lang
  title: string
  items: string[]
  onClose: () => void
  onSave: (items: string[]) => void
}) {
  const [draft, setDraft] = useState(listToLines(items))
  return (
    <EditModal title={title} lang={lang} onCancel={onClose} onSave={() => {
      onSave(linesToList(draft))
      onClose()
    }}>
      <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
    </EditModal>
  )
}

export function HabitsEditorModal({
  lang, habits, onClose, patch,
}: { lang: Lang; habits: Habit[]; onClose: () => void; patch: Patch }) {
  const c = t(lang)
  const [draft, setDraft] = useState(habits)
  return (
    <EditModal title={c.habitsTitle} lang={lang} onCancel={onClose} onSave={() => {
      patch((cur) => markCustom({ ...cur, habits: draft.map((habit) => ({ ...habit, name: habit.name.trim() || habit.name })) }))
      onClose()
    }}>
      <HabitEditor lang={lang} habits={draft} onChange={setDraft} />
    </EditModal>
  )
}

export function WheelEditor({
  lang, state, onClose, patch,
}: { lang: Lang; state: PlannerState; onClose: () => void; patch: Patch }) {
  const c = t(lang)
  const live = departmentScores(state)
  const [scores, setScores] = useState(() => {
    const next = { ...state.wheelScores }
    live.forEach((item) => {
      if (!(item.id in next)) next[item.id] = item.na ? null : item.score
    })
    return next
  })
  return (
    <EditModal title={c.lifeBalance} lang={lang} onCancel={onClose} onSave={() => {
      patch((cur) => markCustom({ ...cur, wheelScores: scores }))
      onClose()
    }}>
      <div className="wheel-scores">
        {state.departments.map((dept) => (
          <WheelScoreControl
            key={dept.id}
            lang={lang}
            id={dept.id}
            label={c.departments[dept.id]}
            value={scores[dept.id]}
            fallback={live.find((item) => item.id === dept.id)?.score ?? 6}
            onChange={(value) => setScores({ ...scores, [dept.id]: value })}
          />
        ))}
      </div>
    </EditModal>
  )
}

export function QuarterlyEditor({
  lang, items, onClose, patch,
}: { lang: Lang; items: QuarterlyGoal[]; onClose: () => void; patch: Patch }) {
  const c = t(lang)
  const [draft, setDraft] = useState(items)
  return (
    <EditModal title={c.quarterly} lang={lang} onCancel={onClose} onSave={() => {
      patch((cur) => markCustom({ ...cur, quarterlyGoals: draft.map((item) => ({ ...item, title: item.title.trim() })).filter((item) => item.title) }))
      onClose()
    }}>
      {draft.map((item) => (
        <label key={item.id} className="stack">
          <span>{item.quarter || c.quarterly}</span>
          <input value={item.title} onChange={(e) => setDraft(draft.map((row) => row.id === item.id ? { ...row, title: e.target.value } : row))} />
        </label>
      ))}
    </EditModal>
  )
}

export function VisionTextEditor({
  lang, state, onClose, patch,
}: { lang: Lang; state: PlannerState; onClose: () => void; patch: Patch }) {
  const c = t(lang)
  const [life, setLife] = useState(listToLines(state.vision.lifeGoals))
  const [five, setFive] = useState(listToLines(state.vision.fiveYear))
  const [ten, setTen] = useState(listToLines(state.vision.tenYear))
  const [board, setBoard] = useState(listToLines(state.vision.visionBoard))
  return (
    <EditModal title={c.visionBoard} lang={lang} onCancel={onClose} onSave={() => {
      patch((cur) => markCustom({
        ...cur,
        vision: {
          lifeGoals: linesToList(life),
          fiveYear: linesToList(five),
          tenYear: linesToList(ten),
          visionBoard: linesToList(board),
        },
      }))
      onClose()
    }}>
      <label className="stack"><span>{c.visionLife}</span><textarea value={life} onChange={(e) => setLife(e.target.value)} /></label>
      <label className="stack"><span>{c.visionFive}</span><textarea value={five} onChange={(e) => setFive(e.target.value)} /></label>
      <label className="stack"><span>{c.visionTen}</span><textarea value={ten} onChange={(e) => setTen(e.target.value)} /></label>
      <label className="stack"><span>{c.visionBoard}</span><textarea value={board} onChange={(e) => setBoard(e.target.value)} /></label>
    </EditModal>
  )
}

export function JournalEntryEditor({
  lang, title, body, onClose, onSave,
}: { lang: Lang; title: string; body: string; onClose: () => void; onSave: (title: string, body: string) => void }) {
  const c = t(lang)
  const [nextTitle, setNextTitle] = useState(title)
  const [nextBody, setNextBody] = useState(body)
  return (
    <EditModal title={c.journalTitle} lang={lang} onCancel={onClose} onSave={() => {
      onSave(nextTitle.trim() || title, nextBody.trim())
      onClose()
    }}>
      <input value={nextTitle} onChange={(e) => setNextTitle(e.target.value)} placeholder={c.entryTitle} />
      <textarea value={nextBody} onChange={(e) => setNextBody(e.target.value)} placeholder={c.entryBody} />
    </EditModal>
  )
}

export function DeptGoalsEditor({
  lang, deptId, title, items, onClose, patch,
}: {
  lang: Lang
  deptId: DeptId
  title: string
  items: GoalItem[]
  onClose: () => void
  patch: Patch
}) {
  return (
    <GoalListEditor
      lang={lang}
      title={title}
      items={items}
      onClose={onClose}
      onSave={(goals) => patch((cur) => markCustom({
        ...cur,
        departments: cur.departments.map((dept) => dept.id === deptId ? { ...dept, goals: goals.map((goal) => ({ ...goal, department: deptId })) } : dept),
      }))}
    />
  )
}
