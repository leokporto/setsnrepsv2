import { Check, Plus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { formatField, parseField } from '../lib/format.ts'
import { useLocale, useT } from '../lib/i18n.tsx'
import { fieldsOf, type ExerciseEntry, type Field, type SetEntry, type SetValues } from '../lib/sets.ts'
import { Button } from './Button.tsx'
import { cx } from './cx.ts'

function NumberCell({ field, value, placeholder, label, onCommit }: {
  field: Field; value?: number; placeholder?: number; label: string; onCommit: (v: number | undefined) => void
}) {
  const locale = useLocale()
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      aria-label={label}
      inputMode={field === 'weight' || field === 'distance' ? 'decimal' : 'numeric'}
      autoComplete="off"
      value={draft ?? formatField(field, value, locale)}
      placeholder={formatField(field, placeholder, locale) || '–'}
      onFocus={(e) => { setDraft(e.target.value); e.target.select() }}
      onChange={(e) => {
        setDraft(e.target.value)
        onCommit(parseField(field, e.target.value))
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      className="h-touch w-full min-w-0 rounded-sm border border-border-input bg-surface text-center text-base font-semibold text-fg placeholder:font-normal placeholder:text-muted"
    />
  )
}

type Props = {
  exercise: ExerciseEntry
  mode: 'edit' | 'workout'
  /** Série sugerida, em destaque durante o treino. */
  nextIndex?: number
  onChange: (sets: SetEntry[]) => void
  onComplete?: (index: number) => void
}

export function SetTable({ exercise, mode, nextIndex, onChange, onComplete }: Props) {
  const t = useT()
  const locale = useLocale()
  const counter = useRef(0)
  const { sets, type, previous = [] } = exercise
  const fields = fieldsOf[type]
  const workout = mode === 'workout'

  const header = (f: Field) =>
    f === 'weight' ? t(type === 'bodyweight_reps' ? 'extraWeight' : type === 'bodyweight_assisted_reps' ? 'assistWeight' : 'weight') : t(f)
  const patch = (i: number, values: Partial<SetEntry>) => onChange(sets.map((s, n) => (n === i ? { ...s, ...values } : s)))

  function toggle(i: number) {
    const current = sets[i]!
    if (current.done) return patch(i, { done: false })
    // Um toque basta: campo vazio assume o valor da vez anterior.
    const filled: SetValues = {}
    for (const f of fields) filled[f] = current[f] ?? previous[i]?.[f]
    patch(i, { ...filled, done: true })
    onComplete?.(i)
  }
  function addSet() {
    const { done: _, id: __, ...copy } = sets.at(-1) ?? { id: '' }
    onChange([...sets, { ...copy, id: `${exercise.id}-new-${counter.current++}` }])
  }

  const columns = cx('grid items-center gap-2 px-3 desktop:px-4')
  const template = { gridTemplateColumns: `2rem ${workout ? 'minmax(4.5rem,1fr) ' : ''}${fields.map(() => 'minmax(4rem,1fr)').join(' ')} 2.75rem` }

  return (
    <div>
      <div className={cx(columns, 'pb-1 text-center text-xs text-muted')} style={template} aria-hidden>
        <span>{t('set')}</span>
        {workout && <span>{t('previous')}</span>}
        {fields.map((f) => <span key={f}>{header(f)}</span>)}
        <span>{workout ? t('done') : ''}</span>
      </div>
      <ol>
        {sets.map((s, i) => {
          const before = previous[i]
          const name = `${t('set')} ${i + 1}, ${exercise.name}`
          return (
            <li
              key={s.id}
              aria-current={workout && nextIndex === i ? 'step' : undefined}
              className={cx(columns, 'min-h-setrow transition-colors duration-200', s.done ? 'bg-done' : nextIndex === i && 'bg-accent-soft')}
              style={template}
            >
              <span className="text-center font-semibold">{i + 1}</span>
              {workout && (
                <span className="truncate text-center text-sm text-muted">
                  {before ? fields.map((f) => formatField(f, before[f], locale) || '–').join(' × ') : '–'}
                </span>
              )}
              {fields.map((f) => (
                <NumberCell key={f} field={f} value={s[f]} placeholder={workout ? before?.[f] : undefined} label={`${header(f)}, ${name}`} onCommit={(v) => patch(i, { [f]: v })} />
              ))}
              {workout ? (
                <button
                  type="button"
                  aria-pressed={!!s.done}
                  aria-label={`${t('completeSet')} ${i + 1}, ${exercise.name}`}
                  onClick={() => toggle(i)}
                  className={cx('flex size-touch items-center justify-center rounded-sm border transition duration-120 active:scale-95', s.done ? 'border-success bg-success text-on-success' : 'border-border-input bg-surface text-muted')}
                >
                  <Check className="size-6" strokeWidth={2.75} aria-hidden />
                </button>
              ) : (
                <button type="button" aria-label={`${t('removeSet')} ${i + 1}, ${exercise.name}`} onClick={() => onChange(sets.filter((_, n) => n !== i))} className="flex size-touch items-center justify-center rounded-sm text-muted hover:bg-surface-2 hover:text-danger">
                  <X className="size-5" aria-hidden />
                </button>
              )}
            </li>
          )
        })}
      </ol>
      <div className="px-3 pt-2 desktop:px-4">
        <Button variant="secondary" icon={Plus} onClick={addSet} className="w-full">{t('addSet')}</Button>
      </div>
    </div>
  )
}
