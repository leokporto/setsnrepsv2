import { ChevronDown, Search, X } from 'lucide-react'
import { useId, type ComponentProps, type ReactNode } from 'react'
import { useT } from '../lib/i18n.tsx'
import { cx } from './cx.ts'

/** 16 px no mínimo: abaixo disso o iPhone dá zoom ao focar o campo. */
export const control =
  'h-touch w-full rounded-md border border-border-input bg-surface px-3 text-base text-fg placeholder:text-muted disabled:opacity-45 aria-invalid:border-danger'

function Labelled({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      {children}
      {(error ?? hint) && <p id={`${id}-msg`} className={cx('text-sm', error ? 'text-danger' : 'text-muted')}>{error ?? hint}</p>}
    </div>
  )
}

type Extra = { label: string; error?: string; hint?: string }

export function TextField({ label, error, hint, className, ...rest }: ComponentProps<'input'> & Extra) {
  const id = useId()
  return (
    <Labelled {...{ id, label, error, hint }}>
      <input id={id} aria-invalid={!!error || undefined} aria-describedby={error || hint ? `${id}-msg` : undefined} className={cx(control, className)} {...rest} />
    </Labelled>
  )
}

type SelectProps = ComponentProps<'select'> & Extra & { options: { value: string; label: string }[]; hideLabel?: boolean }

/** `select` nativo: no iPhone abre o seletor do sistema. */
export function Select({ label, error, hint, options, hideLabel, className, ...rest }: SelectProps) {
  const id = useId()
  const field = (
    <span className="relative block">
      <select id={id} aria-label={hideLabel ? label : undefined} aria-invalid={!!error || undefined} aria-describedby={!hideLabel && (error || hint) ? `${id}-msg` : undefined} className={cx(control, 'appearance-none truncate pr-10', className)} {...rest}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute top-3 right-3 size-5 text-muted" aria-hidden />
    </span>
  )
  return hideLabel ? field : <Labelled {...{ id, label, error, hint }}>{field}</Labelled>
}

export function SearchField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT()
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-3 left-3 size-5 text-muted" aria-hidden />
      <input type="search" enterKeyHint="search" aria-label={t('search')} placeholder={t('search')} value={value} onChange={(e) => onChange(e.target.value)} className={cx(control, 'px-10 [&::-webkit-search-cancel-button]:hidden')} />
      {value && (
        <button type="button" aria-label={t('clear')} onClick={() => onChange('')} className="absolute top-0 right-0 flex size-touch items-center justify-center text-muted hover:text-fg">
          <X className="size-5" aria-hidden />
        </button>
      )}
    </div>
  )
}
