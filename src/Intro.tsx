import { useEffect } from 'react'
import type { Lang } from './types'
import { t } from './i18n'

export function Intro({ lang, onDone }: { lang: Lang; onDone: () => void }) {
  const c = t(lang)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const id = window.setTimeout(onDone, reduce ? 400 : 5600)
    return () => window.clearTimeout(id)
  }, [onDone])

  return (
    <div className="intro">
      <button className="intro-skip" onClick={onDone} type="button">
        {c.skipIntro}
      </button>
      <div className="intro-orbit" aria-hidden="true">
        {c.introWords.map((word, i) => (
          <span
            key={word}
            className="intro-word"
            style={{
              ['--i' as string]: i,
              ['--n' as string]: c.introWords.length,
              ['--a' as string]: `${(i * 360) / c.introWords.length}deg`,
            }}
          >
            {word}
          </span>
        ))}
      </div>
      <div className="intro-badge">
        <span>{c.badgeTop}</span>
        <strong>{c.badgeYear}</strong>
        <em>
          <span>{c.badgeBottom}</span>
          <span>{c.badgeRest}</span>
        </em>
      </div>
    </div>
  )
}
