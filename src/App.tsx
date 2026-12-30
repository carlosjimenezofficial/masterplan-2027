import { useEffect, useMemo, useState } from 'react'
import { BarChart, Donut, EmotionWheel, LineChart, ProgressRing, RadarChart } from './charts'
import { claudeUrl, monthlyReviewPrompt } from './claude'
import { firstName, formatLongDate, greetingPeriod, isoDate, monthMatrix, uid, weekdayShort, weeksOfYear } from './dates'
import { t } from './i18n'
import { downloadJson, normalizeImport } from './importExport'
import { decodeImportPayload, finishImportPayload, takeImportPayload } from './linkImport'
import { parsePlanText } from './parsePlan'
import { PlanLoad } from './PlanLoad'
import { FinancesView } from './FinancesView'
import { CardTitle, InfoTip } from './InfoTip'
import { EditButton } from './EditUi'
import { WheelScoreControl } from './WheelScoreControl'
import { setWheelScore, wheelBalance } from './wheelScore'
import {
  DeptGoalsEditor,
  GoalListEditor,
  HabitsEditorModal,
  JournalEntryEditor,
  NameEditor,
  QuarterlyEditor,
  StringListEditor,
  VisionTextEditor,
  WheelEditor,
  WordMisogiEditor,
} from './PlanEditors'
import { Intro } from './Intro'
import { Onboarding } from './Onboarding'
import { displayText, safeImageSrc } from './privacy'
import { relocalizeSample } from './sample'
import { clearSeededHistory } from './seed'
import {
  bestDay,
  departmentScores,
  departmentWeekSeries,
  energyAverage,
  energySeries,
  fortnightSeries,
  habitConsistency,
  identityPercent,
  todayProgress,
  weekCheckins,
  weekSeries,
  yearWeekIntensity,
} from './stats'
import { clearState, loadState, saveState } from './storage'
import type { Lang, PlannerState, TabId } from './types'
import { DEPT_IDS } from './types'

const TABS: TabId[] = ['overview', 'week', 'habits', 'goals', 'finances', 'journal']
const LINE_COLORS = ['#C9A227', '#8C6A3D', '#C9844A', '#6E7F62', '#7A5C6E', '#4F5D73', '#A65D4E', '#3F6F78', '#8A5A44', '#6B5B8C', '#C46B4A']

