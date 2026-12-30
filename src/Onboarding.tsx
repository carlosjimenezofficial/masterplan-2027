import { useState } from 'react'
import { claudeUrl, goalSettingPrompt } from './claude'
import { uid } from './dates'
import { t } from './i18n'
import { safeImageSrc } from './privacy'
import { emptyFinances } from './finances'
import { createSampleState } from './sample'
import { seedHistory } from './seed'
import type { DeptId, Lang, PlannerState, VisionImage } from './types'
import { DEPT_IDS } from './types'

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

export function Onboarding({
  lang,
  onLang,
  onReady,
  onImportText,
}: {
  lang: Lang
  onLang: (lang: Lang) => void
  onReady: (state: PlannerState) => void
  onImportText: (text: string) => void
}) {
  const c = t(lang)
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [word, setWord] = useState('')
  const [theme, setTheme] = useState('')
  const [misogi, setMisogi] = useState('')
  const [depts, setDepts] = useState(emptyDepts)
  const [habits, setHabits] = useState(lang === 'es' ? 'Tiempo a solas, 100\nEntrenar, 80\nDiario, 90' : 'Quiet time, 100\nTrain, 80\nJournal, 90')
  const [affirm, setAffirm] = useState('')
  const [images, setImages] = useState<VisionImage[]>([])
  const [url, setUrl] = useState('')
  const [paste, setPaste] = useState('')
  const [error, setError] = useState('')
  const [cash, setCash] = useState('')
  const [owed, setOwed] = useState('')
  const [income, setIncome] = useState('')
  const [expenses, setExpenses] = useState('')
  const [gamePlan, setGamePlan] = useState('')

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
    const sample = createSampleState(lang)
    const habitRows = habits.split('\n').map((line) => line.trim()).filter(Boolean)
    const state: PlannerState = {
      ...sample,
      persona: 'custom',
      owner: name.trim() || (lang === 'es' ? 'Amigo' : 'Friend'),
      language: lang,
      wordOfTheYear: {
        word: word.trim() || sample.wordOfTheYear.word,
        year: 2027,
        principles: sample.wordOfTheYear.principles,
        theme: theme.trim() || sample.wordOfTheYear.theme,
      },
      misogi: { title: misogi.trim() || sample.misogi.title, description: sample.misogi.description },
      departments: DEPT_IDS.map((id) => ({
        id,
        name: c.departments[id],
        goals: (depts[id] || '')
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .map((title, i) => ({ id: `d-${id}-${i + 1}`, title, department: id, done: false })),
      })),
      habits: habitRows.map((row, i) => {
        const [rawName, rawTarget] = row.split(',')
        return {
          id: `h-${i + 1}`,
          name: (rawName || row).trim(),
          frequency: 'daily' as const,
          targetConsistencyPercent: Math.max(1, Math.min(100, Number(rawTarget) || 80)),
          department: DEPT_IDS[i % DEPT_IDS.length],
        }
      }),
      identityAndAffirmations: affirm.split('\n').map((line) => line.trim()).filter(Boolean),
      visionImages: images.length ? images : sample.visionImages,
      journal: [],
      habitLog: {},
      planLog: {},
      checkIns: {},
      historySeeded: false,
      finances: skipFinances ? emptyFinances() : {
        ...emptyFinances(),
        assets: cash.trim() ? [{ id: 'a-1', name: lang === 'es' ? 'Efectivo' : 'Cash', category: 'cash', value: Number(cash) || 0 }] : [],
        liabilities: owed.trim() ? [{ id: 'l-1', name: lang === 'es' ? 'Deudas' : 'Debts', value: Number(owed) || 0 }] : [],
        income: income.trim() ? [{ id: 'in-1', name: lang === 'es' ? 'Ingreso mensual' : 'Monthly income', amount: Number(income) || 0 }] : [],
        expenses: expenses.trim() ? [{ id: 'ex-1', name: lang === 'es' ? 'Gastos del mes' : 'Monthly expenses', amount: Number(expenses) || 0 }] : [],
        gamePlan: gamePlan.trim(),
      },
    }
    onReady(seedHistory(state))
  }

  return (
    <div className="onboard">
      <div className="card onboard-card stack">
        <p className="kicker">{c.onboardingKicker}</p>
        <h1 className="serif" style={{ margin: 0, fontSize: 48 }}>{c.onboardingTitle}</h1>
        <p className="muted">{c.onboardingLead}</p>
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

        <hr style={{ border: 0, borderTop: '1px solid var(--line)' }} />
        <div className="two">
          <button type="button" className="pill" onClick={() => onReady(seedHistory(createSampleState(lang)))}>{c.quickStart}</button>
          <a className="pill-dark" style={{ textAlign: 'center', textDecoration: 'none' }} href={claudeUrl(goalSettingPrompt(lang, 2027))} target="_blank" rel="noreferrer">{c.generateClaude}</a>
        </div>
        <p className="muted small">{c.generateHint}</p>
        <label className="stack">
          <span>{c.importExport}</span>
          <textarea value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={c.pasteJson} />
        </label>
        <div className="two">
          <button type="button" className="pill" onClick={() => onImportText(paste)}>{c.importJson}</button>
          <label className="pill" style={{ textAlign: 'center' }}>
            {c.chooseFile}
            <input type="file" accept="application/json,.json" hidden onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              file.text().then(onImportText)
            }} />
          </label>
        </div>
        <p className="muted small">{c.privacy} · <a href="/schema.json">{c.schemaLink}</a></p>
      </div>
    </div>
  )
}
