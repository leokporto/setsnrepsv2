import { ChevronDown, EllipsisVertical, Play, Plus } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { useT } from '../lib/i18n.tsx'
import { Button, IconButton } from './Button.tsx'
import { cx } from './cx.ts'
import { ActionMenu, type MenuItem } from './Overlay.tsx'

/** Plano de treino: agrupa rotinas sob um nome, ex.: "ABCDE". Sem menu, serve às rotinas avulsas. */
export function PlanSection({ title, count, menu, onAddRoutine, children }: {
  title: string; count: number; menu?: MenuItem[]; onAddRoutine: () => void; children: ReactNode
}) {
  const t = useT()
  const id = useId()
  const [open, setOpen] = useState(true)
  return (
    <section>
      <div className="flex min-h-touch items-center justify-between">
        <h2 className="min-w-0">
          <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-touch items-center gap-2 text-left text-base font-semibold">
            <ChevronDown className={cx('size-5 text-muted transition-transform duration-200', !open && '-rotate-90')} aria-hidden />
            {title}<span className="font-normal text-muted">{count}</span>
          </button>
        </h2>
        {menu && <ActionMenu items={menu}><IconButton icon={EllipsisVertical} label={`${t('more')}, ${title}`} /></ActionMenu>}
      </div>
      <div id={id} hidden={!open}>
        <ul className="grid gap-2">{children}</ul>
        <Button variant="ghost" icon={Plus} onClick={onAddRoutine} aria-label={`${t('addRoutine')}, ${title}`} className="mt-1">{t('addRoutine')}</Button>
      </div>
    </section>
  )
}

export function RoutineCard({ title, exercises, menu, onOpen, onStart }: {
  title: string; exercises: string[]; menu: MenuItem[]; onOpen: () => void; onStart?: () => void
}) {
  const t = useT()
  return (
    <li className="flex items-center gap-1 rounded-lg bg-surface pr-1">
      <button type="button" onClick={onOpen} className="min-w-0 grow rounded-lg py-3 pl-4 text-left">
        <span className="block font-semibold">{title}</span>
        <span className="line-clamp-2 text-sm text-muted">{exercises.join(', ')}</span>
      </button>
      {onStart && <Button icon={Play} onClick={onStart} aria-label={`${t('start')} ${title}`} className="max-desktop:px-3"><span className="max-desktop:hidden">{t('start')}</span></Button>}
      <ActionMenu items={menu}><IconButton icon={EllipsisVertical} label={`${t('more')}, ${title}`} /></ActionMenu>
    </li>
  )
}

export function RoutineSummary({ exercises, sets }: { exercises: number; sets: number }) {
  const t = useT()
  return (
    <dl className="flex gap-8 rounded-lg bg-surface p-4">
      {[[t('exerciseCount'), exercises] as const, [t('setCount'), sets] as const].map(([k, v]) => (
        <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-muted">{k}</dt><dd className="text-xl">{v}</dd></div>
      ))}
    </dl>
  )
}