function greeting(lang: Lang, owner: string) {
  const c = t(lang)
  const period = greetingPeriod()
  const hello = period === 'morning' ? c.greetMorning : period === 'afternoon' ? c.greetAfternoon : c.greetEvening
  const name = firstName(owner)
  return name ? `${hello}, ${name}` : hello
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [state, setState] = useState<PlannerState | null>(null)
  const [booted, setBooted] = useState(false)
  const [intro, setIntro] = useState(true)
  const [tab, setTab] = useState<TabId>('overview')
  const [settings, setSettings] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [timer, setTimer] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [activeFeelings, setActiveFeelings] = useState<string[]>([])
  const [editingPlan, setEditingPlan] = useState(false)

  useEffect(() => {
    document.title = t(lang).appName
  }, [lang])

  useEffect(() => {
    let cancelled = false

    async function boot() {
      const saved = loadState()
      const payload = takeImportPayload()
      if (payload) {
        setIntro(false)
        try {
          const text = await decodeImportPayload(payload)
          const next = normalizeImport(parsePlanText(text), saved?.language ?? 'en')
          if (cancelled) return
          const needsConfirm = Boolean(saved && saved.persona !== 'sample')
          const accepted = !needsConfirm || window.confirm(t(saved?.language ?? next.language).confirmOverwrite)
          if (!cancelled && accepted) {
            finishImportPayload()
            setState(next)
            setLang(next.language)
            setActiveFeelings(next.feelings.slice(0, 4))
            setIntro(false)
            setToast(t(next.language).importOk)
            setBooted(true)
            return
          }
        } catch {
          if (!cancelled) setToast(t(saved?.language ?? 'en').importBad)
        }
        if (!cancelled) finishImportPayload()
      }

      if (!cancelled && saved) {
        setState(saved)
        setLang(saved.language)
        setActiveFeelings(saved.feelings.slice(0, 4))
      }
      if (!cancelled) setBooted(true)
    }

    void boot()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (state) saveState(state)
  }, [state])

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setTimer((value) => {
        if (value <= 1) {
          setRunning(false)
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 2400)
    return () => window.clearTimeout(id)
  }, [toast])

  const c = t(lang)
  const today = isoDate()

  function commit(next: PlannerState) {
    setState(next)
    setLang(next.language)
  }

  function patch(updater: (current: PlannerState) => PlannerState) {
    setState((current) => (current ? updater(current) : current))
  }

  function changeLang(next: Lang) {
    setLang(next)
    setState((current) => (current ? relocalizeSample({ ...current, language: next }, next) : current))
  }

  function importText(text: string) {
    try {
      const next = normalizeImport(parsePlanText(text), lang)
      commit(next)
      setActiveFeelings(next.feelings.slice(0, 4))
      setIntro(false)
      setSettings(false)
      setToast(t(next.language).importOk)
    } catch {
      setToast(c.importBad)
    }
  }

  if (!booted) return toast ? <div className="toast">{toast}</div> : null
  if (intro) {
    return (
      <>
        <Intro lang={lang} onDone={() => setIntro(false)} />
        {toast && <div className="toast">{toast}</div>}
      </>
    )
  }
  if (!state || editingPlan) {
    return (
      <>
        <Onboarding
          lang={lang}
          onLang={setLang}
          existing={editingPlan ? state : null}
          onCancel={editingPlan ? () => setEditingPlan(false) : undefined}
          onReady={(next) => {
            const wasEditing = editingPlan
            commit(next)
            setActiveFeelings(next.feelings.slice(0, 4))
            setEditingPlan(false)
            if (wasEditing) setToast(t(next.language).editSaved)
          }}
          onImportText={importText}
        />
        {toast && <div className="toast">{toast}</div>}
      </>
    )
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">27</div>
          <div>
            <small>{state.planYear}</small>
            <strong>{c.appName}</strong>
          </div>
        </div>
        <nav className="tabs">
          {TABS.map((id) => (
            <button key={id} type="button" className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
              {c.tabs[id]}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <button type="button" className={`lang ${lang === 'en' ? 'active' : ''}`} onClick={() => changeLang('en')}>EN</button>
          <button type="button" className={`lang ${lang === 'es' ? 'active' : ''}`} onClick={() => changeLang('es')}>ES</button>
          <button type="button" className="edit-btn" onClick={() => setEditingPlan(true)}>{c.editMyPlan}</button>
          <button type="button" className="ghost" onClick={() => setSettings(true)}>{c.settings}</button>
        </div>
      </header>

      {state.persona === 'sample' && (
        <div className="banner">
          <span>{c.sampleBanner}</span>
          <button type="button" className="pill" onClick={() => { clearState(); setState(null) }}>{c.startSetup}</button>
        </div>
      )}

      {tab === 'overview' && (
        <Overview
          state={state}
          lang={lang}
          today={today}
          timer={timer}
          running={running}
          onTimer={() => setRunning((v) => !v)}
          onResetTimer={() => { setRunning(false); setTimer(25 * 60) }}
          onCheckIn={() => setCheckInOpen(true)}
          patch={patch}
        />
      )}
      {tab === 'week' && <WeekView state={state} lang={lang} patch={patch} />}
      {tab === 'habits' && <HabitsView state={state} lang={lang} today={today} patch={patch} />}
      {tab === 'goals' && (
        <GoalsView
          state={state}
          lang={lang}
          activeFeelings={activeFeelings}
          onToggleFeeling={(word) => setActiveFeelings((prev) => prev.includes(word) ? prev.filter((w) => w !== word) : [...prev, word])}
          patch={patch}
        />
      )}
      {tab === 'finances' && <FinancesView state={state} lang={lang} patch={patch} />}
      {tab === 'journal' && <JournalView state={state} lang={lang} patch={patch} />}

      {settings && (
        <Settings
          state={state}
          lang={lang}
          onClose={() => setSettings(false)}
          onLang={changeLang}
          patch={patch}
          onImportText={importText}
          onEditPlan={() => { setSettings(false); setEditingPlan(true) }}
          onReplay={() => { setSettings(false); setIntro(true) }}
          onClear={() => {
            if (!window.confirm(c.confirmClear)) return
            clearState()
            setState(null)
            setSettings(false)
            setToast(c.cleared)
          }}
          onResetHistory={() => {
            patch((current) => clearSeededHistory(current))
            setToast(c.historyReset)
          }}
          toast={setToast}
        />
      )}

      {checkInOpen && (
        <CheckInModal
          lang={lang}
          existing={state.checkIns[today]}
          onClose={() => setCheckInOpen(false)}
          onSave={(entry) => {
            patch((current) => ({ ...current, checkIns: { ...current.checkIns, [today]: entry }, historySeeded: false }))
            setCheckInOpen(false)
          }}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

function Overview({
  state, lang, today, timer, running, onTimer, onResetTimer, onCheckIn, patch,
}: {
  state: PlannerState
  lang: Lang
  today: string
  timer: number
  running: boolean
  onTimer: () => void
  onResetTimer: () => void
  onCheckIn: () => void
  patch: (updater: (current: PlannerState) => PlannerState) => void
}) {
  const c = t(lang)
  const progress = todayProgress(state, today)
  const affirmation = state.identityAndAffirmations[0] || state.wordOfTheYear.theme
  const now = new Date()
  const cells = monthMatrix(now.getFullYear(), now.getMonth())
  const scores = departmentScores(state)
  const mm = String(Math.floor(timer / 60)).padStart(2, '0')
  const ss = String(timer % 60).padStart(2, '0')
  const [editing, setEditing] = useState<'name' | 'word' | 'today' | 'habits' | 'wheel' | null>(null)

  return (
    <div className="stack">
      <div className="hero-row">
        <div className="greeting">
          <div className="section-head">
            <h1>{greeting(lang, state.owner)}</h1>
            <EditButton label={c.edit} onClick={() => setEditing('name')} />
          </div>
          <p>{displayText(affirmation)}</p>
        </div>
        <div className="card">
          <CardTitle label={c.wordOfYear} info={c.info.wordMisogi} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={() => setEditing('word')} />
          <h2>{displayText(state.wordOfTheYear.word)}</h2>
          <p className="muted">{displayText(state.wordOfTheYear.theme)}</p>
          <p className="kicker" style={{ marginTop: 12 }}>{c.misogi}</p>
          <strong>{displayText(state.misogi.title)}</strong>
        </div>
      </div>

      <div className="overview-main">
        <section className="card">
          <CardTitle label={c.todayPlan} info={c.info.todayPlan} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={() => setEditing('today')} />
          <ul className="check-list">
            {state.dailyNonNegotiables.map((item) => {
              const on = Boolean(state.planLog[today]?.[item.id])
              return (
                <li key={item.id}>
                  <button type="button" className={`check ${on ? 'on' : ''}`} aria-label={item.title} onClick={() => patch((cur) => ({
                    ...cur,
                    historySeeded: false,
                    planLog: { ...cur.planLog, [today]: { ...(cur.planLog[today] ?? {}), [item.id]: !on } },
                  }))} />
                  <span>{displayText(item.title)}</span>
                </li>
              )
            })}
          </ul>
        </section>
        <section className="card">
          <CardTitle label={c.dailyProgress} info={c.info.dailyProgress} infoLabel={c.infoLabel} />
          <ProgressRing value={progress} label={c.progressOf} />
        </section>
        <section className="card timer">
          <CardTitle label={c.focusMode} info={c.info.focus} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={onCheckIn} />
          <div className="timer-face">{mm}:{ss}</div>
          <p className="muted small">{c.focusHint}</p>
          <div className="row-actions">
            <button type="button" className="pill-dark" onClick={onTimer}>{running ? c.pause : c.play}</button>
            <button type="button" className="pill" onClick={onResetTimer}>{c.resetTimer}</button>
          </div>
          <button type="button" className="pill wide" style={{ marginTop: 12 }} onClick={onCheckIn}>
            {state.checkIns[today]?.note ? c.checkInDone : c.checkIn}
          </button>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <CardTitle label={c.habitTracker} info={c.info.habitTracker} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={() => setEditing('habits')} />
          <h3 style={{ textTransform: 'capitalize' }}>{c.months[now.getMonth()]} {now.getFullYear()}</h3>
          <div className="dow">{c.dow.map((d, i) => <span key={`${d}-${i}`}>{d}</span>)}</div>
          <div className="cal-grid">
            {cells.map((date, i) => {
              if (!date) return <span key={`e-${i}`} />
              const rate = state.habits.length
                ? state.habits.filter((h) => state.habitLog[date]?.[h.id]).length / state.habits.length
                : 0
              const cls = `${rate > 0.7 ? 'hot' : rate > 0.35 ? 'mid' : ''} ${date === today ? 'today' : ''}`
              return <button type="button" key={date} className={cls}>{Number(date.slice(-2))}</button>
            })}
          </div>
        </section>
        <section className="card">
          <CardTitle label={c.lifeBalance} info={c.info.wheel} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={() => setEditing('wheel')} />
          <RadarChart axes={scores.map((s) => ({ ...s, label: s.na ? `${c.departments[s.id]} · ${c.notApplicable}` : c.departments[s.id] }))} />
          <p className="muted small">{c.wheelHint}</p>
          {wheelBalance(scores) != null ? <p className="muted small">{c.wheelBalance}: {wheelBalance(scores)}</p> : null}
          <div className="wheel-scores">
            {scores.map((score) => (
              <WheelScoreControl
                key={score.id}
                lang={lang}
                id={score.id}
                label={c.departments[score.id]}
                value={score.na ? null : score.score}
                onChange={(value) => patch((cur) => setWheelScore(cur, score.id, value))}
              />
            ))}
          </div>
        </section>
      </div>

      <VisionBoard state={state} lang={lang} patch={patch} />
      {editing === 'name' && <NameEditor lang={lang} owner={state.owner} onClose={() => setEditing(null)} patch={patch} />}
      {editing === 'word' && <WordMisogiEditor lang={lang} state={state} onClose={() => setEditing(null)} patch={patch} />}
      {editing === 'today' && (
        <GoalListEditor
          lang={lang}
          title={c.todayPlan}
          items={state.dailyNonNegotiables}
          onClose={() => setEditing(null)}
          onSave={(items) => patch((cur) => ({ ...cur, persona: cur.persona === 'sample' ? 'custom' : cur.persona, dailyNonNegotiables: items }))}
        />
      )}
      {editing === 'habits' && <HabitsEditorModal lang={lang} habits={state.habits} onClose={() => setEditing(null)} patch={patch} />}
      {editing === 'wheel' && <WheelEditor lang={lang} state={state} onClose={() => setEditing(null)} patch={patch} />}
    </div>
  )
}

function VisionBoard({ state, lang, patch }: { state: PlannerState; lang: Lang; patch: (updater: (current: PlannerState) => PlannerState) => void }) {
  const c = t(lang)
  const [url, setUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const tiles = state.visionImages.length
    ? state.visionImages
    : state.vision.visionBoard.map((captionText, i) => ({ id: `vb-${i}`, board: captionText, src: '', caption: captionText }))

  function add(src: string, cap: string) {
    const safe = safeImageSrc(src)
    if (!safe) {
      setError(c.invalidImage)
      return
    }
    patch((cur) => ({
      ...cur,
      visionImages: [...cur.visionImages, { id: uid('v'), board: lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments', src: safe, caption: cap }],
    }))
    setUrl('')
    setCaption('')
    setError('')
  }

  return (
    <section className="card">
      <div className="section-title">
        <div>
          <CardTitle label={c.visionBoard} info={c.info.vision} infoLabel={c.infoLabel} editLabel={c.edit} onEdit={() => setEditing(true)} />
          <h2>{lang === 'es' ? 'Identidad y entornos' : 'Identity & Environments'}</h2>
        </div>
      </div>
      <p className="muted">{c.visionLead}</p>
      <div className="vision-grid">
        {tiles.map((tile, index) => (
          <article className={`vision-tile ${tile.src && safeImageSrc(tile.src) ? 'has-image' : `tone-${index % 4}`}`} key={tile.id}>
            {tile.src && safeImageSrc(tile.src) ? <img src={tile.src} alt="" /> : null}
            <div>
              <strong>{displayText(tile.caption || tile.board)}</strong>
              {tile.src ? (
                <button type="button" className="pill" onClick={() => patch((cur) => ({ ...cur, visionImages: cur.visionImages.filter((img) => img.id !== tile.id) }))}>{c.remove}</button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <div className="vision-form">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={c.imageUrl} />
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder={c.caption} />
        <button type="button" className="pill-dark" onClick={() => add(url, caption)}>{c.addImage}</button>
        <label className="pill">
          {c.uploadImage}
          <input type="file" accept="image/*" hidden onChange={(e) => {
            const file = e.target.files?.[0]
            if (!file) return
            if (file.size > 1_500_000) { setError(c.uploadTooBig); return }
            const reader = new FileReader()
            reader.onload = () => { if (typeof reader.result === 'string') add(reader.result, caption || file.name) }
            reader.readAsDataURL(file)
          }} />
        </label>
      </div>
      {error && <p className="muted small">{error}</p>}
      {editing && <VisionTextEditor lang={lang} state={state} onClose={() => setEditing(false)} patch={patch} />}
    </section>
  )
}

function WeekView({ state, lang, patch }: { state: PlannerState; lang: Lang; patch: (updater: (current: PlannerState) => PlannerState) => void }) {
  const c = t(lang)
  const week = weekCheckins(state)
  const best = bestDay(state)
  const series = weekSeries(state)
  const dept = departmentWeekSeries(state)
  const energy = energySeries(state)
  const labels = series.map((d) => weekdayShort(d.date, lang))
  const weeks = weeksOfYear(state.planYear)
  const [editing, setEditing] = useState(false)

  return (
    <div className="stack">
      <div className="section-title">
        <h2 className="title-with-info">{c.thisWeek}<InfoTip text={c.info.week} label={`${c.infoLabel}: ${c.thisWeek}`} /></h2>
        <div className="section-head-actions">
          <span className="muted">{formatLongDate(isoDate(), lang)}</span>
          <EditButton label={c.edit} onClick={() => setEditing(true)} />
        </div>
      </div>
      <div className="grid-3">
        <section className="card">
          <p className="kicker">{c.weekMomentum}</p>
          <p className="stat-xl">{week.percent}%</p>
          <p className="muted">{week.done} {c.of} {week.total} {c.checkInsOf}</p>
        </section>
        <section className="card">
          <p className="kicker">{c.bestDay}</p>
          {best ? <div className="callout"><strong>{weekdayShort(best.date, lang)}</strong><p className="muted">{best.value}%</p></div> : <p className="muted">{c.noBestDay}</p>}
        </section>
        <section className="card">
          <p className="kicker">{c.energy}</p>
          <p className="stat-xl">{energyAverage(state)}%</p>
          <p className="muted">{c.energyWeek}</p>
          <BarChart values={energy.map((d) => d.value)} labels={labels} />
        </section>
      </div>
      <section className="card">
        <p className="kicker">{c.weekByArea}</p>
        <LineChart
          labels={labels}
          series={[
            { label: 'all', color: LINE_COLORS[0], values: series.map((d) => d.value) },
            ...DEPT_IDS.map((id, i) => ({ label: id, color: LINE_COLORS[i + 1] ?? '#A65D4E', values: dept.map((d) => d.values[id]) })),
          ]}
        />
        <div className="legend">
          {DEPT_IDS.map((id, i) => <span key={id}><b style={{ background: LINE_COLORS[i + 1] ?? '#A65D4E' }} />{c.departments[id]}</span>)}
        </div>
      </section>
      <div className="grid-2">
        <section className="card">
          <div className="section-head">
            <p className="kicker">{c.weeklyGoals}</p>
            <EditButton label={c.edit} onClick={() => setEditing(true)} />
          </div>
          <ul className="check-list">
            {state.weeklyGoals.map((goal) => (
              <li key={goal.id}>
                <button type="button" className={`check ${goal.done ? 'on' : ''}`} onClick={() => patch((cur) => ({
                  ...cur,
                  weeklyGoals: cur.weeklyGoals.map((g) => g.id === goal.id ? { ...g, done: !g.done } : g),
                }))} />
                <span>{displayText(goal.title)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <p className="kicker">{state.planYear} {c.yearInWeeks}</p>
          <div className="weeks">
            {weeks.map((weekItem) => {
              const intensity = yearWeekIntensity(state, weekItem.start)
              const bg = intensity > 70 ? '#c9a227' : intensity > 40 ? '#e0c27a' : intensity > 0 ? '#f0ddb0' : '#f1e6d4'
              return <i key={weekItem.start} style={{ background: bg }} title={`${weekItem.index}`} />
            })}
          </div>
        </section>
      </div>
      {editing && (
        <GoalListEditor
          lang={lang}
          title={c.weeklyGoals}
          items={state.weeklyGoals}
          onClose={() => setEditing(false)}
          onSave={(items) => patch((cur) => ({ ...cur, persona: cur.persona === 'sample' ? 'custom' : cur.persona, weeklyGoals: items }))}
        />
      )}
    </div>
  )
}

function HabitsView({ state, lang, today, patch }: { state: PlannerState; lang: Lang; today: string; patch: (updater: (current: PlannerState) => PlannerState) => void }) {
  const c = t(lang)
  const series = fortnightSeries(state)
  const [editing, setEditing] = useState(false)
  return (
    <div className="stack">
      <div className="section-title">
        <h2 className="title-with-info">{c.habitsTitle}<InfoTip text={c.info.habits} label={`${c.infoLabel}: ${c.habitsTitle}`} /></h2>
        <div className="section-head-actions">
          <span className="muted">{c.last14}</span>
          <EditButton label={c.edit} onClick={() => setEditing(true)} />
        </div>
      </div>
      <section className="card">
        <LineChart labels={series.map((d) => d.date.slice(8))} series={[{ label: 'fortnight', color: '#C9A227', values: series.map((d) => d.value) }]} />
      </section>
      <section className="card habit-table">
        {state.habits.map((habit) => {
          const on = Boolean(state.habitLog[today]?.[habit.id])
          const consistency = habitConsistency(state, habit.id)
          return (
            <div className="habit-line" key={habit.id}>
              <div className="habit-row">
                <button type="button" className={`check ${on ? 'on' : ''}`} onClick={() => patch((cur) => ({
                  ...cur,
                  historySeeded: false,
                  habitLog: { ...cur.habitLog, [today]: { ...(cur.habitLog[today] ?? {}), [habit.id]: !on } },
                }))} />
                <div>
                  <strong>{displayText(habit.shortName || habit.name)}</strong>
                  <div className="muted small">{c.departments[habit.department]}</div>
                </div>
              </div>
              <span>{c.target} {habit.targetConsistencyPercent}%</span>
              <span>{consistency}%</span>
              <div className="meter"><span style={{ width: `${consistency}%` }} /></div>
            </div>
          )
        })}
      </section>
      {editing && <HabitsEditorModal lang={lang} habits={state.habits} onClose={() => setEditing(false)} patch={patch} />}
    </div>
  )
}

function GoalsView({
  state, lang, activeFeelings, onToggleFeeling, patch,
}: {
  state: PlannerState
  lang: Lang
  activeFeelings: string[]
  onToggleFeeling: (word: string) => void
  patch: (updater: (current: PlannerState) => PlannerState) => void
}) {
  const c = t(lang)
  const identity = identityPercent(state)
  const goalCount = state.departments.reduce((sum, d) => sum + d.goals.length, 0) + state.yearlyGoals.length
  const [editing, setEditing] = useState<string | null>(null)
  const mark = (updater: (current: PlannerState) => PlannerState) => patch((cur) => ({ ...updater(cur), persona: cur.persona === 'sample' ? 'custom' : cur.persona }))
  const areaScores = departmentScores(state)

  function toggleGoal(list: 'yearlyGoals' | 'monthlyGoals', id: string) {
    patch((cur) => ({ ...cur, [list]: cur[list].map((g) => g.id === id ? { ...g, done: !g.done } : g) }))
  }

  return (
    <div className="stack">
      <div className="section-title">
        <h2 className="title-with-info">{c.goalsTitle} {state.planYear}<InfoTip text={c.info.goals} label={`${c.infoLabel}: ${c.goalsTitle}`} /></h2>
        <div className="section-head-actions">
          <span className="muted">{state.habits.length} {c.habitsCount} · {goalCount} {c.goalsCount}</span>
          <EditButton label={c.edit} onClick={() => setEditing('yearly')} />
        </div>
      </div>
      <div className="monthly-card">
          <CardTitle label={c.monthlyTitle} info={c.info.claude} infoLabel={c.infoLabel} />
        <p>{c.monthlyCopy}</p>
        <a className="pill-dark" href={claudeUrl(monthlyReviewPrompt(state))} target="_blank" rel="noreferrer">{c.startMonthly}</a>
      </div>
      <div className="goals-layout">
        <section className="card">
          <div className="section-head">
            <p className="kicker">{c.identity}</p>
            <EditButton label={c.edit} onClick={() => setEditing('identity')} />
          </div>
          <Donut value={identity} caption={c.identityLived} />
        </section>
        <section className="card">
          <div className="section-head">
            <p className="kicker">{c.howYearFeels}</p>
            <EditButton label={c.edit} onClick={() => setEditing('feelings')} />
          </div>
          <p className="muted small">{c.feelingsLead}</p>
          <EmotionWheel words={state.feelings.slice(0, 10)} active={activeFeelings} onToggle={onToggleFeeling} />
        </section>
      </div>
      <div className="dept-grid">
        {state.departments.map((dept) => (
          <section className="card dept-card" key={dept.id}>
            <div className="section-head">
              <p className="kicker">{c.departments[dept.id]}</p>
              <EditButton label={c.edit} onClick={() => setEditing(`dept:${dept.id}`)} />
            </div>
            <div className="dept-score">
              <WheelScoreControl
                lang={lang}
                id={dept.id}
                label={c.departments[dept.id]}
                value={(() => {
                  const score = areaScores.find((item) => item.id === dept.id)
                  return score?.na ? null : score?.score
                })()}
                onChange={(value) => patch((cur) => setWheelScore(cur, dept.id, value))}
              />
            </div>
            <ul className="check-list">
              {dept.goals.map((goal) => (
                <li key={goal.id}>
                  <button type="button" className={`check ${goal.done ? 'on' : ''}`} onClick={() => patch((cur) => ({
                    ...cur,
                    departments: cur.departments.map((d) => d.id === dept.id ? { ...d, goals: d.goals.map((g) => g.id === goal.id ? { ...g, done: !g.done } : g) } : d),
                  }))} />
                  <span>{displayText(goal.title)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="grid-2">
        <GoalList title={c.yearly} items={state.yearlyGoals} onToggle={(id) => toggleGoal('yearlyGoals', id)} onEdit={() => setEditing('yearly')} editLabel={c.edit} />
        <section className="card">
          <div className="section-head">
            <p className="kicker">{c.quarterly}</p>
            <EditButton label={c.edit} onClick={() => setEditing('quarterly')} />
          </div>
          <ul className="check-list">
            {state.quarterlyGoals.map((goal) => (
              <li key={goal.id}><span className="muted">{goal.quarter}</span><span>{displayText(goal.title)}</span></li>
            ))}
          </ul>
        </section>
        <GoalList title={c.monthly} items={state.monthlyGoals} onToggle={(id) => toggleGoal('monthlyGoals', id)} onEdit={() => setEditing('monthly')} editLabel={c.edit} />
        <section className="card">
          <div className="section-head">
            <p className="kicker">{c.boundaries}</p>
            <EditButton label={c.edit} onClick={() => setEditing('boundaries')} />
          </div>
          <ul>{state.boundaries.map((item) => <li key={item}>{displayText(item)}</li>)}</ul>
        </section>
      </div>
      <div className="grid-3">
        <ListCard title={c.visionLife} items={state.vision.lifeGoals} editLabel={c.edit} onEdit={() => setEditing('vision')} />
        <ListCard title={c.visionFive} items={state.vision.fiveYear} editLabel={c.edit} onEdit={() => setEditing('vision')} />
        <ListCard title={c.visionTen} items={state.vision.tenYear} editLabel={c.edit} onEdit={() => setEditing('vision')} />
      </div>
      <div className="grid-3">
        <ListCard title={c.previousWins} items={state.previousWins.items} editLabel={c.edit} onEdit={() => setEditing('wins')} />
        <ListCard title={c.adventures} items={[state.adventures.goal, ...state.adventures.past].filter(Boolean)} editLabel={c.edit} onEdit={() => setEditing('adventures')} />
        <section className="card">
          <div className="section-head">
            <p className="kicker">{c.accountability}</p>
            <EditButton label={c.edit} onClick={() => setEditing('accountability')} />
          </div>
          {state.accountability.groups.map((group) => (
            <p key={group.name}><strong>{displayText(group.name)}</strong><br /><span className="muted">{displayText(group.description)}</span></p>
          ))}
          <ListPlain items={state.accountability.focusAreas} />
        </section>
      </div>
      <ListCard title={c.quarterlyHabits} items={state.quarterlyWinningHabits.items} editLabel={c.edit} onEdit={() => setEditing('qhabits')} />
      <section className="card">
        <div className="section-head">
          <p className="kicker">{c.identity}</p>
          <EditButton label={c.edit} onClick={() => setEditing('identity')} />
        </div>
        <ul>{state.identityAndAffirmations.map((item) => <li key={item}>{displayText(item)}</li>)}</ul>
      </section>
      {editing === 'yearly' && <GoalListEditor lang={lang} title={c.yearly} items={state.yearlyGoals} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, yearlyGoals: items }))} />}
      {editing === 'monthly' && <GoalListEditor lang={lang} title={c.monthly} items={state.monthlyGoals} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, monthlyGoals: items }))} />}
      {editing === 'quarterly' && <QuarterlyEditor lang={lang} items={state.quarterlyGoals} onClose={() => setEditing(null)} patch={patch} />}
      {editing === 'boundaries' && <StringListEditor lang={lang} title={c.boundaries} items={state.boundaries} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, boundaries: items }))} />}
      {editing === 'identity' && <StringListEditor lang={lang} title={c.identity} items={state.identityAndAffirmations} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, identityAndAffirmations: items }))} />}
      {editing === 'feelings' && <StringListEditor lang={lang} title={c.howYearFeels} items={state.feelings} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, feelings: items }))} />}
      {editing === 'vision' && <VisionTextEditor lang={lang} state={state} onClose={() => setEditing(null)} patch={patch} />}
      {editing === 'wins' && <StringListEditor lang={lang} title={c.previousWins} items={state.previousWins.items} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, previousWins: { ...cur.previousWins, items } }))} />}
      {editing === 'adventures' && <StringListEditor lang={lang} title={c.adventures} items={[state.adventures.goal, ...state.adventures.past].filter(Boolean)} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, adventures: { goal: items[0] ?? '', past: items.slice(1) } }))} />}
      {editing === 'accountability' && <StringListEditor lang={lang} title={c.accountability} items={[...state.accountability.groups.map((group) => group.name), ...state.accountability.focusAreas]} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, accountability: { groups: items.slice(0, Math.max(cur.accountability.groups.length, 1)).map((name, i) => ({ name, description: cur.accountability.groups[i]?.description ?? '' })), focusAreas: items.slice(Math.max(cur.accountability.groups.length, 1)) } }))} />}
      {editing === 'qhabits' && <StringListEditor lang={lang} title={c.quarterlyHabits} items={state.quarterlyWinningHabits.items} onClose={() => setEditing(null)} onSave={(items) => mark((cur) => ({ ...cur, quarterlyWinningHabits: { ...cur.quarterlyWinningHabits, items } }))} />}
      {editing?.startsWith('dept:') && (() => {
        const deptId = editing.slice(5) as typeof state.departments[number]['id']
        const dept = state.departments.find((item) => item.id === deptId)
        if (!dept) return null
        return <DeptGoalsEditor lang={lang} deptId={deptId} title={c.departments[deptId]} items={dept.goals} onClose={() => setEditing(null)} patch={patch} />
      })()}
    </div>
  )
}

