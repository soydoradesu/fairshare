import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export const today = () => new Date().toISOString().slice(0, 10)
export function date(value: string, year = true) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: year ? 'numeric' : undefined,
    timeZone: 'UTC',
  })
}
export const time = (value: string) =>
  date(value) + ' · ' + new Date(value).toISOString().slice(11, 16) + ' UTC'
export type Submit = (path: string, body: unknown, method?: string) => Promise<boolean>

export function Modal({
  close,
  title,
  children,
}: {
  close: () => void
  title: string
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  return (
    <dialog ref={dialog} onCancel={close} aria-labelledby="dialog-title">
      <div className="row">
        <h2 id="dialog-title">{title}</h2>
        <button aria-label="Tutup" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
