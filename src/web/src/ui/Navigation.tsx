import { ClipboardList, Dumbbell, Play, Settings } from 'lucide-react'
import { Tabs as RadixTabs } from 'radix-ui'
import type { ReactNode } from 'react'
import { useT } from '../lib/i18n.tsx'
import { cx } from './cx.ts'

const items = [
  { id: 'workout', icon: Play }, { id: 'routines', icon: ClipboardList }, { id: 'exercises', icon: Dumbbell }, { id: 'settings', icon: Settings },
] as const
export type Section = (typeof items)[number]['id']

/** Barra lateral no computador, barra inferior no celular. É o mesmo elemento. */
export function AppNav({ current, onNavigate, children }: { current: Section; onNavigate: (s: Section) => void; children?: ReactNode }) {
  const t = useT()
  return (
    <nav aria-label={t('mainNav')} className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] desktop:inset-y-0 desktop:right-auto desktop:w-sidebar desktop:border-t-0 desktop:border-r desktop:p-3">
      <p className="px-3 pt-2 pb-6 text-lg max-desktop:hidden">setsnreps</p>
      <ul className="flex desktop:grid desktop:gap-1">
        {items.map(({ id, icon: Icon }) => (
          <li key={id} className="grow">
            <button
              type="button"
              aria-current={current === id ? 'page' : undefined}
              onClick={() => onNavigate(id)}
              className={cx('flex h-tabbar w-full flex-col items-center justify-center gap-1 text-xs desktop:h-touch desktop:flex-row desktop:justify-start desktop:gap-3 desktop:rounded-md desktop:px-3 desktop:text-base desktop:font-semibold', current === id ? 'text-accent desktop:bg-accent-soft' : 'text-muted hover:text-fg')}
            >
              <Icon className="size-6 desktop:size-5" aria-hidden />{t(id)}
            </button>
          </li>
        ))}
      </ul>
      {children}
    </nav>
  )
}

export function Tabs({ label, tabs }: { label: string; tabs: { id: string; label: string; content: ReactNode }[] }) {
  return (
    <RadixTabs.Root defaultValue={tabs[0]?.id}>
      <RadixTabs.List aria-label={label} className="flex border-b border-border">
        {tabs.map((tab) => (
          <RadixTabs.Trigger key={tab.id} value={tab.id} className="-mb-px h-touch border-b-2 border-transparent px-4 font-semibold text-muted data-[state=active]:border-accent data-[state=active]:text-accent">
            {tab.label}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {tabs.map((tab) => <RadixTabs.Content key={tab.id} value={tab.id} className="pt-4">{tab.content}</RadixTabs.Content>)}
    </RadixTabs.Root>
  )
}
