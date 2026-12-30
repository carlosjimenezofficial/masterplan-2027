import { useEffect, useId, useRef, useState } from 'react'

export function InfoTip({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false)
  const [flip, setFlip] = useState(false)
  const id = useId()
  const root = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    const pop = root.current?.querySelector('.info-pop')
    if (pop instanceof HTMLElement) {
      const rect = pop.getBoundingClientRect()
      setFlip(rect.right > window.innerWidth - 12)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    function onPointer(event: MouseEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onPointer)
    }
  }, [open])

  return (
    <span className="info-tip" ref={root}>
      <button
        type="button"
        className="info-btn"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => {
          if (value) setFlip(false)
          return !value
        })}
      >
        i
      </button>
      {open && (
        <span className={`info-pop${flip ? ' flip' : ''}`} id={id} role="note">
          {text}
        </span>
      )}
    </span>
  )
}

export function CardTitle({ label, info, infoLabel }: { label: string; info: string; infoLabel: string }) {
  return (
    <p className="kicker card-title">
      <span>{label}</span>
      <InfoTip text={info} label={`${infoLabel}: ${label}`} />
    </p>
  )
}
