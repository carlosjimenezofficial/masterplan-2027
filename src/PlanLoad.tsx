import { useState } from 'react'
import { t } from './i18n'
import type { Lang } from './types'

export function PlanLoad({
  lang,
  onImportText,
  showBackup,
  onBackup,
}: {
  lang: Lang
  onImportText: (text: string) => void
  showBackup?: boolean
  onBackup?: () => void
}) {
  const c = t(lang)
  const [paste, setPaste] = useState('')

  return (
    <div className="stack plan-load">
      <p className="muted small">{c.importHint}</p>
      <label className="stack">
        <span>{c.pastePlan}</span>
        <textarea
          className="paste-box"
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder={c.pastePlan}
        />
      </label>
      <div className="two">
        <button type="button" className="pill-dark" onClick={() => onImportText(paste)}>{c.importJson}</button>
        {showBackup && onBackup ? (
          <button type="button" className="pill" onClick={onBackup}>{c.exportJson}</button>
        ) : (
          <label className="pill" style={{ textAlign: 'center' }}>
            {c.chooseFile}
            <input
              type="file"
              accept="application/json,.json,text/plain"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) file.text().then(onImportText)
              }}
            />
          </label>
        )}
      </div>
      {showBackup ? (
        <label className="pill" style={{ textAlign: 'center' }}>
          {c.chooseFile}
          <input
            type="file"
            accept="application/json,.json,text/plain"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) file.text().then(onImportText)
            }}
          />
        </label>
      ) : null}
    </div>
  )
}
