import { X, type LucideIcon } from 'lucide-react'
import { Dialog, DropdownMenu } from 'radix-ui'
import type { ReactNode } from 'react'
import { useT } from '../lib/i18n.tsx'
import { IconButton } from './Button.tsx'
import { cx } from './cx.ts'

/** Janela central no computador; painel preso à base no celular. */
export function Modal({ open, onOpenChange, title, description, children, footer }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children?: ReactNode; footer: ReactNode
}) {
  const t = useT()
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[rgb(20_24_33/.6)]" />
        <Dialog.Content
          {...(description ? {} : { 'aria-describedby': undefined })}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col rounded-t-lg bg-surface pb-[env(safe-area-inset-bottom)] shadow-pop outline-none desktop:inset-x-auto desktop:top-1/2 desktop:bottom-auto desktop:left-1/2 desktop:w-120 desktop:-translate-1/2 desktop:rounded-lg"
        >
          <header className="flex items-center justify-between gap-2 py-2 pr-2 pl-4">
            <Dialog.Title className="text-lg">{title}</Dialog.Title>
            <Dialog.Close asChild><IconButton icon={X} label={t('close')} /></Dialog.Close>
          </header>
          <div className="grid gap-4 overflow-y-auto px-4 pb-4">
            {description && <Dialog.Description className="text-muted">{description}</Dialog.Description>}
            {children}
          </div>
          <footer className="flex justify-end gap-2 border-t border-border p-4 *:grow desktop:*:grow-0">{footer}</footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export type MenuItem = { label: string; icon: LucideIcon; danger?: boolean; disabled?: boolean; onSelect: () => void }

export function ActionMenu({ items, children }: { items: MenuItem[]; children: ReactNode }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} collisionPadding={8} className="z-50 min-w-56 rounded-md border border-border bg-surface p-1 shadow-pop">
          {items.map(({ label, icon: Icon, danger, disabled, onSelect }) => (
            <DropdownMenu.Item key={label} disabled={disabled} onSelect={onSelect} className={cx('flex h-touch cursor-pointer items-center gap-3 rounded-sm px-3 outline-none data-disabled:opacity-45 data-highlighted:bg-surface-2', danger && 'text-danger')}>
              <Icon className="size-5" aria-hidden />{label}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
