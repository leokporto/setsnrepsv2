import { Dumbbell, EllipsisVertical, GripVertical, Link2, Pin, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import { useT } from '../lib/i18n.tsx'
import type { ExerciseEntry, SetEntry } from '../lib/sets.ts'
import { IconButton } from './Button.tsx'
import { cx } from './cx.ts'
import { ActionMenu, type MenuItem } from './Overlay.tsx'
import { SetTable } from './SetTable.tsx'

/** Miniatura; sem mídia licenciada, mostra um ícone neutro. */
export function ExerciseThumb({ src, large }: { src?: string; large?: boolean }) {
  const t = useT()
  const box = large ? 'aspect-video w-full rounded-lg' : 'size-touch rounded-md'
  if (src) return <img src={src} alt="" loading="lazy" className={cx(box, 'shrink-0 bg-surface-2 object-contain')} />
  return (
    <span className={cx(box, 'flex shrink-0 flex-col items-center justify-center gap-2 bg-surface-2 text-sm text-muted')}>
      <Dumbbell className={large ? 'size-8' : 'size-5'} aria-hidden />
      {large && t('noMedia')}
    </span>
  )
}

export function ExerciseListItem({ name, detail, src, selected, onSelect, onAdd }: {
  name: string; detail: string; src?: string; selected?: boolean; onSelect?: () => void; onAdd?: () => void
}) {
  const t = useT()
  return (
    <li className={cx('flex items-center gap-1 rounded-md pr-1', selected ? 'bg-accent-soft' : 'hover:bg-surface-2')}>
      <button type="button" onClick={onSelect} aria-current={selected || undefined} className="flex min-w-0 grow items-center gap-3 rounded-md p-2 text-left">
        <ExerciseThumb src={src} />
        <span className="min-w-0">
          <span className="block font-semibold">{name}</span>
          <span className="block text-sm text-muted">{detail}</span>
        </span>
      </button>
      {onAdd && <IconButton icon={Plus} label={`${t('add')} ${name}`} onClick={onAdd} className="text-accent" />}
    </li>
  )
}

export function PinnedNote({ value, onChange }: { value?: string; onChange?: (v: string) => void }) {
  const t = useT()
  if (!onChange) return value ? <p className="flex items-start gap-2 text-sm text-muted"><Pin className="mt-0.5 size-4 shrink-0" aria-hidden />{value}</p> : null
  return (
    <label className="flex h-touch items-center gap-2 rounded-md bg-surface-2 px-3 text-muted">
      <Pin className="size-4 shrink-0" aria-hidden />
      <span className="sr-only">{t('note')}</span>
      <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={t('notePlaceholder')} className="w-full min-w-0 bg-transparent text-base text-fg placeholder:text-muted" />
    </label>
  )
}

export function ExerciseBlock({ exercise, mode, tag, nextIndex, menu, onSets, onNote, onComplete }: {
  exercise: ExerciseEntry
  mode: 'edit' | 'workout'
  /** "A", "B"... só dentro de um superset. */
  tag?: string
  nextIndex?: number
  menu: MenuItem[]
  onSets: (sets: SetEntry[]) => void
  onNote?: (note: string) => void
  onComplete?: (index: number) => void
}) {
  const t = useT()
  return (
    <section aria-label={exercise.name} className="grid gap-3 py-4">
      <header className="flex items-center gap-3 pr-1 pl-3 desktop:pl-4">
        {mode === 'edit' && <GripVertical className="-mx-1 size-5 shrink-0 cursor-grab text-muted" aria-hidden />}
        <ExerciseThumb />
        <h3 className="min-w-0 grow text-base font-semibold">
          {tag && <span className="mr-2 inline-flex size-6 items-center justify-center rounded-sm bg-superset-soft text-sm text-superset">{tag}</span>}{' '}
          {exercise.name}
        </h3>
        <ActionMenu items={menu}><IconButton icon={EllipsisVertical} label={`${t('more')}, ${exercise.name}`} /></ActionMenu>
      </header>
      {(onNote || exercise.note) && <div className="px-3 desktop:px-4"><PinnedNote value={exercise.note} onChange={onNote} /></div>}
      <SetTable exercise={exercise} mode={mode} nextIndex={nextIndex} onChange={onSets} onComplete={onComplete} />
    </section>
  )
}

/**
 * Cartão de um exercício, ou de vários ligados por um trilho quando há superset.
 * A estrutura é a mesma nos dois casos para o foco não se perder ao ligar exercícios.
 */
export function ExerciseCard({ superset, children }: { superset?: boolean; children: ReactNode }) {
  const t = useT()
  return (
    <div role={superset ? 'group' : undefined} aria-label={superset ? t('superset') : undefined} className={cx('overflow-hidden rounded-lg bg-surface', superset && 'border-l-4 border-superset')}>
      {superset && <p className="flex items-center gap-2 bg-superset-soft px-3 py-2 text-sm font-semibold text-superset"><Link2 className="size-4" aria-hidden />{t('superset')}</p>}
      <div className="divide-y divide-border">{children}</div>
    </div>
  )
}
