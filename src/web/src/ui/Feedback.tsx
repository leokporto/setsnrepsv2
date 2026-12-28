import { CircleAlert, CircleCheck, CloudOff, Info, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from './cx.ts'

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 rounded-lg bg-surface px-6 py-12 text-center">
      <Icon className="mb-1 size-8 text-muted" aria-hidden />
      <p className="text-lg">{title}</p>
      <p className="max-w-sm text-muted">{text}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

const notices = {
  info: [Info, 'text-accent'], success: [CircleCheck, 'text-success'], error: [CircleAlert, 'text-danger'], offline: [CloudOff, 'text-warning'],
} as const

/** Aviso na página. Como toast, o app o coloca dentro de uma região aria-live fixa. */
export function Notice({ kind, children, action }: { kind: keyof typeof notices; children: ReactNode; action?: ReactNode }) {
  const [Icon, color] = notices[kind]
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className="flex min-h-setrow items-center gap-3 rounded-md border border-border bg-surface px-4 py-2">
      <Icon className={cx('size-5 shrink-0', color)} aria-hidden />
      <span className="min-w-0 grow">{children}</span>
      {action}
    </div>
  )
}

export const Skeleton = ({ className }: { className?: string }) => <span aria-hidden className={cx('block animate-pulse rounded-md bg-surface-2', className)} />
