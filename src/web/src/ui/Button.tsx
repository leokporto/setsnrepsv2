import { LoaderCircle, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useT } from '../lib/i18n.tsx'
import { cx } from './cx.ts'

const variants = {
  primary: 'bg-accent text-on-accent hover:opacity-90',
  secondary: 'bg-surface-2 text-fg hover:bg-border',
  ghost: 'text-accent hover:bg-surface-2',
  danger: 'bg-danger text-on-danger hover:opacity-90',
}
const sizes = { md: 'h-touch px-4 text-base', lg: 'h-setrow px-6 text-base' }

type Props = ComponentProps<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: LucideIcon
  loading?: boolean
}

export function Button({ variant = 'primary', size = 'md', icon: Icon, loading, className, children, disabled, ...rest }: Props) {
  const t = useT()
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-semibold transition duration-120 active:scale-[.98] disabled:opacity-45 disabled:active:scale-100',
        variants[variant], sizes[size], className,
      )}
    >
      {loading ? <LoaderCircle className="size-5 animate-spin" aria-label={t('loading')} /> : Icon && <Icon className="size-5" aria-hidden />}
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, label, className, ...rest }: ComponentProps<'button'> & { icon: LucideIcon; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...rest}
      className={cx('inline-flex size-touch shrink-0 items-center justify-center rounded-md text-muted transition duration-120 hover:bg-surface-2 hover:text-fg disabled:opacity-45', className)}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  )
}