function GoalList({ title, items, onToggle, onEdit, editLabel }: { title: string; items: { id: string; title: string; done: boolean }[]; onToggle: (id: string) => void; onEdit?: () => void; editLabel?: string }) {
  return (
    <section className="card">
      <div className="section-head">
        <p className="kicker">{title}</p>
        {onEdit && editLabel ? <EditButton label={editLabel} onClick={onEdit} /> : null}
      </div>
      <ul className="check-list">
        {items.map((goal) => (
          <li key={goal.id}>
            <button type="button" className={`check ${goal.done ? 'on' : ''}`} onClick={() => onToggle(goal.id)} />
            <span>{displayText(goal.title)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function ListCard({ title, items, onEdit, editLabel }: { title: string; items: string[]; onEdit?: () => void; editLabel?: string }) {
  return (
    <section className="card">
      <div className="section-head">
        <p className="kicker">{title}</p>
        {onEdit && editLabel ? <EditButton label={editLabel} onClick={onEdit} /> : null}
      </div>
      <ListPlain items={items} />
    </section>
  )
}

function ListPlain({ items }: { items: string[] }) {
  return <ul>{items.map((item) => <li key={item}>{displayText(item)}</li>)}</ul>
}

function JournalView({ state, lang, patch }: { state: PlannerState; lang: Lang; patch: (updater: (current: PlannerState) => PlannerState) => void }) {
  const c = t(lang)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const entries = useMemo(() => [...state.journal].sort((a, b) => b.date.localeCompare(a.date)), [state.journal])
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = entries.find((entry) => entry.id === editingId)

  return (
    <div className="stack">
      <div className="section-title">
        <h2 className="title-with-info">{c.journalTitle}<InfoTip text={c.info.journal} label={`${c.infoLabel}: ${c.journalTitle}`} /></h2>
        {entries[0] ? <EditButton label={c.edit} onClick={() => setEditingId(entries[0].id)} /> : null}
      </div>
      <p className="muted">{c.journalLead}</p>
      <section className="card stack">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={c.entryTitle} />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={c.entryBody} />
        <button type="button" className="pill-dark" onClick={() => {
          if (!title.trim() && !body.trim()) return
          patch((cur) => ({
            ...cur,
            journal: [{ id: uid('j'), date: isoDate(), title: title.trim() || c.journalTitle, body: body.trim() }, ...cur.journal],
          }))
          setTitle('')
          setBody('')
        }}>{c.save}</button>
      </section>
      <section className="card journal-list">
        {entries.length === 0 && <p className="muted">{c.emptyJournal}</p>}
        {entries.map((entry) => (
          <article className="journal-item" key={entry.id}>
            <div className="section-head">
              <p className="kicker">{formatLongDate(entry.date, lang)}</p>
              <EditButton label={c.edit} onClick={() => setEditingId(entry.id)} />
            </div>
            <h3>{displayText(entry.title)}</h3>
            <p>{displayText(entry.body)}</p>
          </article>
        ))}
      </section>
      {editing && (
        <JournalEntryEditor
          lang={lang}
          title={editing.title}
          body={editing.body}
          onClose={() => setEditingId(null)}
          onSave={(title, body) => patch((cur) => ({
            ...cur,
            journal: cur.journal.map((entry) => entry.id === editing.id ? { ...entry, title, body } : entry),
          }))}
        />
      )}
    </div>
  )
}

function CheckInModal({
  lang, existing, onClose, onSave,
}: {
  lang: Lang
  existing?: { energy: number; mood: string; note: string }
  onClose: () => void
  onSave: (entry: { energy: number; mood: string; note: string }) => void
}) {
  const c = t(lang)
  const [energy, setEnergy] = useState(existing?.energy ?? 7)
  const [mood, setMood] = useState(existing?.mood ?? '')
  const [note, setNote] = useState(existing?.note ?? '')
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{c.checkIn}</h2>
        <label>{c.energyLabel}<input type="range" min={1} max={10} value={energy} style={{ ['--range-fill' as string]: `${((energy - 1) / 9) * 100}%` }} onChange={(e) => setEnergy(Number(e.target.value))} /></label>
        <label>{c.moodLabel}<input value={mood} onChange={(e) => setMood(e.target.value)} /></label>
        <label>{c.noteLabel}<input value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="row-actions">
          <button type="button" className="pill" onClick={onClose}>{c.cancel}</button>
          <button type="button" className="pill-dark" onClick={() => onSave({ energy, mood, note })}>{c.saveCheckIn}</button>
        </div>
      </div>
    </div>
  )
}

function Settings({
  state, lang, onClose, onLang, patch,   onImportText, onEditPlan, onReplay, onClear, onResetHistory, toast,
}: {
  state: PlannerState
  lang: Lang
  onClose: () => void
  onLang: (lang: Lang) => void
  patch: (updater: (current: PlannerState) => PlannerState) => void
  onImportText: (text: string) => void
  onEditPlan: () => void
  onReplay: () => void
  onClear: () => void
  onResetHistory: () => void
  toast: (message: string) => void
}) {
  const c = t(lang)
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body">
          <h2 className="title-with-info">{c.settings}<InfoTip text={c.info.importExport} label={`${c.infoLabel}: ${c.importExport}`} /></h2>
          <label>{c.yourName}<input value={state.owner} onChange={(e) => patch((cur) => ({ ...cur, owner: e.target.value, persona: cur.persona === 'sample' ? 'custom' : cur.persona }))} /></label>
          <label>{c.planYear}<input type="number" value={state.planYear} onChange={(e) => {
            const year = Number(e.target.value) || state.planYear
            patch((cur) => ({ ...cur, planYear: year, wordOfTheYear: { ...cur.wordOfTheYear, year } }))
            toast(c.yearUpdated)
          }} /></label>
          <div className="top-actions">
            <button type="button" className={`lang ${lang === 'en' ? 'active' : ''}`} onClick={() => onLang('en')}>{c.english}</button>
            <button type="button" className={`lang ${lang === 'es' ? 'active' : ''}`} onClick={() => onLang('es')}>{c.spanish}</button>
          </div>
          <button type="button" className="edit-btn" onClick={onEditPlan}>{c.editMyPlan}</button>
          <p className="muted small">{c.editPlanLead}</p>
          <PlanLoad lang={lang} onImportText={onImportText} showBackup onBackup={() => downloadJson(state)} />
          <p className="muted small">{c.resetHistoryHint}</p>
          <button type="button" className="pill" onClick={onResetHistory}>{c.resetHistory}</button>
          <button type="button" className="pill" onClick={onReplay}>{c.replayIntro}</button>
          <button type="button" className="pill" onClick={onClear}>{c.clearAll}</button>
        </div>
        <div className="modal-foot">
          <p className="muted small">{c.privacy}</p>
          <button type="button" className="pill-dark" onClick={onClose}>{c.close}</button>
        </div>
      </div>
    </div>
  )
}
