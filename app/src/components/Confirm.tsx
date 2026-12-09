import { useEffect, useRef, type ReactNode } from 'react'

/** A small modal question with a cancel and a confirm button (native <dialog>, so Esc and focus work). */
export function Confirm({
  title,
  children,
  confirm,
  cancel = 'Not now',
  onConfirm,
  onCancel,
  onDismiss = onCancel,
  icon,
}: {
  title: string
  children: ReactNode
  confirm: string
  cancel?: string
  onConfirm: () => void
  onCancel: () => void
  /** Esc or a tap outside the box; defaults to onCancel */
  onDismiss?: () => void
  icon?: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal()
    return () => d?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="confirm"
      onCancel={(e) => {
        e.preventDefault()
        onDismiss()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onDismiss() // click on the backdrop
      }}
    >
      <div className="confirm-body" data-title={title}>
        {icon && <div className="confirm-icon">{icon}</div>}
        <h2>{title}</h2>
        <div className="confirm-text">{children}</div>
        <div className="confirm-actions">
          <button className="secondary" onClick={onCancel}>
            {cancel}
          </button>
          <button className="primary" onClick={onConfirm} autoFocus>
            {confirm}
          </button>
        </div>
      </div>
    </dialog>
  )
}

export function LockIcon({ open = false, size = 18 }: { open?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
      <rect x="5" y="10.5" width="14" height="10" rx="2.6" />
      <path d={open ? 'M8.5 10.5V7.6a3.5 3.5 0 0 1 6.8-1.2' : 'M8.5 10.5V7.6a3.5 3.5 0 0 1 7 0v2.9'} />
      <circle cx="12" cy="15.4" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function CheckIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 12.5l4.2 4.2 8.8-9.4" />
    </svg>
  )
}
