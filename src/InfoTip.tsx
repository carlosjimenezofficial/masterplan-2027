import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

export function InfoTip({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false)
  const [style, setStyle] = useState<CSSProperties>()
  const id = useId()
  const root = useRef<HTMLSpanElement>(null)
  const pop = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (!open) {
      setStyle(undefined)
      return
    }
    function place() {
      const button = root.current?.querySelector('button')
      const panel = pop.current
      if (!button || !panel) return
      const rect = button.getBoundingClientRect()
      const viewW = document.documentElement.clientWidth
      const viewH = document.documentElement.clientHeight
      const width = Math.min(280, viewW - 24)
      let left = rect.left
      if (left + width > viewW - 12) left = viewW - 12 - width
      if (left < 12) left = 12
      let top = rect.bottom + 6
      if (top + panel.offsetHeight > viewH - 12) top = Math.max(12, rect.top - panel.offsetHeight - 6)
      setStyle({ position: 'fixed', top, left, width, visibility: 'visible' })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    function onPointer(event: MouseEvent) {
      const target = event.target as Node
      if (root.current?.contains(target) || pop.current?.contains(target)) return
      setOpen(false)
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
        onClick={() => setOpen((value) => !value)}
      >
        i
      </button>
      {open && createPortal(
        <span
          className="info-pop"
          id={id}
          role="note"
          ref={pop}
          style={style ?? { position: 'fixed', top: 0, left: 12, width: Math.min(280, document.documentElement.clientWidth - 24), visibility: 'hidden' }}
        >
          {text}
        </span>,
        document.body,
      )}
    </span>
  )
}

export function CardTitle({
  label,
  info,
  infoLabel,
  editLabel,
  onEdit,
}: {
  label: string
  info: string
  infoLabel: string
  editLabel?: string
  onEdit?: () => void
}) {
  return (
    <div className="section-head">
      <p className="kicker card-title">
        <span>{label}</span>
        <InfoTip text={info} label={`${infoLabel}: ${label}`} />
      </p>
      {onEdit && editLabel ? (
        <button type="button" className="edit-btn" onClick={onEdit}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
            <path d="M4 20h4l10.5-10.5-4-4L4 16v4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M13.2 6.8 17.2 10.8" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <span>{editLabel}</span>
        </button>
      ) : null}
    </div>
  )
}
