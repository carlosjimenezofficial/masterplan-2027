import { useState } from 'react'
import { claudeUrl, goalSettingPrompt } from './claude'
import { t } from './i18n'
import { PlanLoad } from './PlanLoad'
import type { Lang } from './types'

export function ClaudeFlow({
  lang,
  onImportText,
  onNotice,
}: {
  lang: Lang
  onImportText: (text: string) => void
  onNotice: (message: string) => void
}) {
  const c = t(lang)
  const prompt = goalSettingPrompt(lang, 2027)
  const [showPrompt, setShowPrompt] = useState(false)
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setNotice(c.promptCopied)
      onNotice(c.promptCopied)
      window.setTimeout(() => {
        setCopied(false)
        setNotice('')
      }, 2400)
    } catch {
      setShowPrompt(true)
      setNotice(c.promptCopyFailed)
      onNotice(c.promptCopyFailed)
    }
  }

  return (
    <section className="claude-flow stack">
      <div>
        <h2 className="serif" style={{ margin: '0 0 8px', fontSize: 32 }}>{c.claudeTitle}</h2>
        <p className="muted">{c.claudeLead}</p>
      </div>
      <ol className="claude-steps">
        <li>{c.claudeStep1}</li>
        <li>{c.claudeStep2}</li>
        <li>{c.claudeStep3}</li>
        <li>{c.claudeStep4}</li>
      </ol>
      <div className="two">
        <button type="button" className="pill-dark" onClick={() => { void copyPrompt() }}>{copied ? c.promptCopiedShort : c.copyPrompt}</button>
        <a className="pill" style={{ textAlign: 'center', textDecoration: 'none' }} href={claudeUrl('')} target="_blank" rel="noreferrer">{c.openClaude}</a>
      </div>
      {notice ? <p className="muted small">{notice}</p> : null}
      <button type="button" className="ghost" onClick={() => setShowPrompt((value) => !value)}>
        {showPrompt ? c.hidePrompt : c.showPrompt}
      </button>
      {showPrompt ? <textarea className="prompt-box" readOnly value={prompt} /> : null}
      <PlanLoad lang={lang} onImportText={onImportText} />
    </section>
  )
}
