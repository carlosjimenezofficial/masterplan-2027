import { useState } from 'react'
import { ClaudeFlow } from './ClaudeFlow'
import { uid } from './dates'
import { t } from './i18n'
import { safeImageSrc } from './privacy'
import { emptyFinances } from './finances'
import { createSampleState } from './sample'
import { seedHistory } from './seed'
import type { DeptId, Lang, PlannerState, VisionImage } from './types'
import { DEPT_IDS } from './types'
import { WheelScoreControl } from './WheelScoreControl'
import type { WheelScoreValue } from './wheelScore'

const emptyDepts = (): Record<DeptId, string> => ({
  spiritual: '',
  health: '',
  family: '',
  partner: '',
  friends: '',
  business: '',
  money: '',
  growth: '',
  fun: '',
  environment: '',
})

function deptLines(state: PlannerState | null | undefined): Record<DeptId, string> {
  const next = emptyDepts()
  state?.departments.forEach((dept) => {
    next[dept.id] = dept.goals.map((goal) => goal.title).join('\n')
  })
  return next
}

export function Onboarding({
  lang,
  onLang,
  onReady,
  onImportText,
  existing,
  onCancel,
}: {
  lang: Lang
  onLang: (lang: Lang) => void
  onReady: (state: PlannerState) => void
  onImportText: (text: string) => void
  existing?: PlannerState | null
  onCancel?: () => void
}) {
  const c = t(lang)
  const editing = Boolean(existing)
  const [step, setStep] = useState(0)
  const [name, setName] = useState(existing?.owner ?? '')
  const [word, setWord] = useState(existing?.wordOfTheYear.word ?? '')
  const [theme, setTheme] = useState(existing?.wordOfTheYear.theme ?? '')
  const [misogi, setMisogi] = useState(existing?.misogi.title ?? '')
  const [depts, setDepts] = useState(() => existing ? deptLines(existing) : emptyDepts())
  const [habits, setHabits] = useState(
    existing
      ? existing.habits.map((habit) => `${habit.name}, ${habit.targetConsistencyPercent}`).join('\n')
      : lang === 'es' ? 'Tiempo a solas, 100\nEntrenar, 80\nDiario, 90' : 'Quiet time, 100\nTrain, 80\nJournal, 90',
  )
  const [affirm, setAffirm] = useState(existing?.identityAndAffirmations.join('\n') ?? '')
  const [images, setImages] = useState<VisionImage[]>(existing?.visionImages ?? [])
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [cash, setCash] = useState(existing?.finances.assets[0] ? String(existing.finances.assets[0].value) : '')
  const [owed, setOwed] = useState(existing?.finances.liabilities[0] ? String(existing.finances.liabilities[0].value) : '')
  const [income, setIncome] = useState(existing?.finances.income[0] ? String(existing.finances.income[0].amount) : '')
  const [expenses, setExpenses] = useState(existing?.finances.expenses[0] ? String(existing.finances.expenses[0].amount) : '')
  const [gamePlan, setGamePlan] = useState(existing?.finances.gamePlan ?? '')
  const [wheelScores, setWheelScores] = useState<Partial<Record<DeptId, WheelScoreValue>>>(existing?.wheelScores ?? {})

  function addUrl() {
    const src = safeImageSrc(url)
    if (!src) {
      setError(c.invalidImage)
      return
    }
    setImages((prev) => [...prev, { id: uid('v'), board: lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments', src, caption: '' }])
    setUrl('')
    setError('')
  }

  function onFile(file: File | undefined) {
    if (!file) return
    if (file.size > 1_500_000) {
      setError(c.uploadTooBig)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? safeImageSrc(reader.result) : null
      if (!src) return
      setImages((prev) => [...prev, { id: uid('v'), board: lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments', src, caption: file.name }])
    }
    reader.readAsDataURL(file)
  }

  function finish(skipFinances = false) {
    const sample = existing ?? createSampleState(lang)
    const habitRows = habits.split('\n').map((line) => line.trim()).filter(Boolean)
    const nextHabits = habitRows.map((row, i) => {
      const [rawName, rawTarget] = row.split(',')
      const previous = existing?.habits[i]
      return {
        id: previous?.id ?? `h-${i + 1}`,
        name: (rawName || row).trim(),
        frequency: previous?.frequency ?? ('daily' as const),
        targetConsistencyPercent: Math.max(1, Math.min(100, Number(rawTarget) || previous?.targetConsistencyPercent || 80)),
        department: previous?.department ?? DEPT_IDS[i % DEPT_IDS.length],
      }
    })
    const state: PlannerState = {
      ...sample,
      persona: existing && existing.persona !== 'sample' ? existing.persona : 'custom',
      owner: name.trim() || (lang === 'es' ? 'Amigo' : 'Friend'),
      language: lang,
      wordOfTheYear: {
        word: word.trim() || sample.wordOfTheYear.word,
        year: existing?.planYear ?? 2027,
        principles: sample.wordOfTheYear.principles,
        theme: theme.trim() || sample.wordOfTheYear.theme,
      },
      misogi: { title: misogi.trim() || sample.misogi.title, description: existing?.misogi.description ?? sample.misogi.description },
      departments: DEPT_IDS.map((id) => ({
        id,
        name: c.departments[id],
        goals: (depts[id] || '')
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((title, i) => {
            const previous = existing?.departments.find((dept) => dept.id === id)?.goals[i]
            return { id: previous?.id ?? `d-${id}-${i + 1}`, title, department: id, done: previous?.done ?? false }
          }),
      })),
      habits: nextHabits,
      wheelScores,
      identityAndAffirmations: affirm.split('\n').map((line) => line.trim()).filter(Boolean),
      visionImages: images.length ? images : sample.visionImages,
      journal: existing?.journal ?? [],
      habitLog: existing?.habitLog ?? {},
      planLog: existing?.planLog ?? {},
      checkIns: existing?.checkIns ?? {},
      historySeeded: existing?.historySeeded ?? false,
      finances: skipFinances ? (existing?.finances ?? emptyFinances()) : {
        ...(existing?.finances ?? emptyFinances()),
        assets: cash.trim() ? [{ id: existing?.finances.assets[0]?.id ?? 'a-1', name: existing?.finances.assets[0]?.name ?? (lang === 'es' ? 'Efectivo' : 'Cash'), category: existing?.finances.assets[0]?.category ?? 'cash', value: Number(cash) || 0 }, ...(existing?.finances.assets.slice(1) ?? [])] : (existing?.finances.assets ?? []),
        liabilities: owed.trim() ? [{ id: existing?.finances.liabilities[0]?.id ?? 'l-1', name: existing?.finances.liabilities[0]?.name ?? (lang === 'es' ? 'Deudas' : 'Debts'), value: Number(owed) || 0 }, ...(existing?.finances.liabilities.slice(1) ?? [])] : (existing?.finances.liabilities ?? []),
        income: income.trim() ? [{ id: existing?.finances.income[0]?.id ?? 'in-1', name: existing?.finances.income[0]?.name ?? (lang === 'es' ? 'Ingreso mensual' : 'Monthly income'), amount: Number(income) || 0 }, ...(existing?.finances.income.slice(1) ?? [])] : (existing?.finances.income ?? []),
        expenses: expenses.trim() ? [{ id: existing?.finances.expenses[0]?.id ?? 'ex-1', name: existing?.finances.expenses[0]?.name ?? (lang === 'es' ? 'Gastos del mes' : 'Monthly expenses'), amount: Number(expenses) || 0 }, ...(existing?.finances.expenses.slice(1) ?? [])] : (existing?.finances.expenses ?? []),
        gamePlan: gamePlan.trim(),
      },
    }
    onReady(existing ? state : seedHistory(state))
  }

  return (
    <div className="onboard">
      <div className="card onboard-card stack">
        <p className="kicker">{editing ? c.editMyPlan : c.onboardingKicker}</p>
        <h1 className="serif" style={{ margin: 0, fontSize: 48 }}>{editing ? c.editMyPlan : c.onboardingTitle}</h1>
        <p className="muted">{editing ? c.editPlanLead : c.onboardingLead}</p>
        {editing && onCancel ? <button type="button" className="pill" onClick={onCancel}>{c.cancelEditPlan}</button> : null}
        <div className="top-actions">
          <button type="button" className={`lang ${lang === 'en' ? 'active' : ''}`} onClick={() => onLang('en')}>{c.english}</button>
          <button type="button" className={`lang ${lang === 'es' ? 'active' : ''}`} onClick={() => onLang('es')}>{c.spanish}</button>
        </div>
        <p className="steps">{c.step} {step + 1} {c.of} 6</p>

        {step === 0 && (
          <label className="stack">
            <span>{c.nameStep}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.yourName} />
          </label>
        )}
        {step === 1 && (
          <div className="stack">
            <label className="stack"><span>{c.wordStep}</span><input value={word} onChange={(e) => setWord(e.target.value)} placeholder={c.wordPlaceholder} /></label>
            <input value={theme} onChange={(e) => setTheme(e.target.value)} placeholder={c.themePlaceholder} />
            <label className="stack"><span>{c.misogiStep}</span><input value={misogi} onChange={(e) => setMisogi(e.target.value)} placeholder={c.misogiPlaceholder} /></label>
          </div>
        )}
        {step === 2 && (
          <div className="dept-fields">
            <p className="muted small">{c.deptHint}</p>
            {DEPT_IDS.map((id) => (
              <label key={id} className="stack">
                <span>{c.departments[id]}</span>
                <textarea value={depts[id]} onChange={(e) => setDepts({ ...depts, [id]: e.target.value })} />
                <WheelScoreControl
                  lang={lang}
                  id={id}
                  label={`${c.wheelScore} ${c.departments[id]}`}
                  value={wheelScores[id]}
                  onChange={(value) => setWheelScores({ ...wheelScores, [id]: value })}
                />
              </label>
            ))}
          </div>
        )}
        {step === 3 && (
          <div className="stack">
            <label className="stack"><span>{c.habitStep}</span><span className="muted small">{c.habitHint}</span><textarea value={habits} onChange={(e) => setHabits(e.target.value)} /></label>
            <label className="stack"><span>{c.affirmStep}</span><span className="muted small">{c.affirmHint}</span><textarea value={affirm} onChange={(e) => setAffirm(e.target.value)} /></label>
          </div>
        )}
        {step === 4 && (
          <div className="stack">
            <p className="muted small">{c.visionHint}</p>
            <div className="two">
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={c.imageUrl} />
              <button type="button" className="pill" onClick={addUrl}>{c.addImage}</button>
            </div>
            <input type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])} />
            <div className="vision-grid">
              {images.map((img) => (
                <div className="vision-tile" key={img.id}>
                  <img src={img.src} alt="" />
                  <div><strong>{img.caption || c.visionBoard}</strong></div>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 5 && (
          <div className="stack">
            <p className="muted small">{c.financeStepHint}</p>
            <label className="stack"><span>{c.startCash}</span><input type="number" value={cash} onChange={(e) => setCash(e.target.value)} /></label>
            <label className="stack"><span>{c.startDebt}</span><input type="number" value={owed} onChange={(e) => setOwed(e.target.value)} /></label>
            <label className="stack"><span>{c.startIncome}</span><input type="number" value={income} onChange={(e) => setIncome(e.target.value)} /></label>
            <label className="stack"><span>{c.startExpenses}</span><input type="number" value={expenses} onChange={(e) => setExpenses(e.target.value)} /></label>
            <label className="stack"><span>{c.gamePlan}</span><input value={gamePlan} onChange={(e) => setGamePlan(e.target.value)} placeholder={c.gamePlanHint} /></label>
            <button type="button" className="pill" onClick={() => finish(true)}>{c.skipFinances}</button>
          </div>
        )}

        {error && <p className="muted">{error}</p>}
        <div className="row-actions" style={{ justifyContent: 'space-between' }}>
          <button type="button" className="pill" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>{c.back}</button>
          {step < 5 ? (
            <button type="button" className="pill-dark" onClick={() => setStep((s) => s + 1)}>{c.continue}</button>
          ) : (
            <button type="button" className="pill-dark" onClick={() => finish(false)}>{c.finish}</button>
          )}
        </div>

        {!editing && (
          <>
        <hr style={{ border: 0, borderTop: '1px solid var(--line)' }} />
        <button type="button" className="pill" onClick={() => onReady(seedHistory(createSampleState(lang)))}>{c.quickStart}</button>
        <ClaudeFlow
          lang={lang}
          onImportText={onImportText}
          onNotice={(message) => {
            setNotice(message)
            window.setTimeout(() => setNotice(''), 2400)
          }}
        />
        {notice && <p className="muted small">{notice}</p>}
          </>
        )}
        <p className="muted small">{c.privacy}</p>
      </div>
    </div>
  )
}
